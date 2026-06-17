const {
  Tray,
  BrowserWindow,
  nativeImage,
  shell,
  dialog,
  remote,
  ipcMain,
  session,
  Menu,
  MenuItem,
  clipboard,
} = require("electron");
const path = require("path");
const pcs = require("process");
const { name, version } = require("./package.json");
const fs = require("fs");
const folder = "";
const dts = true;
let win;
let tray = null;
let mode = 0;
let unloaded = false;
let _configPath = path.join(__dirname, "config.json");
let __parentConfig = path.join(
  __dirname.replace("/main.asar", ""),
  "../cocos-inspector-config.json",
);
function readConfig() {
  let configJson = "";
  if (fs.existsSync(__parentConfig)) {
    configJson = fs.readFileSync(__parentConfig, {
      encoding: "utf-8",
    });
  } else {
    configJson = fs.readFileSync(_configPath, {
      encoding: "utf-8",
    });
  }
  return JSON.parse(configJson);
}
let config = readConfig();
let disableWebSec = Boolean(config.disableWebSec);
let dw = 0;
let dh = 0;
function changeDWH() {
  dw = config.simpleMode
    ? config.isPortrait
      ? config.size[0]
      : config.size[1]
    : 878;
  dh = config.simpleMode
    ? (config.isPortrait ? config.size[1] : config.size[0]) + 51
    : 600;
}
changeDWH();
const customHeaders = {};
let lastErrors = [];
module.exports = {
  async load() {
    ipcMain.on(`${name}:openAssetManager`, this.openAssetManager.bind(this));
    ipcMain.on(`${name}:openTS`, this.openTS.bind(this));
    ipcMain.on(`${name}:savePrefab`, this.savePrefab.bind(this));
    ipcMain.on(`${name}:focusNode`, this.focusNode.bind(this));
    ipcMain.on(`${name}:focusAsset`, this.focusAsset.bind(this));
    ipcMain.on(`${name}:updateConfig`, this.updateConfig.bind(this));
    ipcMain.on(`${name}:prompt`, this.prompt.bind(this));
    ipcMain.on("registerHeaderUrls", this.registerHeaderUrls.bind(this));
    ipcMain.on("setReqHeader", this.setHeader.bind(this));
    ipcMain.on(`${name}:saveError`, this.saveError.bind(this));
  },
  unload() {
    unloaded = true;
    ipcMain.removeAllListeners(`${name}:openAssetManager`);
    ipcMain.removeAllListeners(`${name}:openTS`);
    ipcMain.removeAllListeners(`${name}:focusNode`);
    ipcMain.removeAllListeners(`${name}:savePrefab`);
    ipcMain.removeAllListeners(`${name}:focusAsset`);
    ipcMain.removeAllListeners(`${name}:updateConfig`);
    ipcMain.removeAllListeners(`${name}:prompt`);
    ipcMain.removeAllListeners("registerHeaderUrls");
    ipcMain.removeAllListeners("setReqHeader");
    ipcMain.removeAllListeners(`${name}:saveError`);
  },
  saveError(event, arg2) {
    lastErrors.push(arg2);
    if (lastErrors.length > 3) {
      lastErrors.splice(0, 1);
    }
  },
  prompt(event, title, defaultValue) {
    try {
      const promptWindow = new BrowserWindow({
        parent: win,
        modal: true,
        frame: false,
        width: 300,
        height: 200,
        backgroundColor: "#2e2c29",
        webPreferences: {
          nodeIntegration: true,
          contextIsolation: false,
          devTools: dts,
        },
      });
      ipcMain.once(`${name}:confirmValue`, (confirmEvent, arg2) => {
        event.returnValue = arg2;
      });
      const htmlContent = `
    <script>
      var { ipcRenderer } = require('electron')
      function cancel(){
        ipcRenderer.send('${name}:confirmValue', null)
        window.close()
      }
      function confirmValue(){
        try{
          const v = document.querySelector("#input")
          ipcRenderer.send('${name}:confirmValue', v.value)
          window.close()
        }catch(e){
          window.close()
        }
      }
    </script>
    <div style="color:rgb(189, 189, 189);">
        <b>${decodeURIComponent(title)}</b>
        <br>
        <input id="input" type="text" value="${defaultValue ? defaultValue : ""}" />
        <hr>
        <button onclick="cancel()">取消</button>
        <!-- <button onclick="confirmValue()">确认</button> -->
        <input type="submit" onclick="confirmValue()"  value="确认" />
    </div>`;
      promptWindow.loadURL(`data:text/html;charset=UTF-8,${encodeURIComponent(htmlContent)}`);
    } catch (err) {
      Editor.error(err);
    }
  },
  savePrefab(event, arg2) {
    Editor.Scene.callSceneScript(
      name,
      "save-prefab-from-changes",
      arg2,
      (arg) => {
        console.log("save - prefab - from - changes callback");
      },
    );
  },
  async openAssetManager() {
    try {
      let assetsManagerPath = Editor.Package.packagePath("assets-manager");
      if (!assetsManagerPath) {
        let dialogResult = dialog.showMessageBoxSync({
          message: "[Assets Manager]扩展不存在，是否去Cocos商店下载?",
          buttons: ["取消", "前往CocosStore"],
          cancelId: 0,
          defaultId: 1,
        });
        if (dialogResult == 0) {
          return;
        } else {
          shell.openExternal("https://store.cocos.com/app/detail/6487");
        }
      } else {
        let processId = await win.webContents.executeJavaScript("wc.getProcessId()");
        Editor.Ipc.sendToMain("assets-manager:open", processId);
      }
    } catch (err) {
      Editor.error(err);
    }
  },
  openTS(event, arg2) {
    try {
      let decompressedUuid = Editor.Utils.UuidUtils.decompressUuid(arg2);
      if (decompressedUuid) {
        Editor.Ipc.sendToMain("assets:open-text-file", decompressedUuid);
      }
    } catch (err) {
      Editor.error(err);
    }
  },
  focusNode(event, arg2) {
    Editor.Selection.select("node", arg2);
  },
  focusAsset(event, arg2) {
    Editor.Ipc.sendToAll("assets:hint", arg2);
    Editor.Selection.select("asset", arg2);
  },
  updateConfig(event, arg2) {
    config = arg2;
  },
  registerHeaderUrls(event, urls) {
    const urlFilter = {
      urls,
    };
    session.defaultSession.webRequest.onBeforeSendHeaders(
      urlFilter,
      (requestDetails, arg22) => {
        try {
          let urlHeaders = customHeaders[requestDetails.url];
          for (let headerName in urlHeaders) {
            requestDetails.requestHeaders[headerName] = urlHeaders[headerName];
          }
          arg22({
            requestHeaders: requestDetails.requestHeaders,
          });
        } catch (err) {
          Editor.error(err);
          err.returnValue = false;
        }
      },
    );
    event.returnValue = true;
  },
  setHeader(event, url, headers) {
    customHeaders[url] = headers;
    event.returnValue = true;
  },
  showWindow() {
    if (win) {
      win.show();
      win.webContents.executeJavaScript(`v.switchMode(${mode})`);
      return;
    }
    let webPreferences = {
      useContentSize: true,
      enablePreferredSizeMode: false,
      preferredSizeMode: false,
      webviewTag: true,
      nodeIntegration: true,
      enableRemoteModule: true,
      sandbox: false,
      devTools: dts,
      contextIsolation: false,
      webSecurity: !disableWebSec,
      resizable: !config.simpleMode,
      minimizable: !config.simpleMode,
      maximizable: !config.simpleMode,
      preload: path.join(__dirname, `${folder}mainPreload.js`),
    };
    let windowOptions = {
      width: dw,
      height: dh,
      title: `Cocos Inspector v${version}`,
      backgroundColor: config.glass ? null : "#2e2c29",
      webPreferences: webPreferences,
    };
    let editorWindow = new Editor.Window("Cocos Inspector", windowOptions);
    win = editorWindow.nativeWin;
    if (win.webContents) {
      win.webContents.insertCSS = (...cssArgs) => {};
    }
    try {
      win.setMenu(null);
      win.setMenuBarVisibility(false);
      win.setMenuBarVisibility = win.setMenu = (arg) => {};
    } catch (err) {}
    win.on("resize", () => {
      try {
        win.webContents
          .executeJavaScript("setting.configDataForMain")
          .then((arg) => {
            if (arg) {
              config = arg;
            }
            changeDWH();
            if (config.simpleMode && win.webContents) {
              let contentSize = win.getContentSize();
              if ((dw != contentSize[0], dh != contentSize[1])) {
                win.setContentSize(dw, dh);
                if (dts) {
                  Editor.warn("fixed content size");
                }
              }
            }
          });
      } catch (err) {
        Editor.error(err);
      }
    });
    win.on("ready-to-show", () => {
      win.show();
    });
    win.on("closed", () => {
      win.destroy();
      win = null;
      if (tray) {
        tray.destroy();
      }
      tray = null;
    });
    let indexFile = `${folder}index_low_electron.html`;
    if (process.versions.electron.split(".")[0] >= 5) {
      indexFile = `${folder}index.html`;
    }
    let loadUrl = path.join(
      __dirname,
      `${indexFile}?port=${Editor.PreviewServer.previewPort}&mode=${mode}`,
    );
    loadUrl += `&ccc_version=${Editor.App.version}`;
    win.loadURL(`file://${loadUrl}`);
  },
  tryShowWindow(arg) {
    try {
      let trayIcon = nativeImage.createFromPath(path.join(__dirname, "./static/images/icon.png"));
      trayIcon = trayIcon.resize({
        width: 16,
        height: 16,
      });
      if (tray) {
        tray.setImage(trayIcon);
      }
      if (!tray) {
        tray = new Tray(trayIcon);
        tray.on("click", () => {
          win.show();
        });
        let contextMenu = new Menu();
        contextMenu.append(
          new MenuItem({
            label: "复制最近错误",
            click() {
              clipboard.writeText(lastErrors.join("\n______\n"));
            },
          }),
        );
        if (dts) {
          contextMenu.append(
            new MenuItem({
              label: "打开开发者工具",
              click() {
                if (win) {
                  win.webContents.openDevTools();
                }
              },
            }),
          );
        }
        tray.setContextMenu(contextMenu);
      } else {
        if (dts) {
          Editor.warn("has tray already!");
        }
      }
    } catch (err) {
      if (dts) {
        Editor.error(err);
      }
    }
    mode = arg;
    try {
      this.showWindow();
    } catch (err) {
      Editor.error(err);
    }
  },
  messages: {
    previewMode() {
      if (unloaded) {
        return;
      }
      this.tryShowWindow(0);
    },
    buildMode() {
      if (unloaded) {
        return;
      }
      this.tryShowWindow(1);
    },
    openCustomPage() {
      if (unloaded) {
        return;
      }
      this.tryShowWindow(2);
    },
    refresh() {
      if (win && win.webContents) {
        win.webContents.executeJavaScript("if(window['v']||v)v.refresh()");
      }
    },
  },
};
