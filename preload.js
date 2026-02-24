const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    getClipboardHistory: () => ipcRenderer.invoke('get-clipboard-history'),
    copyToClipboard: (text) => ipcRenderer.invoke('copy-to-clipboard', text),
    clearHistory: () => ipcRenderer.invoke('clear-history'),
    onClipboardUpdate: (callback) => {
        ipcRenderer.on('clipboard-update', (event, history) => callback(history));
    }
});
