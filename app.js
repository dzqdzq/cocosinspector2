const fs = require("fs");
const path = require("path");
const os = require("os");
const { remote, ipcRenderer, WebContents } = require("electron");
const { version, name } = require("./package.json");
window.addEventListener(
  "error",
  (event) => {
    let errorLines = [event.message, event.filename, `${event.lineno}:${event.colno}`];
    ipcRenderer.send(`${name}:saveError`, errorLines.join("\x0a"));
  },
  true,
);
window.addEventListener(
  "unhandledrejection",
  (rejectionEvent) => {
    ipcRenderer.send(`${name}:saveError`, rejectionEvent.reason);
  },
  true,
);
var str = fs.readFileSync(path.join(__dirname, "aa.js"), {
  encoding: "utf-8",
});
let dwStr = fs.readFileSync(path.join(__dirname, "dwPreload.js"), {
  encoding: "utf-8",
});
var wv;
var dwv;
var execV;
const highElectron = process.versions.electron.split(".")[0] >= 5;
function fixBreakPointActive() {
  try {
    return (
      ccc_version.localeCompare("2.4.5", undefined, {
        numeric: true,
      }) == 1
    );
  } catch (err) {
    return false;
  }
}
let a = location.search.slice(1).split("&");
let ccc_version = a[2].split("=")[1];
let lc = readConfig();
let defautlSettingData = {
  isMuted: false,
  showFps: true,
  logCount: 3,
  retinaEnable: true,
  autoUpdateTree: true,
  sliderWithInput: false,
  disableWebSec: false,
  displayAsFairyTree: false,
  hideFairyComContainer: false,
  syncNodeDetail: true,
  showZ: true,
  size: [320, 480],
  extraSizes: [],
  isPortrait: true,
  show: false,
  urlParams: "",
  customUrl: "",
  clearLogAfterRefresh: true,
  extensionFile: "",
  enableExtension: true,
  showDc: false,
  showZIndex: false,
  sortCompProperties: {},
  simpleMode: false,
  glass: false,
  showChildrenCount: false,
  openArrayLimit: 5,
  prefabFontSize: 1.15,
  spaceToPause: false,
  theme: "dark",
  httpProxyServer: "",
  proxyBypassRules: "",
  openHttpProxy: false,
  propertyAlignLeft: false,
  proxy: "unset",
};
if (lc) {
  Object.assign(defautlSettingData, lc);
}
let isWindows = os.type().includes("Windows");
let setting = new Vue({
  el: "#setting",
  data: defautlSettingData,
  watch: {
    httpProxyServer(newVal, oldVal) {
      this.setProxy();
    },
    openHttpProxy(newVal, oldVal) {
      this.setProxy();
    },
    proxyBypassRules(newVal, oldVal) {
      this.setProxy();
    },
    show(newVal, oldVal) {
      if (!newVal) {
        setTimeout(() => {
          v.syncBv();
        }, 500);
      } else {
        v.syncBv();
      }
    },
    theme(newVal, oldVal) {
      document.getElementById("themeCss").href = `static/css/${this.theme}.css`;
    },
    proxy(newVal, oldVal) {
      this.updateProxy();
    },
  },
  async created() {
    document.getElementById("themeCss").href = `static/css/${this.theme}.css`;
    this.show = false;
    if (
      this.enableExtension &&
      this.extensionFile &&
      this.extensionFile != ""
    ) {
      let fileContent = fs.readFileSync(this.extensionFile, {
        encoding: "utf-8",
      });
      let {
        menu: { node, component },
      } = JSON.parse(fileContent);
      await this.$nextTick();
      if (node && node.length > 0) {
        nodeMenu.append(
          new MenuItem({
            type: "separator",
          }),
        );
        node.forEach((item) => {
          nodeMenu.append(
            new MenuItem({
              label: item[0],
              click(menuItem) {
                execV.executeJavaScript(`${item[1]}(__nd['${menuId}'])`);
                v.pushNormalLog(
                  menuItem.label + ("成功!"),
                );
              },
            }),
          );
        });
      }
      if (component && component.length > 0) {
        comMenu.append(
          new MenuItem({
            type: "separator",
          }),
        );
        component.forEach((item) => {
          comMenu.append(
            new MenuItem({
              label: item[0],
              click(menuItem) {
                execV.executeJavaScript(
                  `${item[1]}(__getComp('${v.selectedNode}','${compId}'))`,
                );
                v.pushNormalLog(
                  menuItem.label + ("成功!"),
                );
              },
            }),
          );
        });
      }
    }
    this.updateProxy();
  },
  computed: {
    w() {
      if (this.isPortrait) {
        return this.size[0];
      }
      return this.size[1];
    },
    h() {
      if (this.isPortrait) {
        return this.size[1];
      }
      return this.size[0];
    },
    webviewStyle() {
      let currentWindow = remote.getCurrentWindow();
      if (currentWindow) {
        let windowWidth = this.w + 546;
        let windowHeight = this.h + 45;
        if (this.simpleMode) {
          windowWidth = this.w;
        } else {
          if (isWindows) {
            windowWidth += 18;
          }
        }
        if (this.simpleMode) {
          if (currentWindow.isMaximized()) {
            currentWindow.unmaximize();
          }
          if (currentWindow.isFullScreen()) {
            currentWindow.setFullScreen(false);
          }
          currentWindow.setMinimumSize(windowWidth, windowHeight);
          currentWindow.setMinimizable(false);
          currentWindow.setResizable(false);
          currentWindow.setMaximizable(false);
          currentWindow.setContentSize(windowWidth, windowHeight);
        } else {
          currentWindow.setMinimizable(true);
          currentWindow.setResizable(true);
          currentWindow.setMaximizable(true);
          currentWindow.setMinimumSize(windowWidth, windowHeight + (isWindows ? 45 : 37));
          let currentContentSize = currentWindow.getContentSize();
          currentWindow.setContentSize(
            Math.max(windowWidth, currentContentSize[0]),
            Math.max(windowHeight, currentContentSize[1]),
          );
        }
      }
      return `width:${this.w}px;height:${this.h}px;min-width:${this.w}px;min-height:${this.h}px`;
    },
    gamePanelStyle() {
      return `max-width:${this.w}px`;
    },
    gameBtnStyle() {
      return "";
    },
    tabStyle() {
      return "";
    },
    configDataForMain() {
      return {
        disableWebSec: this.disableWebSec,
        simpleMode: this.simpleMode,
        isPortrait: this.isPortrait,
        size: this.size,
        glass: this.glass,
      };
    },
  },
  methods: {
    toggleFps() {
      this.showFps = !this.showFps;
      execV.executeJavaScript(`__toggleFps(${this.showFps})`);
      this.saveToStorage("showFps");
    },
    toggleSnd() {
      let gameWebContents = wv.getWebContents
        ? wv.getWebContents()
        : remote.webContents.fromId(wv.getWebContentsId());
      this.isMuted = !this.isMuted;
      gameWebContents.setAudioMuted(this.isMuted);
      this.saveToStorage("isMuted");
    },
    updateProxy() {
      let currentWebContents = remote.getCurrentWebContents();
      if (currentWebContents) {
        const browserSession = currentWebContents.session;
        if (!browserSession) {
          return;
        }
        console.log(browserSession);
        if (browserSession.closeAllConnections) {
          browserSession.closeAllConnections();
        }
        if (this.proxy != "unset") {
          browserSession.setProxy({
            mode: this.proxy,
          });
        } else {
          try {
            browserSession.setProxy({});
          } catch (err) {
            console.error(err);
            browserSession.setProxy({}, () => {});
          }
        }
        if (browserSession.forceReloadProxyConfig) {
          browserSession.forceReloadProxyConfig();
        }
        console.log("validate proxy:", this.proxy);
      }
    },
    setProxy(closeConnections = true) {
      let browserSession = wc.session;
      if (!browserSession) {
        return;
      }
      console.log(browserSession);
      if (closeConnections && browserSession.closeAllConnections) {
        browserSession.closeAllConnections();
      }
      if (this.openHttpProxy && this.httpProxyServer) {
        browserSession.setProxy({
          mode: "fixed_servers",
          proxyRules: this.httpProxyServer,
          proxyBypassRules: this.proxyBypassRules,
        });
      } else {
        browserSession.setProxy({});
      }
      if (browserSession.forceReloadProxyConfig) {
        browserSession.forceReloadProxyConfig();
      }
    },
    showInputMenu() {
      v.showInputMenu();
    },
    togglePortrait() {
      this.isPortrait = !this.isPortrait;
      this.syncPortrait();
    },
    syncPortrait() {
      this.saveToStorage();
      this.$nextTick().then(() => {
        execV.executeJavaScript("setTimeout(__resizeCvn,100)");
      });
      v.showResolutionSelector = false;
      v.syncBv();
    },
    toggleSimpleMode() {
      this.simpleMode = !this.simpleMode;
      this.saveToStorage();
    },
    toggleSortComp(key) {
      this.sortCompProperties[key] = this.sortCompProperties[key] ? 0 : 1;
      this.saveToStorage("toggleSortComp");
    },
    toggleDc() {
      this.showDc = !this.showDc;
      execV.executeJavaScript("__toggleDC()");
      this.saveToStorage();
    },
    toggleChildrenCount() {
      this.showChildrenCount = !this.showChildrenCount;
      this.saveToStorage();
    },
    toggleZIndex() {
      this.showZIndex = !this.showZIndex;
      this.saveToStorage();
    },
    initMv(mvOptions = {}) {
      let injectScript = `__showFps=${this.showFps};__dc=${this.showDc};__autoUpdateTree=${this.autoUpdateTree};__syncNodeDetail=${this.syncNodeDetail};`;
      for (let optionKey in mvOptions) {
        const optionValue = mvOptions[optionKey];
        if (typeof optionValue === "string") {
          injectScript += `${optionKey}='${optionValue}';`;
        } else {
          injectScript += `${optionKey}=${optionValue};`;
        }
      }
      injectScript += `if(window["cc"]){
                let ort = cc.view.enableRetina;
                cc.view.enableRetina = function(b){ort.call(cc.view, ${this.retinaEnable})}
            };
            1`;
      execV.executeJavaScript(injectScript);
      return injectScript;
    },
    changeSetting() {
      try {
        if (this.autoUpdateTree && v && v.canUpdateTree) {
          v.forceUpdateTree();
        }
        if (!wv.isLoading()) {
          execV.executeJavaScript(
            `__autoUpdateTree=${this.autoUpdateTree};__syncNodeDetail=${this.syncNodeDetail};`,
          );
        }
      } catch (err) {}
    },
    saveToStorage(eventName) {
      this.changeSetting();
      saveConfig(this.$data);
      this.$emit(eventName || "settingSize_change");
      ipcRenderer.send(`${name}:updateConfig`, this.configDataForMain);
    },
    close() {
      this.show = false;
    },
  },
});
const { Menu, MenuItem, BrowserView } = remote;
let appMenu = new Menu();
appMenu.append(
  new MenuItem({
    id: "miniMode",
    type: "checkbox",
    checked: defautlSettingData.simpleMode,
    label: "迷你模式",
    click() {
      setting.toggleSimpleMode();
    },
  }),
);
appMenu.append(
  new MenuItem({
    type: "separator",
  }),
);
appMenu.append(
  new MenuItem({
    label: "切换横/竖屏",
    click() {
      setting.togglePortrait();
    },
  }),
);
appMenu.append(
  new MenuItem({
    label: "自定义分辨率",
    click() {
      v.showResolutionSelector = !v.showResolutionSelector;
    },
  }),
);
appMenu.append(
  new MenuItem({
    type: "separator",
  }),
);
appMenu.append(
  new MenuItem({
    label: "资源管理(外部插件)",
    click() {
      ipcRenderer.send(`${name}:openAssetManager`);
    },
  }),
);
appMenu.append(
  new MenuItem({
    label: "清除缓存",
    submenu: [
      new MenuItem({
        label: "清除Http缓存",
        click(menuItem) {
          if (wc) {
            let menuItem2 = wc.session;
            menuItem2.clearCache();
            v.pushNormalLog(
              menuItem.label + ("成功!"),
            );
          }
        },
      }),
      new MenuItem({
        label: "清除LocalStorage",
        click(menuItem) {
          if (wc) {
            let menuItem2 = wc.session;
            menuItem2.clearStorageData({
              storages: ["localstorage"],
            });
            v.pushNormalLog(
              menuItem.label + ("成功!"),
            );
          }
        },
      }),
      new MenuItem({
        label: "清除Cookies",
        click(menuItem) {
          if (wc) {
            let menuItem2 = wc.session;
            menuItem2.clearStorageData({
              storages: ["cookies"],
            });
            v.pushNormalLog(
              menuItem.label + ("成功!"),
            );
          }
        },
      }),
      new MenuItem({
        type: "separator",
      }),
      new MenuItem({
        label: "清除全部",
        click(menuItem) {
          if (wc) {
            let menuItem2 = wc.session;
            menuItem2.clearStorageData({
              storages: ["localstorage", "cookies"],
            });
            menuItem2.clearCache();
            v.pushNormalLog(
              menuItem.label + ("成功!"),
            );
          }
        },
      }),
    ],
  }),
);
appMenu.append(
  new MenuItem({
    label: "打开开发者工具",
    click() {
      if (setting.simpleMode) {
        setting.toggleSimpleMode();
      }
      v.openDevToolsTab();
    },
    accelerator: "CommandOrControl+P",
  }),
);
appMenu.append(
  new MenuItem({
    type: "separator",
  }),
);
appMenu.append(
  new MenuItem({
    label: "帮助",
    click() {
      v.showHelp();
    },
  }),
);
appMenu.append(
  new MenuItem({
    label: "设置",
    click() {
      v.showSetting();
    },
    accelerator: "CommandOrControl+,",
  }),
);
let debug = false;
const dt = false;
try {
  let awc = remote.getCurrentWindow().webContents;
  awc.on("devtools-opened", (event, devtoolsWebContents) => {
    if (!dt) {
      v.hide();
    }
  });
  debug = awc.getWebPreferences().devTools;
  if (debug && dt) {
    appMenu.append(
      new MenuItem({
        type: "separator",
      }),
    );
    appMenu.append(
      new MenuItem({
        label: "打开App开发者工具",
        click() {
          awc.openDevTools();
        },
      }),
    );
    appMenu.append(
      new MenuItem({
        label: "打开DevTools开发者工具",
        click() {
          dwc.openDevTools();
        },
      }),
    );
  }
} catch (err) {}
let menuId;
let menuNode;
let nodeMenu = new Menu();
nodeMenu.append(
  new MenuItem({
    label: "开启/关闭节点",
    click() {
      execV.executeJavaScript(`__toggleNode('${menuId}')`);
    },
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "克隆",
    click() {
      execV.executeJavaScript(`__duplicateNode('${menuId}')`);
    },
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "移除",
    click() {
      execV.executeJavaScript(`__removeNode('${menuId}')`);
    },
    icon: remote.nativeImage.createFromPath(`${__dirname}/static/images/delete.png`).resize({
      width: 16,
    }),
  }),
);
nodeMenu.append(
  new MenuItem({
    type: "separator",
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "复制uuid",
    click() {
      remote.clipboard.writeText(menuId);
    },
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "打印节点路径",
    click: async function () {
      let menuItem = await execV.executeJavaScript(`__printPath('${menuId}')`);
      v.pushNormalLog(menuItem);
    },
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "在全局变量中存储节点",
    click: async function () {
      let menuItem = await execV.executeJavaScript(
        `__storeInGlobal('${menuId}')`,
      );
      v.pushNormalLog(menuItem);
    },
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "锁定拖拽",
    click() {
      v.toggleDrag(menuId);
    },
  }),
);
nodeMenu.append(
  new MenuItem({
    type: "separator",
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "在此节点中搜索组件",
    click() {
      searchVm.n = menuNode;
    },
    icon: remote.nativeImage
      .createFromPath(
        remote.nativeTheme && remote.nativeTheme.shouldUseDarkColors
          ? `${__dirname}/static/images/search.png`
          : `${__dirname}/static/images/search_dark.png`,
      )
      .resize({
        width: 16,
      }),
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "开关此节点的自动更新",
    click() {
      execV.executeJavaScript(`__donotAutoUpdate('${menuId}')`);
    },
  }),
);
nodeMenu.append(
  new MenuItem({
    type: "separator",
  }),
);
nodeMenu.append(
  new MenuItem({
    id: "break",
    icon: remote.nativeImage.createFromPath(`${__dirname}/static/images/thunder.png`).resize({
      width: 16,
    }),
    label: "设定断点",
    submenu: [
      "position-changed",
      "rotation-changed",
      "scale-changed",
      "size-changed",
      "anchor-changed",
      "color-changed",
      "child-added",
      "child-removed",
      "child-reorder",
      "group-changed",
      "sibling-order-changed",
      "active-in-hierarchy-changed",
    ].map(
      (item) =>
        new MenuItem({
          label: item,
          click() {
            execV.executeJavaScript(`__setBreakPoint('${menuId}', '${item}')`);
          },
        }),
    ),
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "移除节点断点",
    click() {
      execV.executeJavaScript(`__removeBreakPoint('${menuId}')`);
    },
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "移除所有节点断点",
    click() {
      execV.executeJavaScript("__removeAllBreakPoint()");
    },
  }),
);
nodeMenu.append(
  new MenuItem({
    type: "separator",
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "在编辑器中选中节点/prefab资源",
    click: async function () {
      let menuItem = await execV.executeJavaScript(
        `__getPrefabUuid('${menuId}')`,
      );
      if (menuItem) {
        ipcRenderer.send(`${name}:focusAsset`, menuItem);
      } else {
        ipcRenderer.send(`${name}:focusNode`, menuId);
      }
    },
    icon: remote.nativeImage.createFromPath(`${__dirname}/static/images/locate.png`).resize({
      width: 16,
    }),
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "尝试保存prefab修改至项目资源文件",
    click: async function () {
      let menuItem = await execV.executeJavaScript(
        `__getPrefabChanges('${menuId}')`,
      );
      if (Object.keys(menuItem).length == 0) {
        remote.dialog.showMessageBoxSync({
          message: "没有任何修改",
        });
        return;
      } else {
        let menuItem2 = showPrefabSaveDialog();
        switch (menuItem2) {
          case 0:
            break;
          case 1:
            ipcRenderer.send(`${name}:savePrefab`, menuItem);
            break;
        }
      }
    },
    icon: remote.nativeImage.createFromPath(`${__dirname}/static/images/save.png`).resize({
      width: 16,
    }),
  }),
);
function showPrefabSaveDialog() {
  return remote.dialog.showMessageBoxSync({
    message:
      "确定要保存Prefab吗？\n\n此操作可能会破坏你的Prefab,\n\n请确定你的Prefab已经处于版本控制之中",
    buttons: ["取消", "保存"],
    type: "warning",
    cancelId: 0,
    defaultId: 1,
  });
}
let compId;
let compCid;
let compName;
let comMenu = new Menu();
comMenu.append(
  new MenuItem({
    label: "通过代码编辑器打开",
    click() {
      if (compCid.includes(".")) {
        v.pushWarnLog(`${compCid}不可以打开`);
        return;
      }
      ipcRenderer.send(`${name}:openTS`, compCid);
    },
    icon: remote.nativeImage.createFromPath(`${__dirname}/static/images/code.png`).resize({
      width: 16,
    }),
  }),
);
comMenu.append(
  new MenuItem({
    type: "separator",
  }),
);
comMenu.append(
  new MenuItem({
    label: "移除",
    click() {
      execV.executeJavaScript(`__removeComp('${v.selectedNode}','${compId}')`);
    },
    icon: remote.nativeImage.createFromPath(`${__dirname}/static/images/delete.png`).resize({
      width: 16,
    }),
  }),
);
comMenu.append(
  new MenuItem({
    label: "字段排序",
    click() {
      setting.toggleSortComp(compName);
    },
    icon: remote.nativeImage.createFromPath(`${__dirname}/static/images/sort.png`).resize({
      width: 16,
    }),
  }),
);
comMenu.append(
  new MenuItem({
    type: "separator",
  }),
);
comMenu.append(
  new MenuItem({
    label: "在全局变量中存储该组件实例",
    click: async function () {
      let menuItem = await execV.executeJavaScript(
        `__storeCompInGlobal('${v.selectedNode}','${compId}')`,
      );
      v.pushNormalLog(menuItem);
    },
  }),
);
comMenu.append(
  new MenuItem({
    label: "在场景中搜索同名组件",
    click() {
      searchVm.startSearch(compName.replaceAll("<", "").replaceAll(">", ""));
    },
  }),
);
let propertyNameN;
let proMenuN = new Menu();
proMenuN.append(
  new MenuItem({
    label: "复制访问代码",
    click: async function () {
      let menuItem = await execV.executeJavaScript(
        `__getPathByid('${v.selectedNode}')`,
      );
      let menuItem2 = `cc.find('${menuItem}').${propertyNameN} = `;
      remote.clipboard.writeText(menuItem2);
    },
  }),
);
let propertyName;
let proMenu = new Menu();
proMenu.append(
  new MenuItem({
    label: "复制访问代码",
    click: async function () {
      let menuItem = await execV.executeJavaScript(
        `__getPathByid('${v.selectedNode}')`,
      );
      if (compCid.startsWith("cc.")) {
        compName = compCid;
      }
      let menuItem2 = `cc.find('${menuItem}').getComponent('${compName}').${propertyName} = `;
      remote.clipboard.writeText(menuItem2);
    },
  }),
);
proMenu.append(
  new MenuItem({
    label: "复制访问代码2",
    click: async function () {
      if (compCid.startsWith("cc.")) {
        compName = compCid;
      }
      let menuItem = `cc.director.getScene().getComponentInChildren('${compName}').${propertyName} = `;
      remote.clipboard.writeText(menuItem);
    },
  }),
);
let treeMenu = new Menu();
treeMenu.append(
  new MenuItem({
    id: "showDc",
    type: "checkbox",
    checked: defautlSettingData.showDc,
    label: "开启DrawCall分析模式（beta)",
    click() {
      setting.toggleDc();
    },
  }),
);
treeMenu.append(
  new MenuItem({
    id: "showZIndex",
    type: "checkbox",
    checked: defautlSettingData.showZIndex,
    label: "显示zIndex",
    click() {
      setting.toggleZIndex();
    },
  }),
);
treeMenu.append(
  new MenuItem({
    id: "showChildrenCount",
    type: "checkbox",
    checked: defautlSettingData.showChildrenCount,
    label: "显示子节点数量",
    click() {
      setting.toggleChildrenCount();
    },
  }),
);
treeMenu.append(
  new MenuItem({
    type: "separator",
  }),
);
treeMenu.append(
  new MenuItem({
    label: "强制刷新一次节点树",
    click() {
      execV.executeJavaScript("__readyUpdateTree(true);");
    },
    icon: remote.nativeImage.createFromPath(`${__dirname}/static/images/refresh.png`).resize({
      width: 16,
    }),
  }),
);
let comSet = new Set([
  "node",
  "cid",
  "uuid",
  "name",
  "enabled",
  "isCC_COM",
  "packageItem",
  "__methods___",
  "__props__",
]);
let widgetSort = (nameA, nameB) =>
  nameB
    .split("")
    .reverse()
    .join("")
    .localeCompare(nameA.split("").reverse().join(""));
Vue.component("NodeComponent", {
  props: {
    com: Object,
  },
  data() {
    return {
      filterStr: "",
      sort: false,
    };
  },
  created() {
    let self = this;
    this.fupdate = () => {
      if (setting.sortCompProperties[self.comName] == undefined) {
        setting.sortCompProperties[self.comName] = self.sort = self.defaultSort;
      } else {
        self.sort = Boolean(setting.sortCompProperties[self.comName]);
      }
    };
    setting.$on("toggleSortComp", this.fupdate);
    this.fupdate();
  },
  beforeDestroy() {
    setting.$off("toggleSortComp", this.fupdate);
  },
  computed: {
    comName() {
      let componentName = this.com.name;
      if (!this.com.isCC_COM) {
        return componentName;
      }
      return `<${componentName.split("<")[1]}`;
    },
    defaultSort() {
      return true;
    },
    afterFilters() {
      let sortFn = this.sort ? widgetSort : undefined;
      if (this.filterStr.trim() == "") {
        return Object.keys(this.com)
          .sort(sortFn)
          .filter((entry) => !comSet.has(entry));
      }
      return Object.keys(this.com)
        .sort(sortFn)
        .filter(
          (entry) =>
            !comSet.has(entry) &&
            entry.toLowerCase().includes(this.filterStr.toLowerCase()),
        );
    },
    showSearch() {
      return Object.keys(this.com).length > 10;
    },
    checkVisible() {
      if (this.com.isCC_COM) {
        return "visible";
      }
      return "hidden";
    },
  },
  methods: {
    showMenu2() {
      compId = this.com.uuid;
      compCid = this.com.cid;
      compName = this.comName;
      let methods = this.com.__methods___;
      if (methods.length > 0) {
        let self = this;
        let menu = Menu.buildFromTemplate(comMenu.items);
        menu.append(
          new MenuItem({
            type: "separator",
          }),
        );
        methods.forEach((item) => {
          menu.append(
            new MenuItem({
              label: `${item}()`,
              click() {
                self.execCompMethod(item);
              },
            }),
          );
        });
        menu.popup(remote.getCurrentWindow());
        return;
      } else {
        comMenu.popup(remote.getCurrentWindow());
      }
    },
    showProMenu(arg) {
      if (typeof arg === "number") {
        return;
      }
      compName = this.com.name.split("<")[1].slice(0, -1);
      compCid = this.com.cid;
      propertyName = arg;
      proMenu.popup(remote.getCurrentWindow());
    },
    execCompMethod(arg) {
      execV.executeJavaScript(
        `__execCompMethod('${v.selectedNode}','${this.com.uuid}','${arg}')`,
      );
    },
    toggleComp() {
      execV.executeJavaScript(
        `__toggleComp('${v.selectedNode}','${this.com.uuid}')`,
      );
    },
    setKV(propertyKey, value, arrayIndex) {
      this.com[propertyKey][0] = value;
      value = typeof value === "string" ? `\`${value}\`` : value;
      execV.executeJavaScript(
        `__setComAttr('${v.selectedNode}','${this.com.uuid}','${propertyKey}',${value},${arrayIndex})`,
      );
    },
  },
  template:
    '\n    <div class="Component">        \n        <div style="height:1em;"></div>\n        <div class="nodeName">\n            <label>\n                <!-- @change="syncNode(\'active\')" -->\n                <input :style="{visibility:checkVisible}" @change="toggleComp" type="checkbox"  v-model="com.enabled" />\n                <img src="./static/images/component.png" width="20" height="20"/>\n                {{comName}}       \n            </label>\n            <!-- @click.stop="toggleNode()" :style="iconTransform" -->\n            <span style="flex:1"></span>\n            <span v-if="com.isCC_COM" @click.prevent="showMenu2" class="iconfont icon-menu"></span>\n        </div>\n        <!-- <hr> -->\n        <!-- @change="syncNode(\'active\')"  -->\n        <input @contextmenu="v.showInputMenu()" placeholder="过滤属性" type="search" v-model="filterStr" v-if="showSearch"/>\n        <com-property v-for="k in afterFilters" :showProMenu="showProMenu" :param="com[k][2]" :setKV="setKV" :k="k" :val="com[k][0]" :t="com[k][1]" :isc="com.isCC_COM" :key="com+k"></com-property>    \n    </div>\n    ',
});
Vue.component("ComProperty", {
  props: ["k", "val", "t", "isc", "setKV", "param", "showProMenu", "index"],
  created() {
    this.vl = this.val;
    if (this.isEnum) {
      this.vl = this.param.find((entry) => entry.value == this.val.value);
    }
    this.link = this.canLink();
    if (this.isArray && this.vl.length <= setting.openArrayLimit) {
      this.arrayClose = false;
    }
  },
  data() {
    return {
      link: null,
      vl: null,
      numberEdit: false,
      arrayClose: true,
    };
  },
  methods: {
    canLink() {
      let linkValue = this.vl;
      if (typeof linkValue === "string") {
        if (linkValue.includes(":@") && linkValue.includes("|")) {
          if (linkValue.includes("||")) {
            let linkParts = linkValue.split("||");
            let assetType = linkParts[0].split(":@")[0];
            let name_1 = linkParts[0].split(":@")[1];
            let assetUuid = linkParts[1];
            if (assetType == "MaterialVariant") {
              assetType = "Material";
            }
            if (assetType == "TTFFont" || assetType == "Font") {
              assetType = "TtfFont";
            }
            if (assetType != "Asset" && assetType.endsWith("Asset")) {
              assetType = assetType.replace("Asset", "");
            }
            let iconUrl = `unpack://static/icon/assets/${assetType
              .replace(/([A-Z])/g, (arg) => `-${arg}`)
              .slice(1)
              .toLowerCase()}.png`;
            if (assetType == "Texture2D") {
              iconUrl = `thumbnail://${assetUuid}?16`;
            }
            if (assetType == "SkeletonData") {
              iconUrl = "unpack://static/icon/assets/spine.png";
            }
            return {
              icon: iconUrl,
              name: name_1,
              uuidPath: assetUuid,
              type: "asset",
              subType: assetType,
            };
          } else {
            let linkSegments = linkValue.split("|");
            let linkName = linkSegments[0];
            let uuidPath = linkSegments[1].split("//");
            if (uuidPath.slice(-1)[0] == v.selectedNode) {
              let nameParts = linkName.split(":@");
              nameParts.pop();
              nameParts.push("[self]");
              linkName = nameParts.join(":@");
            }
            if (this.t != "comp") {
              linkName = linkName.split(":@")[1];
              return {
                icon: "unpack://static/icon/assets/node.png",
                name: linkName,
                uuidPath: uuidPath,
                type: this.t,
              };
            } else {
              const nameParts = linkName.split(":@");
              linkName = `<${nameParts[0]}>​${nameParts[1]}`;
              return {
                icon: "./static/images/component.png",
                name: linkName,
                uuidPath: uuidPath,
                type: this.t,
              };
            }
          }
        }
      }
      return null;
    },
    onIconErr() {
      this.link.icon = "unpack://static/icon/assets/asset.png";
    },
    locate() {
      switch (this.link.type) {
        case "node":
        case "comp":
          v.locateNode(this.link.uuidPath);
          break;
        case "asset":
          ipcRenderer.send(`${name}:focusAsset`, this.link.uuidPath);
          break;
      }
    },
    clickBool() {
      if (!this.isc) {
        return;
      }
      this.vl = !this.vl;
      this.setKV(this.k, this.vl);
    },
    changeColor() {
      this.setKV(this.k, this.vl);
    },
    changeEnum() {
      this.setKV(this.k, this.vl.value);
    },
    changeNumber() {
      this.setKV(this.k, Number(this.vl));
    },
    changeString() {
      this.setKV(this.k, this.vl);
    },
    setArrayKV(arrayIndex, value) {
      if (this.isArray && typeof arrayIndex === "number") {
        this.setKV(this.k, arrayIndex, value);
      }
    },
    closeNumberEdit() {
      this.numberEdit = false;
    },
    openNumberEdit() {
      this.numberEdit = true;
      this.$nextTick().then(() => {
        let numInputEl = this.$refs.numInput;
        if (numInputEl) {
          numInputEl.focus();
        }
      });
    },
    toggleArray() {
      this.arrayClose = !this.arrayClose;
    },
  },
  computed: {
    iconTransform() {
      let rotateStyle = this.arrayClose
        ? "transform:rotate(90deg)"
        : "transform:rotate(180deg)";
      return `display: inline-block;${rotateStyle}`;
    },
    isColor() {
      if (this.t == "color") {
        return true;
      }
      if (typeof this.vl !== "string") {
        return false;
      }
      return this.vl.startsWith("Color:rgba(");
    },
    isArray() {
      return this.t == "array";
    },
    color() {
      return `background:${this.vl}`;
    },
    isBool() {
      return typeof this.vl === "boolean";
    },
    isTrue() {
      return this.vl === true;
    },
    isFalse() {
      return this.vl === false;
    },
    isEnum() {
      return this.t == "enum";
    },
    isNumber() {
      return this.t == "number";
    },
    isString() {
      return this.t == "string";
    },
    isNormal() {
      return (
        !this.isString &&
        !this.isNumber &&
        !this.isEnum &&
        !this.isColor &&
        !this.isBool &&
        !this.link &&
        !this.isArray
      );
    },
    boolIcon() {
      if (this.isTrue) {
        return "iconfont icon-right";
      }
      return "iconfont icon-wrong2";
    },
    isNullLink() {
      return this.link && this.link.uuidPath == "null";
    },
    isLink() {
      return this.link && this.link.uuidPath != "null";
    },
    linkTitle() {
      if (this.link.uuidPath == "null") {
        if (this.link.type == "asset") {
          return `${this.link.subType}类型属性值为空`;
        }
        if (this.link.type == "node") {
          return "此节点类型属性值为空";
        }
        if (this.link.type == "comp") {
          return `此${this.link.name.split(":@")[0]}类型属性值为空`;
        }
      }
      if (this.link.type == "node") {
        return "点击可在节点树中定位此节点类型属性";
      }
      if (this.link.type == "asset") {
        return `点击可在CocosCreator中定位此${this.link.subType}资源`;
      }
      if (this.link.type == "comp") {
        return "点击可在节点树中定位此组件所在节点";
      }
    },
    splitTitle() {
      let keyName = this.k;
      if (typeof keyName === "number") {
        return keyName;
      }
      const firstChar = keyName[0];
      keyName = keyName.slice(1);
      return firstChar.toUpperCase() + keyName.replace(/([A-Z])/g, (arg) => `​${arg}`);
    },
    pcls() {
      return `comProperty ${setting.propertyAlignLeft ? "alignLeft" : "alignRight"}`;
    },
  },
  template:
    '\n    <div :class="pcls">\n        <div class="nodePropertyTitle" @contextmenu.stop="showProMenu(k)">{{splitTitle}}</div>   \n\n        <div v-if="isColor" class="nodePropertySubTitle">                        \n            <span v-if="!isc" :style="color" class="colorRect"></span>\n            <input v-if="isc" @input="changeColor" type="color" v-model="vl" />\n            <span >{{vl}}</span>   \n        </div>\n        <div v-if="isEnum && isc" class="nodePropertySubTitle">   \n            <select v-model="vl" @change="changeEnum">\n                <option v-for="p in param" :value="p">{{p.name}}</option>\n            </select>\n        </div>\n        <div v-if="isEnum && !isc" class="nodePropertySubTitle prewrap">{{vl.value}}</div>\n  \n        <div v-if="isNumber" class="nodePropertySubTitle" >     \n            <div v-if="!numberEdit" @click.stop="openNumberEdit" style="color:rgb(210 192 87);">{{vl}}</div> \n            <input ref="numInput" @blur="closeNumberEdit" @keyup.esc.stop="closeNumberEdit" @keyup.enter.stop="closeNumberEdit" v-if="numberEdit" type="number" v-model="vl" @input="changeNumber" />\n        </div>\n\n        <div v-if="isString" class="nodePropertySubTitle" >     \n            <span v-if="!numberEdit" @click.stop="openNumberEdit">{{vl}}</span> \n            <!-- <input ref="numInput" @blur="closeNumberEdit" @keyup.esc.stop="closeNumberEdit" @keyup.enter.stop="closeNumberEdit" v-if="numberEdit" type="text" v-model="vl" @input="changeString" /> -->\n            <textarea ref="numInput" @blur="closeNumberEdit" @keyup.esc.stop="closeNumberEdit" v-if="numberEdit" v-model="vl" @input="changeString" ></textarea>\n        </div>\n\n        <div v-if="isBool" class="nodePropertySubTitle" @click.stop="clickBool">     \n            <span :class="boolIcon" ></span> \n        </div>\n        <div v-if="isNormal" class="nodePropertySubTitle prewrap">{{String(vl)}}</div>\n        <a v-if="isLink" :title="linkTitle" class="nodePropertySubTitle prewrap" @click.stop="locate()"><img :src="link.icon" style="maxHeight:16px" @error="onIconErr"/>{{link.name}}</a>\n        <span v-if="isNullLink" :title="linkTitle" style="color:gray"><img :src="link.icon" style="maxHeight:16px" @error="onIconErr"/>{{link.name}}</span>\n        <!-- <com-property v-for="k in afterFilters" :showProMenu="showProMenu" :param="com[k][2]" :setKV="setKV" :k="k" :val="com[k][0]" :t="com[k][1]" :isc="com.isCC_COM" :key="com+k">            \n        </com-property>     -->\n        <div class="nodePropertySubTitle" v-if="isArray" >\n            <div style="cursor:pointer" @click.stop="toggleArray()" title="点击可开关数组">array[{{vl.length}}]\n                <span :style="iconTransform" v-if="vl.length>0" class="nodearrow iconfont icon-shangsanjiao"></span>\n            </div>\n            <div class="arrayItems" v-if="isArray && !arrayClose">\n                <com-property v-for="(vi,idx) in vl" :showProMenu="showProMenu" :param="vi[2]" :setKV="setArrayKV" :k="idx" :val="vi[0]" :t="vi[1]" :isc="isc" :key="vi+idx"></com-property>\n            </div>\n        </div> \n        \n        \n    </div>\n    ',
});
let opset = new Set(["+", "-", "/", "*"]);
Vue.component("NodeDetailView", {
  props: {
    detail: Object,
  },
  data() {
    return {
      close: false,
      nanStr: "",
      inputingK: "",
      left: 0,
      top: 0,
    };
  },
  computed: {
    iconTransform() {
      let rotateStyle = this.close
        ? "transform:rotate(90deg)"
        : "transform:rotate(180deg)";
      return `display: inline-block;${rotateStyle}`;
    },
    nanStrStyle() {
      return `position:fixed;left:${this.left};top:${this.top};`;
    },
    nodePropertyTitle() {
      return `nodePropertyTitle ${setting.propertyAlignLeft ? "alignLeft" : "alignRight"}`;
    },
  },
  methods: {
    toggleNode() {
      this.close = !this.close;
    },
    onKeydown(inputEvent) {
      let eventTarget = inputEvent.target;
      let webviewEl = eventTarget.offsetParent;
      this.left = eventTarget.offsetLeft + webviewEl.offsetLeft;
      this.top =
        eventTarget.offsetTop + webviewEl.offsetTop - eventTarget.offsetHeight;
      if (opset.has(inputEvent.key)) {
        this.nanStr += inputEvent.key;
        inputEvent.preventDefault();
        return false;
      }
      if (this.nanStr.length > 0) {
        if (inputEvent.key == "Enter") {
          this.calc();
          inputEvent.preventDefault();
          return false;
        }
        if (inputEvent.key == "Backspace") {
          this.nanStr = this.nanStr.slice(0, this.nanStr.length - 2);
        } else if (!isNaN(inputEvent.key) || inputEvent.key == ".") {
          this.nanStr += inputEvent.key;
        }
        inputEvent.preventDefault();
        return false;
      }
    },
    calc() {
      if (this.nanStr.length == 0) {
        return;
      }
      let propertyKeys = this.inputingK.split(".");
      let currentValue =
        propertyKeys.length > 1 ? this.detail[propertyKeys[0]][propertyKeys[1]] : this.detail[propertyKeys[0]];
      let evaluatedValue = eval(currentValue + this.nanStr);
      if (!isNaN(evaluatedValue)) {
        if (propertyKeys.length > 1) {
          this.detail[propertyKeys[0]][propertyKeys[1]] = evaluatedValue;
        } else {
          this.detail[propertyKeys[0]] = evaluatedValue;
        }
        this.syncNode(this.inputingK);
      }
      this.nanStr = "";
    },
    startInput(arg) {
      this.inputingK = arg;
    },
    endInput() {
      this.inputingK = "";
      this.nanStr = "";
    },
    syncNode(propertyKey) {
      this.nanStr = "";
      let propertyValue = this.detail[propertyKey];
      let nodeId = this.detail.id;
      if (typeof propertyValue === "string") {
        propertyValue = `'${propertyValue}'`;
      }
      execV.executeJavaScript(`__syncNode('${nodeId}','${propertyKey}',${propertyValue})`);
    },
    showProMenu(arg) {
      propertyNameN = arg;
      proMenuN.popup(remote.getCurrentWindow());
    },
  },
  template: `
    <div class="nodeDetail" @contextmenu.stop>
        <div class="nanStr" :style="nanStrStyle" v-show="nanStr.length>0">{{nanStr}}</div>
        <div class="nodeName">
            <label>
                <input @change="syncNode('active')" type="checkbox" value="detail.name" v-model="detail.active" />
                节点： {{detail.name}}{{setting.displayAsFairyTree&&detail.gobjName?":"+detail.gobjName:""}}        
            </label>
            <span style="flex:1"></span>
            <span @click.stop="toggleNode()" :style="iconTransform"  class="nodearrow iconfont icon-shangsanjiao"></span>
        </div>
    
    <!-- <hr> -->
    <div v-show="!close" class="nodeProperties">
    <div class="nodeProperty">
        <div :class="nodePropertyTitle" @contextmenu.stop="showProMenu('position')">Position</div>
        <div class="nodePropertySubTitle">X</div>
        <!-- <input @input="syncNode('x')" step="10" type="number" v-model="detail.x" /> -->
        ${createInput("x", 10)}

        <div class="nodePropertySubTitle">Y</div>
        <!-- <input @input="syncNode('y')" step="10" type="number" v-model="detail.y" /> -->
        ${createInput("y", 10)}
    </div>
    <div class="nodeProperty" v-if="setting.showZ && detail.hasOwnProperty('z')">
        <div :class="nodePropertyTitle">  </div>
        <div class="nodePropertySubTitle">Z</div>
        <!-- <input @input="syncNode('z')" step="10" type="number" v-model="detail.z" /> -->
        ${createInput("z", 10)}
    </div>

    <div class="nodeProperty">
        <div :class="nodePropertyTitle" @contextmenu.stop="showProMenu('rotation')">Rotation</div>
        <input @input="syncNode('angle')" min="-180" max="180" type="range" v-model="detail.angle" />
        <span v-if="!setting.sliderWithInput" class="settingDesc">{{detail.angle}}</span>
        <input style="width:80px" v-if="setting.sliderWithInput" @input="syncNode('angle')" min="-180" max="180" type="number" v-model="detail.angle" />
        
    </div>
    <div class="nodeProperty">
        <div :class="nodePropertyTitle" @contextmenu.stop="showProMenu('scale')">Scale</div>
        <div class="nodePropertySubTitle">X</div>
        <!-- <input @input="syncNode('scaleX')" step="0.2" type="number" v-model="detail.scaleX" /> -->
        ${createInput("scaleX", 0.2)}
        <div class="nodePropertySubTitle">Y</div>
        <!-- <input @input="syncNode('scaleY')" step="0.2" type="number" v-model="detail.scaleY" /> -->
        ${createInput("scaleY", 0.2)}
    </div>
    <div class="nodeProperty" v-if="setting.showZ && detail.hasOwnProperty('scaleZ')">
        <div :class="nodePropertyTitle"></div>
        <div class="nodePropertySubTitle">Z</div>
        <!-- <input @input="syncNode('scaleZ')" step="0.2" type="number" v-model="detail.scaleZ" /> -->
        ${createInput("scaleZ", 0.2)}
    </div>
    <div class="nodeProperty">
        <div :class="nodePropertyTitle">Anchor</div>
        <div class="nodePropertySubTitle">X</div>
        <!-- <input @input="syncNode('anchorX')" step="0.2" max="1" type="number" v-model="detail.anchorX" /> -->
        ${createInput("anchorX", 0.2, {
          max: 1,
        })}
        <div class="nodePropertySubTitle">Y</div>
        <!-- <input @input="syncNode('anchorY')" step="0.2" max="1" type="number" v-model="detail.anchorY" /> -->
        ${createInput("anchorY", 0.2, {
          max: 1,
        })}
    </div>
    <div class="nodeProperty">
        <div :class="nodePropertyTitle">Size</div>
        <div class="nodePropertySubTitle">W</div>
        <!-- <input @input="syncNode('width')" step="10" min="0" type="number" v-model="detail.width" /> -->
        ${createInput("width", 10, {
          min: 0,
        })}
        <div class="nodePropertySubTitle">H</div>
        <!-- <input @input="syncNode('height')" step="10" min="0" type="number" v-model="detail.height" /> -->
        ${createInput("height", 10, {
          min: 0,
        })}
    </div>
    <hr>
    <div class="nodeProperty">
        <div :class="nodePropertyTitle" @contextmenu.stop="showProMenu('color')">Color</div>
        <input @input="syncNode('color')" type="color" v-model="detail.color" />
    </div>
    <div class="nodeProperty">
        <div :class="nodePropertyTitle" @contextmenu.stop="showProMenu('opacity')">Opacity</div>
        <input @input="syncNode('opacity')" min="0" max="255" type="range" v-model="detail.opacity" />
        <span v-if="!setting.sliderWithInput" class="settingDesc">{{detail.opacity}}</span>
        <input style="width:80px" v-if="setting.sliderWithInput"  @input="syncNode('opacity')" min="0" max="255" type="number" v-model="detail.opacity" />
    </div>
    <div class="nodeProperty">
        <div :class="nodePropertyTitle">Skew</div>
        <div class="nodePropertySubTitle">X</div>
        <!-- <input @input="syncNode('skewX')" step="0.2" max="1" type="number" v-model="detail.skewX" /> -->
        ${createInput("skewX", 0.2, {
          max: 1,
        })}
        <div class="nodePropertySubTitle">Y</div>
        <!-- <input @input="syncNode('skewY')" step="0.2" max="1" type="number" v-model="detail.skewY" /> -->
        ${createInput("skewY", 0.2, {
          max: 1,
        })}
    </div>
    <div class="nodeProperty">
        <div :class="nodePropertyTitle">Group</div>
        <div class="nodePropertySubTitle">{{detail.group}}</div>
    </div>
    </div>
    </div>
    <
    `,
});
function createInput(fieldName, step, constraints = null) {
  let minMaxAttrs = "";
  constraints &&
    ("min" in constraints && (minMaxAttrs += `min='${constraints.min}'`),
    "max" in constraints && (minMaxAttrs += `max='${constraints.max}'`));
  return `<input @contextmenu.stop="showProMenu('${fieldName}')" @input="syncNode('${fieldName}')" ${minMaxAttrs} @blur="endInput" @focus="startInput('${fieldName}')" @keydown="onKeydown(event)" step="${step}" type="number" v-model.number="detail.${fieldName}" />`;
}
let searchVm;
Vue.component("SearchPanel", {
  data() {
    return {
      exactMatch: false,
      n: null,
      searchStr: "",
      list: [],
      includeInvisible: true,
      kd: null,
      hideBuildin: false,
    };
  },
  watch: {
    n(newVal, oldVal) {
      this.startSearch(this.searchStr);
    },
  },
  methods: {
    onChange() {
      if (this.searchStr.trim() == "") {
        this.list = [];
        return;
      }
      let setSearchResults = (arg) => {
        this.list = arg || [];
      };
      if (highElectron) {
        execV
          .executeJavaScript(
            `__searchComs('${this.searchStr.trim()}', '${this.n ? this.n.id : ""}')`,
          )
          .then(setSearchResults);
      } else {
        execV.executeJavaScript(
          `__searchComs('${this.searchStr.trim()}', '${this.n ? this.n.id : ""}')`,
          setSearchResults,
        );
      }
    },
    locate(arg) {
      v.locateNode(arg);
    },
    clearSearch() {
      this.n = null;
      this.searchStr = "";
      this.list.length = 0;
    },
    startSearch(arg) {
      this.searchStr = arg;
      this.onChange();
      this.$refs.tf.focus();
    },
    searchInputContext() {
      v.showInputMenu();
    },
  },
  computed: {
    calcName() {
      if (setting.displayAsFairyTree) {
        return this.n.gobjName || this.n.name;
      }
      return this.n.name;
    },
    prefabColor() {
      if (!this.n.isPrefab) {
        return "color:rgb(189, 189, 189);";
      }
      if (this.n.isLinkedPrefab) {
        return "color:#3FC345;";
      }
      return "color:rgb(52, 146, 235);";
    },
    filteredList() {
      return this.list.filter((entry) => {
        if (this.hideBuildin && entry.name.startsWith("cc.")) {
          return false;
        }
        if (!this.includeInvisible && !entry.visible) {
          return false;
        }
        if (this.exactMatch) {
          return entry.name.toLowerCase() == this.searchStr.toLowerCase();
        }
        return true;
      });
    },
    panelStyle() {
      if (this.searchStr.length > 0) {
        return "right:0;";
      }
      return "right:302;";
    },
  },
  created() {
    this.kd = (arg) => {
      if ((arg.key == 27 || arg.keyCode == 27) && this.searchStr.trim() != "") {
        this.clearSearch();
        arg.stopImmediatePropagation();
        arg.stopPropagation();
      }
      if (arg.key == "p" && (arg.metaKey || arg.ctrlKey)) {
        arg.stopImmediatePropagation();
        arg.stopPropagation();
        arg.preventDefault();
        v.openDevToolsTab(true);
      }
    };
    document.addEventListener("keydown", this.kd, true);
    searchVm = this;
  },
  beforeDestroy() {
    document.removeEventListener("keydown", this.kd, true);
  },
  template:
    '\n    <div class="searchPanel" :style="panelStyle">\n        <div class="searchTitle" v-show="list.length>0">\n            <!-- 结果: -->\n            <label>{{filteredList.length}}/{{list.length}}</label>\n            <div style="flex:1"></div>\n            <label><input type="checkbox" v-model="exactMatch" />完全匹配   </label>  \n            <label><input type="checkbox" v-model="hideBuildin" />隐藏内建组件   </label>  \n            <label><input type="checkbox" v-model="includeInvisible" />包含不可见节点   </label>            \n            <span class="iconfont icon-shanchu" @click="clearSearch"></span>\n        </div>        \n        <div class="searchList" v-show="list.length>0">\n            <div class="searchItem" @mouseover="v.overNode(c.nodeUuid, c.uuidPath)" @mouseout="v.outNode" v-for="(c,i) in filteredList" >\n                <hr>\n                <span>\n                    <img src="./static/images/component.png" width="20" height="20"/>\n                    {{c.name}}\n                    <span v-if="!c.visible" >不可见</span>\n                </span>\n                \n                \n                <br>\n                <a @click="locate(c.uuidPath)">\n                <!-- <span class="iconfont icon-dingwei"></span> -->\n                    <span class="itemPath">{{c.path}}</span>\n                </a>\n            </div>\n            <hr v-show="n!=null">\n        </div>\n        <div class="searchTitle" v-if="n!=null">\n            在节点:\n            <a @click="v.selectNode(n.id)">[<span :style="prefabColor">{{calcName}}</span>]</a>\n            中搜索\n            <a @click="n=null"><span class="iconfont icon-wrong2" ></span></a>\n            <div style="flex:1"></div>\n        </div>\n        <div class="searchBox">\n            <span class="iconfont icon-sousuo"></span>\n            <input ref="tf" @contextmenu="searchInputContext" @input="onChange" type="search" placeholder="搜索组件" v-model="searchStr" />\n        </div>\n    </div>\n    ',
});
Vue.component("NodeView", {
  props: {
    n: Object,
    deep: Number,
  },
  data() {
    return {
      close:
        !(this.n.name == "Canvas" && this.deep == 1) &&
        !v.openNodes.has(this.n.id),
      selected: this.n.id == v.selectedNode,
      childSelected: this.n.children.some(
        (entry) => entry.id == v.selectedNode,
      ),
    };
  },
  watch: {
    close(newVal, oldVal) {
      if (
        !newVal &&
        this.n.isFairyCom &&
        setting.displayAsFairyTree &&
        setting.hideFairyComContainer
      ) {
        v.syncOpenFcom(this.n.id);
      }
    },
  },
  computed: {
    needUseChildChilren() {
      return (
        setting.displayAsFairyTree &&
        setting.hideFairyComContainer &&
        this.n.isFairyCom &&
        this.n.children.length == 1 &&
        this.n.children[0].name == "Container"
      );
    },
    children() {
      if (this.needUseChildChilren) {
        return this.n.children[0].children;
      }
      return this.n.children;
    },
    realDeep() {
      return this.deep;
    },
    isShowLine() {
      return v.dragingEN && v.dragingEN.id == this.n.id;
    },
  },
  created() {
    v.$on("selectedNode_changed", this.updateSelected);
    v.$on("locateNode", this.onLocateNode);
    if (this.n.name == "Canvas") {
      v.syncOpen(this.n.id, !this.close);
    }
  },
  beforeDestroy() {
    v.$off("locateNode", this.onLocateNode);
    v.$off("selectedNode_changed", this.updateSelected);
  },
  methods: {
    onLocateNode(inputEvent) {
      if (inputEvent.has(this.n.id)) {
        this.close = false;
      }
    },
    updateSelected() {
      this.selected = this.n.id == v.selectedNode;
      this.childSelected = this.n.children.some(
        (entry) => entry.id == v.selectedNode,
      );
    },
    dragstart(arg) {
      v.dragingSN = arg;
    },
    dragenter(arg) {
      v.dragingEN = arg;
    },
    dragend() {
      execV.executeJavaScript(
        `__swapPos('${v.dragingSN.id}','${v.dragingEN.id}')`,
      );
      v.dragingEN = null;
      v.dragingSN = null;
    },
  },
  template:
    '\n    <div class="node" draggable \n        @dragstart.stop="dragstart(n)" @dragenter.stop="dragenter(n)" @dragend.stop="dragend">\n        <hr v-if="isShowLine">\n        <node-view-title :selected="selected" :n="n" :childCount="n.childCount" v-model="close" :deep="deep"></node-view-title>\n        <node-view v-if="!close"  v-for="sn in children" :n="sn" :deep="realDeep+1" :key="sn.id" ></node-view>\n        <node-outline v-if="deep>0 && !close" :deep="deep" :curr="childSelected" :n=\'n\'></node-outline>\n    </div>',
});
Vue.component("NodeOutline", {
  props: ["deep", "curr", "n"],
  template:
    '\n    <span class="nodeTitleOutline" :style="outlineLeft"></span>\n    ',
  computed: {
    outlinePadding() {
      return (this.deep - 1) * 20 + 7;
    },
    padding() {
      let childArrowWidth = this.n.childCount > 0 ? 21 : 0;
      return this.deep * 20 - childArrowWidth + 7 + (this.deep == 1 ? 1 : 0);
    },
    outlineLeft() {
      return `left:${this.padding}px;opacity:${this.curr ? 1 : 0.2};`;
    },
  },
});
Vue.component("NodeViewTitle", {
  props: ["n", "childCount", "deep", "close", "selected"],
  model: {
    prop: "close",
    event: "change",
  },
  template:
    '\n        <div :id="refName" @mouseover="v.overNode(n.id)" @mouseout="v.outNode" class="nodeTitle" @click="selectNode()" :style="nodePadding+selectedBg" @contextmenu.stop="onContextMenu">\n            <span @click.stop="toggleNode()" :style="iconTransform" v-if="childCount>0" class="nodearrow iconfont icon-shangsanjiao"></span>\n            <span :style="disable" >{{nodeName}}</span>\n            <!-- <img v-if="showComIcon" src="./static/images/component.png" width="16" height="16"/>             -->\n            <span class="dcDesc" :style="selectedDc">{{dcDesc}}</span>\n            <a v-if="!n.autoUpdate" @click.stop="forceUpdateTree" class="iconfont icon-shuaxin"></a>\n            <span v-if="isLockedDragNode" class="iconfont icon-drag"></span>            \n        </div>\n    ',
  watch: {
    childCount(newVal, oldVal) {
      if (this.deep == 1) {
        this.$el.style = this.nodePadding + this.selectedBg;
      }
    },
  },
  computed: {
    isLockedDragNode() {
      return v.lockNode == this.n.id;
    },
    refName() {
      if (this.selected) {
        return "selectedNode";
      }
      return "";
    },
    calcName() {
      if (setting.displayAsFairyTree) {
        return this.n.gobjName || this.n.name;
      }
      return this.n.name;
    },
    nodeName() {
      return (
        this.pre +
        this.calcName +
        this.childrenCount +
        (this.n.prefabChanged ? "\x20*" : "")
      );
    },
    childrenCount() {
      let childCount = this.n.childCount;
      if (setting.showChildrenCount && childCount > 0) {
        return ` [${childCount}]`;
      }
      return "";
    },
    pre() {
      let breakIndicator = this.n.breaks ? "⭕️" : "";
      if (setting.showZIndex) {
        return `${breakIndicator} [${this.n.zindex}] `;
      }
      return `${breakIndicator} `;
    },
    iconTransform() {
      let rotateStyle = this.close
        ? "transform:rotate(90deg)"
        : "transform:rotate(180deg)";
      return `display: inline-block;${rotateStyle}`;
    },
    nodePadding() {
      return `padding-left:${this.padding}px;`;
    },
    padding() {
      let childArrowWidth = this.n.childCount > 0 ? 21 : 0;
      return this.deep * 20 - childArrowWidth;
    },
    prefabColor() {
      if (!this.n.isPrefab) {
        if (this.selected) {
          return "color:black;";
        }
        return "";
      }
      if (this.n.isLinkedPrefab) {
        if (this.selected) {
          return "color:#0aab10;";
        }
        return "color:#3FC345;";
      }
      if (this.selected) {
        return "color:#0070ff;";
      }
      return "color:rgb(52, 146, 235);";
    },
    bold() {
      if (this.n.isPrefabRoot) {
        return `font-weight:bolder;font-size:${setting.prefabFontSize}em;`;
      }
      return "font-weight:normal;";
    },
    txtShadow() {
      if (this.n.isPrefab == "") {
        return "";
      }
      return "text-shadow: black 1px 1px 2px;";
    },
    background() {
      if (this.selected) {
        return "background-color:rgba(204, 204, 204, 1);";
      }
      return "";
    },
    selectedBg() {
      if (setting.glass) {
        if (this.selected) {
          return "color:black;background-color:rgba(255, 255, 255, 0.5);";
        }
        return "";
      }
      return `${this.bold}${this.prefabColor}${this.background}`;
    },
    selectedDc() {
      if (this.selected) {
        return "color:rgb(14, 127, 233)";
      }
      return "";
    },
    nodeNameMargin() {
      if (this.n.isPrefabRoot) {
        return `margin-left:-${(setting.prefabFontSize - 1) / 3}em;`;
      }
      return "";
    },
    disable() {
      if (this.n.activeInHierarchy && this.n.opacityInHierarchy) {
        return `${this.nodeNameMargin}`;
      }
      return `${this.nodeNameMargin}opacity:0.5;`;
    },
    rtypeDesc() {
      let rtypeParts = [];
      const rtypeMap = this.n.rtype;
      for (let rtypeKey in rtypeMap) {
        rtypeParts.push(`${rtypeKey}:${rtypeMap[rtypeKey]}`);
      }
      return rtypeParts.join(",");
    },
    dcDesc() {
      if (this.n.dc == undefined) {
        return "";
      }
      if (this.n.rtype && Object.keys(this.n.rtype).length > 0) {
        return ` ${this.n.dc} + ${this.rtypeDesc}`;
      } else {
        if (this.n.dc == 0) {
          return "";
        }
        return ` ${this.n.dc}`;
      }
    },
  },
  methods: {
    forceUpdateTree() {
      v.forceUpdateTree();
    },
    toggleNode() {
      v.syncOpen(this.n.id, this.close);
      this.$emit("change", !this.close);
    },
    selectNode() {
      v.selectNode(this.n.id);
    },
    onContextMenu() {
      menuId = this.n.id;
      menuNode = this.n;
      remote.getCurrentWindow().focus();
      nodeMenu.popup(remote.getCurrentWindow());
    },
  },
});
Vue.component("Spacer", {
  template: '\n    <div class="flex1"></div>\n    ',
});
Vue.component("LocalStoragePanel", {
  data() {
    return {
      lcStorage: {},
    };
  },
  computed: {
    keys() {
      return Object.keys(this.lcStorage);
    },
  },
  created() {
    let collectScript =
      "\n        var o2 = {}\n        Object.keys(cc.sys.localStorage).forEach(function(k){\n            o2[k] = cc.sys.localStorage[k]\n        })\n        o2\n        ";
    let onStorageLoaded = (arg) => {
      this.lcStorage = arg;
    };
    if (highElectron) {
      execV.executeJavaScript(collectScript).then(onStorageLoaded);
    } else {
      execV.executeJavaScript(collectScript, onStorageLoaded);
    }
  },
  methods: {
    del(arg) {
      let removeScript = `cc.sys.localStorage.removeItem('${arg}')`;
      if (highElectron) {
        execV.executeJavaScript(removeScript);
      } else {
        execV.executeJavaScript(removeScript);
      }
      Vue.delete(this.lcStorage, arg);
    },
    clearAllLS() {
      execV.executeJavaScript("localStorage.clear()");
      this.lcStorage = {};
    },
  },
  template:
    '\n    <div>\n        <br>\n        <div>本地存储 <a @click="clearAllLS()">全部清除</a></div>\n        <hr>\n        <div class="localStorageCon">\n            <span v-for="k in keys" :key="k" class="localStorageTitle">\n                {{k}}: \n                <span class="varItemValue">{{lcStorage[k]}}</span>\n                <a @click.stop="del(k)"><span class="iconfont icon-wrong2"></span></a>\n            </span>\n        </div>\n    </div>',
});
let _filterSet = new Set([
  "CollisionManager",
  "Collision_DebugDraw",
  "isDynamicAtlasDebugShow",
]);
Vue.component("CocosPanel", {
  data() {
    return {
      ccVars: {},
      lcStorage: {},
    };
  },
  computed: {
    keys() {
      return Object.keys(this.ccVars)
        .sort()
        .filter((entry) => !_filterSet.has(entry));
    },
  },
  created() {
    this.refreshVars();
  },
  methods: {
    varItemCls(arg) {
      if (this.ccVars[arg]) {
        return "varItem";
      }
      return "varItem disable";
    },
    refreshVars() {
      let collectVarsScript =
        '\n            var o = {}\n            for(var k in window){\n                if(k.startsWith("CC_")){\n                    o[k] = window[k]\n                }\n            }\n            if(cc){\n                for(let k in cc.sys){\n                    if(k.startsWith("is")){\n                        if(typeof cc.sys[k] != "function"){\n                            o[k] = cc.sys[k]\n                        }\n                    }\n                }\n                try{\n                o["enabledDynamicAtlas"] = cc.dynamicAtlasManager.enabled\n                }catch(e){\n                }\n                try{\n                    o["isDynamicAtlasDebugShow"] = cc.find("DYNAMIC_ATLAS_DEBUG_NODE") != null\n                }catch(e){\n                }\n                try{\n                    o["enabledAntiAlias"] = cc.view.isAntiAliasEnabled()\n                }catch(e){\n                }\n                try{\n                    o["enabledRetina"] = cc.view.isRetinaEnabled()\n                }catch(e){\n                }\n            \n                try{\n                    o["ENGINE_VERSION"] = cc.ENGINE_VERSION\n                }catch(e){\n                }\n\n                try{\n                    o["CollisionManager"] = cc.director.getCollisionManager().enabled\n                }catch(e){\n                }\n\n                try{\n                    o["Collision_DebugDraw"] = cc.director.getCollisionManager().enabledDebugDraw\n                }catch(e){\n                }\n            \n            }\n            \n            o\n            ';
      let onVarsLoaded = (arg) => {
        this.ccVars = arg;
      };
      if (highElectron) {
        execV.executeJavaScript(collectVarsScript).then(onVarsLoaded);
      } else {
        execV.executeJavaScript(collectVarsScript, onVarsLoaded);
      }
    },
    syncColEnable() {
      execV.executeJavaScript(
        `cc.director.getCollisionManager().enabled = ${this.ccVars.CollisionManager}`,
      );
    },
    syncColDebugDraw() {
      execV.executeJavaScript(
        `cc.director.getCollisionManager().enabledDebugDraw = ${this.ccVars.Collision_DebugDraw}`,
      );
    },
    toggleDynamicAtlasShow() {
      let toggleAtlasScript = `cc.dynamicAtlasManager.showDebug(${this.ccVars.isDynamicAtlasDebugShow});${this.ccVars.isDynamicAtlasDebugShow}`;
      execV.executeJavaScript(toggleAtlasScript);
    },
  },
  template:
    '\n    <div class="cocosPanel">\n        <div> 引擎版本: {{ccVars.ENGINE_VERSION}}</div>\n        <hr>\n        <div class="varsCon">\n            <span v-for="k in keys" :key="k" :class="varItemCls(k)" >{{k}}: {{ccVars[k]}}</span>\n        </div>\n        <hr>\n        <div class="varsCon">\n                <label class="varItem">\n                    <input @change="syncColEnable" type="checkbox" v-model="ccVars.CollisionManager" />\n                    碰撞管理器\n                </label>\n                <label class="varItem">\n                    <input @change="syncColDebugDraw" type="checkbox" v-model="ccVars.Collision_DebugDraw" />\n                    绘制碰撞\n                </label>\n                <label class="varItem" v-if="ccVars.enabledDynamicAtlas && ccVars.CC_PREVIEW">\n                    <input @change="toggleDynamicAtlasShow" type="checkbox" v-model="ccVars.isDynamicAtlasDebugShow" />\n                    显示动态图集\n                </label>\n        </div>\n        \n    </div>\n    ',
});
Vue.component("ResolutionResizer", {
  data() {
    return {
      size: [320, 480],
      isPortrait: false,
    };
  },
  created() {
    this.size = setting.size;
    this.isPortrait = setting.isPortrait;
    let self = this;
    setting.$on("settingSize_change", () => {
      self.syncSettingValues();
    });
  },
  computed: {
    w() {
      if (this.isPortrait) {
        return this.size[0];
      }
      return this.size[1];
    },
    h() {
      if (this.isPortrait) {
        return this.size[1];
      }
      return this.size[0];
    },
    resizeStyle() {
      return "resize:both;overflow:auto;";
    },
    whStyle() {
      return `width:${this.w}px;height:${this.h}px;`;
    },
  },
  methods: {
    syncSettingValues() {
      this.size = setting.size;
      this.isPortrait = setting.isPortrait;
      this.$forceUpdate();
    },
    onResize1() {
      let { width, height } = this.$el.style;
      let parsedWidth = Number(width.slice(0, -2));
      let parsedHeight = Number(height.slice(0, -2));
      if (parsedWidth == 0 || parsedHeight == 0) {
        return;
      }
      setting.isPortrait = parsedWidth < parsedHeight;
      this.setSize([parsedWidth, parsedHeight]);
    },
    setSize(size) {
      if (size[0] == 0 || size[1] == 0) {
        return;
      }
      size.sort((a2, b) => a2 - b);
      if (size.join(",") == setting.size.join(",")) {
        return;
      }
      setting.size = size;
      this.$nextTick().then(() => {
        execV.executeJavaScript("setTimeout(__resizeCvn,50)");
        v.syncBv();
      });
    },
    addBg() {
      window.addEventListener("mousemove", this.onResize1, true);
      window.addEventListener("mouseup", this.removeBg, true);
      wv.style.pointerEvents = "none";
      if (dwv) {
        dwv.style.pointerEvents = "none";
      }
    },
    removeBg() {
      wv.style.pointerEvents = "unset";
      if (dwv) {
        dwv.style.pointerEvents = "unset";
      }
      window.removeEventListener("mousemove", this.onResize1, true);
      window.removeEventListener("mouseup", this.removeBg, true);
      setting.saveToStorage();
      let resizerEl = this.$el;
      resizerEl.removeAttribute("style");
    },
  },
  template:
    '\n    <div class="ResolutionResizer"  @mousedown="addBg" >\n        <div :style="whStyle"></div>\n        <!-- <div ref="cover" class="movingCover" @mousemove="onResize1" @mouseup="removeBg"></div> -->\n    </div>\n    ',
});
Vue.component("ResolutionSelector", {
  data() {
    return {
      sizes: [
        {
          name: "iPhone 4",
          s: [320, 480],
        },
        {
          name: "iPhone 5",
          s: [320, 568],
        },
        {
          name: "iPhone 7",
          s: [375, 667],
        },
        {
          name: "iPhone 7 Plus",
          s: [414, 736],
        },
        {
          name: "iPhone X",
          s: [375, 812],
        },
        {
          name: "iPad",
          s: [768, 1024],
        },
        {
          name: "HW P9",
          s: [540, 960],
        },
        {
          name: "HW Mate9 Pro",
          s: [720, 1280],
        },
      ],
      showCustom: false,
      costomSize: {
        name: "custom",
        s: [640, 960],
      },
    };
  },
  created() {
    setting.extraSizes = setting.extraSizes.filter(
      (entry) => !Array.isArray(entry),
    );
  },
  methods: {
    isCurrSize(arg) {
      return setting.size.join(",") == arg.join(",");
    },
    setSize(size) {
      setting.size = size;
      setting.saveToStorage();
      this.$nextTick().then(() => {
        execV.executeJavaScript("setTimeout(__resizeCvn,100)");
      });
      v.showResolutionSelector = false;
    },
    addCustom() {
      let sortedSize = this.costomSize.s.concat();
      sortedSize.sort((a2, b) => a2 - b);
      setting.extraSizes.push({
        name: this.costomSize.name,
        s: sortedSize,
      });
      setting.saveToStorage();
      this.showCustom = false;
    },
    delSize(arg) {
      setting.extraSizes.splice(arg, 1);
      setting.saveToStorage();
    },
  },
  template:
    '\n    <div class="ResolutionSelector" @click.stop>\n        <label>\n            <input @change="setting.syncPortrait" type="checkbox"  v-model="setting.isPortrait" />\n            竖屏\n        </label>\n        <hr>\n\n        <div @click="setSize(s.s)" class="resoItem" v-for="s in sizes" :key="s" >\n            <span class="sizeName">\n                {{s.name}}\n                <spacer />\n                {{s.s.join("*")}}\n            </span>\n            <span class="iconfont icon-right" v-if="isCurrSize(s.s)"></span>\n            <span class="flex1"></span>\n        </div>\n        <hr v-if="setting.extraSizes.length>0">\n        <div @click="setSize(s.s)" class="resoItem" v-for="(s,i) in setting.extraSizes" :key="s" >\n            <span class="sizeName">\n                {{s.name}}\n                <spacer />\n                {{s.s.join("*")}}\n            </span>\n            <span class="iconfont icon-right" v-if="isCurrSize(s.s)"></span>\n            <!-- <span class="flex1"></span> -->\n            <a @click.stop="delSize(i)"><span class="iconfont icon-wrong2"></span></a>\n        </div>\n        <span class="settingDesc">\n            拖拽游戏区域右下角可自动调节分辨率\n        </span>\n        <hr>\n        <a v-show="!showCustom" @click="showCustom=true">添加自定义分辨率</a>\n        <div v-show="showCustom" style="display:flex;flex-direction:column;">\n            名称:<input type="text" v-model="costomSize.name" />\n            宽度: <input type="number" v-model.number="costomSize.s[0]" />\n            \n            高度:<input type="number" v-model.number="costomSize.s[1]" />\n            \n            <div style="display:flex">\n                <a @click="addCustom()">确认</a>\n                <spacer />\n                <a @click="showCustom=false">取消</a>\n            </div>\n        </div>\n    </div>',
});
Vue.component("MyHelp", {
  data() {
    return {
      show: false,
    };
  },
  watch: {
    show(newVal, oldVal) {
      v.syncBv();
    },
  },
  template:
    '\n    <div class="helpPanel setting" v-show="show" @contextmenu.stop>\n    <div class="settingHeader" @click.stop>\n        <span class="iconfont icon-shanchu" @click="show=false" style="font-size: 1.5em;"></span>\n        <div class="settingTitle">帮助</div>\n    </div>\n    <div @click.stop>\n        <h1>DrawCall分析</h1>\n        <ul>\n            <li>\n                <div class="helpTitle">怎么打开DrawCall分析</div>\n                在场景名称上右键\n            </li>\n            <li>\n                <div class="helpTitle">为什么有时不太准确?</div>\n                drawcall包含 数字 + mk + gh + ot， 不仅仅是数字;\n                <br>\n                目前仅计算了Sprite和Label(包含自动图集，动态图集，静态图集等因素)\n                <br>\n                Shader，Meterial产生的DrawCall暂时并未包含                \n            </li>\n            <li>\n                <div class="helpTitle">mk, gh, ot是什么意思?</div>\n                mk 是 Mask, gh 是 Graphics, ot is 其他渲染组件;\n                <br>\n                他们有很多因素来影响DrawCall，暂时不方便计算，所以现在仅仅在节点树标记出来，方便知道影响DrawCall的可能因素\n            </li>\n        </ul>\n    </div>\n    </div>\n    ',
});
let __tempNodeTree = null;
let __lastNodeSet = new Set();
let __tempLogs = [];
let bv;
let isLowThan11 = Number(process.versions.electron.split(".")[0]) < 11;
let wc;
let cocosFrames = [];
let v = new Vue({
  el: "#app",
  mounted() {
    if (!remote.getCurrentWindow().getTitle().startsWith("Cocos Inspector v")) {
      return;
    }
    document.addEventListener(
      "keydown",
      (inputEvent) => {
        if (inputEvent.key == 27 || inputEvent.keyCode == 27) {
          this.closePops();
        } else {
          if (inputEvent.key == 32 || inputEvent.keyCode == 32) {
            if (!setting.spaceToPause) {
              return;
            }
            if (inputEvent.target instanceof HTMLInputElement) {
              return;
            }
            if (inputEvent.target instanceof HTMLButtonElement) {
              return;
            }
            if (inputEvent.target instanceof HTMLTextAreaElement) {
              return;
            }
            if (inputEvent.target instanceof HTMLLinkElement) {
              return;
            }
            this.playOrPause();
          } else {
            if (
              inputEvent.key == "," &&
              (inputEvent.metaKey || inputEvent.ctrlKey)
            ) {
              this.showSetting();
            } else {
              if (
                inputEvent.key == "f" &&
                (inputEvent.metaKey || inputEvent.ctrlKey)
              ) {
                searchVm.startSearch(searchVm.searchStr);
                inputEvent.preventDefault();
              }
            }
          }
        }
      },
      true,
    );
    const gameWebviewEl = this.$refs.wv;
    let devtoolsWebviewEl = this.$refs.devtools;
    wv = gameWebviewEl;
    execV = wv;
    wv.addEventListener("did-frame-finish-load", async () => {
      cocosFrames.length = 0;
      if (wc && wc.mainFrame) {
        for (let devtoolsContents of wc.mainFrame.frames) {
          let hasCocos = await devtoolsContents.executeJavaScript(
            "window['cc']!=undefined",
          );
          if (hasCocos) {
            cocosFrames.push(devtoolsContents);
          } else {
          }
        }
        if (execV && execV != wv) {
          return;
        }
        execV = cocosFrames.length > 0 ? cocosFrames[0] : wv;
      } else {
        execV = wv;
      }
      if (execV) {
        let isInjected = await execV.executeJavaScript(
          "window['__logCount']!=undefined",
        );
        if (isInjected) {
          return;
        }
        execV.executeJavaScript(
          `var __logCount=${setting.logCount};var __showDevToolInTab=true`,
        );
        execV.executeJavaScript(str);
        setting.initMv({
          __lockDragNode: this.lockNode,
          __hover: this.hover,
          __designMode: this.designMode,
        });
      }
    });
    wv.addEventListener("dom-ready", async () => {
      wc = wv.getWebContents
        ? wv.getWebContents()
        : remote.webContents.fromId(wv.getWebContentsId());
      wc.on("before-input-event", (event, input) => {
        if (!setting.spaceToPause) {
          return;
        }
        if (input.type != "keyDown") {
          return;
        }
        if (
          !input.shift &&
          !input.control &&
          input.code.toLowerCase() === "space"
        ) {
          if (event.target instanceof HTMLInputElement) {
            return;
          }
          this.playOrPause();
          event.preventDefault();
        }
      });
      wc.setAudioMuted(setting.isMuted);
      if (!wc.devToolsWebContents) {
        if (!bv) {
          let devtoolsPrefs = (
            devtoolsWebviewEl.getWebContents
              ? devtoolsWebviewEl.getWebContents()
              : remote.webContents.fromId(devtoolsWebviewEl.getWebContentsId())
          ).getWebPreferences();
          devtoolsPrefs.useContentSize = true;
          devtoolsPrefs.nodeIntegration = true;
          bv = new BrowserView({
            webPreferences: devtoolsPrefs,
          });
          bv.webContents.executeJavaScript(dwStr);
          bv.setBounds({
            x: devtoolsWebviewEl.offsetLeft,
            y: devtoolsWebviewEl.offsetTop,
            width: devtoolsWebviewEl.offsetWidth,
            height: devtoolsWebviewEl.offsetHeight,
          });
          bv.webContents.on("ipc-message", (ipcEvent, channel) => {
            switch (channel) {
              case "DebuggerPaused":
                v.openDevToolsTab();
                try {
                  devtoolsContents
                    .executeJavaScript(
                      "Common.settings.moduleSetting('disablePausedStateOverlay').get()",
                    )
                    .then((arg) => {
                      if (!arg) {
                        devtoolsContents.executeJavaScript(
                          "Common.settings.moduleSetting('disablePausedStateOverlay').set(true)",
                        );
                      }
                    });
                } catch (err) {}
                break;
              default:
                break;
            }
          });
          window.addEventListener("resize", () => {
            v.syncBv();
          });
        }
        dwv = devtoolsWebviewEl;
        let devtoolsContents = bv.webContents;
        window.dwc = devtoolsContents;
        wc.setDevToolsWebContents(devtoolsContents);
        wc.openDevTools();
        return;
        wc.debugger.attach();
        wc.debugger.on("message", (event, method, params) => {
          if (method == "Debugger.paused") {
            v.openDevToolsTab();
            try {
              devtoolsContents
                .executeJavaScript(
                  "Common.settings.moduleSetting('disablePausedStateOverlay').get()",
                )
                .then((arg) => {
                  if (!arg) {
                    devtoolsContents.executeJavaScript(
                      "Common.settings.moduleSetting('disablePausedStateOverlay').set(true)",
                    );
                  }
                });
            } catch (err) {}
          } else {
          }
        });
        try {
          await wc.debugger.sendCommand("Debugger.enable");
          if (fixBreakPointActive()) {
            await wc.debugger.sendCommand("Debugger.setBreakpointsActive", {
              active: false,
            });
            setTimeout(async () => {
              devtoolsContents.executeJavaScript(
                "Common.settings.moduleSetting('breakpointsActive').set(true)",
              );
            }, 1000);
          }
        } catch (err) {
          console.error(err);
          wc.debugger.sendCommand("Debugger.enable");
        }
      }
    });
    wv.addEventListener("did-finish-load", () => {
      v.clearTree();
    });
    function setNetworkCondition(arg) {
      if (!bv) {
        return;
      }
      let devtoolsContents = bv.webContents;
      let networkConditionScript = `(async function(){
                let sdk;
                try{
                    sdk = await import("devtools://devtools/bundled/core/sdk/sdk.js");
                    
                }catch(e){
                    if(!sdk){
                        sdk = await import("devtools://devtools/bundled/sdk/sdk.js");
                    }
                }
                let n = sdk.NetworkManager;
                SDK.multitargetNetworkManager.setNetworkConditions(n["${arg}"]);
            })()
            `;
      devtoolsContents.executeJavaScript(networkConditionScript);
    }
    wv.addEventListener("ipc-message", ({ args, channel }) => {
      switch (channel) {
        case "switchFast3G":
          setNetworkCondition("Fast3GConditions");
          break;
        case "switchSlow3G":
          setNetworkCondition("Slow3GConditions");
          break;
        case "switchOffline":
          setNetworkCondition("OfflineConditions");
          break;
        case "switchOnline":
          setNetworkCondition("NoThrottlingConditions");
          break;
        case "gameState":
          this.gamePaused = args[0];
          break;
        case "locateNode":
          if (setting.simpleMode) {
            setting.toggleSimpleMode();
          }
          this.locateNode(args[0]);
          break;
        case "consoleLog":
        case "consoleError":
        case "consoleWarn":
          this.pushLog(new Date().toLocaleTimeString(), channel, args[0]);
          break;
        case "canUpdateTree":
          this.canUpdateTree = args[0];
          break;
        case "updateTree":
          __tempNodeTree = args[0];
          this.treeUpdate = 0;
          break;
        case "showNodeDetail":
          if (this.nodeDetail) {
            delete this.nodeDetail.gobjName;
            Object.assign(this.nodeDetail, args[0]);
          } else {
            this.nodeDetail = args[0];
          }
          break;
      }
    });
  },
  data: {
    treeUpdate: 0,
    logUpdate: 0,
    gamePaused: false,
    canUpdateTree: false,
    logs: [],
    nodeTree: null,
    openNodes: new Set(),
    selectedNode: "",
    needScrollOneTime: false,
    nodeDetail: null,
    port: null,
    showResolutionSelector: false,
    designMode: false,
    tab: 0,
    mode: 0,
    urlParams: "",
    hover: false,
    dragingSN: null,
    dragingEN: null,
    lockNode: null,
  },
  watch: {
    tab(newVal, oldVal) {
      this.syncBv();
    },
    mode(newVal, oldVal) {
      execV = wv;
    },
  },
  computed: {
    hoverBtnStyle() {
      if (this.hover) {
        return "color:rgb(52, 146, 235);";
      }
      return "";
    },
    resolutionBtnStyle() {
      if (this.showResolutionSelector) {
        return "color:rgb(52, 146, 235);";
      }
      return "";
    },
    designBtnStyle() {
      if (this.designMode) {
        return "position:relative;color:rgb(52, 146, 235);";
      }
      return "position:relative;";
    },
    disableWebSec() {
      return setting.disableWebSec;
    },
    winTitle() {
      let baseTitle = `Cocos Inspector v${version}`;
      let modeLabel = {
        0x0: "preview Mode",
        0x1: "build Mode",
        0x2: "Custom Page",
      }[this.mode];
      return `${baseTitle} - ${modeLabel}`;
    },
    gameUrl() {
      if (this.mode == 2 && setting.customUrl) {
        return setting.customUrl;
      }
      let urlPath = this.mode == 0 ? "" : "build/";
      let queryParams = this.urlParams.trim();
      if (queryParams != "") {
        urlPath += queryParams.startsWith("?") ? queryParams : `?${queryParams}`;
      }
      return `http://localhost:${this.port}/${urlPath}`;
    },
    pauseIcon() {
      return `iconfont ${this.gamePaused ? "icon-bofangsanjiaoxing" : "icon-iconfront-"}`;
    },
    showRefreshTreeBtn() {
      return this.canUpdateTree && !setting.autoUpdateTree;
    },
    sceneName() {
      if (this.nodeTree) {
        return this.nodeTree.name;
      }
      return "";
    },
    smallLogs() {
      if (setting.logCount == 0) {
        return [];
      }
      return this.logs.slice(-setting.logCount);
    },
  },
  created() {
    this.checkUrlParams();
    let urlQueryParts = location.search.slice(1).split("&");
    this.port = urlQueryParts[0].split("=")[1];
    this.mode = urlQueryParts[1].split("=")[1];
    this.switchMode(this.mode);
    this.$nextTick().then(() => {
      this.$el.style.visibility = "visible";
    });
    requestAnimationFrame(this.everyFrame);
    this.$nextTick().then(() => {
      this.pushNormalLog(`Cocos Inspector v${version}启动完成`);
    });
    window.addEventListener("unload", () => {
      this.$destroy();
    });
  },
  beforeDestroy() {
    if (bv) {
      if (bv.destroy) {
        bv.destroy();
      } else {
        if (bv.webContents && !bv.webContents.isDestroyed()) {
          bv.webContents.destroy();
        }
      }
      dwc = null;
      bv = null;
    }
  },
  methods: {
    openDevToolsTab(arg = false) {
      this.tab = 1;
      if (arg) {
        try {
          dwc.executeJavaScript(
            "UI.actionRegistry.action('quickOpen.show').execute()",
          );
          this.$nextTick().then(() => {
            dwc.focus();
          });
        } catch (err) {}
      }
    },
    overNode(nodeUuid, componentUuids = []) {
      execV.executeJavaScript(
        `if(window["__drawRect"])__drawRect('${nodeUuid}', ${JSON.stringify(componentUuids)})`,
      );
    },
    outNode() {
      execV.executeJavaScript('if(window["__clearRect"])__clearRect()');
    },
    hide() {
      let devtoolsContents = remote.getCurrentWindow().webContents;
      if (devtoolsContents) {
        devtoolsContents.closeDevTools();
      }
      v.$destroy();
    },
    showInputMenu() {
      let inputMenu = new Menu();
      inputMenu.append(
        new MenuItem({
          label: "复制",
          role: "copy",
        }),
      );
      inputMenu.append(
        new MenuItem({
          label: "粘贴",
          role: "paste",
        }),
      );
      inputMenu.append(
        new MenuItem({
          label: "剪切",
          role: "cut",
        }),
      );
      inputMenu.append(
        new MenuItem({
          type: "separator",
        }),
      );
      inputMenu.append(
        new MenuItem({
          label: "撤销",
          role: "undo",
        }),
      );
      inputMenu.append(
        new MenuItem({
          label: "重做",
          role: "redo",
        }),
      );
      inputMenu.popup(remote.getCurrentWindow());
    },
    closePops() {
      setting.show = false;
      v.$refs.help.show = false;
      this.showResolutionSelector = false;
      this.showSearch = false;
    },
    syncBv() {
      if (
        bv &&
        this.tab == 1 &&
        dwv &&
        !setting.show &&
        !this.$refs.help.show
      ) {
        if (!remote.getCurrentWindow().getBrowserView()) {
          remote.getCurrentWindow().addBrowserView(bv);
          bv.setBounds({
            x: 0,
            y: 0,
            width: 2,
            height: 2,
          });
        }
        this.$nextTick().then(() => {
          const topOffset = !isWindows && isLowThan11 ? 29 : 0;
          bv.setBounds({
            x: dwv.offsetLeft,
            y: dwv.offsetTop + topOffset,
            width: dwv.offsetWidth,
            height: dwv.offsetHeight,
          });
        });
      } else {
        remote.getCurrentWindow().removeBrowserView(bv);
      }
    },
    toggleDrag(key) {
      if (this.lockNode != key) {
        this.lockNode = key;
      } else {
        this.lockNode = null;
      }
      if (this.lockNode && !this.designMode) {
        this.toggleDesignMode();
      }
      execV.executeJavaScript(`__toggleDrag('${v.lockNode}')`);
    },
    syncOpenFcom(arg) {
      execV.executeJavaScript(`__syncOpenFcom('${arg}')`);
    },
    syncOpen(nodeId, isOpen, syncToGame = true) {
      if (isOpen) {
        this.openNodes.add(nodeId);
      } else {
        this.openNodes.delete(nodeId);
      }
      execV.executeJavaScript(`__syncOpen('${nodeId}', ${isOpen}, ${syncToGame})`);
    },
    toggleSnd() {
      setting.toggleSnd();
    },
    everyFrame() {
      if (!this.simpleMode && this.treeUpdate == 1 && __tempNodeTree) {
        this.nodeTree = __tempNodeTree;
        if (this.needScrollOneTime) {
          this.$nextTick().then(() => {
            let selectedNodeEl = document.querySelector("#selectedNode");
            if (selectedNodeEl) {
              selectedNodeEl.firstElementChild.scrollIntoViewIfNeeded();
            }
          });
          this.needScrollOneTime = false;
        }
        __tempNodeTree = null;
      }
      if (__tempLogs.length > 0) {
        this.logs.push(...__tempLogs);
        this.scrollLogToBottom();
        __tempLogs.length = 0;
      }
      requestAnimationFrame(this.everyFrame);
      if (this.treeUpdate < 1) {
        this.treeUpdate++;
      }
      if (this.logUpdate < 1) {
        this.logUpdate++;
      }
    },
    checkUrlParams() {
      if (setting.urlParams != this.urlParams) {
        return ((this.urlParams = setting.urlParams), true);
      }
      return false;
    },
    showAppMenu(inputEvent) {
      if (inputEvent.target instanceof HTMLInputElement) {
        return;
      }
      if (inputEvent.target instanceof HTMLButtonElement) {
        return;
      }
      remote.getCurrentWindow().focus();
      let miniModeItem = appMenu.getMenuItemById("miniMode");
      miniModeItem.checked = setting.simpleMode;
      appMenu.popup(remote.getCurrentWindow());
    },
    showMenu() {
      remote.getCurrentWindow().focus();
      treeMenu.getMenuItemById("showDc").checked = setting.showDc;
      treeMenu.getMenuItemById("showZIndex").checked = setting.showZIndex;
      treeMenu.getMenuItemById("showChildrenCount").checked =
        setting.showChildrenCount;
      treeMenu.popup(remote.getCurrentWindow());
    },
    switchMode(arg) {
      this.mode = arg;
      remote.getCurrentWindow().title = this.winTitle;
      if (arg == 2 && !setting.customUrl) {
        this.pushWarnLog(
          "还未设置自定义页面",
        );
      }
    },
    pushLog(time, t, d) {
      if (!time) {
        time = new Date().toLocaleTimeString();
      }
      __tempLogs.push({
        time: time,
        t,
        d,
      });
      this.logUpdate = 0;
    },
    pushNormalLog(arg) {
      this.pushLog(null, "consoleLog", arg);
    },
    pushWarnLog(arg) {
      this.pushLog(null, "consoleWarn", arg);
    },
    scrollLogToBottom() {
      let logsEl = this.$refs.logs;
      this.$nextTick(() => {
        logsEl.scrollTop = logsEl.scrollHeight;
      });
    },
    forceUpdateTree() {
      this.canUpdateTree = false;
      execV.executeJavaScript("__updateTree()");
    },
    selectNode(nodeUuid, fetchDetail = true) {
      this.selectedNode = nodeUuid;
      this.$emit("selectedNode_changed");
      if (!fetchDetail) {
        return;
      }
      execV.executeJavaScript(`__getNodeDetail('${nodeUuid}')`);
    },
    locateNode(arg) {
      this.tab = 0;
      let targetNodeId = arg.slice(-1)[0];
      let ancestorIds = new Set(arg);
      ancestorIds.delete(targetNodeId);
      ancestorIds.forEach((item) => {
        this.openNodes.add(item);
      });
      this.needScrollOneTime = true;
      execV.executeJavaScript(
        `__locateNode([${arg.map((item) => `"${item}"`)}])`,
      );
      __lastNodeSet = ancestorIds;
      this.$emit("locateNode", ancestorIds);
      this.selectNode(targetNodeId, false);
    },
    toggleNode(key) {
      if (this.openNodes.has(key)) {
        this.openNodes.delete(key);
      } else {
        this.openNodes.add(key);
      }
    },
    logColor(arg) {
      switch (arg) {
        case "consoleLog":
          return "unset";
        case "consoleError":
          return "red";
        case "consoleWarn":
          return "#cc9138";
      }
    },
    playOrPause() {
      if (this.gamePaused) {
        execV.executeJavaScript("cc.game.resume()");
      } else {
        execV.executeJavaScript("cc.game.pause()");
      }
    },
    refresh() {
      if (!v.checkUrlParams()) {
        execV = wv;
        wv.reloadIgnoringCache();
      }
      this.clearTree();
    },
    clearTree() {
      this.nodeTree = null;
      this.selectedNode = null;
      this.nodeDetail = null;
      this.openNodes.clear();
      if (__lastNodeSet) {
        __lastNodeSet.clear();
      }
    },
    toggleFps() {
      setting.toggleFps();
    },
    toggleDesignMode() {
      this.designMode = !this.designMode;
      execV.executeJavaScript(`__toggleDesignMode(${this.designMode})`);
    },
    toggleHover() {
      this.hover = !this.hover;
      execV.executeJavaScript(`__setHover(${this.hover})`);
    },
    compile() {
      this.pushLog(
        new Date().toLocaleTimeString(),
        "consoleLog",
        "reCompiling...",
      );
      execV.executeJavaScript("__reCompile()");
    },
    showSetting() {
      setting.show = !setting.show;
    },
    showHelp() {
      v.$refs.help.show = true;
    },
  },
});
