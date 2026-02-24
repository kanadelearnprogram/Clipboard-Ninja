const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    getClipboardHistory: () => ipcRenderer.invoke('get-clipboard-history'),
    copyToClipboard: (text) => ipcRenderer.invoke('copy-to-clipboard', text),
    clearHistory: () => ipcRenderer.invoke('clear-history'),
    deleteItem: (text) => ipcRenderer.invoke('delete-item', text),
    minimizeWindow: () => ipcRenderer.invoke('minimize-window'),
    closeWindow: () => ipcRenderer.invoke('close-window'),
    onClipboardUpdate: (callback) => {
        ipcRenderer.on('clipboard-update', (event, history) => callback(history));
    },
    onWindowMinimized: (callback) => {
        ipcRenderer.on('window-minimized', () => callback());
    },
    onWindowRestored: (callback) => {
        ipcRenderer.on('window-restored', () => callback());
    }
});
