import fs from "fs";
import path from "path";
import pcs from "process";
import os from "os";
import { remote, ipcRenderer } from "electron";
import { name } from "./package.json";
const str = fs.readFileSync(path.join(__dirname, "aa_low_version.js"), {
  encoding: "utf-8",
});
let wv;
const highElectron = process.versions.electron.split(".")[0] >= 5;
const { Menu, MenuItem } = remote;
let menuId;
let nodeMenu = new Menu();
nodeMenu.append(
  new MenuItem({
    label: "Toggle",
    click() {
      wv.executeJavaScript(`__toggleNode('${menuId}')`);
    },
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "Remove",
    click() {
      wv.executeJavaScript(`__removeNode('${menuId}')`);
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
    label: "Copy uuid",
    click() {
      remote.clipboard.writeText(menuId);
    },
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "Print Path",
    click() {
      wv.executeJavaScript(`__printPath('${menuId}')`);
    },
  }),
);
nodeMenu.append(
  new MenuItem({
    label: "Store in Global",
    click() {
      wv.executeJavaScript(`__storeInGlobal('${menuId}')`);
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
    label: "Select in Editor",
    click() {
      ipcRenderer.send(`${name}:focusNode`, menuId);
    },
  }),
);
let compId;
let comMenu = new Menu();
comMenu.append(
  new MenuItem({
    label: "Remove",
    click() {
      wv.executeJavaScript(`__removeComp('${v.selectedNode}','${compId}')`);
    },
  }),
);
comMenu.append(
  new MenuItem({
    label: "Store in Global",
    click() {
      wv.executeJavaScript(
        `__storeCompInGlobal('${v.selectedNode}','${compId}')`,
      );
    },
  }),
);
let treeMenu = new Menu();
treeMenu.append(
  new MenuItem({
    label: "Toggle Draw Call",
    click() {
      setting.toggleDc();
    },
  }),
);
let comSet = new Set(["uuid", "name", "enabled"]);
Vue.component("NodeComponent", {
  props: {
    com: Object,
  },
  data() {
    return {
      filterStr: "",
    };
  },
  computed: {
    comName() {
      let componentName = this.com.name;
      return `<${componentName.split("<")[1]}`;
    },
    afterFilters() {
      if (this.filterStr.trim() == "") {
        return Object.keys(this.com)
          .sort()
          .filter((entry) => !comSet.has(entry));
      }
      return Object.keys(this.com)
        .sort()
        .filter(
          (entry) =>
            !comSet.has(entry) &&
            entry.toLowerCase().includes(this.filterStr.toLowerCase()),
        );
    },
    showSearch() {
      return Object.keys(this.com).length > 8;
    },
  },
  methods: {
    showMenu2() {
      compId = this.com.uuid;
      comMenu.popup(remote.getCurrentWindow());
    },
    toggleComp() {
      wv.executeJavaScript(
        `__toggleComp('${v.selectedNode}','${this.com.uuid}')`,
      );
    },
  },
  template:
    '\n    <div class="Component">        \n        <div style="height:1em;"></div>\n        <div class="nodeName">\n            <label>\n                <!-- @change="syncNode(\'active\')" -->\n                <input @change="toggleComp" type="checkbox"  v-model="com.enabled" />\n                {{comName}}       \n            </label>\n            <!-- @click.stop="toggleNode()" :style="iconTransform" -->\n            <span style="flex:1"></span>\n            <span @click.prevent="showMenu2" class="iconfont icon-menu"></span>\n        </div>\n        <!-- <hr> -->\n        <!-- @change="syncNode(\'active\')"  -->\n        <input placeholder="filter properties" type="text" v-model="filterStr" v-if="showSearch"/>\n        <com-property v-for="k in afterFilters" :k="k" :vl="com[k]" :key="k"></com-property>                            \n    </div>\n    ',
});
Vue.component("ComProperty", {
  props: ["k", "vl"],
  created() {
    this.link = this.canLink();
  },
  data() {
    return {
      link: null,
    };
  },
  methods: {
    canLink() {
      let value = this.vl;
      if (typeof value === "string") {
        if (value.includes(":@") && value.includes("|")) {
          if (value.includes("||")) {
            let assetParts = value.split("||");
            let name_1 = assetParts[0];
            let uuidPath = assetParts[1];
            return {
              name: name_1,
              uuidPath,
              type: "asset",
            };
          } else {
            let nodeLinkParts = value.split("|");
            let linkName = nodeLinkParts[0];
            let uuidPathParts = nodeLinkParts[1].split("/");
            if (uuidPathParts.slice(-1)[0] == v.selectedNode) {
              const nameSegments = linkName.split(":@");
              nameSegments.pop();
              nameSegments.push("[self]");
              linkName = nameSegments.join(":@");
            }
            return {
              name: linkName,
              uuidPath: uuidPathParts,
              type: "node",
            };
          }
        }
      }
      return null;
    },
    locate() {
      if (this.link.type == "node") {
        v.locateNode(this.link.uuidPath);
      }
      if (this.link.type == "asset") {
        ipcRenderer.send(`${name}:focusAsset`, this.link.uuidPath);
      }
    },
  },
  computed: {
    isColor() {
      if (typeof this.vl !== "string") {
        return false;
      }
      return this.vl.startsWith("Color:rgba(");
    },
    color() {
      return `background${this.vl}`;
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
    boolIcon() {
      if (this.isTrue) {
        return "iconfont icon-right";
      }
      return "iconfont icon-wrong2";
    },
  },
  template:
    '\n    <div class="comProperty">\n        <div class="nodePropertyTitle">{{k}}:</div>  \n\n        <div v-if="isColor" class="nodePropertySubTitle">                        \n            <span :style="color" class="colorRect"></span>\n            <span >{{vl.slice(6)}}</span>   \n        </div>\n        <div v-if="isBool" class="nodePropertySubTitle">     \n            <span :class="boolIcon" ></span> \n        </div>\n        <div v-if="!isColor && !isBool && !link" class="nodePropertySubTitle prewrap">{{String(vl)}}</div>\n        <a v-if="link" class="nodePropertySubTitle prewrap" @click="locate()">{{link.name}}</a>\n    </div>\n    ',
});
Vue.component("NodeDetailView", {
  props: {
    detail: Object,
  },
  data() {
    return {
      close: false,
    };
  },
  computed: {
    iconTransform() {
      let rotateTransform = this.close
        ? "transform:rotate(90deg)"
        : "transform:rotate(180deg)";
      return `display: inline-block;${rotateTransform}`;
    },
  },
  methods: {
    toggleNode() {
      this.close = !this.close;
    },
    syncNode(propertyKey) {
      let propertyValue = this.detail[propertyKey];
      let nodeId = this.detail.id;
      if (typeof propertyValue === "string") {
        propertyValue = `'${propertyValue}'`;
      }
      wv.executeJavaScript(`__syncNode('${nodeId}','${propertyKey}',${propertyValue})`);
    },
  },
  template:
    '\n    <div class="nodeDetail">\n        <div class="nodeName">\n            <label>\n                <input @change="syncNode(\'active\')" type="checkbox" value="detail.name" v-model="detail.active" />\n                Node: {{detail.name}}        \n            </label>\n            <span style="flex:1"></span>\n            <span @click.stop="toggleNode()" :style="iconTransform"  class="iconfont icon-shangsanjiao"></span>\n        </div>\n    \n    <!-- <hr> -->\n    <div v-show="!close" class="nodeProperties">\n    <div class="nodeProperty">\n        <div class="nodePropertyTitle">Position:</div>\n        <div class="nodePropertySubTitle">X:</div>\n        <input @input="syncNode(\'x\')" step="10" type="number" v-model="detail.x" />\n        <div class="nodePropertySubTitle">Y:</div>\n        <input @input="syncNode(\'y\')" step="10" type="number" v-model="detail.y" />\n    </div>\n    <div class="nodeProperty">\n        <div class="nodePropertyTitle">Rotation:</div>\n        <input @input="syncNode(\'angle\')" min="-180" max="180" type="range" v-model="detail.angle" />\n    </div>\n    <div class="nodeProperty">\n        <div class="nodePropertyTitle">Scale:</div>\n        <div class="nodePropertySubTitle">X:</div>\n        <input @input="syncNode(\'scaleX\')" step="0.2" type="number" v-model="detail.scaleX" />\n        <div class="nodePropertySubTitle">Y:</div>\n        <input @input="syncNode(\'scaleY\')" step="0.2" type="number" v-model="detail.scaleY" />\n    </div>\n    <div class="nodeProperty">\n        <div class="nodePropertyTitle">Anchor:</div>\n        <div class="nodePropertySubTitle">X:</div>\n        <input @input="syncNode(\'anchorX\')" step="0.2" max="1" type="number" v-model="detail.anchorX" />\n        <div class="nodePropertySubTitle">Y:</div>\n        <input @input="syncNode(\'anchorY\')" step="0.2" max="1" type="number" v-model="detail.anchorY" />\n    </div>\n    <div class="nodeProperty">\n        <div class="nodePropertyTitle">Size:</div>\n        <div class="nodePropertySubTitle">W:</div>\n        <input @input="syncNode(\'width\')" step="10" min="0" type="number" v-model="detail.width" />\n        <div class="nodePropertySubTitle">H:</div>\n        <input @input="syncNode(\'height\')" step="10" min="0" type="number" v-model="detail.height" />\n    </div>\n    <hr>\n    <div class="nodeProperty">\n        <div class="nodePropertyTitle">Color:</div>\n        <input @change="syncNode(\'color\')" type="color" v-model="detail.color" />\n    </div>\n    <div class="nodeProperty">\n        <div class="nodePropertyTitle">Opacity:</div>\n        <input @input="syncNode(\'opacity\')" min="0" max="255" type="range" v-model="detail.opacity" />\n    </div>\n    <div class="nodeProperty">\n        <div class="nodePropertyTitle">Skew:</div>\n        <div class="nodePropertySubTitle">X:</div>\n        <input @input="syncNode(\'skewX\')" step="0.2" max="1" type="number" v-model="detail.skewX" />\n        <div class="nodePropertySubTitle">Y:</div>\n        <input @input="syncNode(\'skewY\')" step="0.2" max="1" type="number" v-model="detail.skewY" />\n    </div>\n    <div class="nodeProperty">\n        <div class="nodePropertyTitle">Group:</div>\n        <div class="nodePropertySubTitle">{{detail.group}}</div>\n    </div>\n    </div>\n    </div>\n    <\n    ',
});
Vue.component("SearchPanel", {
  data() {
    return {
      searchStr: "",
      list: [],
    };
  },
  methods: {
    onChange() {
      if (this.searchStr.trim() == "") {
        this.list = [];
        return;
      }
      let onSearchResult = (results) => {
        this.list = results || [];
      };
      if (process.versions.electron.startsWith("5.")) {
        wv.executeJavaScript(`__searchComs('${this.searchStr}')`).then(onSearchResult);
      } else {
        wv.executeJavaScript(`__searchComs('${this.searchStr}')`, onSearchResult);
      }
    },
    locate(arg) {
      v.locateNode(arg);
    },
    clearSearch() {
      this.searchStr = "";
      this.list.length = 0;
    },
  },
  template:
    '\n    <div class="searchPanel">\n        <div class="searchTitle" v-show="list.length>0" style="display:flex">\n            Result:{{list.length}}\n            <div style="flex:1"></div>\n            <span class="iconfont icon-shanchu" @click="clearSearch"></span>\n        </div>\n        <div class="searchList" v-show="list.length>0">\n            <div class="searcItem" v-for="(c,i) in list" >\n                <hr>\n                <span>{{c.name}}</span>\n                <a @click="locate(c.uuidPath)">\n                <span class="iconfont icon-dingwei"></span>\n                </a>\n                <br>\n                <div class="itemPath">{{c.path}}</div>\n            </div>\n        </div>\n        <div class="searchBox">\n            <span class="iconfont icon-sousuo"></span><input @input="onChange" type="search" placeholder="search component" v-model="searchStr" />\n        </div>\n    </div>\n    ',
});
Vue.component("NodeView", {
  props: {
    n: Object,
    deep: Number,
  },
  data() {
    return {
      close: !(this.n.name == "Canvas" && this.deep == 1),
      selected: false,
    };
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
  },
  created() {
    v.$on("selectedNode_changed", this.updateSelected);
    v.$on("locateNode", this.onLocateNode);
    this.updateSelected();
    if (__lastNodeSet.has(this.n.id)) {
      this.close = false;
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
    },
  },
  template:
    '\n    <div class="node">\n        <node-view-title :selected="selected" :n="n" :children="children" v-model="close" :deep="deep"></node-view-title>\n        <node-view v-if="!close"  v-for="sn in children" :n="sn" :deep="realDeep+1" :key="sn.id" ></node-view>\n    \n    </div>',
});
Vue.component("NodeViewTitle", {
  props: ["n", "children", "deep", "close", "selected"],
  model: {
    prop: "close",
    event: "change",
  },
  template:
    '\n        <div @mouseover="overNode" @mouseout="outNode" class="nodeTitle" @click="selectNode()" :style="nodePadding+selectedBg" @contextmenu="onContextMenu">\n            <span @click.stop="toggleNode()" :style="iconTransform" v-if="children.length>0" class="iconfont icon-shangsanjiao"></span>\n            <span :style="disable" >{{nodeName}}</span><span class="dcDesc" :style="selectedDc">{{dcDesc}}</span>\n        </div>\n    ',
  computed: {
    nodeName() {
      if (setting.displayAsFairyTree) {
        return this.n.gobjName || this.n.name;
      }
      return this.n.name;
    },
    iconTransform() {
      let rotateTransform = this.close
        ? "transform:rotate(90deg)"
        : "transform:rotate(180deg)";
      return `display: inline-block;${rotateTransform}`;
    },
    nodePadding() {
      let expandIconWidth = this.n.children.length > 0 ? 21 : 0;
      return `padding-left:${this.deep * 20 - expandIconWidth}px;`;
    },
    selectedBg() {
      if (this.selected) {
        return "color:black;backgroundColor:#cccccc;";
      }
      return "";
    },
    selectedDc() {
      if (this.selected) {
        return "color:rgb(14, 127, 233)";
      }
      return "";
    },
    disable() {
      if (this.n.activeInHierarchy && this.n.opacityInHierarchy) {
        return "";
      }
      return "opacity:0.5";
    },
    dcDesc() {
      if (this.n.dc == undefined) {
        return "";
      }
      if (this.n.rtype) {
        return ` ${this.n.dc} + ${this.n.rtype}`;
      } else {
        if (this.n.dc == 0) {
          return "";
        }
        return ` ${this.n.dc}`;
      }
    },
  },
  methods: {
    toggleNode() {
      this.$emit("change", !this.close);
    },
    selectNode() {
      v.selectNode(this.n.id);
    },
    onContextMenu() {
      menuId = this.n.id;
      nodeMenu.items.shift();
      nodeMenu.popup(remote.getCurrentWindow());
    },
    overNode() {
      wv.executeJavaScript(
        `if(window["__drawRect"])__drawRect('${this.n.id}')`,
      );
    },
    outNode() {
      wv.executeJavaScript('if(window["__clearRect"])__clearRect()');
    },
  },
});
Vue.component("Spacer", {
  template: '\n    <div class="flex1"></div>\n    ',
});
Vue.component("ConsolePanel", {
  data() {
    return {
      type: "All",
      types: ["All", "Log", "Error", "Warn"],
      filterStr: "",
      code: "",
      codeTip: [],
      tipIndex: 0,
    };
  },
  computed: {
    logs() {
      if (this.type == "All") {
        return v.logs.filter((entry) =>
          entry.d.toLowerCase().includes(this.filterStr.toLowerCase()),
        );
      }
      return v.logs.filter(
        (entry) =>
          entry.t.endsWith(this.type) && entry.d.includes(this.filterStr),
      );
    },
  },
  mounted() {
    this.scrollLogToBottom();
  },
  updated() {
    this.scrollLogToBottom();
  },
  methods: {
    showMenu() {
      consoleMenu.popup(remote.getCurrentWindow());
    },
    clearLogs() {
      v.logs = [];
    },
    scrollLogToBottom() {
      let logsEl = this.$refs.logs;
      this.$nextTick(() => {
        logsEl.scrollTop = logsEl.scrollHeight;
      });
    },
    gotoStore() {
      remote.shell.openExternal("https://store.cocos.com/app/detail/2940");
    },
    gotoScM() {
      remote.shell.openExternal("https://forum.cocos.org/t/topic/116310");
    },
    exec() {
      this.codeTip = [];
      if (this.code.trim() != "") {
        let codeToRun = this.code;
        v.pushLog(new Date().toLocaleTimeString(), "consoleLog", `> ${codeToRun}:`);
        if (
          !codeToRun.startsWith("var ") &&
          !codeToRun.startsWith("var ") &&
          !codeToRun.startsWith("console.") &&
          !codeToRun.startsWith("cc.log")
        ) {
          codeToRun = `console.log(${codeToRun})`;
        }
        let onExecResult = (result) => {
          if (result != null) {
            v.pushLog(new Date().toLocaleTimeString(), "consoleLog", `${result}`);
          }
          this.code = "";
        };
        if (highElectron) {
          wv.executeJavaScript(codeToRun).then(onExecResult);
        } else {
          wv.executeJavaScript(codeToRun, onExecResult);
        }
      }
    },
    up() {
      if (this.tipIndex == 0) {
        this.tipIndex = this.codeTip.length - 1;
      } else {
        this.tipIndex--;
      }
      this.$nextTick().then(() => {
        let selectedTipEl = this.$refs.selected[0];
        if (selectedTipEl) {
          selectedTipEl.scrollIntoView(false);
        }
      });
    },
    down() {
      if (this.tipIndex == this.codeTip.length - 1) {
        this.tipIndex = 0;
      } else {
        this.tipIndex++;
      }
      this.$nextTick().then(() => {
        let selectedTipEl = this.$refs.selected[0];
        if (selectedTipEl) {
          selectedTipEl.scrollIntoView(false);
        }
      });
    },
    esc() {
      this.codeTip = [];
    },
    tab() {
      let tipProperty = this.codeTip[this.tipIndex][0];
      let codeSegments = this.code.split(".");
      codeSegments.pop();
      if (!isNaN(tipProperty)) {
        this.code = `${codeSegments.join(".")}[${tipProperty}]`;
      } else {
        codeSegments.push(tipProperty);
        this.code = codeSegments.join(".");
      }
      this.codeTip = [];
      return false;
    },
    getTip() {
      if (this.code.trim() == "") {
        this.codeTip = [];
      } else {
        let tipScript = `__codeTip('${this.code}')`;
        let onCodeTips = (tips) => {
          this.tipIndex = 0;
          this.codeTip = tips;
        };
        if (highElectron) {
          wv.executeJavaScript(tipScript).then(onCodeTips);
        } else {
          wv.executeJavaScript(tipScript, onCodeTips);
        }
      }
    },
    splitMsg(message) {
      let filterRegex = RegExp(`(${this.filterStr})`, "i");
      return message.split(filterRegex);
    },
  },
  template:
    '\n    <div class="consolePanel">\n        <div class="topMenu">\n            <!-- <a @click="clearLogs" title="clear logs">\n                <span class="iconfont icon-wrong2"></span>\n            </a> -->\n            <input placeholder="type to filter logs" type="text" v-model="filterStr" />\n            <label v-for="t in types"><input type="radio" :value="t" v-model="type">{{t}}</label>\n\n            <label><input @change="setting.saveToStorage()" type="checkbox" v-model="setting.clearLogAfterRefresh" />clearLogAfterRefresh</label>\n            <a @click="gotoStore">Useful? 5 stars?</a>\n            new:<a @click="gotoScM">Shortcuts Manager</a>\n        </div>\n        <hr>\n        <div class="logs flex1" ref="logs" @contextmenu="showMenu">\n            <div class="logItem" v-for="l in logs" :style="{color:v.logColor(l.t)}">\n                <span class="logTime">{{l.time}}:</span>\n                <!-- {{l.d}} -->\n                <span v-if="filterStr.trim()==\'\'">{{l.d}}</span>\n                <span v-if="filterStr.trim()!=\'\'" v-for="d in splitMsg(l.d)" :class="{filter:d.toLowerCase()==filterStr.toLowerCase()}">{{d}}</span>\n            </div>\n        </div>\n        <input @keydown.tab.prevent="tab" @keyup.esc.stop="esc" @keydown.up.prevent="up" @keydown.down.prevent="down" @keyup.enter="exec" @input="getTip" placeholder="type code here" type="text" v-model="code"/>\n        <div class="codeTips" v-show="codeTip.length>0">\n            <div class="helpCon">\n                <span class="help"><b>TAB</b>: choose&fill</span>  \n                <span class="help"><b>UP/DOWN</b>: switch</span> \n                <span class="help"><b>ENTER</b>: execute</span>\n            </div>\n            <hr>\n            <div class="tipsCon">\n                <div :ref="tipIndex==i?\'selected\':null" :class="{tipItem:true,selected:tipIndex==i}" v-for="(t,i) in codeTip" :key="t">\n                    <b>{{t[0]}}</b>:<span>{{t[1]}}</span>                \n                </div>\n            </div>\n        </div>\n    </div>\n    ',
});
Vue.component("CocosPanel", {
  data() {
    return {
      engineVersion: "",
      collisionEnable: false,
      colDebugDraw: false,
      ccVars: {},
      lcStorage: {},
    };
  },
  computed: {
    keys() {
      return Object.keys(this.ccVars).sort();
    },
  },
  created() {
    this.refreshVars();
  },
  methods: {
    refreshVars() {
      let collectVarsScript =
        '\n            var o = {}\n            for(var k in window){\n                if(k.startsWith("CC_")){\n                    o[k] = window[k]\n                }\n            }\n            if(cc){\n                for(let k in cc.sys){\n                    if(k.startsWith("is")){\n                        if(typeof cc.sys[k] != "function"){\n                            o[k] = cc.sys[k]\n                        }\n                    }\n                }\n                try{\n                o["enabledDynamicAtlas"] = cc.dynamicAtlasManager.enabled\n                }catch(e){\n                }\n                try{\n                    o["enabledAntiAlias"] = cc.view.isAntiAliasEnabled()\n                }catch(e){\n                }\n                try{\n                    o["enabledRetina"] = cc.view.isRetinaEnabled()\n                }catch(e){\n                }\n            \n                try{\n                    o["ENGINE_VERSION"] = cc.ENGINE_VERSION\n                }catch(e){\n                }\n\n                try{\n                    o["CollisionManager"] = cc.director.getCollisionManager().enabled\n                }catch(e){\n                }\n\n                try{\n                    o["Collision_DebugDraw"] = cc.director.getCollisionManager().enabledDebugDraw\n                }catch(e){\n                }\n            \n            }\n            \n            o\n            ';
      let onVarsCollected = (vars) => {
        this.engineVersion = vars.ENGINE_VERSION;
        this.collisionEnable = vars.CollisionManager;
        this.colDebugDraw = vars.Collision_DebugDraw;
        delete vars.ENGINE_VERSION;
        delete vars.Collision_DebugDraw;
        delete vars.CollisionManager;
        this.ccVars = vars;
      };
      if (process.versions.electron.startsWith("5.")) {
        wv.executeJavaScript(collectVarsScript).then(onVarsCollected);
      } else {
        wv.executeJavaScript(collectVarsScript, onVarsCollected);
      }
    },
    getStyle(arg) {
      if (this.ccVars[arg]) {
        return "color:white;";
      }
      return "color:grey;";
    },
    syncColEnable() {
      wv.executeJavaScript(
        `cc.director.getCollisionManager().enabled = ${this.collisionEnable}`,
      );
    },
    syncColDebugDraw() {
      wv.executeJavaScript(
        `cc.director.getCollisionManager().enabledDebugDraw = ${this.colDebugDraw}`,
      );
    },
  },
  template:
    '\n    <div class="cocosPanel">\n        <div> ENGINE_VERSION: {{engineVersion}}</div>\n        <hr>\n        <div class="varsCon">\n            <span v-for="k in keys" :key="k" class="varItem" :style="getStyle(k)">{{k}}: {{ccVars[k]}}</span>\n        </div>\n        <hr>\n        <div class="varsCon">\n                <label class="varItem"><input @change="syncColEnable" type="checkbox" v-model="collisionEnable" />CollisionManager</label>\n                <label class="varItem"><input @change="syncColDebugDraw" type="checkbox" v-model="colDebugDraw" />Collision_DebugDraw</label>\n        </div>\n    </div>\n    ',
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
    syncPortrait() {
      setting.saveToStorage();
      this.$nextTick().then(() => {
        wv.executeJavaScript("setTimeout(__resizeCvn,100)");
      });
      v.showResolutionSelector = false;
    },
    isCurrSize(arg) {
      return setting.size.join(",") == arg.join(",");
    },
    setSize(size) {
      setting.size = size;
      setting.saveToStorage();
      this.$nextTick().then(() => {
        wv.executeJavaScript("setTimeout(__resizeCvn,100)");
      });
      v.showResolutionSelector = false;
    },
    addCustom() {
      let sortedDimensions = this.costomSize.s.concat();
      sortedDimensions.sort();
      setting.extraSizes.push({
        name: this.costomSize.name,
        s: sortedDimensions,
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
    '\n    <div class="ResolutionSelector">\n        <label>\n            <input @change="syncPortrait" type="checkbox"  v-model="setting.isPortrait" />\n            isPortrait\n        </label>\n        <hr>\n\n        <div @click="setSize(s.s)" class="resoItem" v-for="s in sizes" :key="s" >\n            <span class="sizeName">\n                {{s.name}}\n                <spacer />\n                {{s.s.join("*")}}\n            </span>\n            <span class="iconfont icon-right" v-if="isCurrSize(s.s)"></span>\n            <span class="flex1"></span>\n        </div>\n        <hr v-if="setting.extraSizes.length>0">\n        <div @click="setSize(s.s)" class="resoItem" v-for="(s,i) in setting.extraSizes" :key="s" >\n            <span class="sizeName">\n                {{s.name}}\n                <spacer />\n                {{s.s.join("*")}}\n            </span>\n            <span class="iconfont icon-right" v-if="isCurrSize(s.s)"></span>\n            <!-- <span class="flex1"></span> -->\n            <a @click.stop="delSize(i)"><span class="iconfont icon-wrong2"></span></a>\n        </div>\n        <hr>\n        <a v-show="!showCustom" @click="showCustom=true">+Custom</a>\n        <div v-show="showCustom" style="display:flex;flex-direction:column;">\n            name:<input type="text" v-model="costomSize.name" />\n            width: <input type="number" v-model.number="costomSize.s[0]" />\n            \n            height:<input type="number" v-model.number="costomSize.s[1]" />\n            \n            <div style="display:flex">\n                <a @click="addCustom()">Confirm</a>\n                <spacer />\n                <a @click="showCustom=false">Cancel</a>\n            </div>\n        </div>\n    </div>',
});
Vue.component("MyHelp", {
  data() {
    return {
      show: false,
    };
  },
  template:
    '\n    <div class="helpPanel setting" v-show="show">\n    <div class="settingHeader">\n        <span class="iconfont icon-shanchu" @click="show=false" style="font-size: 1.5em;"></span>\n        <div class="settingTitle">帮助</div>\n    </div>\n    <div>\n        <h1>DrawCall分析</h1>\n        只支持>ccc2.x\n        <ul>\n            <li>\n                <div class="helpTitle">怎么打开DrawCall分析</div>\n                在场景名称上右键\n            </li>\n            <li>\n                <div class="helpTitle">为什么有时不太准确?</div>\n                drawcall包含 数字 + mk + gh + ot， 不仅仅是数字;\n                <br>\n                目前仅计算了Sprite和Label(包含自动图集，动态图集，静态图集等因素)\n                <br>\n                Shader，Meterial产生的DrawCall暂时并未包含                \n            </li>\n            <li>\n                <div class="helpTitle">mk, gh, ot是什么意思?</div>\n                mk 是 Mask, gh 是 Graphics, ot is 其他渲染组件;\n                <br>\n                他们有很多因素来影响DrawCall，暂时不方便计算，所以现在仅仅在节点树标记出来，方便知道影响DrawCall的可能因素\n            </li>\n        </ul>\n    </div>\n    </div>\n    ',
});
let setting = new Vue({
  el: "#setting",
  data: {
    logCount: 3,
    retinaEnable: true,
    autoUpdateTree: true,
    size: [320, 480],
    extraSizes: [],
    isPortrait: true,
    show: false,
    disableWebSec: false,
    clearLogAfterRefresh: true,
    extensionFile: "",
    enableExtension: true,
    showDc: false,
  },
  created() {
    let savedConfig = readConfig();
    if (savedConfig) {
      Object.assign(this, savedConfig);
      this.show = false;
    }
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
              click() {
                wv.executeJavaScript(`${item[1]}(__nd['${menuId}'])`);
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
              click() {
                wv.executeJavaScript(
                  `${item[1]}(__getComp('${v.selectedNode}','${compId}'))`,
                );
              },
            }),
          );
        });
      }
    }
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
        let minWidth = this.w + 546;
        let minHeight = this.h + 80;
        if (os.type().includes("Windows")) {
          minWidth += 20;
        }
        currentWindow.setMinimumSize(minWidth, minHeight);
        let currentSize = currentWindow.getSize();
        currentWindow.setSize(Math.max(minWidth, currentSize[0]), Math.max(minHeight, currentSize[1]));
      }
      return `width:${this.w}px;height:${this.h}px;min-width:${this.w}px;min-height:${this.h}px`;
    },
    gamePanelStyle() {
      return `max-width:${this.w}px`;
    },
  },
  methods: {
    toggleDc() {
      this.showDc = !this.showDc;
      wv.executeJavaScript("__toggleDC()");
    },
    initMv() {
      let initScript = `__dc=${this.showDc};__autoUpdateTree=${this.autoUpdateTree};
            cc.director.once(cc.Director.EVENT_BEFORE_SCENE_LAUNCH,function(){cc.view.enableRetina(${this.retinaEnable})})`;
      wv.executeJavaScript(initScript);
      return initScript;
    },
    changeSetting() {
      if (this.autoUpdateTree && v.canUpdateTree) {
        v.forceUpdateTree();
      }
      wv.executeJavaScript(`__autoUpdateTree=${this.autoUpdateTree}`);
    },
    saveToStorage() {
      this.changeSetting();
      saveConfig(this.$data);
    },
    close() {
      this.show = false;
    },
  },
});
let __lastNodeSet = new Set();
let v = new Vue({
  el: "#app",
  mounted() {
    const webviewEl = this.$refs.wv;
    wv = webviewEl;
    wv.addEventListener("dom-ready", () => {
      wv.executeJavaScript(str);
      wv.executeJavaScript("window['__lowElectron']=true");
      setting.initMv();
    });
    wv.addEventListener("ipc-message", ({ args, channel }) => {
      switch (channel) {
        case "gameState":
          this.gamePaused = args[0];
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
          this.nodeTree = args[0];
          break;
        case "showNodeDetail":
          this.nodeDetail = args[0];
          break;
      }
    });
  },
  data: {
    gamePaused: false,
    canUpdateTree: false,
    logs: [],
    nodeTree: null,
    openNodes: new Set(),
    selectedNode: "",
    nodeDetail: null,
    port: null,
    showResolutionSelector: false,
    tab: 0,
    mode: 0,
  },
  computed: {
    disableWebSec() {
      return setting.disableWebSec;
    },
    gameUrl() {
      let pathPrefix = this.mode == 0 ? "" : "build/";
      return `http://localhost:${this.port}/${pathPrefix}`;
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
    let queryParams = location.search.slice(1).split("&");
    this.port = queryParams[0].split("=")[1];
    this.mode = queryParams[1].split("=")[1];
    this.$nextTick().then(() => {
      this.$el.style.visibility = "visible";
    });
  },
  methods: {
    showMenu() {
      treeMenu.popup(remote.getCurrentWindow());
    },
    switchMode(arg) {
      this.mode = arg;
    },
    pushLog(time, t, d) {
      this.logs.push({
        time: time,
        t,
        d,
      });
      this.scrollLogToBottom();
    },
    scrollLogToBottom() {
      let logsEl = this.$refs.logs;
      this.$nextTick(() => {
        logsEl.scrollTop = logsEl.scrollHeight;
      });
    },
    forceUpdateTree() {
      this.canUpdateTree = false;
      wv.executeJavaScript("__updateTree()");
    },
    selectNode(arg) {
      this.selectedNode = arg;
      wv.executeJavaScript(`__getNodeDetail('${arg}')`);
      this.$emit("selectedNode_changed");
    },
    locateNode(uuidPath) {
      let targetNodeId = uuidPath.slice(-1)[0];
      let ancestorNodeSet = new Set(uuidPath);
      ancestorNodeSet.delete(targetNodeId);
      __lastNodeSet = ancestorNodeSet;
      this.$emit("locateNode", ancestorNodeSet);
      this.selectNode(targetNodeId);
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
        wv.executeJavaScript("cc.game.resume()");
      } else {
        wv.executeJavaScript("cc.game.pause()");
      }
    },
    refresh() {
      wv.reloadIgnoringCache();
      if (setting.clearLogAfterRefresh) {
        v.logs = [];
      }
    },
    toggleFps() {
      wv.executeJavaScript("__toggleFps()");
    },
    compile() {
      this.pushLog(
        new Date().toLocaleTimeString(),
        "consoleLog",
        "reCompiling...",
      );
      wv.executeJavaScript("__reCompile()");
      this.scrollLogToBottom();
    },
    openWvDevTool() {
      wv.openDevTools();
    },
    showSetting() {
      setting.show = true;
    },
    showHelp() {
      v.$refs.help.show = true;
    },
  },
});
