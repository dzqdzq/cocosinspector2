const { ipcRenderer } = require('electron');
global.sendGameState = (arg) => {
  ipcRenderer.sendToHost('gameState', arg);
};
global.locateNode = (arg) => {
  ipcRenderer.sendToHost('locateNode', arg);
};
global.registerHeaderUrls = (arg) => {
  return ipcRenderer.sendSync('registerHeaderUrls', arg);
};
global.setReqHeader = (headerName, headerValue) => {
  return ipcRenderer.sendSync('setReqHeader', headerName, headerValue);
};
global.switchFast3G = () => {
  ipcRenderer.sendToHost('switchFast3G');
};
global.switchSlow3G = () => {
  ipcRenderer.sendToHost('switchSlow3G');
};
global.switchOffline = () => {
  ipcRenderer.sendToHost('switchOffline');
};
global.switchOnline = () => {
  ipcRenderer.sendToHost('switchOnline');
};
global.sendLog = (arg) => {
  ipcRenderer.sendToHost('consoleLog', arg);
};
global.sendError = (arg) => {
  ipcRenderer.sendToHost('consoleError', arg);
};
global.sendWarn = (arg) => {
  ipcRenderer.sendToHost('consoleWarn', arg);
};
global.sendTree = (arg) => {
  ipcRenderer.sendToHost('updateTree', arg);
};
global.showNodeDetail = (arg) => {
  ipcRenderer.sendToHost('showNodeDetail', arg);
};
global.canUpdateTree = () => {
  ipcRenderer.sendToHost('canUpdateTree', true);
};
global.prompt = function (message, defaultValue) {
  return ipcRenderer.sendSync('cocos_inspector:prompt', message, defaultValue);
};
