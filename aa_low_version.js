if (!window.__initLogListeners) {
  const __nd = {};
  let __lastAtlasId = null;
  let __dc = false;
  const __toggleDC = () => {
    if (cc.ENGINE_VERSION.startsWith("1.")) {
      console.warn("now drawcall function don't support ccc 1.x");
      return;
    }
    __dc = !__dc;
    __readyUpdateTree();
  };
  const __getGobjName = (arg) => {
    let gobjName = arg.name;
    if (!gobjName) {
      if (arg.packageItem) {
        gobjName = arg.packageItem.name;
      } else {
        if (arg.constructor) {
          gobjName = arg.constructor.name;
        }
      }
    }
    return gobjName;
  };
  const __aa = (treeNode, ccNode, parentOpacity = 255) => {
    let isScene = ccNode instanceof cc.Scene;
    treeNode.name = ccNode.name;
    treeNode.id = ccNode._id;
    treeNode.zindex = ccNode.zIndex;
    treeNode.isFairyCom = false;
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
    let countsDrawCall = true;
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
                treeNode.rtype = "gh";
                treeNode.atlasId = renderComponent._id;
                countsDrawCall = false;
              }
            } else {
              if (renderComponent instanceof cc.Mask) {
                treeNode.rtype = "mk";
                treeNode.atlasId = renderComponent._id;
                countsDrawCall = false;
              } else {
                treeNode.rtype = "ot";
              }
            }
          }
        }
      }
    }
    if (!ccNode.__listened) {
      let onNodeChanged = (arg) => {
        if (__syncNodeDetail && ccNode == __lastDetalNode) {
          __readyGetNodeDetail();
        }
      };
      ccNode.on(cc.Node.EventType.POSITION_CHANGED, onNodeChanged);
      ccNode.on(cc.Node.EventType.SCALE_CHANGED, onNodeChanged);
      ccNode.on(cc.Node.EventType.SIZE_CHANGED, onNodeChanged);
      ccNode.on(cc.Node.EventType.ROTATION_CHANGED, onNodeChanged);
      ccNode.on(cc.Node.EventType.COLOR_CHANGED, onNodeChanged);
      ccNode.on(cc.Node.EventType.ANCHOR_CHANGED, onNodeChanged);
      ccNode.on(cc.Node.EventType.CHILD_REMOVED, (arg) => {
        __deleteFromDt(arg);
        delete arg.__listened;
        __readyUpdateTree();
      });
      ccNode.on(cc.Node.EventType.CHILD_ADDED, (arg) => {
        __readyUpdateTree();
      });
      ccNode.on(cc.Node.EventType.CHILD_REORDER, (arg) => {
        __readyUpdateTree();
      });
      ccNode.on("active-in-hierarchy-changed", (arg) => {
        __readyUpdateTree();
        onNodeChanged(ccNode);
      });
      ccNode.__listened = true;
    }
    let drawCallCount = 0;
    let opacityInHierarchy = (treeNode.opacityInHierarchy = Number(
      parentOpacity && ccNode.opacity,
    ));
    if (__dc && opacityInHierarchy && treeNode.activeInHierarchy) {
      if (treeNode.atlasId && __lastAtlasId != treeNode.atlasId) {
        if (countsDrawCall) {
          drawCallCount++;
        }
        __lastAtlasId = treeNode.atlasId;
      }
    }
    treeNode.children = ccNode.children.map((item) => {
      __nd[item._id] = item;
      return __aa({}, item, opacityInHierarchy);
    });
    if (__dc) {
      if (opacityInHierarchy && treeNode.activeInHierarchy) {
        treeNode.children.forEach((item) => {
          drawCallCount += item.dc;
        });
        treeNode.dc = drawCallCount;
        let renderTypes = treeNode.children
          .map((item) => item.rtype)
          .filter((entry) => entry);
        if (renderTypes.length > 0) {
          treeNode.rtype = Array.from(
            new Set(renderTypes.toString().split(",")),
          ).join(",");
        }
      } else {
        treeNode.dc = 0;
      }
    }
    return treeNode;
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
    let formatLogArgs = (arg) => {
      let formattedArgs = arg.map((item) => {
        let item2 = "";
        if (typeof item !== "object" && typeof item !== "function") {
          item2 = String(item);
        } else {
          if (item == null) {
            return "null";
          }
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
        return item2;
      });
      if (formattedArgs.length == 1) {
        return formattedArgs[0];
      }
      return formattedArgs.join(",");
    };
    let console_log = console.log;
    console.log = (...logArgs) => {
      console_log.call(console, ...logArgs);
      let allPrimitiveArgs = logArgs.every((arg) => {
        let argType = typeof arg;
        return argType != "function" && argType != "object";
      });
      if (!allPrimitiveArgs) {
        sendLog(formatLogArgs(logArgs));
      } else {
        sendLog(cc.js.formatStr(...logArgs));
      }
    };
    let console_info = console.info;
    console.info = (...logArgs) => {
      console_info.call(console, ...logArgs);
      let allPrimitiveArgs = logArgs.every((arg) => {
        let argType = typeof arg;
        return argType != "function" && argType != "object";
      });
      if (!allPrimitiveArgs) {
        sendLog(formatLogArgs(logArgs));
      } else {
        sendLog(cc.js.formatStr(...logArgs));
      }
    };
    let console_error = console.error;
    console.error = (...logArgs) => {
      console_error.call(console, ...logArgs);
      let allPrimitiveArgs = logArgs.every((arg) => {
        let argType = typeof arg;
        return argType != "function" && argType != "object";
      });
      if (!allPrimitiveArgs) {
        sendError(formatLogArgs(logArgs));
      } else {
        sendError(cc.js.formatStr(...logArgs));
      }
    };
    let console_warn = console.warn;
    console.warn = (...logArgs) => {
      console_warn.call(console, ...logArgs);
      let allPrimitiveArgs = logArgs.every((arg) => {
        let argType = typeof arg;
        return argType != "function" && argType != "object";
      });
      if (!allPrimitiveArgs) {
        sendWarn(formatLogArgs(logArgs));
      } else {
        sendWarn(cc.js.formatStr(...logArgs));
      }
    };
    return;
    let window_fetch = window.fetch;
    let httpRequestCounter = 0;
    if (window_fetch) {
      let fetchInterceptor = (input, arg2) => {
        let requestId = httpRequestCounter++;
        let requestUrl = input;
        if (input instanceof Request) {
          arg2 = input;
          requestUrl = input.url;
        }
        let { method, headers } = arg2 || {
          method: "GET",
          headers: {},
        };
        let reqHeadersJson = JSON.stringify(headers || {});
        let timestamp = Date.now();
        let requestBody = JSON.stringify(arg2 ? arg2.body || {} : {});
        mh.postMessage(
          {
            event: "httpStart",
            data: JSON.stringify({
              id: requestId,
              url: requestUrl,
              method,
              req_headers: reqHeadersJson,
              time: timestamp,
              body: requestBody,
            }),
          },
          "*",
        );
        let fetchPromise = window_fetch(input, arg2).then(async (arg) => {
          requestUrl = arg.url;
          if (arg.url.startsWith(window.origin)) {
            requestUrl = arg.url.split(window.origin)[1];
          }
          let repHeaders = "";
          arg.headers.forEach((item, item2) => {
            repHeaders += `${item2}:${item}\r\n`;
          });
          timestamp = Date.now();
          let contentType = arg.headers.get("content-type");
          let responseClone = arg.clone();
          requestBody = "";
          if (
            (contentType && contentType.includes("application/json")) ||
            contentType.includes("text")
          ) {
            let responseText = await responseClone.text();
            requestBody = responseText;
          }
          let statusText = responseClone.statusText;
          mh.postMessage(
            {
              event: "httpEnd",
              data: JSON.stringify({
                id: requestId,
                url: requestUrl,
                rep_headers: repHeaders,
                status: statusText,
                time: timestamp,
                body: requestBody,
              }),
            },
            "*",
          );
          return arg;
        });
        fetchPromise.catch((arg) => {
          timestamp = Date.now();
          mh.postMessage(
            {
              event: "httpEnd",
              data: JSON.stringify({
                id: requestId,
                url: requestUrl,
                rep_headers: "",
                status: String(arg),
                time: timestamp,
                body: "",
              }),
            },
            "*",
          );
        });
        return fetchPromise;
      };
      window.fetch = fetchInterceptor;
    }
    let open = XMLHttpRequest.prototype.open;
    let setRequestHeader = XMLHttpRequest.prototype.setRequestHeader;
    let send = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (
      method,
      url,
      async,
      user,
      password,
    ) {
      this.start = {
        method,
        url,
      };
      open.call(this, method, url, async, user, password);
    };
    XMLHttpRequest.prototype.setRequestHeader = function (headerName, arg2) {
      if (!this.req_headers) {
        this.req_headers = {};
      }
      this.req_headers[headerName] = arg2;
      setRequestHeader.call(this, headerName, arg2);
    };
    XMLHttpRequest.prototype.send = function (arg) {
      let requestId = httpRequestCounter++;
      let { method, url } = this.start;
      let reqHeadersJson = JSON.stringify(this.req_headers || {});
      let timestamp = Date.now();
      mh.httpStart.postMessage(
        JSON.stringify({
          id: requestId,
          url,
          method,
          req_headers: reqHeadersJson,
          time: timestamp,
          body: JSON.stringify(arg || {}),
        }),
      );
      let onreadystatechange = this.onreadystatechange;
      let ontimeout = this.ontimeout;
      this.ontimeout = (arg2) => {
        let timeoutStatus = "Error:Request Timeout";
        timestamp = Date.now();
        mh.httpEnd.postMessage(
          JSON.stringify({
            id: requestId,
            url,
            rep_headers: "",
            status: timeoutStatus,
            time: timestamp,
            body: "",
          }),
        );
      };
      this.onreadystatechange = function (arg2) {
        if (this.readyState == XMLHttpRequest.DONE) {
          let contentType = this.getResponseHeader("content-type");
          arg = "";
          if (
            (contentType && contentType.includes("application/json")) ||
            contentType.includes("text")
          ) {
            try {
              let responseBody =
                JSON.stringify(this.response) || this.responseText;
              arg = responseBody;
            } catch (err) {
              console.error(err);
            }
          }
          url = this.responseURL || url;
          if (this.responseURL.startsWith(window.origin)) {
            url = this.responseURL.split(window.origin)[1];
          }
          let statusText = this.statusText;
          timestamp = Date.now();
          let rep_headers = this.getAllResponseHeaders();
          mh.httpEnd.postMessage(
            JSON.stringify({
              id: requestId,
              url,
              rep_headers,
              status: statusText,
              time: timestamp,
              body: arg,
            }),
          );
        }
        if (onreadystatechange) {
          onreadystatechange.call(this, arg2);
        }
      };
      send.call(this, arg);
    };
  };
  const __initSf = (arg = false) => {
    if (!window.cc) {
      if (!arg) {
        setTimeout(() => {
          __initSf(true);
        }, 2000);
      }
      if (arg) {
        console.error("maybe this is not a CocosCreator Game");
      }
      return;
    }
    cc.log = console.log;
    cc.warn = console.warn;
    cc.error = console.error;
    if (cc.ENGINE_VERSION.startsWith("3.")) {
      cc.Sprite = cc.SpriteComponent;
      cc.Label = cc.LabelComponent;
      cc.Widget = cc.WidgetComponent;
      cc.Layout = cc.LayoutComponent;
    }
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
      __removeOtherNodes();
      __readyUpdateTree(true);
      sendGameState(cc.game.isPaused());
    });
    if (cc.director.getScene()) {
      __readyUpdateTree(true);
    }
    let originalPause = cc.game.pause;
    cc.game.pause = () => {
      originalPause.call(cc.game);
      sendGameState(cc.game.isPaused());
    };
    let resume = cc.game.resume;
    cc.game.resume = () => {
      resume.call(cc.game);
      sendGameState(cc.game.isPaused());
    };
    cc._isContextMenuEnable = true;
  };
  const __updateResize = () => {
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
  const __removeOtherNodes = () => {
    if (cc.ENGINE_VERSION.startsWith("1.")) {
      return;
    }
    let contentEl = document.querySelector("#content");
    if (contentEl && contentEl.parentElement != document.body) {
      document.body.append(contentEl);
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
        (!childEl.contains(cc.game.canvas)
          ? hiddenContainer.append(childEl)
          : (canvasParent = childEl));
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
  const __reCompile = () => {
    let updateDbUrl = `${window.location.href}update-db`;
    let xhr = new XMLHttpRequest();
    xhr.onreadystatechange = () => {
      if (xhr.readyState === 4 && xhr.status === 200) {
      }
    };
    xhr.open("GET", updateDbUrl, true);
    xhr.send(null);
  };
  const __deleteFromDt = (arg) => {
    delete __nd[arg._id];
    if (arg.children) {
      arg.children.forEach((item) => {
        __deleteFromDt(item);
      });
    }
  };
  const __toggleNode = (arg) => {
    let ccNode = __nd[arg];
    if (ccNode) {
      ccNode.active = !ccNode.active;
    }
    __readyUpdateTree();
  };
  let stopSyncDetailOneTime = false;
  const __syncNode = (nodeUuid, propertyKey, propertyValue) => {
    stopSyncDetailOneTime = true;
    let ccNode = __nd[nodeUuid];
    if (
      propertyKey == "angle" &&
      (cc.ENGINE_VERSION.startsWith("2.0") ||
        cc.ENGINE_VERSION.startsWith("1."))
    ) {
      propertyKey = "rotation";
    }
    if (propertyKey == "color") {
      propertyValue = cc.Color.BLACK.fromHEX(propertyValue);
    } else {
      propertyValue = Number(propertyValue);
    }
    if (ccNode && ccNode[propertyKey] != propertyValue) {
      ccNode[propertyKey] = propertyValue;
      __readyUpdateTree();
    }
    stopSyncDetailOneTime = false;
  };
  const __syncNodeColor = (nodeUuid, arg2) => {
    let ccNode = __nd[nodeUuid];
    arg2 = arg2.map((item) => item * 255);
    if (ccNode) {
      ccNode.color = cc.color(...arg2);
    }
  };
  const __toggleFps = () => {
    if (!cc.debug) {
      let showStats = !cc.director.isDisplayStats();
      cc.director.setDisplayStats(showStats);
      return;
    }
    let showStats = !cc.debug.isDisplayStats();
    cc.debug.setDisplayStats(showStats);
  };
  const __removeNode = (arg) => {
    let ccNode = __nd[arg];
    if (ccNode) {
      ccNode.removeFromParent();
    }
  };
  let __fcom = null;
  if (!__fcom && window.fgui) {
    __fcom = new fgui.GComponent();
  }
  let __lastDetalNode;
  const __getNodeDetail = (nodeUuid, arg2 = true) => {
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
      if (cc.ENGINE_VERSION.startsWith("3.")) {
        if (ccNode._uiProps.uiTransformComp) {
          let { width, height, anchorX, anchorY } =
            ccNode._uiProps.uiTransformComp;
          Object.assign(nodeDetail, {
            width,
            height,
            anchorX,
            anchorY,
          });
          if (ccNode._uiProps.uiComp) {
            let uiColor = ccNode._uiProps.uiComp.color;
            nodeDetail.color = `#${uiColor.toHEX("#rrggbb")}`;
          }
        }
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
        let fairyComp = null;
        if (ccNode.$gobj) {
          let fairyGobj = ccNode.$gobj;
          let fairyCompCopy = {
            ...fairyGobj,
          };
          for (let propKey in __fcom) {
            delete fairyCompCopy[propKey];
          }
          fairyCompCopy.name = fairyGobj.constructor.name;
          fairyComp = fairyCompCopy;
        }
        let components = ccNode._components.concat();
        if (fairyComp) {
          components.unshift(fairyComp);
        }
        nodeDetail.coms = components.map((item) => {
          let item2 = {};
          for (let item3 in item) {
            if (item instanceof cc.Component) {
              if (item3.startsWith("_")) {
                continue;
              }
              item2.isCC_COM = true;
            } else {
              item2.isCC_COM = false;
            }
            if (
              !(
                item3 in
                {
                  name: "",
                  uuid: "",
                  enabled: "",
                }
              ) &&
              item3 in cc.Component.prototype
            ) {
              continue;
            }
            let item4 = item[item3];
            if (item4 == null) {
              item4 = "null";
            }
            let item5 = typeof item4;
            if (item5 != "function" && item5 != "object") {
              let item6 = item.constructor.__attrs__;
              if (item6 && item6[`${item3}\$_\$type`] == "Enum") {
                item2[item3] = item6[`${item3}\$_\$enumList`].find(
                  (entry) => entry.value == item4,
                ).name;
              } else {
                item2[item3] = item[item3];
              }
            } else {
              if (item4 instanceof cc.Component) {
                if (!item4.node) {
                  item2[item3] = `${cc.js.getClassName(item4)}:@${item4.uuid}`;
                }
                const { uuidPath } = __getPath(item4.node);
                item2[item3] =
                  `${cc.js.getClassName(item4)}:@${item4.node ? item4.node.name : item4.node}|${uuidPath.join("//")}`;
              } else {
                if (item4 instanceof cc.Asset) {
                  item2[item3] =
                    `${cc.js.getClassName(item4).slice(3)}:@${item4.name}||${item4._uuid}`;
                } else {
                  if (item4 instanceof cc.ValueType) {
                    item2[item3] =
                      `${item4.constructor.name}:${item4.toString()}`;
                  } else {
                    if (item4.constructor == cc.Node) {
                      const { uuidPath } = __getPath(item4);
                      if (item3 != "node") {
                        item2[item3] =
                          `Node:@${item4.name}|${uuidPath.join("//")}`;
                      }
                    } else {
                      if (!(item4 instanceof Function)) {
                        if (window.fgui && item4 instanceof fgui.GObject) {
                          const { uuidPath } = __getPath(item4.node);
                          if (item3 != "node") {
                            item2[item3] =
                              `Node:@${__getGobjName(item4)}|${uuidPath.join("//")}`;
                          }
                        } else {
                          item2[item3] =
                            `\$${item4.constructor ? item4.constructor.name : "object"}`;
                        }
                      }
                    }
                  }
                }
              }
            }
          }
          if (item instanceof cc.Button) {
            if (item.transition != cc.Button.Transition.SPRITE) {
              delete item2.hoverSprite;
              delete item2.pressedSprite;
              delete item2.disabledSprite;
              delete item2.normalSprite;
            } else {
              item.transition != cc.Button.Transition.COLOR &&
                (delete item2.hoverColor,
                delete item2.pressedColor,
                delete item2.disabledColor,
                delete item2.normalColor);
            }
          }
          item instanceof cc.Sprite &&
            item.type != cc.Sprite.Type.FILLED &&
            (delete item2.fillType,
            delete item2.fillRange,
            delete item2.fillStart,
            delete item2.fillCenter);
          if (item instanceof cc.Layout) {
            if (item.type == cc.Layout.Type.NONE) {
              delete item2.horizontalDirection;
              delete item2.verticalDirection;
              delete item2.startAxis;
              delete item2.spacingX;
              delete item2.spacingY;
              delete item2.cellSize;
              item.resizeMode == cc.Layout.ResizeMode.NONE &&
                (delete item2.paddingBottom,
                delete item2.paddingTop,
                delete item2.paddingLeft,
                delete item2.paddingRight);
            }
            item.type == cc.Layout.Type.HORIZONTAL &&
              (delete item2.spacingY,
              delete item2.verticalDirection,
              delete item2.paddingBottom,
              delete item2.paddingTop);
            item.type == cc.Layout.Type.VERTICAL &&
              (delete item2.spacingX,
              delete item2.horizontalDirection,
              delete item2.paddingLeft,
              delete item2.paddingRight);
            item.resizeMode != cc.Layout.ResizeMode.CHILDREN &&
              delete item2.cellSize;
            item.type != cc.Layout.Type.GRID && delete item2.startAxis;
          }
          if (item instanceof cc.Widget) {
            if (cc.Widget.AlignMode) {
            }
            delete item2.isStretchHeight;
            delete item2.isStretchWidth;
            delete item2.isAbsoluteHorizontalCenter;
            delete item2.isAbsoluteVerticalCenter;
            delete item2.isAbsoluteTop;
            delete item2.isAbsoluteBottom;
            delete item2.isAbsoluteRight;
            delete item2.isAbsoluteLeft;
          }
          if (item instanceof cc.Label) {
          }
          return item2;
        });
        components.length = 0;
      }
      nodeDetail.includeComps = arg2;
      showNodeDetail(nodeDetail);
    }
  };
  const __toggleComp = (nodeUuid, arg2) => {
    let ccNode = __nd[nodeUuid];
    if (ccNode) {
      let matchedComps = ccNode._components.filter(
        (entry) => entry.uuid == arg2,
      );
      if (matchedComps[0]) {
        matchedComps[0].enabled = !matchedComps[0].enabled;
        __getNodeDetail(nodeUuid);
        if (__dc) {
          __readyUpdateTree();
        }
      }
    }
  };
  const __removeComp = (nodeUuid, arg2) => {
    let ccNode = __nd[nodeUuid];
    if (ccNode) {
      let matchedComps = ccNode._components.filter(
        (entry) => entry.uuid == arg2,
      );
      if (matchedComps[0]) {
        ccNode.removeComponent(matchedComps[0]);
        getSchedule().scheduleOnce(() => {
          __getNodeDetail(nodeUuid);
          if (__dc) {
            __readyUpdateTree();
          }
        });
      }
    }
  };
  var getSchedule = () => {
    if (cc.ENGINE_VERSION.startsWith("3.")) {
      return cc.director.getScene().getComponentInChildren(cc.Camera);
    }
    return cc.Canvas.instance;
  };
  const __syncNodeDetail = false;
  let __getDetailFun;
  const __readyGetNodeDetail = () => {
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
  var __readyUpdateTree = (arg = false) => {
    if (!__autoUpdateTree && !arg) {
      canUpdateTree();
      return;
    }
    getSchedule().unschedule(__updateTree);
    if (Date.now() - __lastTreeTime > 60) {
      __updateTree();
      return;
    }
    getSchedule().scheduleOnce(__updateTree);
    if (cc.game.isPaused()) {
      setTimeout(() => {
        cc.game.step();
        setTimeout(() => {
          cc.game.step();
        }, 0);
      });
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
    sendTree(__aa({}, scene));
  };
  var __autoUpdateTree = true;
  __initLogListeners();
  __initSf();
  const __codeTip = (arg) => {
    if (arg.startsWith("__")) {
      return [];
    }
    let pathParts = arg.split(".");
    let searchPrefix = pathParts.pop();
    if (searchPrefix.includes("(")) {
      searchPrefix = searchPrefix.split("(")[0];
    }
    searchPrefix = searchPrefix.toLowerCase();
    let targetObj = window[pathParts.shift()] || window;
    if (!targetObj) {
      return [];
    }
    while (pathParts.length > 0) {
      let pathSegment = pathParts.shift();
      if (!targetObj) {
        return [];
      }
      targetObj = targetObj[pathSegment];
    }
    if (!targetObj) {
      return [];
    }
    let suggestions = [];
    let propNames =
      targetObj == cc || targetObj == window
        ? []
        : Object.getOwnPropertyNames(targetObj);
    let propNameSet = new Set(propNames);
    for (let propName in targetObj) {
      propNameSet.add(propName);
    }
    propNames = Array.from(propNameSet);
    for (let propName of propNames) {
      if (propName.startsWith("__")) {
        continue;
      }
      let propValue = targetObj[propName];
      if (searchPrefix != "" && !propName.toLowerCase().includes(searchPrefix)) {
        continue;
      }
      if (typeof propValue === "function") {
        let fn = propValue;
        if (fn.length == 0) {
          suggestions.push([propName, "function()"]);
        } else {
          let fnSource = fn.toString();
          let fnSignature = fnSource.split("\x0a").shift();
          let isNativeCode = fnSource.includes("[native code]");
          fnSignature = fnSignature.replace(`function ${fn.name}`, "function");
          if (!fnSignature.endsWith("{")) {
            let closeParenIdx = fnSignature.indexOf("){");
            let spaceParenIdx = fnSignature.indexOf(") {");
            if (closeParenIdx > spaceParenIdx) {
              fnSignature = fnSignature.slice(0, closeParenIdx + 1);
            } else {
              fnSignature = fnSignature.slice(0, 2 + 1);
            }
          } else {
            fnSignature = fnSignature.replace("{", "");
          }
          if (isNativeCode && fnSignature == "function()") {
            fnSignature = "function(";
            let paramNames = [];
            for (let paramIdx = 1; paramIdx <= fn.length; paramIdx++) {
              paramNames.push(`arg${paramIdx}`);
            }
            fnSignature += `${paramNames.join(",")})`;
          }
          suggestions.push([propName, fnSignature]);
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
          propValue =
            typeof propValue === "string" ? propValue : String(propValue);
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
        a[0].toLowerCase().indexOf(searchPrefix) -
        b[0].toLowerCase().indexOf(searchPrefix),
    );
    return suggestions;
  };
  const __searchComs = (arg) => {
    arg = arg.toLowerCase();
    let components = cc.director
      .getScene()
      .getComponentsInChildren(cc.Component);
    components = components.filter((entry) =>
      cc.js.getClassName(entry).toLowerCase().includes(arg),
    );
    return components.map((item) => {
      let { uuid } = item;
      let item2 = cc.js.getClassName(item);
      let { path, uuidPath } = __getPath(item.node);
      return {
        name: item2,
        uuid,
        path,
        uuidPath,
      };
    });
  };
  const __printPath = (arg) => {
    let path = __getPathByid(arg);
    console.log(path);
  };
  var __getPathByid = (arg) => {
    let ccNode = __nd[arg];
    if (ccNode) {
      let { path } = __getPath(ccNode);
      return path;
    } else {
      return "";
    }
  };
  const __storeCompInGlobal = (nodeUuid, arg2) => {
    let component = __getComp(nodeUuid, arg2);
    if (component) {
      window.comp1 = component;
      console.log(`component: ${component.name}, store in comp1 already!`);
    }
  };
  var __getComp = (nodeUuid, arg2) => {
    let ccNode = __nd[nodeUuid];
    if (!ccNode) {
      return null;
    }
    let matchedComps = ccNode._components.filter(
      (entry) => entry.uuid == arg2,
    );
    return matchedComps[0];
  };
  const __storeInGlobal = (arg) => {
    let ccNode = __nd[arg];
    if (ccNode) {
      window.temp1 = ccNode;
      console.log(`node: ${ccNode.name}, store in temp1 already!`);
    }
  };
  const __getUuidPathByPath = (arg) => {
    let ccNode = cc.find(arg);
    if (ccNode) {
      let { uuidPath } = __getPath(ccNode);
      return uuidPath;
    }
    return [];
  };
  var __getPath = (arg) => {
    let namePath = [arg.name];
    let uuidPath = [arg.uuid];
    while (arg.parent && !(arg.parent instanceof cc.Scene)) {
      namePath.push(arg.parent.name);
      uuidPath.push(arg.parent.uuid);
      arg = arg.parent;
    }
    return {
      path: namePath.reverse().join("/"),
      uuidPath: uuidPath.reverse(),
    };
  };
  const __clearRect = () => {
    if (__g && __g.node) {
      __g.clear();
    }
  };
  const __lowElectron = false;
  var __g = null;
  let __v2 = cc.v2();
  const __drawRect = (arg) => {
    if (!cc.director.getScene()) {
      return;
    }
    if (!__g || !__g.node) {
      let inspectorNode = new cc.Node("INSPECTOR-NODE");
      cc.director.getScene().addChild(inspectorNode);
      __g = inspectorNode.addComponent(cc.Graphics);
    }
    let ccNode = __nd[arg];
    if (ccNode) {
      if (!__lowElectron) {
        ccNode.convertToWorldSpaceAR(cc.Vec2.ZERO, __v2);
      } else {
        __v2 = ccNode.convertToWorldSpace(cc.Vec2.ZERO);
      }
      let { width, height } = ccNode;
      width *= ccNode.scaleX;
      height *= ccNode.scaleY;
      let canvasNode = cc.Canvas.instance.node;
      if (!__lowElectron) {
        __v2.subSelf(cc.v2(width / 2, height / 2));
      }
      if (ccNode.anchorX != 0.5) {
        __v2.x += width * (0.5 - ccNode.anchorX);
      }
      if (ccNode.anchorY != 0.5) {
        __v2.y += height * (0.5 - ccNode.anchorY);
      }
      __g.clear();
      __g.strokeColor = __g.node.color;
      __g.lineWidth = cc.view.isRetinaEnabled() ? 4 : 5;
      if (width < 4 || height < 4) {
        __g.circle(__v2.x, __v2.y, 10);
      } else {
        __g.rect(__v2.x, __v2.y, width, height);
      }
      __g.stroke();
    }
  };
}
