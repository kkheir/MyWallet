const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('mywallet', {
  getProjects: () => ipcRenderer.invoke('store:get'),
  setProjects: (projects) => ipcRenderer.invoke('store:set', projects),
  getLang: () => ipcRenderer.invoke('store:getLang'),
  setLang: (lang) => ipcRenderer.invoke('store:setLang', lang),
  minimize: () => ipcRenderer.invoke('window:minimize'),
  close: () => ipcRenderer.invoke('window:close'),
})
