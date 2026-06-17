var __syncNode = (node, propertyKey, propertyValue) => {
  if (
    propertyKey == "angle" &&
    (cc.ENGINE_VERSION.startsWith("2.0") || cc.ENGINE_VERSION.startsWith("1."))
  ) {
    propertyKey = "rotation";
  }
  if (propertyKey == "color") {
    propertyValue = cc.Color.BLACK.fromHEX(propertyValue);
  } else {
    propertyValue = Number(propertyValue);
  }
  if (node && node[propertyKey] != propertyValue) {
    node[propertyKey] = propertyValue;
  }
};
var __setComAttr = (component, propertyKey, propertyValue, arrayElementValue) => {
  if (component[propertyKey] instanceof cc.Color) {
    propertyValue = cc.Color.BLACK.clone().fromHEX(propertyValue);
  }
  if (Array.isArray(component[propertyKey]) && typeof propertyValue === "number") {
    component[propertyKey][propertyValue] = arrayElementValue;
  } else {
    component[propertyKey] = propertyValue;
  }
};
function syncNodeByFileId(children, changesByFileId) {
  if (children == null) {
    children = cc.director.getScene().children;
  }
  let prefabRootNode = null;
  for (let childNode of children) {
    if (childNode._prefab && childNode._prefab.fileId == "") {
      prefabRootNode = childNode;
    }
    let nodeChanges = changesByFileId[childNode._prefab ? childNode._prefab.fileId : undefined];
    if (nodeChanges) {
      delete changesByFileId[childNode._prefab ? childNode._prefab.fileId : undefined];
      for (let componentType in nodeChanges) {
        if (componentType == "nodeDetail") {
          for (let detailKey in nodeChanges[componentType]) {
            __syncNode(childNode, detailKey, nodeChanges[componentType][detailKey]);
          }
        } else {
          let componentChangesByIndex = nodeChanges[componentType];
          for (let componentIndex in componentChangesByIndex) {
            let componentInstance = childNode.getComponents(componentType)[Number(componentIndex)];
            let attributeChanges = componentChangesByIndex[componentIndex];
            for (let attributeKey in attributeChanges) {
              __setComAttr(componentInstance, attributeKey, attributeChanges[attributeKey]);
            }
          }
        }
      }
    }
    syncNodeByFileId(childNode.children, changesByFileId);
  }
  return prefabRootNode;
}

module.exports = {
  "save-prefab-from-changes": function (event, prefabChanges) {
    let prefabUuid = Object.keys(prefabChanges)[0];
    Editor.Ipc.sendToPanel("scene", "scene:enter-prefab-edit-mode", prefabUuid);
    prefabChanges = Object.values(prefabChanges)[0];
    setTimeout(() => {
      let prefabRootNode = syncNodeByFileId(null, prefabChanges);
      Editor.Ipc.sendToPanel("scene", "scene:apply-prefab", prefabRootNode.uuid);
      if (event.reply) {
        event.reply(null);
      }
    }, 1000);
  },
};
