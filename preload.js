const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("zeroBrowser", {
  navigate: (value) => ipcRenderer.invoke("browser:navigate", value),
  newTab: (url) => ipcRenderer.invoke("browser:new-tab", url),
  selectTab: (id) => ipcRenderer.invoke("browser:select-tab", id),
  closeTab: (id) => ipcRenderer.invoke("browser:close-tab", id),
  back: () => ipcRenderer.invoke("browser:back"),
  forward: () => ipcRenderer.invoke("browser:forward"),
  reload: () => ipcRenderer.invoke("browser:reload"),
  home: () => ipcRenderer.invoke("browser:home"),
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
  onDownload: (callback) => {
    const listener = (_event, progress) => callback(progress);
    ipcRenderer.on("browser:download", listener);
    return () => ipcRenderer.removeListener("browser:download", listener);
  }
});
