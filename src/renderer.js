const api = window.zeroBrowser;
const $ = (id) => document.getElementById(id);

const tabsElement = $("tabs");
const addressBar = $("addressBar");
const bookmarkButton = $("bookmarkButton");
const bookmarkList = $("bookmarkList");
const routeLabel = $("routeLabel");
const toast = $("toast");
const settingsBackdrop = $("settingsBackdrop");
const menuBackdrop = $("menuBackdrop");

let browserState = null;
let toastTimer = null;
let bookmarks = loadBookmarks();

function loadBookmarks() {
  try {
    const value = JSON.parse(localStorage.getItem("zero-browser-bookmarks") || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveBookmarks() {
  localStorage.setItem("zero-browser-bookmarks", JSON.stringify(bookmarks));
}

function showToast(message) {
  toast.textContent = String(message || "");
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function renderTabs() {
  tabsElement.replaceChildren();
  if (!browserState) return;
  for (const tab of browserState.tabs) {
    const button = document.createElement("button");
    button.className = "tab" + (tab.active ? " active" : "");
    button.type = "button";
    button.title = tab.url || tab.title;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", String(tab.active));

    const favicon = document.createElement("span");
    favicon.className = "tab-favicon";
    favicon.textContent = tab.loading ? "…" : "Z";

    const title = document.createElement("span");
    title.className = "tab-title";
    title.textContent = tab.title || "New tab";

    const close = document.createElement("span");
    close.className = "tab-close";
    close.textContent = "×";
    close.title = "Close tab";
    close.addEventListener("click", (event) => {
      event.stopPropagation();
      api.closeTab(tab.id);
    });

    button.append(favicon, title, close);
    button.addEventListener("click", () => api.selectTab(tab.id));
    tabsElement.append(button);
  }
}

function renderBookmarks() {
  bookmarkList.replaceChildren();
  for (const item of bookmarks.slice(0, 8)) {
    const button = document.createElement("button");
    button.className = "bookmark-item";
    button.type = "button";
    button.textContent = item.title || item.url;
    button.title = item.url;
    button.addEventListener("click", () => api.navigate(item.url));
    bookmarkList.append(button);
  }
}

function updateBookmarkButton() {
  const url = browserState?.url || "";
  const saved = bookmarks.some((item) => item.url === url && url);
  bookmarkButton.classList.toggle("saved", saved);
  bookmarkButton.textContent = saved ? "★" : "☆";
}

function updateWireGuardPanel() {
  const status = browserState?.wireGuard;
  if (!status) return;
  $("wgStatus").textContent = status.detail + (status.connected ? " · Tunnel is active." : "");
  $("wgIndicator").classList.toggle("connected", Boolean(status.connected));
  $("wgProfileName").textContent = status.profileLoaded ? "zero-browser.conf · " + (status.interface || "WireGuard") : "No profile imported";
  $("connectWgButton").disabled = !status.supported || !status.profileLoaded || status.connected;
  $("disconnectWgButton").disabled = !status.supported || !status.connected;
  $("importWgButton").disabled = !status.supported;
}

function renderState(state) {
  browserState = state;
  renderTabs();
  if (document.activeElement !== addressBar) addressBar.value = state.url || "";
  $("backButton").disabled = !state.canGoBack;
  $("forwardButton").disabled = !state.canGoForward;
  $("loadingTrack").classList.toggle("visible", Boolean(state.loading));
  routeLabel.textContent = state.route === "Direct connection" ? "Direct" : state.route;
  document.querySelector(".secure-dot").classList.toggle("connected",
    Boolean(state.wireGuard?.connected) || state.proxyMode !== "direct");
  updateBookmarkButton();
  updateWireGuardPanel();
}

function addCurrentBookmark() {
  if (!browserState?.url || !/^https?:/i.test(browserState.url)) {
    showToast("Open a page before bookmarking it.");
    return;
  }
  const existing = bookmarks.findIndex((item) => item.url === browserState.url);
  if (existing >= 0) {
    bookmarks.splice(existing, 1);
    showToast("Bookmark removed.");
  } else {
    bookmarks.unshift({
      url: browserState.url,
      title: browserState.title || browserState.url
    });
    showToast("Page bookmarked on this device.");
  }
  bookmarks = bookmarks.slice(0, 100);
  saveBookmarks();
  renderBookmarks();
  updateBookmarkButton();
}

function openSettings(panelName = "wireguardPanel") {
  settingsBackdrop.classList.remove("hidden");
  menuBackdrop.classList.add("hidden");
  chooseSettingsPanel(panelName);
  api.getState().then((state) => {
    if (browserState) renderState({ ...browserState, ...state });
  });
}

function closeSettings() {
  settingsBackdrop.classList.add("hidden");
}

function chooseSettingsPanel(panelName) {
  document.querySelectorAll(".settings-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.panel === panelName);
  });
  $("wireguardPanel").classList.toggle("hidden", panelName !== "wireguardPanel");
  $("proxyPanel").classList.toggle("hidden", panelName !== "proxyPanel");
}

function openMenu() {
  menuBackdrop.classList.remove("hidden");
}

function closeMenu() {
  menuBackdrop.classList.add("hidden");
}

$("addressForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const result = await api.navigate(addressBar.value);
  if (!result?.ok) showToast(result?.message || "Unable to open that address.");
  addressBar.blur();
});

$("newTab").addEventListener("click", () => api.newTab());
$("backButton").addEventListener("click", () => api.back());
$("forwardButton").addEventListener("click", () => api.forward());
$("reloadButton").addEventListener("click", () => api.reload());
$("homeButton").addEventListener("click", () => api.home());
$("downloadsButton").addEventListener("click", () => api.openDownloads());
$("bookmarkButton").addEventListener("click", addCurrentBookmark);
$("addBookmarkShortcut").addEventListener("click", addCurrentBookmark);
$("secureButton").addEventListener("click", () => openSettings("wireguardPanel"));
$("secureMenuButton").addEventListener("click", () => openSettings("wireguardPanel"));
$("menuButton").addEventListener("click", openMenu);
$("closeSettings").addEventListener("click", closeSettings);
$("closeMenu").addEventListener("click", closeMenu);
$("downloadsMenuButton").addEventListener("click", async () => {
  closeMenu();
  await api.openDownloads();
});
$("profileButton").addEventListener("click", openMenu);

settingsBackdrop.addEventListener("click", (event) => {
  if (event.target === settingsBackdrop) closeSettings();
});
menuBackdrop.addEventListener("click", (event) => {
  if (event.target === menuBackdrop) closeMenu();
});

document.querySelectorAll(".settings-tab").forEach((tab) => {
  tab.addEventListener("click", () => chooseSettingsPanel(tab.dataset.panel));
});

$("importWgButton").addEventListener("click", async () => {
  const result = await api.importWireGuard();
  if (result?.ok) showToast(result.message);
  else if (!result?.cancelled) showToast(result?.message || "Profile import failed.");
  const state = await api.getState();
  renderState({ ...browserState, ...state });
});

$("connectWgButton").addEventListener("click", async () => {
  $("connectWgButton").disabled = true;
  showToast("Requesting system authorization…");
  const result = await api.connectWireGuard();
  showToast(result?.message || (result?.ok ? "VPN connected." : "VPN connection failed."));
  const state = await api.getState();
  renderState({ ...browserState, ...state });
});

$("disconnectWgButton").addEventListener("click", async () => {
  $("disconnectWgButton").disabled = true;
  const result = await api.disconnectWireGuard();
  showToast(result?.message || (result?.ok ? "VPN disconnected." : "VPN disconnection failed."));
  const state = await api.getState();
  renderState({ ...browserState, ...state });
});

$("proxyType").addEventListener("change", () => {
  const direct = $("proxyType").value === "direct";
  $("proxyHost").disabled = direct;
  $("proxyPort").disabled = direct;
  $("proxyUsername").disabled = direct;
  $("proxyPassword").disabled = direct;
});

$("applyProxyButton").addEventListener("click", async () => {
  const result = await api.setProxy({
    type: $("proxyType").value,
    host: $("proxyHost").value,
    port: $("proxyPort").value,
    username: $("proxyUsername").value,
    password: $("proxyPassword").value
  });
  showToast(result?.message || (result?.ok ? "Proxy settings applied." : "Proxy setup failed."));
  if (result?.ok) {
    $("proxyPassword").value = "";
    const state = await api.getState();
    renderState({ ...browserState, ...state });
  }
});

$("clearDataButton").addEventListener("click", async () => {
  closeMenu();
  const result = await api.clearData();
  showToast(result?.ok ? "Cache, cookies and site storage cleared." : "Could not clear all browser data.");
});

api.onState(renderState);
api.onShortcut((shortcut) => {
  if (shortcut === "focus-address") {
    addressBar.focus();
    addressBar.select();
  } else if (shortcut === "new-tab") {
    api.newTab();
  } else if (shortcut === "close-tab") {
    if (browserState?.activeTabId) api.closeTab(browserState.activeTabId);
  } else if (shortcut === "reload") {
    api.reload();
  } else if (shortcut === "next-tab" || shortcut === "previous-tab") {
    const list = browserState?.tabs || [];
    if (list.length < 2) return;
    const currentIndex = list.findIndex((tab) => tab.active);
    const delta = shortcut === "next-tab" ? 1 : -1;
    const next = list[(currentIndex + delta + list.length) % list.length];
    api.selectTab(next.id);
  }
});
api.onDownload((progress) => {
  const message = progress.state === "completed"
    ? "Downloaded: " + progress.filename
    : progress.state === "cancelled"
      ? "Download cancelled."
      : "Downloading: " + progress.filename;
  showToast(message);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeSettings();
    closeMenu();
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
    event.preventDefault();
    addressBar.focus();
    addressBar.select();
  }
});

renderBookmarks();
api.getState().then((state) => {
  browserState = { ...(browserState || {}), ...state };
  updateWireGuardPanel();
}).catch(() => {});
