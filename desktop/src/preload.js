const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('helixChronos', {
  chooseOutput: () => ipcRenderer.invoke('chronos:choose-output'),
  run: options => ipcRenderer.invoke('chronos:run', options),
  cancel: () => ipcRenderer.invoke('chronos:cancel'),
  onEvent: callback => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on('chronos:event', listener);
    return () => ipcRenderer.removeListener('chronos:event', listener);
  }
});
