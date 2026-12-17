const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("zeroBrowser", {
  navigate: (value) => ipcRenderer.invoke("browser:navigate", value),
  newTab: (options) => ipcRenderer.invoke("browser:new-tab", options),
  reopenClosedTab: () => ipcRenderer.invoke("browser:reopen-closed-tab"),
  selectTab: (id) => ipcRenderer.invoke("browser:select-tab", id),
  closeTab: (id) => ipcRenderer.invoke("browser:close-tab", id),
  back: () => ipcRenderer.invoke("browser:back"),
  forward: () => ipcRenderer.invoke("browser:forward"),
  reload: () => ipcRenderer.invoke("browser:reload"),
  home: (searchEngine) => ipcRenderer.invoke("browser:home", searchEngine),
  getHistory: () => ipcRenderer.invoke("browser:history"),
  clearHistory: () => ipcRenderer.invoke("browser:clear-history"),
  findInPage: (text, options) => ipcRenderer.invoke("browser:find", text, options),
  stopFindInPage: () => ipcRenderer.invoke("browser:stop-find"),
  toggleFullscreen: () => ipcRenderer.invoke("browser:toggle-fullscreen"),
  toggleDevTools: () => ipcRenderer.invoke("browser:toggle-devtools"),
  getExtensions: () => ipcRenderer.invoke("browser:extensions"),
  loadExtension: () => ipcRenderer.invoke("browser:load-extension"),
  removeExtension: (id) => ipcRenderer.invoke("browser:remove-extension", id),
  clearData: () => ipcRenderer.invoke("browser:clear-data"),
  openDownloads: () => ipcRenderer.invoke("browser:open-downloads"),
  getState: () => ipcRenderer.invoke("browser:state"),
  setProxy: (settings) => ipcRenderer.invoke("network:set-proxy", settings),
  importWireGuard: () => ipcRenderer.invoke("wireguard:import"),
  connectWireGuard: () => ipcRenderer.invoke("wireguard:connect"),
  disconnectWireGuard: () => ipcRenderer.invoke("wireguard:disconnect"),
  onState: (callback) => {
    const listener = (_event, state) => callback(state);
    ipcRenderer.on("browser:state", listener);
    return () => ipcRenderer.removeListener("browser:state", listener);
  },
  onShortcut: (callback) => {
    const listener = (_event, shortcut) => callback(shortcut);
    ipcRenderer.on("browser:shortcut", listener);
    return () => ipcRenderer.removeListener("browser:shortcut", listener);
  },
  onFindResult: (callback) => {
    const listener = (_event, result) => callback(result);
    ipcRenderer.on("browser:find-result", listener);
    return () => ipcRenderer.removeListener("browser:find-result", listener);
  },
  onDownload: (callback) => {
    const listener = (_event, progress) => callback(progress);
    ipcRenderer.on("browser:download", listener);
    return () => ipcRenderer.removeListener("browser:download", listener);
  }
});
