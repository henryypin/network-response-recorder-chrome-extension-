let recording = false;

const recordBtn = document.getElementById('recordBtn');
const exportBtn = document.getElementById('exportBtn');
const clearBtn = document.getElementById('clearBtn');
const status = document.getElementById('status');
const urlFilterInput = document.getElementById('urlFilter');

// 初始化
window.onload = function() {
  chrome.runtime.sendMessage({action: 'getUrlFilter'}, (response) => {
    urlFilterInput.value = response.urlFilter || "";
  });
  chrome.runtime.sendMessage({action: 'getResponses'}, (response) => {
    if (response.responses && response.responses.length > 0) {
      exportBtn.disabled = false;
      status.textContent = `已記錄 ${response.responses.length} 筆 JSON 回應`;
    } else {
      exportBtn.disabled = true;
      status.textContent = '尚未記錄';
    }
  });
  chrome.runtime.sendMessage({action: 'getRecording'}, (response) => {
    recording = response.recording;
    recordBtn.textContent = recording ? '停止記錄' : '開始記錄';
    status.textContent = recording ? '正在記錄...' : status.textContent;
  });
};

// 記錄開始/停止
recordBtn.onclick = function() {
  if (!recording) {
    chrome.runtime.sendMessage({action: 'startDebugging'}, (response) => {
      if (response && response.started) {
        recording = true;
        recordBtn.textContent = '停止記錄';
        status.textContent = '正在記錄...';
      } else {
        status.textContent = `啟動失敗: ${response?.error || '未知錯誤'}`;
      }
    });
  } else {
    chrome.runtime.sendMessage({action: 'stopDebugging'}, (response) => {
      recording = false;
      recordBtn.textContent = '開始記錄';
      status.textContent = '尚未記錄';
    });
  }
};

// URL 過濾
urlFilterInput.onchange = function() {
  chrome.runtime.sendMessage({action: 'setUrlFilter', value: urlFilterInput.value});
};

// 匯出 JSON - 每個回應分別匯出成獨立檔案
exportBtn.onclick = function() {
  chrome.runtime.sendMessage({action: 'getResponses'}, (response) => {
    if (response.responses && response.responses.length > 0) {
      // 逐一匯出每個 JSON 回應
      response.responses.forEach((item, index) => {
        const dataStr = JSON.stringify(item.body, null, 2);
        const blob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        
        // 使用 timestamp 作為檔案名稱
        const filename = `${item.timeStamp}.json`;
        
        // 創建下載連結
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        
        // 延遲點擊以避免瀏覽器同時下載限制
        setTimeout(() => {
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }, index * 200); // 每個檔案間隔 200ms
      });
      
      status.textContent = `正在匯出 ${response.responses.length} 個檔案...`;
    }
  });
};

// 定時更新狀態
function updateStatus() {
  chrome.runtime.sendMessage({action: 'getResponses'}, (response) => {
    if (response.responses && response.responses.length > 0) {
      exportBtn.disabled = false;
      if (recording) {
        status.textContent = `正在記錄... (已記錄 ${response.responses.length} 筆 JSON)`;
      } else {
        status.textContent = `已記錄 ${response.responses.length} 筆 JSON 回應`;
      }
    } else {
      exportBtn.disabled = true;
      if (recording) {
        status.textContent = '正在記錄... (尚無記錄)';
      } else {
        status.textContent = '尚未記錄';
      }
    }
  });
}

// 每秒更新一次狀態
setInterval(updateStatus, 1000);

// 清除記錄
clearBtn.onclick = function() {
  chrome.runtime.sendMessage({action: 'clearResponses'}, () => {
    exportBtn.disabled = true;
    updateStatus();
  });
};