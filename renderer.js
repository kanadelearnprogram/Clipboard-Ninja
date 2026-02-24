const appContainer = document.getElementById('appContainer');
const historyList = document.getElementById('historyList');
const recordCount = document.getElementById('recordCount');
const clearAllBtn = document.getElementById('clearAllBtn');
const searchInput = document.getElementById('searchInput');
const searchWrapper = document.getElementById('searchWrapper');
const toast = document.getElementById('toast');
const confirmDialog = document.getElementById('confirmDialog');
const cancelClear = document.getElementById('cancelClear');
const confirmClear = document.getElementById('confirmClear');
const minimizeBtn = document.getElementById('minimizeBtn');
const closeBtn = document.getElementById('closeBtn');

let clipboardHistory = [];
let filteredHistory = [];
let searchQuery = '';

function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) {
        return `${days} 天前`;
    } else if (hours > 0) {
        return `${hours} 小时前`;
    } else if (minutes > 0) {
        return `${minutes} 分钟前`;
    } else if (seconds > 10) {
        return `${seconds} 秒前`;
    } else {
        return '刚刚';
    }
}

function truncateContent(content, maxLength = 80) {
    if (content.length <= maxLength) {
        return escapeHtml(content);
    }
    return escapeHtml(content.substring(0, maxLength));
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function filterHistory() {
    if (!searchQuery.trim()) {
        filteredHistory = [...clipboardHistory];
    } else {
        const query = searchQuery.toLowerCase();
        filteredHistory = clipboardHistory.filter(item => 
            item.content.toLowerCase().includes(query)
        );
    }
    renderHistory();
}

function renderHistory() {
    if (filteredHistory.length === 0) {
        historyList.innerHTML = `
            <div class="empty-state">
                <div class="ninja-animation">
                    <div class="ninja-icon">🥷</div>
                    <div class="clipboard-icon">📋</div>
                </div>
                <p>暂无剪贴板历史</p>
                <p>复制内容后将自动显示在这里</p>
            </div>
        `;
    } else {
        historyList.innerHTML = filteredHistory.map((item, index) => `
            <div class="history-item" data-index="${index}" tabindex="0">
                <div class="item-content">
                    <div class="history-content">${truncateContent(item.content)}</div>
                    <div class="item-actions">
                        <button class="action-btn copy" data-action="copy" title="复制">📋</button>
                        <button class="action-btn delete" data-action="delete" title="删除">🗑️</button>
                    </div>
                </div>
                <div class="history-time">${formatTime(item.timestamp)}</div>
            </div>
        `).join('');
        
        document.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', handleItemClick);
            item.addEventListener('keydown', handleItemKeydown);
            item.addEventListener('focus', () => item.classList.add('keyboard-focus'));
            item.addEventListener('blur', () => item.classList.remove('keyboard-focus'));
        });
        
        document.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', handleActionClick);
        });
    }
    
    recordCount.textContent = `${filteredHistory.length} 条记录`;
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 1500);
}

async function handleItemClick(event) {
    if (event.target.classList.contains('action-btn')) return;
    
    const index = parseInt(event.currentTarget.dataset.index);
    const content = filteredHistory[index].content;
    
    try {
        await window.electronAPI.copyToClipboard(content);
        
        const item = event.currentTarget;
        item.classList.add('copied');
        setTimeout(() => item.classList.remove('copied'), 600);
        
        showToast('已复制!');
        
        const originalIndex = clipboardHistory.findIndex(h => h.content === content);
        if (originalIndex > 0) {
            setTimeout(() => {
                const items = document.querySelectorAll('.history-item');
                if (items[originalIndex]) {
                    items[originalIndex].classList.add('highlighted');
                    setTimeout(() => items[originalIndex].classList.remove('highlighted'), 2000);
                }
            }, 800);
        }
    } catch (error) {
        console.error('Failed to copy:', error);
        showToast('复制失败');
    }
}

function handleItemKeydown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleItemClick(event);
    }
}

async function handleActionClick(event) {
    event.stopPropagation();
    const action = event.currentTarget.dataset.action;
    const item = event.currentTarget.closest('.history-item');
    const index = parseInt(item.dataset.index);
    const content = filteredHistory[index].content;
    
    if (action === 'copy') {
        try {
            await window.electronAPI.copyToClipboard(content);
            item.classList.add('copied');
            setTimeout(() => item.classList.remove('copied'), 600);
            showToast('已复制!');
        } catch (error) {
            console.error('Failed to copy:', error);
            showToast('复制失败');
        }
    } else if (action === 'delete') {
        item.classList.add('deleting');
        
        setTimeout(() => {
            const originalContent = filteredHistory[index].content;
            clipboardHistory = clipboardHistory.filter(h => h.content !== originalContent);
            window.electronAPI.deleteItem(originalContent);
            
            filteredHistory = filteredHistory.filter((_, i) => i !== index);
            renderHistory();
            
            showToast('已删除');
        }, 400);
    }
}

async function loadHistory() {
    try {
        clipboardHistory = await window.electronAPI.getClipboardHistory();
        filteredHistory = [...clipboardHistory];
        renderHistory();
    } catch (error) {
        console.error('Failed to load history:', error);
    }
}

function showConfirmDialog() {
    if (filteredHistory.length === 0) return;
    confirmDialog.classList.add('show');
}

function hideConfirmDialog() {
    confirmDialog.classList.remove('show');
}

async function clearAllHistory() {
    hideConfirmDialog();
    
    const items = document.querySelectorAll('.history-item');
    items.forEach((item, index) => {
        item.style.animationDelay = `${index * 0.05}s`;
        item.classList.add('deleting');
    });
    
    setTimeout(() => {
        clipboardHistory = [];
        filteredHistory = [];
        window.electronAPI.clearHistory();
        renderHistory();
        showToast('已清空');
    }, items.length * 50 + 400);
}

searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    filterHistory();
});

searchInput.addEventListener('focus', () => {
    searchWrapper.classList.add('focused');
});

searchInput.addEventListener('blur', () => {
    searchWrapper.classList.remove('focused');
});

clearAllBtn.addEventListener('click', showConfirmDialog);
cancelClear.addEventListener('click', hideConfirmDialog);
confirmClear.addEventListener('click', clearAllHistory);

confirmDialog.addEventListener('click', (e) => {
    if (e.target === confirmDialog) {
        hideConfirmDialog();
    }
});

window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && confirmDialog.classList.contains('show')) {
        hideConfirmDialog();
    }
});

window.electronAPI.onClipboardUpdate((history) => {
    clipboardHistory = history;
    filterHistory();
});

if (minimizeBtn) {
    minimizeBtn.addEventListener('click', () => {
        window.electronAPI.minimizeWindow();
    });
}

if (closeBtn) {
    closeBtn.addEventListener('click', () => {
        window.electronAPI.closeWindow();
    });
}

document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        appContainer.classList.remove('focused');
    } else {
        appContainer.classList.add('focused');
    }
});

window.addEventListener('blur', () => {
    appContainer.classList.remove('focused');
});

window.addEventListener('focus', () => {
    appContainer.classList.add('focused');
});

let scrollTimeout;
historyList.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    historyList.style.transition = 'filter 0.1s ease';
    historyList.style.filter = 'blur(2px)';
    
    scrollTimeout = setTimeout(() => {
        historyList.style.filter = 'blur(0)';
    }, 150);
});

if (window.electronAPI.onWindowMinimized) {
    window.electronAPI.onWindowMinimized(() => {
        appContainer.classList.add('window-minimizing');
    });
}

if (window.electronAPI.onWindowRestored) {
    window.electronAPI.onWindowRestored(() => {
        appContainer.classList.remove('window-minimizing');
        appContainer.classList.add('window-restoring');
        setTimeout(() => {
            appContainer.classList.remove('window-restoring');
        }, 400);
    });
}

appContainer.classList.add('focused');

loadHistory();
