const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('yawBackup', {
  save: (text) => ipcRenderer.invoke('bk-save', text),
  info: () => ipcRenderer.invoke('bk-info')
});
