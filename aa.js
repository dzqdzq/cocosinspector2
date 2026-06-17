if (!window.__initLogListeners) {
  var __nd = {};
  let __lastAtlasId = null;
  let __dc = false;
  var __showFps = false;
  var __toggleDC = () => {
    if (cc.ENGINE_VERSION.startsWith("1.")) {
      console.warn("now drawcall function don't support ccc 1.x");
      return;
    }
    __dc = !__dc;
    __readyUpdateTree();
  };
  let __et = null;
  let __nodeEvents = null;
  var __getGobjName = (arg) => {
    let displayName = arg.name;
    if (!displayName) {
      if (arg.packageItem) {
        displayName = arg.packageItem.name;
      } else {
        if (arg.constructor) {
          displayName = arg.constructor.name;
        }
      }
    }
    return displayName;
  };
  var __aa = (treeNode, ccNode, parentOpacity = 255, includeChildren = true) => {
    if (!__et) {
      __et = cc.Node.EventType;
    }
    if (!__nodeEvents) {
      __nodeEvents = [
        __et.POSITION_CHANGED,
        __et.SCALE_CHANGED,
        __et.SIZE_CHANGED,
        __et.ROTATION_CHANGED,
        __et.COLOR_CHANGED,
        __et.ANCHOR_CHANGED,
      ];
    }
    let isScene = ccNode instanceof cc.Scene;
    treeNode.name = ccNode.name;
    treeNode.id = ccNode._id;
    treeNode.zindex = ccNode.zIndex;
    treeNode.isFairyCom = false;
    treeNode.breaks = __breakPoints[treeNode.id];
    treeNode.autoUpdate = !__donotAutoUpdates[treeNode.id];
    if (
      cc.ENGINE_VERSION.localeCompare("2.4.5", undefined, {
        numeric: true,
      }) == 1
    ) {
      treeNode.isPrefab = ccNode._prefab != null;
      if (treeNode.isPrefab && ccNode._prefab.root && ccNode._prefab.root._prefab) {
        treeNode.isLinkedPrefab = ccNode._prefab.root._prefab.asset != null;
        try {
          treeNode.isPrefabRoot = ccNode._prefab.root == ccNode;
        } catch (err) {}
        if (treeNode.isPrefabRoot && __prefabModifyDict[treeNode.id]) {
          treeNode.prefabChanged = true;
        }
      }
    }
    if (ccNode.$gobj) {
      let fairyGobj = ccNode.$gobj;
      treeNode.gobjName = __getGobjName(fairyGobj);
      treeNode.isFairyCom = fairyGobj instanceof fgui.GComponent;
    }
    treeNode.active = isScene ? true : ccNode.active;
    if (treeNode.name.length == 0 && ccNode instanceof cc.Scene) {
      treeNode.name = "CurrentScene";
    }
    treeNode.selected = false;
    let countsAsDrawCall = true;
    treeNode.activeInHierarchy =
      ccNode instanceof cc.Scene ? true : ccNode.activeInHierarchy;
    if (
      __dc &&
      treeNode.activeInHierarchy &&
      ccNode.opacity &&
      !(ccNode instanceof cc.Scene)
    ) {
      let renderComponent = ccNode.getComponent(cc.RenderComponent);
      if (renderComponent && renderComponent.enabled) {
        if (renderComponent instanceof cc.Sprite) {
          if (renderComponent.spriteFrame) {
            let texture = renderComponent.spriteFrame._texture;
            if (texture) {
              treeNode.atlasId = texture._id;
            }
          }
        } else {
          if (renderComponent instanceof cc.Label) {
            if (renderComponent._frame && renderComponent.string.length > 0) {
              let texture = renderComponent._frame._texture;
              if (texture) {
                treeNode.atlasId = texture._id;
              }
            }
          } else {
            if (renderComponent instanceof cc.Graphics) {
              if (renderComponent._impl) {
                treeNode.rtype = {
                  gh: 1,
                };
                treeNode.atlasId = renderComponent._id;
                countsAsDrawCall = false;
              }
            } else {
              if (renderComponent instanceof cc.Mask) {
                treeNode.rtype = {
                  mk: 1,
                };
                treeNode.atlasId = renderComponent._id;
                countsAsDrawCall = false;
              } else {
                treeNode.rtype = {
                  ot: 1,
                };
              }
            }
          }
        }
      }
    }
    __checkNode(ccNode);
    let drawCallCount = 0;
    let opacityInHierarchy = (treeNode.opacityInHierarchy = Number(parentOpacity && ccNode.opacity));
    if (__dc && opacityInHierarchy && treeNode.activeInHierarchy) {
      if (treeNode.atlasId && __lastAtlasId != treeNode.atlasId) {
        if (countsAsDrawCall) {
          drawCallCount++;
        }
        __lastAtlasId = treeNode.atlasId;
      }
    }
    treeNode.childCount = ccNode.children.length;
    if (includeChildren || __dc || __checkAllOneTime) {
      let shouldIncludeChildren = isScene || __openedNodes[treeNode.id] != undefined;
      if (!__checkAllOneTime && !__dc && !shouldIncludeChildren) {
        treeNode.children = [];
      } else {
        treeNode.children = ccNode.children.map((item) => {
          __nd[item._id] = item;
          return __aa({}, item, opacityInHierarchy, shouldIncludeChildren);
        });
      }
    } else {
      treeNode.children = [];
    }
    __dc &&
      (opacityInHierarchy && treeNode.activeInHierarchy
        ? (treeNode.children.forEach((item) => {
            drawCallCount += item.dc;
          }),
          (treeNode.dc = drawCallCount),
          (treeNode.rtype = treeNode.children.reduce(
            (acc, cur) => {
              if (cur.rtype) {
                for (let cur2 in cur.rtype) {
                  acc[cur2] = (acc[cur2] ? acc[cur2] : 0) + cur.rtype[cur2];
                }
              }
              return acc;
            },
            treeNode.rtype ? treeNode.rtype : {},
          )))
        : (treeNode.dc = 0));
    if (!includeChildren) {
      treeNode.children = [];
    }
    return treeNode;
  };
  var __isNodeChecked = (arg) =>
    !arg.__listened ||
    (arg._bubblingListeners &&
      !arg._bubblingListeners.hasEventListener("__haha__", __readyUpdateTree));
  var __checkAllOneTime = false;
  var __getNodeByUuidPath = (uuidPath, arg2 = false) => {
    let foundNode;
    for (let segmentUuid of uuidPath) {
      let node = __nd[segmentUuid];
      if (!node && foundNode) {
        node = foundNode.getChildByUuid(segmentUuid);
        __nd[segmentUuid] = node;
      }
      if (node) {
        foundNode = node;
        if (arg2) {
          __checkNode(node);
          __syncOpen(segmentUuid, true, false);
        }
      }
    }
    return foundNode;
  };
  var __locateNode = (arg) => {
    let node = __getNodeByUuidPath(arg, true);
    if (node) {
      __readyUpdateTree();
      __getNodeDetail(node.uuid);
    }
  };
  var __checkNode = (arg) => {
    if (__isNodeChecked(arg)) {
      arg.off(__et.MOUSE_ENTER, __onHoverNode);
      if (!(arg instanceof cc.Scene) && arg.getComponent(cc.RenderComponent)) {
        arg.on(__et.MOUSE_ENTER, __onHoverNode);
      }
      let checkBreakpoint = (arg2) => {
        if (__hasBreakPoint(arg._id, arg2)) {
          debugger;
        }
      };
      let onNodeEvent = (arg2) => {
        if (__syncNodeDetail && arg == __lastDetalNode) {
          __readyGetNodeDetail();
        }
        checkBreakpoint(arg2);
      };
      __nodeEvents.forEach((item) => {
        arg.on(item, () => {
          onNodeEvent(item);
        });
      });
      arg.on(__et.CHILD_REMOVED, (arg2) => {
        __deleteFromDt(arg2);
        __readyUpdateTree(false, arg);
        checkBreakpoint(__et.CHILD_REMOVED);
      });
      arg.on(__et.CHILD_ADDED, () => {
        __readyUpdateTree(false, arg);
        checkBreakpoint(__et.CHILD_ADDED);
      });
      arg.on(__et.CHILD_REORDER, () => {
        __readyUpdateTree(false, arg);
        checkBreakpoint(__et.CHILD_REORDER);
      });
      arg.on(__et.GROUP_CHANGED, () => {
        checkBreakpoint(__et.GROUP_CHANGED);
      });
      arg.on(__et.SIBLING_ORDER_CHANGED, () => {
        checkBreakpoint(__et.SIBLING_ORDER_CHANGED);
      });
      arg.on("__haha__", __readyUpdateTree);
      arg.on("active-in-hierarchy-changed", (arg2) => {
        if (arg.parent) {
          __readyUpdateTree(false, arg);
        }
        onNodeEvent("active-in-hierarchy-changed");
      });
      arg.__listened = true;
    } else {
      try {
        let mouseListener = arg._mouseListener;
        if (arg.activeInHierarchy && mouseListener && !mouseListener._isRegistered()) {
          cc.internal.eventManager.addListener(mouseListener, arg);
        }
      } catch (err) {}
    }
  };
  var __onHoverNode = (inputEvent) => {
    if (__hover || __designMode) {
      if (__designMode && __lastDesignNode) {
        return;
      }
      let eventTarget = inputEvent.target;
      if (__designMode) {
        eventTarget = __nd[__lockDragNode] || eventTarget;
      }
      __drawRect(eventTarget.uuid);
      __lastHoverNode = eventTarget;
      inputEvent.stopPropagation();
      inputEvent.stopPropagationImmediate();
      return;
    }
  };
  var __initLogListeners = () => {
    window.addEventListener(
      "error",
      (event) => {
        console.error(`${event.message}
${event.error.stack}`);
      },
      true,
    );
    window.addEventListener(
      "unhandledrejection",
      (rejectionEvent) => {
        console.error(`${rejectionEvent.reason}`);
      },
      true,
    );
    let serializeLogArgs = (logArgs, arg2 = 1) => {
      let serializedParts = logArgs.map((item) => {
        let item2 = "";
        if (typeof item !== "object" && typeof item !== "function") {
          item2 = String(item);
        } else {
          if (item == null) {
            return "null";
          }
          if (Array.isArray(item)) {
            if (arg2 == 3) {
              item2 = String(item);
            } else {
              item2 = `[${serializeLogArgs(item, arg2 + 1)}]`;
            }
          } else {
            let item3 = {};
            for (let item4 in item) {
              let item5 = item[item4];
              typeof item5 !== "object" &&
                typeof item5 !== "function" &&
                (item5 == null
                  ? (item3[item4] = "null")
                  : (item3[item4] = item5));
            }
            item2 = JSON.stringify(item3, null, "\x09");
          }
        }
        return item2;
      });
      if (serializedParts.length == 1) {
        return serializedParts[0];
      }
      return serializedParts.join(",");
    };
    let console_log = console.log;
    console.log = (...logArgs) => {
      console_log.call(console, ...logArgs);
      let allPrimitive = logArgs.every((arg) => {
        let argType = typeof arg;
        return argType != "function" && argType != "object";
      });
      if (!allPrimitive) {
        top.sendLog(serializeLogArgs(logArgs));
      } else {
        top.sendLog(cc.js.formatStr(...logArgs));
      }
    };
    let console_info = console.info;
    console.info = (...logArgs) => {
      console_info.call(console, ...logArgs);
      let allPrimitive = logArgs.every((arg) => {
        let argType = typeof arg;
        return argType != "function" && argType != "object";
      });
      if (!allPrimitive) {
        top.sendLog(serializeLogArgs(logArgs));
      } else {
        top.sendLog(cc.js.formatStr(...logArgs));
      }
    };
    let console_error = console.error;
    console.error = (...logArgs) => {
      console_error.call(console, ...logArgs);
      let allPrimitive = logArgs.every((arg) => {
        let argType = typeof arg;
        return argType != "function" && argType != "object";
      });
      if (!allPrimitive) {
        top.sendError(serializeLogArgs(logArgs));
      } else {
        top.sendError(cc.js.formatStr(...logArgs));
      }
    };
    let console_warn = console.warn;
    console.warn = (...logArgs) => {
      console_warn.call(console, ...logArgs);
      let allPrimitive = logArgs.every((arg) => {
        let argType = typeof arg;
        return argType != "function" && argType != "object";
      });
      if (!allPrimitive) {
        top.sendWarn(serializeLogArgs(logArgs));
      } else {
        top.sendWarn(cc.js.formatStr(...logArgs));
      }
    };
  };
  var __setHover = (arg) => {
    __hover = arg;
    __checkHover();
    if (!arg) {
      __clearRect();
    }
  };
  var __lastDesignNode = null;
  var __designMode = false;
  var __toggleDesignMode = (arg) => {
    __designMode = arg;
    __checkHover();
    if (!arg) {
      __clearRect();
    }
  };
  var __checkHover = () => {
    let hoverRootNode = cc.find("GRoot") || cc.Canvas.instance.node;
    cc.director.getScene().children.forEach((item) => {
      if (!item.getComponent(cc.Canvas) && cc.game.isPersistRootNode(item)) {
        item.off(cc.Node.EventType.TOUCH_CANCEL, __hoverF, null, true);
        item.off(cc.Node.EventType.TOUCH_MOVE, __hoverF, null, true);
        item.off(cc.Node.EventType.TOUCH_START, __hoverF, null, true);
        item.off(cc.Node.EventType.TOUCH_END, __touchHover, null, true);
      }
    });
    let scene = cc.director.getScene();
    scene.activeInHierarchy = true;
    if (__hover || __designMode) {
      __registerHover(scene);
      __registerHover(hoverRootNode);
      __checkAllOneTime = true;
      __readyUpdateTree();
    } else {
      __unRegisterHover(scene);
      __unRegisterHover(hoverRootNode);
    }
  };
  var __registerHover = (arg) => {
    if (!arg) {
      return;
    }
    if (arg instanceof cc.Scene) {
      try {
        Object.defineProperties(arg, {
          activeInHierarchy: {
            get() {
              return true;
            },
          },
        });
      } catch (err) {}
    }
    if (!__et) {
      __et = cc.Node.EventType;
    }
    arg.on(__et.TOUCH_CANCEL, __hoverF, null, true);
    arg.on(__et.TOUCH_MOVE, __hoverF, null, true);
    arg.on(__et.TOUCH_START, __hoverF, null, true);
    arg.on(__et.MOUSE_DOWN, __hoverF, null, true);
    arg.on(__et.MOUSE_UP, __hoverF, null, true);
    arg.on(__et.TOUCH_END, __touchHover, null, true);
  };
  var __unRegisterHover = (arg) => {
    if (!arg) {
      return;
    }
    if (arg instanceof cc.Scene) {
      try {
        Object.defineProperties(arg, {
          activeInHierarchy: {
            get() {
              return true;
            },
          },
        });
      } catch (err) {}
    }
    if (!__et) {
      __et = cc.Node.EventType;
    }
    arg.off(__et.MOUSE_DOWN, __hoverF, null, true);
    arg.off(__et.MOUSE_UP, __hoverF, null, true);
    arg.off(__et.TOUCH_CANCEL, __hoverF, null, true);
    arg.off(__et.TOUCH_MOVE, __hoverF, null, true);
    arg.off(__et.TOUCH_START, __hoverF, null, true);
    arg.off(__et.TOUCH_END, __touchHover, null, true);
  };
  var __touchHover = (arg) => {
    if (__hover || __designMode) {
      if (__hover && __lastHoverNode) {
        let { uuidPath } = __getPath(__lastHoverNode);
        top.locateNode(uuidPath);
      }
      if (__designMode && __lastDesignNode) {
        let { uuidPath } = __getPath(__lastDesignNode);
        top.locateNode(uuidPath);
        __drawRect(__lastDesignNode.uuid);
        __lastDesignNode = null;
      }
      if (arg) {
        arg.stopPropagation();
        arg.stopPropagationImmediate();
      }
      return;
    }
  };
  var __lastHoverNode;
  var __hoverF = (arg) => {
    if (__hover || __designMode) {
      arg.stopPropagation();
      arg.stopPropagationImmediate();
      if (__designMode) {
        if (!__et) {
          __et = cc.Node.EventType;
        }
        switch (arg.type) {
          case __et.TOUCH_START:
            __lastDesignNode = __lastHoverNode;
            if (__lastDesignNode && __lastDesignNode.isValid) {
              if (__lastDesignNode.parent) {
                let parentLayout = __lastDesignNode.parent.getComponent(cc.Layout);
                if (parentLayout) {
                  parentLayout.enabled = false;
                }
              }
              let widget = __lastDesignNode.getComponent(cc.Widget);
              if (widget) {
                widget.enabled = false;
              }
            }
            break;
          case __et.TOUCH_MOVE:
            let touchDelta = arg.getDelta();
            if (!__lastDesignNode.isValid) {
              return;
            }
            __lastDesignNode.x += touchDelta.x;
            __lastDesignNode.y += touchDelta.y;
            break;
          case __et.TOUCH_CANCEL:
            __touchHover();
            break;
        }
      }
      return;
    }
  };
  var __lockDragNode = null;
  var __toggleDrag = (arg) => {
    __lockDragNode = arg;
  };
  var __donotAutoUpdates = {};
  var __donotAutoUpdate = (arg) => {
    if (__donotAutoUpdates[arg]) {
      delete __donotAutoUpdates[arg];
    } else {
      __donotAutoUpdates[arg] = true;
    }
    __readyUpdateTree();
  };
  var __breakPoints = {};
  var __setBreakPoint = (nodeId, arg2) => {
    if (!__breakPoints[nodeId]) {
      __breakPoints[nodeId] = {};
    }
    __breakPoints[nodeId][arg2] = true;
    __readyUpdateTree();
  };
  var __hasBreakPoint = (nodeId, arg2) => {
    if (!__breakPoints[nodeId]) {
      return false;
    }
    return __breakPoints[nodeId][arg2];
  };
  var __removeBreakPoint = (arg) => {
    delete __breakPoints[arg];
    __readyUpdateTree();
  };
  var __removeAllBreakPoint = () => {
    __breakPoints = {};
    __readyUpdateTree();
  };
  let retryTime = 0;
  var __initSf = (arg = false) => {
    if (!window.cc) {
      if (retryTime < 40) {
        setTimeout(() => {
          __initSf(true);
        }, 100);
        retryTime++;
        return;
      }
      if (arg) {
        if (frames.length > 0 && frames[0].cc) {
        } else {
          console.error("maybe this is not a CocosCreator Game");
        }
      }
      return;
    }
    cc.log = console.log;
    cc.warn = console.warn;
    cc.error = console.error;
    if (CC_PREVIEW && !cc.ENGINE_VERSION.startsWith("1.")) {
      window.addEventListener(
        "resize",
        (arg2) => {
          arg2.stopImmediatePropagation();
          arg2.stopPropagation();
          __updateResize();
        },
        {
          capture: true,
        },
      );
    }
    cc.director.on(cc.Director.EVENT_AFTER_SCENE_LAUNCH, () => {
      __prefabModifyDict = {};
      __removeOtherNodes();
      __readyUpdateTree(true);
      top.sendGameState(cc.game.isPaused());
      __toggleFps(__showFps);
      __checkHover();
    });
    if (cc.director.getScene()) {
      __readyUpdateTree(true);
    }
    let originalPause = cc.game.pause;
    cc.game.pause = () => {
      originalPause.call(cc.game);
      top.sendGameState(cc.game.isPaused());
    };
    let resume = cc.game.resume;
    cc.game.resume = () => {
      resume.call(cc.game);
      top.sendGameState(cc.game.isPaused());
    };
    cc._isContextMenuEnable = true;
  };
  var __updateResize = () => {
    if (!CC_PREVIEW) {
      return;
    }
    cc.director
      .getScene()
      .getComponentsInChildren(cc.Widget)
      .forEach((item) => {
        if (item.isValid) {
          if (cc.Widget.AlignMode) {
            if (item.alignMode == cc.Widget.AlignMode.ON_WINDOW_RESIZE) {
              item.updateAlignment();
            }
          } else {
            if (item.enabledInHierarchy) {
              item.updateAlignment();
            }
          }
        }
      });
  };
  var __removeOtherNodes = () => {
    if (cc.ENGINE_VERSION.startsWith("1.")) {
      return;
    }
    let contentEl = document.querySelector("#content");
    if (contentEl && contentEl.parentElement != document.body) {
      document.body.append(contentEl);
    }
    let wrapperEl = document.querySelector(".wrapper");
    if (wrapperEl) {
      wrapperEl.style.border = "none";
    }
    let contentWrapEl = document.querySelector(".contentWrap");
    if (contentWrapEl) {
      contentWrapEl.style.overflow = "hidden";
      contentWrapEl.style.height = "100%";
      contentWrapEl.style.width = "100%";
    }
    let hiddenContainer = document.createElement("div");
    hiddenContainer.style.display = "none";
    document.body.append(hiddenContainer);
    let bodyChildren = Array.from(document.body.children);
    let canvasParent = null;
    for (const childEl of bodyChildren) {
      childEl != hiddenContainer &&
        (childEl.id || childEl.classList.length > 0) &&
        (!childEl.contains(cc.game.canvas) ? hiddenContainer.append(childEl) : (canvasParent = childEl));
    }
    if (canvasParent) {
    }
    __resizeCvn();
  };
  var __resizeCvn = () => {
    if (CC_BUILD) {
      return;
    }
    let canvas = cc.game.canvas;
    canvas &&
      (!cc.ENGINE_VERSION.startsWith("1.") && cc.view.setFrameSize
        ? (cc.view.setFrameSize(window.innerWidth, window.innerHeight),
          __updateResize())
        : ((canvas.style.height = `${window.innerHeight}px`),
          (canvas.style.width = `${window.innerWidth}px`)));
  };
  var __reCompile = () => {
    let updateDbUrl = `${window.location.href}update-db`;
    let xhr = new XMLHttpRequest();
    xhr.onreadystatechange = () => {
      if (xhr.readyState === 4 && xhr.status === 200) {
      }
    };
    xhr.open("GET", updateDbUrl, true);
    xhr.send(null);
  };
  var __deleteFromDt = (arg) => {
    delete __nd[arg._id];
    if (arg.children) {
      arg.children.forEach((item) => {
        __deleteFromDt(item);
      });
    }
  };
  var __toggleNode = (arg) => {
    let node = __nd[arg];
    if (node) {
      node.active = !node.active;
    }
    if (__hasNodeAsset(node)) {
      __savePrefabInfo(node, "active", node.active);
    }
    __readyUpdateTree();
  };
  let stopSyncDetailOneTime = false;
  var __prefabModifyDict = {};
  var __getPrefabNode = ({ _prefab: prefabInfo }) => {
    let _id = prefabInfo.root._id;
    if (!__prefabModifyDict[_id]) {
      __prefabModifyDict[_id] = {};
    }
    let prefabDict = __prefabModifyDict[_id];
    if (!prefabDict[prefabInfo.fileId]) {
      prefabDict[prefabInfo.fileId] = {};
    }
    let fileEntry = prefabDict[prefabInfo.fileId];
    if (!fileEntry.nodeDetail) {
      fileEntry.nodeDetail = {};
    }
    return fileEntry;
  };
  var __savePrefabInfo = (node, propertyKey, propertyValue) => {
    let root = node._prefab.root;
    const isNewPrefabRoot = !__prefabModifyDict[root.uuid];
    let prefabEntry = __getPrefabNode(node);
    prefabEntry.nodeDetail[propertyKey] = propertyValue;
    return isNewPrefabRoot;
  };
  var __getPrefabChanges = (arg) => {
    let node = __nd[arg];
    if (!node) {
      return {};
    }
    if (node._prefab && node._prefab.asset) {
      let assetData = node._prefab.asset.data;
      if (!__prefabModifyDict[arg]) {
        return {};
      }
      let changesMap = {};
      let assetUuid = node._prefab.asset._uuid;
      changesMap[assetUuid] = __prefabModifyDict[arg];
      return changesMap;
    }
    return {};
  };
  var __savePrefabComp = (component, propertyKey, propertyValue) => {
    let ownerNode = component.node;
    if (!ownerNode) {
      return false;
    }
    let root = ownerNode._prefab.root;
    const isNewPrefabRoot = !__prefabModifyDict[root.uuid];
    let prefabEntry = __getPrefabNode(ownerNode);
    let className = cc.js.getClassName(component);
    if (!prefabEntry[className]) {
      prefabEntry[className] = {};
    }
    let compPropsByIndex = prefabEntry[className];
    let compIndex = ownerNode.getComponents(component.constructor).indexOf(component);
    if (!compPropsByIndex[compIndex]) {
      compPropsByIndex[compIndex] = {};
    }
    compPropsByIndex[compIndex][propertyKey] = propertyValue;
    return isNewPrefabRoot;
  };
  var __getPrefabUuid = (arg) => {
    let node = __nd[arg];
    if (!node) {
      return null;
    }
    if (node._prefab && node._prefab.asset) {
      return node._prefab.asset._uuid;
    }
    return null;
  };
  var __syncNode = (nodeUuid, propertyKey, propertyValue) => {
    stopSyncDetailOneTime = true;
    let ccNode = __nd[nodeUuid];
    if (
      propertyKey == "angle" &&
      (cc.ENGINE_VERSION.startsWith("2.0") ||
        cc.ENGINE_VERSION.startsWith("1."))
    ) {
      propertyKey = "rotation";
    }
    let needsTreeUpdate = false;
    if (__hasNodeAsset(ccNode)) {
      needsTreeUpdate = __savePrefabInfo(ccNode, propertyKey, propertyValue);
    }
    if (propertyKey == "color") {
      propertyValue = cc.Color.BLACK.fromHEX(propertyValue);
    } else {
      propertyValue = Number(propertyValue);
    }
    if (ccNode && ccNode[propertyKey] != propertyValue) {
      const oldValue = ccNode[propertyKey];
      ccNode[propertyKey] = propertyValue;
      if (!needsTreeUpdate) {
        switch (propertyKey) {
          case "opacity":
            needsTreeUpdate = oldValue == 0 || propertyValue == 0;
            break;
        }
      }
      if (needsTreeUpdate) {
        __readyUpdateTree(false, ccNode);
      }
    }
    stopSyncDetailOneTime = false;
  };
  var __syncNodeColor = (nodeUuid, arg2) => {
    let ccNode = __nd[nodeUuid];
    arg2 = arg2.map((item) => item * 255);
    if (ccNode) {
      ccNode.color = cc.color(...arg2);
    }
  };
  var __toggleFps = (arg) => {
    if (!cc.debug) {
      cc.director.setDisplayStats(arg);
      return;
    }
    cc.debug.setDisplayStats(arg);
  };
  var __duplicateNode = (arg) => {
    let sourceNode = __nd[arg];
    let cloneNode = cc.instantiate(sourceNode);
    cloneNode.parent = sourceNode.parent;
  };
  var __removeNode = (arg) => {
    let node = __nd[arg];
    if (node) {
      node.removeFromParent();
    }
  };
  let __fcom = null;
  if (!__fcom && window.fgui) {
    try {
      __fcom = new fgui.GComponent();
    } catch (err) {}
  }
  const getComponentMethodNames = (arg) => {
    let protoKeys = Object.keys(arg.__proto__);
    return protoKeys.filter((entry) => {
      if (
        entry in cc.RenderComponent.prototype ||
        entry.startsWith("_") ||
        entry.startsWith("get")
      ) {
        return false;
      }
      let entry2 = arg[entry];
      return (
        typeof entry2 === "function" &&
        entry2.length == 0 &&
        entry2.name != "warn"
      );
    });
  };
  var __getPropertyDetail = (owner, propertyKey, propertyValue, isArrayItem = false) => {
    let valueType = typeof propertyValue;
    let __attrs__ = owner.constructor.__attrs__;
    if (valueType != "function" && valueType != "object") {
      if (__attrs__ && __attrs__[`${propertyKey}\$_\$type`] == "Enum") {
        return [
          __attrs__[`${propertyKey}\$_\$enumList`].find(
            (entry) => entry.value == propertyValue,
          ),
          "enum",
          __attrs__[`${propertyKey}\$_\$enumList`],
        ];
      }
      return [propertyValue, valueType];
    } else {
    }
    if (propertyValue == null || propertyValue == undefined) {
      if (__attrs__) {
        if (cc.js.isChildClassOf(__attrs__[`${propertyKey}\$_\$ctor`], cc.Asset)) {
          return [
            `${cc.js.getClassName(__attrs__[`${propertyKey}\$_\$ctor`]).slice(3)}:@null||null`,
            "asset",
          ];
        }
        if (cc.js.isChildClassOf(__attrs__[`${propertyKey}\$_\$ctor`], cc.Node)) {
          return [
            `${cc.js.getClassName(__attrs__[`${propertyKey}\$_\$ctor`]).slice(3)}:@null|null`,
            "node",
          ];
        }
        if (cc.js.isChildClassOf(__attrs__[`${propertyKey}\$_\$ctor`], cc.Component)) {
          return [
            `${cc.js.getClassName(__attrs__[`${propertyKey}\$_\$ctor`])}:@null|null`,
            "comp",
          ];
        }
      }
      return [propertyValue];
    }
    if (propertyValue instanceof cc.Component) {
      const { uuidPath } = __getPath(propertyValue.node);
      return [
        `${cc.js.getClassName(propertyValue)}:@${propertyValue.node ? propertyValue.node.name : propertyValue.node}|${uuidPath.join("//")}`,
        "comp",
      ];
    } else {
      if (propertyValue instanceof cc.Asset) {
        return [
          `${cc.js.getClassName(propertyValue).slice(3)}:@${propertyValue.name}||${propertyValue._uuid}`,
          "asset",
        ];
      } else {
        if (propertyValue instanceof cc.Color) {
          return [`#${propertyValue.toHEX("#rrggbb")}`, "color"];
        } else {
          if (propertyValue instanceof cc.ValueType) {
            return [`${propertyValue.constructor.name}:${propertyValue.toString()}`, "value"];
          } else {
            if (propertyValue.constructor == cc.Node) {
              const { uuidPath } = __getPath(propertyValue);
              if (propertyKey != "node") {
                return [`Node:@${propertyValue.name}|${uuidPath.join("//")}`, "node"];
              }
            } else {
              if (!(propertyValue instanceof Function)) {
                if (window.fgui && propertyValue instanceof fgui.GObject) {
                  const { uuidPath } = __getPath(propertyValue.node);
                  if (propertyKey != "node") {
                    return [
                      `Node:@${__getGobjName(propertyValue)}|${uuidPath.join("//")}`,
                      "node",
                    ];
                  }
                } else {
                  if (Array.isArray(propertyValue) && !isArrayItem) {
                    return [
                      propertyValue.map((item, item2) =>
                        __getPropertyDetail(owner, item2, item, true),
                      ),
                      "array",
                    ];
                  }
                  return [
                    `\$${propertyValue.constructor ? propertyValue.constructor.name : "object"}`,
                    "obj",
                  ];
                }
              } else {
                return [
                  `\$${propertyValue.constructor ? propertyValue.constructor.name : "object"}`,
                  "obj",
                ];
              }
            }
          }
        }
      }
    }
  };
  var __getComDetail = (component, arg2 = false) => {
    let detail = {};
    let propKeys = arg2 ? component.constructor.__props__ : Object.keys(component);
    for (let propKey of propKeys) {
      if (arg2) {
        if (propKey.startsWith("_")) {
          continue;
        }
        detail.isCC_COM = true;
      } else {
        detail.isCC_COM = false;
      }
      if (
        !(
          propKey in
          {
            name: "",
            uuid: "",
            enabled: "",
          }
        ) &&
        propKey in cc.Component.prototype
      ) {
        continue;
      }
      detail[propKey] = __getPropertyDetail(component, propKey, component[propKey]);
    }
    cc.Button &&
      component instanceof cc.Button &&
      (component.transition != cc.Button.Transition.SPRITE &&
        (delete detail.hoverSprite,
        delete detail.pressedSprite,
        delete detail.disabledSprite,
        delete detail.normalSprite),
      component.transition != cc.Button.Transition.COLOR &&
        (delete detail.hoverColor,
        delete detail.pressedColor,
        delete detail.disabledColor,
        delete detail.normalColor),
      component.transition != cc.Button.Transition.SCALE && delete detail.zoomScale,
      !component.enableAutoGrayEffect &&
        (delete detail.grayMaterial, delete detail.normalMaterial));
    component instanceof cc.Sprite &&
      component.type != cc.Sprite.Type.FILLED &&
      (delete detail.fillType,
      delete detail.fillRange,
      delete detail.fillStart,
      delete detail.fillCenter);
    if (cc.Layout && component instanceof cc.Layout) {
      if (component.type == cc.Layout.Type.NONE) {
        delete detail.horizontalDirection;
        delete detail.verticalDirection;
        delete detail.startAxis;
        delete detail.spacingX;
        delete detail.spacingY;
        delete detail.cellSize;
        component.resizeMode == cc.Layout.ResizeMode.NONE &&
          (delete detail.paddingBottom,
          delete detail.paddingTop,
          delete detail.paddingLeft,
          delete detail.paddingRight);
      }
      component.type == cc.Layout.Type.HORIZONTAL &&
        (delete detail.spacingY,
        delete detail.verticalDirection,
        delete detail.paddingBottom,
        delete detail.paddingTop);
      component.type == cc.Layout.Type.VERTICAL &&
        (delete detail.spacingX,
        delete detail.horizontalDirection,
        delete detail.paddingLeft,
        delete detail.paddingRight);
      component.resizeMode != cc.Layout.ResizeMode.CHILDREN && delete detail.cellSize;
      component.type != cc.Layout.Type.GRID && delete detail.startAxis;
    }
    if (component instanceof cc.Widget) {
      if (cc.Widget.AlignMode) {
      }
      delete detail.isStretchHeight;
      delete detail.isStretchWidth;
      delete detail.isAbsoluteHorizontalCenter;
      delete detail.isAbsoluteVerticalCenter;
      delete detail.isAbsoluteTop;
      delete detail.isAbsoluteBottom;
      delete detail.isAbsoluteRight;
      delete detail.isAbsoluteLeft;
    }
    if (cc.Label && component instanceof cc.Label) {
      if (cc.BitmapFont && component.font instanceof cc.BitmapFont) {
        delete detail.enableBold;
        delete detail.enableItalic;
        delete detail.enableUnderline;
        delete detail.enableWrapText;
        delete detail.fontFamily;
        delete detail.cacheMode;
      } else {
        delete detail.spacingX;
      }
    }
    detail.name = component.name;
    detail.uuid = component.uuid;
    detail.enabled = component.enabled;
    detail.cid = component.__cid__;
    try {
      detail.__methods___ = getComponentMethodNames(component);
    } catch (err) {
      detail.__methods___ = [];
    }
    return detail;
  };
  var __hover = false;
  let __lastDetalNode;
  var __getNodeDetail = (nodeUuid, arg2 = true) => {
    if (!__fcom && window.fgui) {
      __fcom = new fgui.GComponent();
    }
    let ccNode = __nd[nodeUuid];
    if (ccNode) {
      __lastDetalNode = ccNode;
      let { name, active, x, y, angle, scaleX, scaleY } = ccNode;
      let nodeDetail = {
        id: nodeUuid,
        active,
        name,
        x,
        y,
        angle,
        scaleX,
        scaleY,
      };
      if (
        cc.ENGINE_VERSION.startsWith("2.0") ||
        cc.ENGINE_VERSION.startsWith("1.")
      ) {
        nodeDetail.angle = ccNode.rotation;
      }
      if (ccNode.__proto__.hasOwnProperty("z")) {
        nodeDetail.z = ccNode.z;
        nodeDetail.scaleZ = ccNode.scaleZ;
      }
      if (cc.ENGINE_VERSION.startsWith("3.")) {
      } else {
        let { width, height, anchorX, anchorY, opacity, group, skewX, skewY } =
          ccNode;
        Object.assign(nodeDetail, {
          width,
          height,
          anchorX,
          anchorY,
          opacity,
          group,
          skewX,
          skewY,
        });
        let nodeColor = ccNode.color;
        nodeDetail.color = `#${nodeColor.toHEX("#rrggbb")}`;
      }
      if (arg2) {
        let gobjDetail = null;
        if (ccNode.$gobj) {
          let fairyGobj = ccNode.$gobj;
          let gobjPlain = {
            ...fairyGobj,
          };
          for (let fcomKey in __fcom) {
            delete gobjPlain[fcomKey];
          }
          gobjPlain.name = fairyGobj.constructor.name;
          gobjDetail = gobjPlain;
          nodeDetail.gobjName = __getGobjName(fairyGobj);
        }
        let componentsList = ccNode._components.concat();
        if (gobjDetail) {
          componentsList.unshift(gobjDetail);
        }
        nodeDetail.coms = componentsList.map((item) =>
          __getComDetail(item, item instanceof cc.Component),
        );
        componentsList.length = 0;
      }
      nodeDetail.includeComps = arg2;
      top.showNodeDetail(nodeDetail);
    }
  };
  var __hasNodeAsset = (arg) =>
    arg._prefab &&
    arg._prefab.root &&
    arg._prefab.root._prefab &&
    arg._prefab.root._prefab.asset;
  var __setComAttr = (nodeUuid, compUuid, propertyKey, propertyValue, arrayElementValue) => {
    let ccNode = __nd[nodeUuid];
    if (ccNode) {
      let component = ccNode._components.find((entry) => entry.uuid == compUuid);
      if (component) {
        if (component[propertyKey] instanceof cc.Color) {
          propertyValue = cc.Color.BLACK.clone().fromHEX(propertyValue);
        }
        let needsTreeUpdate = false;
        if (Array.isArray(component[propertyKey]) && typeof propertyValue === "number") {
          component[propertyKey][propertyValue] = arrayElementValue;
        } else {
          component[propertyKey] = propertyValue;
          if (__hasNodeAsset(ccNode)) {
            needsTreeUpdate = __savePrefabComp(component, propertyKey, propertyValue);
          }
        }
        if (__dc || needsTreeUpdate) {
          __readyUpdateTree();
        }
        if (component instanceof cc.Button && propertyKey == "transition") {
          __getNodeDetail(nodeUuid);
        }
      }
    }
  };
  var __execCompMethod = (nodeUuid, compUuid, methodName) => {
    let ccNode = __nd[nodeUuid];
    if (ccNode) {
      let matchingComps = ccNode._components.filter((entry) => entry.uuid == compUuid);
      if (matchingComps[0] && matchingComps[0][methodName]) {
        matchingComps[0][methodName]();
      }
    }
  };
  var __toggleComp = (nodeUuid, arg2) => {
    let ccNode = __nd[nodeUuid];
    if (ccNode) {
      let matchingComps = ccNode._components.filter((entry) => entry.uuid == arg2);
      if (matchingComps[0]) {
        matchingComps[0].enabled = !matchingComps[0].enabled;
        let needsTreeUpdate = false;
        if (__hasNodeAsset(ccNode)) {
          needsTreeUpdate = __savePrefabComp(matchingComps[0], "enabled", matchingComps[0].enabled);
        }
        __getNodeDetail(nodeUuid);
        if (__dc || needsTreeUpdate) {
          __readyUpdateTree();
        }
      }
    }
  };
  var __swapPos = (sourceUuid, arg2) => {
    let sourceNode = __nd[sourceUuid];
    let targetNode = __nd[arg2];
    if (!targetNode || !sourceNode) {
      return;
    }
    let targetParent = targetNode.parent;
    let targetSiblingIndex = targetNode.getSiblingIndex();
    sourceNode.parent = targetParent;
    sourceNode.setSiblingIndex(targetSiblingIndex);
  };
  var __removeComp = (nodeUuid, arg2) => {
    let ccNode = __nd[nodeUuid];
    if (ccNode) {
      let matchingComps = ccNode._components.filter((entry) => entry.uuid == arg2);
      if (matchingComps[0]) {
        ccNode.removeComponent(matchingComps[0]);
        getSchedule().scheduleOnce(() => {
          __getNodeDetail(nodeUuid);
          if (__dc) {
            __readyUpdateTree();
          }
        });
      }
    }
  };
  var getSchedule = () =>
    cc.Canvas.instance ||
    cc.director.getScene().getComponentInChildren(cc.Component);
  var __syncNodeDetail = false;
  let __getDetailFun;
  var __readyGetNodeDetail = () => {
    if (__getDetailFun) {
      return;
    }
    if (stopSyncDetailOneTime) {
      stopSyncDetailOneTime = false;
      return;
    }
    if (!__syncNodeDetail) {
      return;
    }
    __getDetailFun = () => {
      __getDetailFun = null;
      if (!__syncNodeDetail) {
        return;
      }
      __getNodeDetail(__lastDetalNode._id, false);
    };
    getSchedule().scheduleOnce(__getDetailFun);
  };
  var __openedNodes = {};
  var __syncOpen = (nodeId, isOpen, updateTree = true) => {
    if (isOpen) {
      __openedNodes[nodeId] = true;
      if (updateTree) {
        __readyUpdateTree();
      }
    } else {
      delete __openedNodes[nodeId];
    }
  };
  var __syncOpenFcom = (arg) => {
    let node = __nd[arg];
    if (node.children.length == 1 && node.children[0].name == "Container") {
      __syncOpen(node.children[0]._id, true, true);
    }
  };
  let __updateTid = 0;
  var __readyUpdateTree = (forceUpdate = false, arg2 = null) => {
    if (arg2 && !__dc) {
      const nodeId = arg2._id;
      if (__donotAutoUpdates[nodeId]) {
        return;
      }
      for (let ancestorId in __donotAutoUpdates) {
        if (arg2.isChildOf(__nd[ancestorId])) {
          return;
        }
      }
    }
    if (!__autoUpdateTree && !forceUpdate) {
      top.canUpdateTree();
      return;
    }
    let scene = cc.director.getScene();
    if (!scene) {
      return;
    }
    if (scene.children.length == 0) {
      return;
    }
    getSchedule().unschedule(__updateTree);
    clearTimeout(__updateTid);
    if (Date.now() - __lastTreeTime > 2000) {
      __updateTree();
      return;
    }
    if (cc.game.isPaused()) {
      __updateTid = setTimeout(() => {
        __updateTree();
      }, 90);
    } else {
      getSchedule().scheduleOnce(__updateTree, 0.09);
    }
  };
  var __lastTreeTime = 0;
  var __updateTree = () => {
    let scene = cc.director.getScene();
    if (!scene) {
      return;
    }
    if (cc.ENGINE_VERSION.startsWith("1.")) {
      __dc = false;
    }
    __lastAtlasId = null;
    __lastTreeTime = Date.now();
    top.sendTree(__aa({}, scene));
    __checkAllOneTime = false;
  };
  var __autoUpdateTree = true;
  __initLogListeners();
  __initSf();
  var __codeTip = (arg) => {
    if (arg.startsWith("__")) {
      return [];
    }
    let pathParts = arg.split(".");
    let filterPrefix = pathParts.pop();
    if (filterPrefix.includes("(")) {
      filterPrefix = filterPrefix.split("(")[0];
    }
    filterPrefix = filterPrefix.toLowerCase();
    let context = window[pathParts.shift()] || window;
    if (!context) {
      return [];
    }
    while (pathParts.length > 0) {
      let pathSegment = pathParts.shift();
      if (!context) {
        return [];
      }
      context = context[pathSegment];
    }
    if (!context) {
      return [];
    }
    let suggestions = [];
    let ownProps =
      context == cc || context == window ? [] : Object.getOwnPropertyNames(context);
    let propNameSet = new Set(ownProps);
    for (let propName in context) {
      propNameSet.add(propName);
    }
    ownProps = Array.from(propNameSet);
    for (let propName of ownProps) {
      if (propName.startsWith("__")) {
        continue;
      }
      let propValue = context[propName];
      if (filterPrefix != "" && !propName.toLowerCase().includes(filterPrefix)) {
        continue;
      }
      if (typeof propValue === "function") {
        let fn = propValue;
        if (fn.length == 0) {
          suggestions.push([propName, "function()"]);
        } else {
          let fnSource = fn.toString();
          let fnSignatureLine = fnSource.split("\x0a").shift();
          let isNative = fnSource.includes("[native code]");
          fnSignatureLine = fnSignatureLine.replace(`function ${fn.name}`, "function");
          if (!fnSignatureLine.endsWith("{")) {
            let parenIndex = fnSignatureLine.indexOf("){");
            let spaceIndex = fnSignatureLine.indexOf(") {");
            if (parenIndex > spaceIndex) {
              fnSignatureLine = fnSignatureLine.slice(0, parenIndex + 1);
            } else {
              fnSignatureLine = fnSignatureLine.slice(0, 2 + 1);
            }
          } else {
            fnSignatureLine = fnSignatureLine.replace("{", "");
          }
          if (isNative && fnSignatureLine == "function()") {
            fnSignatureLine = "function(";
            let paramNames = [];
            for (let paramIndex = 1; paramIndex <= fn.length; paramIndex++) {
              paramNames.push(`arg${paramIndex}`);
            }
            fnSignatureLine += `${paramNames.join(",")})`;
          }
          suggestions.push([propName, fnSignatureLine]);
        }
      } else {
        if (typeof propValue === "object") {
          if (Array.isArray(propValue)) {
            suggestions.push([propName, `[](length:${propValue.length})`]);
          } else {
            suggestions.push([
              propName,
              propValue == null
                ? "null"
                : propValue.constructor
                  ? propValue.constructor.name
                  : "object",
            ]);
          }
        } else {
          propValue = typeof propValue === "string" ? propValue : String(propValue);
          if (propValue.length > 100) {
            propValue = `${propValue.slice(0, 100)}...`;
          }
          suggestions.push([propName, `"${propValue}"`]);
        }
      }
    }
    suggestions.sort();
    suggestions.sort(
      (a, b) =>
        a[0].toLowerCase().indexOf(filterPrefix) - b[0].toLowerCase().indexOf(filterPrefix),
    );
    return suggestions;
  };
  var __searchComs = (classNameFilter, arg2) => {
    let rootNode = __nd[arg2];
    if (!rootNode) {
      rootNode = cc.director.getScene();
    }
    classNameFilter = classNameFilter.toLowerCase();
    let components = rootNode.getComponentsInChildren(cc.Component);
    components = components.filter((entry) =>
      cc.js.getClassName(entry).toLowerCase().includes(classNameFilter),
    );
    return components.map((item) => {
      let { uuid } = item;
      let item2 = cc.js.getClassName(item);
      let item3 = item.node.activeInHierarchy && item.node.opacity > 0;
      let { path, uuidPath } = __getPath(item.node);
      return {
        name: item2,
        uuid,
        visible: item3,
        path,
        uuidPath,
        nodeUuid: item.node.uuid,
      };
    });
  };
  var __printPath = (arg) => {
    let path = __getPathByid(arg);
    console.log(path);
    return path;
  };
  var __getPathByid = (arg) => {
    let node = __nd[arg];
    if (node) {
      let { path } = __getPath(node);
      return path;
    } else {
      return "";
    }
  };
  var __storeCompInGlobal = (nodeUuid, arg2) => {
    let component = __getComp(nodeUuid, arg2);
    if (component) {
      window.comp1 = component;
      let message = `component: ${component.name}, store in comp1 already!`;
      console.log(message);
      return message;
    }
    return "";
  };
  var __getComp = (nodeUuid, arg2) => {
    let ccNode = __nd[nodeUuid];
    if (!ccNode) {
      return null;
    }
    let matchingComps = ccNode._components.filter((entry) => entry.uuid == arg2);
    return matchingComps[0];
  };
  var __storeInGlobal = (arg) => {
    let node = __nd[arg];
    if (node) {
      window.temp1 = node;
      let message = `node: ${node.name}, store in temp1 already!`;
      console.log(message);
      return message;
    }
    return "";
  };
  var __getUuidPathByPath = (arg) => {
    let node = cc.find(arg);
    if (node) {
      let { uuidPath } = __getPath(node);
      return uuidPath;
    }
    return [];
  };
  var __getPath = (node, arg2 = false) => {
    let namePath = [node.name];
    let uuidPath = [node.uuid];
    if (arg2 && node._prefab && node._prefab.root == node) {
    } else {
      while (node.parent && !(node.parent instanceof cc.Scene)) {
        namePath.push(node.parent.name);
        uuidPath.push(node.parent.uuid);
        node = node.parent;
        if (arg2 && node._prefab && node._prefab.root == node) {
          break;
        }
      }
    }
    return {
      path: namePath.reverse().join("/"),
      uuidPath: uuidPath.reverse(),
    };
  };
  var __clearRect = () => {
    if (__g && __g.node) {
      __g.clear();
    }
  };
  var __lowElectron = false;
  var __g = null;
  let __v2 = null;
  var __drawRect = (nodeUuid, arg2) => {
    if (!window.cc) {
      return;
    }
    if (!cc.director.getScene()) {
      return;
    }
    let node = cc.Canvas.instance.node;
    if (!node) {
      return;
    }
    if (!__v2) {
      __v2 = cc.v2();
    }
    if (!__g || !__g.node) {
      let graphicsNode = new cc.Node("INSPECTOR-NODE");
      graphicsNode.zIndex = 1001;
      __g = graphicsNode.addComponent(cc.Graphics);
    }
    if (!__g.node.parent || !__g.node.activeInHierarchy) {
      __g.node.active = true;
      __g.node.parent = cc.director.getScene();
    }
    __g.node.position = node.position;
    let ccNode = __nd[nodeUuid];
    if (!ccNode && arg2 && arg2.length > 0) {
      ccNode = __getNodeByUuidPath(arg2);
      if (!ccNode || ccNode.uuid != nodeUuid) {
        return;
      }
    }
    if (ccNode) {
      __g.node.group = ccNode.group;
      if (ccNode.getComponent("cc.MeshRenderer")) {
        return;
      }
      let { width, height } = ccNode;
      __v2.mulSelf(0);
      if (ccNode.anchorX != 0.5) {
        __v2.x += width * (0.5 - ccNode.anchorX);
      }
      if (ccNode.anchorY != 0.5) {
        __v2.y += height * (0.5 - ccNode.anchorY);
      }
      __g.clear();
      __g.lineWidth = cc.view.isRetinaEnabled() ? 4 : 5;
      if (width < 4 || height < 4) {
        ccNode.convertToWorldSpaceAR(__v2, __v2);
        __v2.subSelf(cc.v2(node.width / 2, node.height / 2));
        __g.circle(__v2.x, __v2.y, 10);
      } else {
        let rectCorners = [
          cc.v2(__v2.x - width / 2, __v2.y - height / 2),
          cc.v2(__v2.x + width / 2, __v2.y - height / 2),
          cc.v2(__v2.x + width / 2, __v2.y + height / 2),
          cc.v2(__v2.x - width / 2, __v2.y + height / 2),
        ];
        rectCorners.forEach((item) => {
          ccNode.convertToWorldSpaceAR(item, item);
          item.subSelf(cc.v2(node.width / 2, node.height / 2));
        });
        let firstCorner = rectCorners.shift();
        rectCorners.push(firstCorner);
        __g.moveTo(firstCorner.x, firstCorner.y);
        rectCorners.forEach((item) => {
          __g.lineTo(item.x, item.y);
        });
      }
      __g.strokeColor = cc.Color.WHITE;
      __g.fillColor = cc.Color.BLUE.setA(20);
      __g.stroke();
      __g.fill();
    }
  };
}
