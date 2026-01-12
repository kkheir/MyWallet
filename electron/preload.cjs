const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('mywallet', {
  getProjects: () => ipcRenderer.invoke('store:get'),
  setProjects: (projects) => ipcRenderer.invoke('store:set', projects),
})
