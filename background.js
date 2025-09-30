let attachedTabId = null;
let recording = false;
let urlFilter = "";
let responses = []; // {url, body, timeStamp, contentType}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'startDebugging') {
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (tabs.length === 0) {
        sendResponse({started: false, error: '找不到目前分頁'});
        return;
      }
      const tab = tabs[0];
      if (attachedTabId !== tab.id) {
        chrome.debugger.attach({tabId: tab.id}, "1.3", () => {
          if (chrome.runtime.lastError) {
            console.error('Debugger attach error:', chrome.runtime.lastError);
            sendResponse({started: false, error: chrome.runtime.lastError.message});
            return;
          }
          chrome.debugger.sendCommand({tabId: tab.id}, "Network.enable", {}, () => {
            if (chrome.runtime.lastError) {
              console.error('Network enable error:', chrome.runtime.lastError);
              sendResponse({started: false, error: chrome.runtime.lastError.message});
              return;
            }
            attachedTabId = tab.id;
            recording = true;
            console.log('Network debugging started for tab:', tab.id);
            sendResponse({started: true});
          });
        });
      } else {
        recording = true;
        sendResponse({started: true});
      }
    });
    return true; // async response
  }
  if (message.action === 'stopDebugging') {
    if (attachedTabId !== null) {
      chrome.debugger.detach({tabId: attachedTabId}, () => {
        attachedTabId = null;
        recording = false;
        sendResponse({stopped: true});
      });
      return true;
    } else {
      recording = false;
      sendResponse({stopped: true});
    }
  }
  if (message.action === 'setUrlFilter') {
    urlFilter = message.value || "";
    sendResponse({urlFilter});
  }
  if (message.action === 'getUrlFilter') {
    sendResponse({urlFilter});
  }
  if (message.action === 'getRecording') {
    sendResponse({recording});
  }
  if (message.action === 'getResponses') {
    sendResponse({responses});
  }
  if (message.action === 'clearResponses') {
    responses = [];
    sendResponse({});
  }
});

chrome.debugger.onEvent.addListener((source, method, params) => {
  if (!recording) return;
  
  if (method === "Network.responseReceived") {
    const {tabId} = source;
    if (attachedTabId !== tabId) return;

    const {requestId, response} = params;
    const url = response.url;
    const contentType = response.mimeType || "";

    // 過濾 URL 關鍵字
    if (urlFilter && !url.includes(urlFilter)) return;

    // 只記錄 JSON response
    if (!contentType.includes("application/json")) return;

    // 取 response body
    chrome.debugger.sendCommand(
      {tabId: tabId},
      "Network.getResponseBody",
      {requestId},
      (bodyObj) => {
        if (chrome.runtime.lastError) {
          return;
        }
        
        if (bodyObj && bodyObj.body) {
          let bodyText = bodyObj.body;
          // 若 response 是 base64（通常為非 text），需 decode
          if (bodyObj.base64Encoded) {
            try {
              bodyText = atob(bodyText);
            } catch (e) {
              return;
            }
          }
          
          // 嘗試 parse JSON
          let jsonObj = null;
          try {
            jsonObj = JSON.parse(bodyText);
          } catch (e) {
            return; // 如果不是有效的 JSON，跳過
          }
          
          const timestamp = Date.now();
          responses.push({
            url,
            body: jsonObj,
            timeStamp: timestamp,
            contentType,
            status: response.status
          });
        }
      }
    );
  }
});

chrome.runtime.onSuspend.addListener(() => {
  if (attachedTabId !== null) {
    chrome.debugger.detach({tabId: attachedTabId});
    attachedTabId = null;
    recording = false;
  }
});