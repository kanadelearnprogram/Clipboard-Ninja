const { app, BrowserWindow, clipboard, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;
let tray = null;
let clipboardHistory = [];
let lastClipboardContent = '';
let clipboardCheckInterval = null;

const DATA_FILE = path.join(app.getPath('userData'), 'clipboard-history.json');
const MAX_RECORDS = 100;

function loadHistory() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const data = fs.readFileSync(DATA_FILE, 'utf-8');
            clipboardHistory = JSON.parse(data);
        }
    } catch (error) {
        console.error('Failed to load history:', error);
        clipboardHistory = [];
    }
}

function saveHistory() {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(clipboardHistory), 'utf-8');
    } catch (error) {
        console.error('Failed to save history:', error);
    }
}

function addToHistory(text) {
    if (!text || text.trim() === '') return;
    
    const existingIndex = clipboardHistory.findIndex(item => item.content === text);
    if (existingIndex !== -1) {
        clipboardHistory.splice(existingIndex, 1);
    }
    
    const newRecord = {
        content: text,
        timestamp: Date.now()
    };
    
    clipboardHistory.unshift(newRecord);
    
    if (clipboardHistory.length > MAX_RECORDS) {
        clipboardHistory = clipboardHistory.slice(0, MAX_RECORDS);
    }
    
    saveHistory();
    
    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('clipboard-update', clipboardHistory);
    }
}

function deleteFromHistory(text) {
    clipboardHistory = clipboardHistory.filter(item => item.content !== text);
    saveHistory();
    
    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('clipboard-update', clipboardHistory);
    }
}

function startClipboardMonitor() {
    lastClipboardContent = clipboard.readText();
    
    clipboardCheckInterval = setInterval(() => {
        const currentContent = clipboard.readText();
        
        if (currentContent && currentContent !== lastClipboardContent) {
            lastClipboardContent = currentContent;
            addToHistory(currentContent);
        }
    }, 500);
}

function createTray() {
    const iconPath = path.join(__dirname, 'icon.png');
    let trayIcon;
    
    if (fs.existsSync(iconPath)) {
        trayIcon = nativeImage.createFromPath(iconPath);
    } else {
        trayIcon = nativeImage.createEmpty();
    }
    
    tray = new Tray(trayIcon);
    
    const contextMenu = Menu.buildFromTemplate([
        {
            label: '显示窗口',
            click: () => {
                if (mainWindow) {
                    mainWindow.show();
                    mainWindow.focus();
                }
            }
        },
        { type: 'separator' },
        {
            label: '退出',
            click: () => {
                app.isQuitting = true;
                app.quit();
            }
        }
    ]);
    
    tray.setToolTip('Clipboard Ninja');
    tray.setContextMenu(contextMenu);
    
    tray.on('click', () => {
        if (mainWindow) {
            if (mainWindow.isVisible()) {
                mainWindow.hide();
            } else {
                mainWindow.show();
                mainWindow.focus();
            }
        }
    });
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 400,
        height: 600,
        minWidth: 300,
        minHeight: 400,
        frame: false,
        transparent: false,
        backgroundColor: '#0f0f1a',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        },
        icon: path.join(__dirname, 'icon.png'),
        show: false
    });
    
    mainWindow.loadFile('index.html');
    
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });
    
    mainWindow.on('close', (event) => {
        if (!app.isQuitting) {
            event.preventDefault();
            mainWindow.hide();
        }
    });
    
    mainWindow.on('minimize', () => {
        mainWindow.webContents.send('window-minimized');
    });
    
    mainWindow.on('restore', () => {
        mainWindow.webContents.send('window-restored');
    });
}

app.whenReady().then(() => {
    loadHistory();
    createWindow();
    createTray();
    startClipboardMonitor();
    
    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('before-quit', () => {
    if (clipboardCheckInterval) {
        clearInterval(clipboardCheckInterval);
    }
});

ipcMain.handle('get-clipboard-history', () => {
    return clipboardHistory;
});

ipcMain.handle('copy-to-clipboard', (event, text) => {
    clipboard.writeText(text);
    lastClipboardContent = text;
    return true;
});

ipcMain.handle('clear-history', () => {
    clipboardHistory = [];
    saveHistory();
    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('clipboard-update', clipboardHistory);
    }
    return true;
});

ipcMain.handle('delete-item', (event, text) => {
    deleteFromHistory(text);
    return true;
});

ipcMain.handle('minimize-window', () => {
    if (mainWindow) {
        mainWindow.minimize();
    }
    return true;
});

ipcMain.handle('close-window', () => {
    if (mainWindow) {
        mainWindow.hide();
    }
    return true;
});
