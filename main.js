const {
  app,
  BrowserWindow,
  WebContentsView,
  ipcMain,
  session,
  dialog,
  shell,
  Menu
} = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { spawn, spawnSync } = require("node:child_process");

const HOME_URL = "https://www.google.com";
const INTERNAL_HOME = "zero://home";
const CHROME_HEIGHT = 122;
const APP_PARTITION = "persist:zero-browser";
const PRIVATE_PARTITION = "zero-private";
const HISTORY_LIMIT = 2000;

let mainWindow = null;
let browserSession = null;
let privateSession = null;
let historyFile = null;
let historyEntries = [];
let extensionDirectoryFile = null;
let extensionDirectories = [];
const recentlyClosedTabs = [];
let nextTabId = 1;
let activeTabId = null;
const tabs = new Map();

let proxyCredentials = null;
let proxyMode = "direct";
let wireGuardProfilePath = null;
let wireGuardInterface = null;
let wireGuardBusy = false;
let wireGuardAvailability = null;

function isWebUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function resolveAddress(input) {
  const value = String(input || "").trim();
  if (!value) return HOME_URL;

  if (/^https?:\/\//i.test(value)) {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("Only HTTP and HTTPS pages are supported.");
    }
    return url.toString();
  }

  if (!/\s/.test(value) && (value === "localhost" || value.includes(".") || value.includes(":"))) {
    try {
      return new URL("https://" + value).toString();
    } catch {
      // Treat malformed input as a search query.
    }
  }

  return "https://www.google.com/search?q=" + encodeURIComponent(value);
}

function loadExtensionDirectories() {
  extensionDirectoryFile = path.join(app.getPath("userData"), "extensions.json");
  try {
    const parsed = JSON.parse(fs.readFileSync(extensionDirectoryFile, "utf8"));
    extensionDirectories = Array.isArray(parsed)
      ? parsed.filter((item) => typeof item === "string" && fs.existsSync(item) && fs.statSync(item).isDirectory())
      : [];
  } catch { extensionDirectories = []; }
}
function saveExtensionDirectories() {
  if (!extensionDirectoryFile) return;
  try {
    fs.mkdirSync(path.dirname(extensionDirectoryFile), { recursive: true, mode: 0o700 });
    fs.writeFileSync(extensionDirectoryFile, JSON.stringify(extensionDirectories, null, 2), { mode: 0o600 });
  } catch (error) { console.error("Could not save extension list:", error.message); }
}
function listBrowserExtensions() {
  if (!browserSession?.extensions) return [];
  return browserSession.extensions.getAllExtensions().map((item) => ({
    id: item.id,
    name: item.name,
    version: item.version,
    path: item.path
  }));
}

function loadHistory() {
  historyFile = path.join(app.getPath("userData"), "history.json");
  try {
    const parsed = JSON.parse(fs.readFileSync(historyFile, "utf8"));
    historyEntries = Array.isArray(parsed)
      ? parsed.filter((entry) => entry && isWebUrl(entry.url) && typeof entry.visitedAt === "string").slice(0, HISTORY_LIMIT)
      : [];
  } catch { historyEntries = []; }
}
function saveHistory() {
  if (!historyFile) return;
  try {
    fs.mkdirSync(path.dirname(historyFile), { recursive: true, mode: 0o700 });
    fs.writeFileSync(historyFile, JSON.stringify(historyEntries), { mode: 0o600 });
  } catch (error) { console.error("Could not save browser history:", error.message); }
}
function recordHistory(url, title) {
  if (!isWebUrl(url)) return;
  try {
    const parsed = new URL(url);
    parsed.username = "";
    parsed.password = "";
    url = parsed.toString();
  } catch { return; }
  const current = historyEntries[0];
  const now = Date.now();
  if (current && current.url === url && now - new Date(current.visitedAt).getTime() < 2500) {
    if (title && title !== current.title) current.title = String(title).slice(0, 300);
    current.visitedAt = new Date(now).toISOString();
  } else {
    historyEntries.unshift({ url, title: String(title || url).slice(0, 300), visitedAt: new Date(now).toISOString() });
  }
  historyEntries = historyEntries.slice(0, HISTORY_LIMIT);
  saveHistory();
}
function loadInternalHome(entry, searchEngine = {}) {
  const template = typeof searchEngine?.template === "string" &&
    (searchEngine.template.match(/%s/g) || []).length === 1
    ? searchEngine.template : "https://www.google.com/search?q=%s";
  const name = typeof searchEngine?.name === "string" ? searchEngine.name.slice(0, 60) : "Google";
  return entry.view.webContents.loadFile(path.join(__dirname, "src", "newtab.html"), {
    query: { template, name, private: entry.private ? "1" : "0" }
  });
}
function registerDownloadHandler(targetSession) {
  targetSession.on("will-download", async (_event, item) => {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: "Save download",
      defaultPath: path.join(app.getPath("downloads"), item.getFilename())
    });
    if (result.canceled || !result.filePath) { item.cancel(); return; }
    item.setSavePath(result.filePath);
    item.on("updated", () => mainWindow?.webContents.send("browser:download", {
      filename: item.getFilename(), received: item.getReceivedBytes(),
      total: item.getTotalBytes(), state: item.getState()
    }));
    item.once("done", (_event, state) => mainWindow?.webContents.send("browser:download", {
      filename: item.getFilename(), state, received: item.getReceivedBytes(), total: item.getTotalBytes()
    }));
  });
}

function getActiveTab() {
  return activeTabId ? tabs.get(activeTabId) : null;
}

function wireGuardInstalled() {
  if (wireGuardAvailability) return wireGuardAvailability;
  if (process.platform !== "linux") {
    wireGuardAvailability = {
      supported: false,
      platformSupported: false,
      detail: "Native WireGuard controls are Linux-only. Use the official WireGuard app on Windows or macOS."
    };
    return wireGuardAvailability;
  }
  const wg = spawnSync("wg", ["--version"], { encoding: "utf8" });
  const quick = spawnSync("wg-quick", ["--version"], { encoding: "utf8" });
  const pkexec = spawnSync("pkexec", ["--version"], { encoding: "utf8" });
  if (wg.error || quick.error || pkexec.error) {
    wireGuardAvailability = {
      supported: false,
      platformSupported: true,
      detail: "Install wireguard-tools and PolicyKit (wg, wg-quick, and pkexec are required)."
    };
  } else {
    wireGuardAvailability = {
      supported: true,
      platformSupported: true,
      detail: "WireGuard tools detected. A trusted provider profile is required."
    };
  }
  return wireGuardAvailability;
}

function getWireGuardStatus() {
  const availability = wireGuardInstalled();
  if (!availability.supported) {
    return { ...availability, connected: false, interface: wireGuardInterface || null };
  }
  const result = spawnSync("wg", ["show", "interfaces"], { encoding: "utf8" });
  const active = !result.error && result.status === 0
    ? result.stdout.trim().split(/\s+/).filter(Boolean)
    : [];
  const connected = Boolean(wireGuardInterface && active.includes(wireGuardInterface));
  return {
    ...availability,
    connected,
    interface: wireGuardInterface || null,
    profileLoaded: Boolean(wireGuardProfilePath)
  };
}

function currentRouteLabel() {
  const wg = getWireGuardStatus();
  if (wg.connected) return "VPN connected";
  if (proxyMode !== "direct") return "Proxy active";
  if (wg.platformSupported === false) return "OS VPN app";
  if (!wg.supported) return "VPN setup needed";
  return "VPN off";
}

function sendState() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const tab = getActiveTab();
  const state = {
    activeTabId,
    tabs: Array.from(tabs.values()).map((entry) => ({
      id: entry.id,
      private: entry.private,
      title: entry.view.webContents.getTitle() || (entry.private ? "Private tab" : "New tab"),
      url: entry.view.webContents.getURL() || "",
      loading: entry.view.webContents.isLoading(),
      active: entry.id === activeTabId
    })),
    url: tab && !tab.view.webContents.getURL().startsWith("file://") ? tab.view.webContents.getURL() : "",
    isNewTab: tab ? tab.view.webContents.getURL().startsWith("file://") : false,
    title: tab ? tab.view.webContents.getTitle() : "ZERO BROWSER",
    canGoBack: tab ? tab.view.webContents.canGoBack() : false,
    canGoForward: tab ? tab.view.webContents.canGoForward() : false,
    loading: tab ? tab.view.webContents.isLoading() : false,
    isPrivate: tab ? tab.private : false,
    zoomLevel: tab ? tab.view.webContents.getZoomLevel() : 0,
    route: currentRouteLabel(),
    proxyMode,
    wireGuard: getWireGuardStatus()
  };
  mainWindow.webContents.send("browser:state", state);
}

function layoutViews() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const tab = getActiveTab();
  if (!tab) return;
  const bounds = mainWindow.getContentBounds();
  tab.view.setBounds({
    x: 0,
    y: CHROME_HEIGHT,
    width: Math.max(1, bounds.width),
    height: Math.max(1, bounds.height - CHROME_HEIGHT)
  });
}

function activateTab(id) {
  const next = tabs.get(String(id));
  if (!next || !mainWindow || mainWindow.isDestroyed()) return;
  const previous = getActiveTab();
  if (previous && previous.id !== next.id) {
    mainWindow.contentView.removeChildView(previous.view);
  }
  activeTabId = next.id;
  mainWindow.contentView.addChildView(next.view);
  layoutViews();
  sendState();
}

function createTab(address = INTERNAL_HOME, background = false, isPrivate = false, searchEngine = {}) {
  if (!mainWindow || mainWindow.isDestroyed()) return null;
  const id = String(nextTabId++);
  const view = new WebContentsView({
    webPreferences: {
      session: isPrivate ? privateSession : browserSession,
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
      allowRunningInsecureContent: false
    }
  });

  const entry = { id, view, private: Boolean(isPrivate), searchEngine };
  tabs.set(id, entry);
  view.setBackgroundColor("#0a0f16");

  const contents = view.webContents;
  contents.setWindowOpenHandler(({ url }) => {
    if (isWebUrl(url)) {
      createTab(url, false, entry.private, entry.searchEngine);
    } else if (/^(mailto:|tel:)/i.test(url)) {
      shell.openExternal(url).catch(() => {});
    }
    return { action: "deny" };
  });

  contents.on("will-navigate", (event, url) => {
    const allowedInternalPage = url.startsWith("file://") &&
      decodeURIComponent(new URL(url).pathname) === path.join(__dirname, "src", "newtab.html");
    if (!isWebUrl(url) && !allowedInternalPage) event.preventDefault();
  });
  contents.on("did-navigate", (_event, url) => {
    if (!entry.private) recordHistory(url, contents.getTitle() || url);
    sendState();
  });
  contents.on("did-navigate-in-page", sendState);
  contents.on("did-start-loading", sendState);
  contents.on("did-stop-loading", sendState);
  contents.on("page-title-updated", (_event, title) => {
    if (!entry.private) {
      const current = historyEntries[0];
      if (current && current.url === contents.getURL()) {
        current.title = String(title || current.url).slice(0, 300);
        saveHistory();
      }
    }
    sendState();
  });
  contents.on("render-process-gone", sendState);
  contents.on("found-in-page", (_event, result) => {
    mainWindow?.webContents.send("browser:find-result", {
      activeMatchOrdinal: result.activeMatchOrdinal,
      totalMatches: result.matches
    });
  });
  contents.on("context-menu", (_event, params) => {
    const template = [
      { label: "Back", enabled: contents.canGoBack(), click: () => contents.goBack() },
      { label: "Forward", enabled: contents.canGoForward(), click: () => contents.goForward() },
      { label: "Reload", click: () => contents.reload() },
      { type: "separator" },
      ...(isWebUrl(params.linkURL) ? [
        { label: "Open link in new tab", click: () => createTab(params.linkURL, false, entry.private, entry.searchEngine) },
        { label: "Copy link address", click: () => require("electron").clipboard.writeText(params.linkURL) },
        { type: "separator" }
      ] : []),
      { role: "copy", enabled: Boolean(params.selectionText) },
      { role: "selectAll" }
    ];
    Menu.buildFromTemplate(template).popup({ window: mainWindow });
  });

  contents.on("before-input-event", (event, input) => {
    if (input.type !== "keyDown") return;
    if (input.key === "F11") {
      event.preventDefault();
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.setFullScreen(!mainWindow.isFullScreen());
      return;
    }
    if (input.key === "F12") {
      event.preventDefault();
      contents.toggleDevTools();
      return;
    }
    if (!input.control && !input.meta) return;
    const key = String(input.key || "").toLowerCase();
    if (input.shift && key === "n") {
      event.preventDefault();
      mainWindow?.webContents.send("browser:shortcut", "private-new-tab");
      return;
    }
    if (input.shift && key === "t") {
      event.preventDefault();
      mainWindow?.webContents.send("browser:shortcut", "reopen-closed-tab");
      return;
    }
    if (key === "f") {
      event.preventDefault();
      mainWindow?.webContents.send("browser:shortcut", "find");
      return;
    }
    if (key === "=" || key === "+") {
      event.preventDefault();
      contents.setZoomLevel(Math.min(5, contents.getZoomLevel() + 0.5));
      sendState();
      return;
    }
    if (key === "-") {
      event.preventDefault();
      contents.setZoomLevel(Math.max(-5, contents.getZoomLevel() - 0.5));
      sendState();
      return;
    }
    if (key === "0") {
      event.preventDefault();
      contents.setZoomLevel(0);
      sendState();
      return;
    }
    const shortcuts = {
      l: "focus-address",
      k: "focus-address",
      t: "new-tab",
      w: "close-tab",
      r: "reload",
      "tab": input.shift ? "previous-tab" : "next-tab"
    };
    if (shortcuts[key]) {
      event.preventDefault();
      mainWindow?.webContents.send("browser:shortcut", shortcuts[key]);
    }
  });

  if (!background || !activeTabId) activateTab(id);
  const initialLoad = address === INTERNAL_HOME
    ? loadInternalHome(entry, searchEngine)
    : contents.loadURL(resolveAddress(address));
  initialLoad.catch(() => sendState());
  sendState();
  return id;
}

function closeTab(id) {
  const tab = tabs.get(String(id));
  if (!tab) return;
  const wasActive = activeTabId === tab.id;
  if (!tab.private) {
    const lastUrl = tab.view.webContents.getURL();
    if (isWebUrl(lastUrl)) {
      recentlyClosedTabs.push({ url: lastUrl, searchEngine: tab.searchEngine || {} });
      if (recentlyClosedTabs.length > 10) recentlyClosedTabs.shift();
    }
  }
  if (wasActive && mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.contentView.removeChildView(tab.view);
  }
  tabs.delete(tab.id);
  if (!tab.view.webContents.isDestroyed()) tab.view.webContents.destroy();
  if (tab.private && !Array.from(tabs.values()).some((item) => item.private) && privateSession) {
    privateSession.clearStorageData().catch(() => {});
    privateSession.clearCache().catch(() => {});
  }

  if (wasActive) {
    const remaining = Array.from(tabs.keys());
    activeTabId = null;
    if (remaining.length) activateTab(remaining[remaining.length - 1]);
    else createTab(INTERNAL_HOME, false, false, {});
  } else {
    sendState();
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 780,
    minHeight: 560,
    backgroundColor: "#0a0f16",
    title: "ZERO BROWSER",
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  Menu.setApplicationMenu(null);
  mainWindow.loadFile(path.join(__dirname, "src", "index.html"));
  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
    createTab(INTERNAL_HOME, false, false, {});
  });
  mainWindow.on("resize", layoutViews);
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function validateWireGuardConfig(contents) {
  const allowed = {
    Interface: new Set(["PrivateKey", "Address", "DNS", "MTU", "Table", "ListenPort", "FwMark"]),
    Peer: new Set(["PublicKey", "PresharedKey", "AllowedIPs", "Endpoint", "PersistentKeepalive"])
  };
  let section = "";
  const interfaceValues = new Map();
  const peers = [];
  let currentPeer = null;

  for (const rawLine of String(contents).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || line.startsWith(";")) continue;
    const sectionMatch = line.match(/^\[\s*(Interface|Peer)\s*\]$/i);
    if (sectionMatch) {
      section = sectionMatch[1].toLowerCase() === "interface" ? "Interface" : "Peer";
      if (section === "Peer") {
        currentPeer = new Map();
        peers.push(currentPeer);
      }
      continue;
    }
    const separator = line.indexOf("=");
    if (!section || separator < 1) {
      throw new Error("The file is not a valid WireGuard profile.");
    }
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    const keyMatch = Array.from(allowed[section]).find((item) => item.toLowerCase() === key.toLowerCase());
    if (!keyMatch || !value) {
      throw new Error("Unsupported or empty WireGuard setting: " + key + ". Shell hook directives are blocked.");
    }
    if (section === "Interface") interfaceValues.set(keyMatch, value);
    else currentPeer.set(keyMatch, value);
  }

  if (!interfaceValues.has("PrivateKey") || !interfaceValues.has("Address")) {
    throw new Error("The profile must include Interface PrivateKey and Address.");
  }
  if (!peers.length || peers.some((peer) =>
    !peer.has("PublicKey") || !peer.has("Endpoint") || !peer.has("AllowedIPs")
  )) {
    throw new Error("Each peer must include PublicKey, Endpoint, and AllowedIPs.");
  }
  return true;
}

function runPrivileged(commandArgs) {
  return new Promise((resolve) => {
    let output = "";
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };
    const child = spawn("pkexec", commandArgs, { shell: false, stdio: ["ignore", "pipe", "pipe"] });
    child.stdout.on("data", (chunk) => { output += chunk.toString(); });
    child.stderr.on("data", (chunk) => { output += chunk.toString(); });
    child.on("error", (error) => {
      finish({
        ok: false,
        message: error.code === "ENOENT"
          ? "pkexec was not found. Install PolicyKit and try again."
          : error.message
      });
    });
    child.on("close", (code) => {
      finish({
        ok: code === 0,
        message: code === 0 ? "Operation completed." : (output.trim() || "The operating-system authorization or WireGuard command failed.")
      });
    });
  });
}

ipcMain.handle("browser:navigate", (_event, input) => {
  const tab = getActiveTab();
  if (!tab) return { ok: false };
  try {
    const url = resolveAddress(input);
    tab.view.webContents.loadURL(url).catch(() => sendState());
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error.message };
  }
});
ipcMain.handle("browser:new-tab", (_event, options) => {
  const config = typeof options === "string" ? { url: options } : (options || {});
  return createTab(config.url || INTERNAL_HOME, false, Boolean(config.private), config.searchEngine || {});
});
ipcMain.handle("browser:reopen-closed-tab", () => {
  const closed = recentlyClosedTabs.pop();
  return closed ? createTab(closed.url, false, false, closed.searchEngine) : null;
});
ipcMain.handle("browser:select-tab", (_event, id) => activateTab(id));
ipcMain.handle("browser:close-tab", (_event, id) => closeTab(id));
ipcMain.handle("browser:back", () => {
  const tab = getActiveTab();
  if (tab?.view.webContents.canGoBack()) tab.view.webContents.goBack();
});
ipcMain.handle("browser:forward", () => {
  const tab = getActiveTab();
  if (tab?.view.webContents.canGoForward()) tab.view.webContents.goForward();
});
ipcMain.handle("browser:reload", () => getActiveTab()?.view.webContents.reload());
ipcMain.handle("browser:home", (_event, searchEngine) => {
  const tab = getActiveTab();
  if (!tab) return null;
  tab.searchEngine = searchEngine || tab.searchEngine || {};
  return loadInternalHome(tab, tab.searchEngine);
});
ipcMain.handle("browser:history", () => historyEntries.slice(0, HISTORY_LIMIT));
ipcMain.handle("browser:clear-history", () => {
  historyEntries = [];
  saveHistory();
  sendState();
  return { ok: true };
});
ipcMain.handle("browser:find", (_event, text, options = {}) => {
  const tab = getActiveTab();
  if (!tab || !text) return { ok: false };
  tab.view.webContents.findInPage(String(text).slice(0, 300), {
    forward: options.forward !== false,
    findNext: Boolean(options.findNext)
  });
  return { ok: true };
});
ipcMain.handle("browser:stop-find", () => {
  const tab = getActiveTab();
  if (tab) tab.view.webContents.stopFindInPage("clearSelection");
  return { ok: true };
});
ipcMain.handle("browser:toggle-fullscreen", () => {
  if (!mainWindow || mainWindow.isDestroyed()) return false;
  mainWindow.setFullScreen(!mainWindow.isFullScreen());
  return mainWindow.isFullScreen();
});
ipcMain.handle("browser:toggle-devtools", () => {
  const tab = getActiveTab();
  if (!tab) return false;
  tab.view.webContents.toggleDevTools();
  return true;
});
ipcMain.handle("browser:extensions", () => listBrowserExtensions());
ipcMain.handle("browser:load-extension", async () => {
  if (!browserSession?.extensions) return { ok: false, message: "Extension support is unavailable." };
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Select an unpacked Chromium extension folder",
    properties: ["openDirectory"]
  });
  if (result.canceled || !result.filePaths[0]) return { ok: false, cancelled: true };
  const selectedPath = path.resolve(result.filePaths[0]);
  if (extensionDirectories.includes(selectedPath)) {
    return { ok: false, message: "That extension folder is already registered." };
  }
  try {
    const extension = await browserSession.extensions.loadExtension(selectedPath, { allowFileAccess: false });
    extensionDirectories.push(selectedPath);
    saveExtensionDirectories();
    sendState();
    return {
      ok: true,
      message: extension.name + " loaded.",
      extension: { id: extension.id, name: extension.name, version: extension.version }
    };
  } catch (error) {
    return { ok: false, message: "Could not load extension: " + error.message };
  }
});
ipcMain.handle("browser:remove-extension", (_event, extensionId) => {
  try {
    const id = String(extensionId || "");
    const extension = browserSession?.extensions?.getExtension(id);
    if (!extension) return { ok: false, message: "Extension was not found." };
    browserSession.extensions.removeExtension(id);
    extensionDirectories = extensionDirectories.filter((item) => path.resolve(item) !== path.resolve(extension.path));
    saveExtensionDirectories();
    return { ok: true, message: extension.name + " removed." };
  } catch (error) {
    return { ok: false, message: error.message };
  }
});
ipcMain.handle("browser:clear-data", async () => {
  await browserSession.clearCache();
  await browserSession.clearStorageData();
  await browserSession.clearCache();
  if (privateSession) {
    await privateSession.clearStorageData();
    await privateSession.clearCache();
  }
  historyEntries = [];
  saveHistory();
  for (const tab of tabs.values()) tab.view.webContents.clearHistory();
  sendState();
  return { ok: true };
});
ipcMain.handle("browser:open-downloads", async () => {
  const result = await shell.openPath(app.getPath("downloads"));
  return { ok: !result, message: result || "Downloads folder opened." };
});
ipcMain.handle("browser:state", () => ({
  route: currentRouteLabel(),
  proxyMode,
  wireGuard: getWireGuardStatus()
}));

ipcMain.handle("network:set-proxy", async (_event, settings) => {
  try {
    const type = String(settings?.type || "direct");
    if (type === "direct") {
      proxyCredentials = null;
      await browserSession.setProxy({ mode: "direct" });
      proxyMode = "direct";
    } else {
      if (!["http", "socks5"].includes(type)) throw new Error("Choose HTTP or SOCKS5.");
      const host = String(settings?.host || "").trim();
      const port = Number(settings?.port);
      if (!host || /[\s/@?#]/.test(host) || !Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("Enter a valid proxy host and port.");
      }
      const safeHost = host.includes(":") && !host.startsWith("[") ? "[" + host + "]" : host;
      const protocol = type === "socks5" ? "socks5" : "http";
      await browserSession.setProxy({
        mode: "fixed_servers",
        proxyRules: protocol + "://" + safeHost + ":" + port,
        proxyBypassRules: "<-loopback>"
      });
      proxyCredentials = settings.username
        ? { username: String(settings.username), password: String(settings.password || "") }
        : null;
      proxyMode = type;
    }
    if (browserSession.closeAllConnections) await browserSession.closeAllConnections();
    sendState();
    return { ok: true, message: proxyMode === "direct" ? "Direct browser connection enabled." : "Browser proxy configured." };
  } catch (error) {
    return { ok: false, message: error.message };
  }
});

ipcMain.handle("wireguard:import", async () => {
  if (process.platform !== "linux") {
    return { ok: false, message: "Native WireGuard import is currently supported on Linux only." };
  }
  const availability = wireGuardInstalled();
  if (!availability.supported) return { ok: false, message: availability.detail };
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Import WireGuard profile",
    properties: ["openFile"],
    filters: [{ name: "WireGuard profile", extensions: ["conf"] }]
  });
  if (result.canceled || !result.filePaths[0]) return { ok: false, cancelled: true };
  try {
    if (wireGuardInterface && getWireGuardStatus().connected) {
      throw new Error("Disconnect the current WireGuard profile before importing another.");
    }
    const source = result.filePaths[0];
    const contents = fs.readFileSync(source, "utf8");
    validateWireGuardConfig(contents);
    const directory = path.join(app.getPath("userData"), "wireguard");
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
    const destination = path.join(directory, "zero-browser.conf");
    fs.writeFileSync(destination, contents, { mode: 0o600 });
    try { fs.chmodSync(destination, 0o600); } catch {}
    wireGuardProfilePath = destination;
    wireGuardInterface = "zero-browser";
    sendState();
    return {
      ok: true,
      message: "Profile imported. The private key stays in your local app data and is not sent to ZERO LABS.",
      interface: wireGuardInterface
    };
  } catch (error) {
    return { ok: false, message: error.message };
  }
});

ipcMain.handle("wireguard:connect", async () => {
  if (wireGuardBusy) return { ok: false, message: "A WireGuard operation is already running." };
  const availability = wireGuardInstalled();
  if (!availability.supported) return { ok: false, message: availability.detail };
  if (!wireGuardProfilePath || !wireGuardInterface) {
    return { ok: false, message: "Import a trusted provider .conf profile first." };
  }
  if (getWireGuardStatus().connected) return { ok: true, message: "WireGuard is already connected." };
  wireGuardBusy = true;
  const result = await runPrivileged(["wg-quick", "up", wireGuardProfilePath]);
  wireGuardBusy = false;
  sendState();
  return result;
});

ipcMain.handle("wireguard:disconnect", async () => {
  if (wireGuardBusy) return { ok: false, message: "A WireGuard operation is already running." };
  if (!wireGuardProfilePath || !wireGuardInterface) {
    return { ok: false, message: "No imported WireGuard profile is available." };
  }
  if (!getWireGuardStatus().connected) return { ok: true, message: "WireGuard is already disconnected." };
  wireGuardBusy = true;
  const result = await runPrivileged(["wg-quick", "down", wireGuardProfilePath]);
  wireGuardBusy = false;
  sendState();
  return result;
});

app.on("login", (event, _webContents, details, authInfo, callback) => {
  if (authInfo?.isProxy && proxyCredentials) {
    event.preventDefault();
    callback(proxyCredentials.username, proxyCredentials.password);
  }
});

app.whenReady().then(async () => {
  browserSession = session.fromPartition(APP_PARTITION);
  browserSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false);
  });
  loadExtensionDirectories();
  for (const extensionPath of extensionDirectories) {
    try {
      await browserSession.extensions.loadExtension(extensionPath, { allowFileAccess: false });
    } catch (error) {
      console.error("Could not restore browser extension:", extensionPath, error.message);
    }
  }
  privateSession = session.fromPartition(PRIVATE_PARTITION);
  privateSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
  registerDownloadHandler(browserSession);
  registerDownloadHandler(privateSession);
  loadHistory();

  if (process.platform === "linux") {
    const savedProfile = path.join(app.getPath("userData"), "wireguard", "zero-browser.conf");
    if (fs.existsSync(savedProfile)) {
      wireGuardProfilePath = savedProfile;
      wireGuardInterface = "zero-browser";
    }
  }

  createWindow();
  const vpnStatusTimer = setInterval(() => {
    if (!wireGuardBusy) sendState();
  }, 10000);
  vpnStatusTimer.unref();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
