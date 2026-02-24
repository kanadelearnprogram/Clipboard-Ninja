const historyList = document.getElementById('historyList');
const recordCount = document.getElementById('recordCount');
const clearBtn = document.getElementById('clearBtn');
const toast = document.getElementById('toast');

let clipboardHistory = [];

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

function truncateContent(content, maxLength = 100) {
    if (content.length <= maxLength) {
        return content;
    }
    return content.substring(0, maxLength) + '...';
}

function renderHistory() {
    if (clipboardHistory.length === 0) {
        historyList.innerHTML = `
            <div class="empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p>暂无剪贴板历史</p>
                <p style="margin-top: 8px; font-size: 12px;">复制内容后将自动显示在这里</p>
            </div>
        `;
    } else {
        historyList.innerHTML = clipboardHistory.map((item, index) => `
            <div class="history-item" data-index="${index}" data-content="${escapeHtml(item.content)}">
                <div class="history-content">${escapeHtml(truncateContent(item.content))}</div>
                <div class="history-time">${formatTime(item.timestamp)}</div>
            </div>
        `).join('');
        
        document.querySelectorAll('.history-item').forEach(item => {
            item.addEventListener('click', handleItemClick);
        });
    }
    
    recordCount.textContent = `${clipboardHistory.length} 条记录`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 1500);
}

async function handleItemClick(event) {
    const index = parseInt(event.currentTarget.dataset.index);
    const content = clipboardHistory[index].content;
    
    try {
        await window.electronAPI.copyToClipboard(content);
        showToast('已复制!');
    } catch (error) {
        console.error('Failed to copy:', error);
        showToast('复制失败');
    }
}

async function loadHistory() {
    try {
        clipboardHistory = await window.electronAPI.getClipboardHistory();
        renderHistory();
    } catch (error) {
        console.error('Failed to load history:', error);
    }
}

async function clearHistory() {
    if (clipboardHistory.length === 0) return;
    
    const confirmed = confirm('确定要清空所有历史记录吗？');
    if (!confirmed) return;
    
    try {
        await window.electronAPI.clearHistory();
        clipboardHistory = [];
        renderHistory();
        showToast('已清空');
    } catch (error) {
        console.error('Failed to clear history:', error);
    }
}

window.electronAPI.onClipboardUpdate((history) => {
    clipboardHistory = history;
    renderHistory();
});

clearBtn.addEventListener('click', clearHistory);

loadHistory();
