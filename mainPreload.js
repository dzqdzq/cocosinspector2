const fs = require('fs');
const path = require('path');
let _configPath = path.join(__dirname, "config.json");
let __parentConfig = path.join(
  __dirname.replace("/main.asar", ""),
  "../cocos-inspector-config.json",
);
global.readConfig = () => {
  let configText = "";
  if (fs.existsSync(__parentConfig)) {
    configText = fs.readFileSync(__parentConfig, {
      encoding: "utf-8",
    });
  } else {
    configText = fs.readFileSync(_configPath, {
      encoding: "utf-8",
    });
  }
  return JSON.parse(configText);
};
global.saveConfig = (arg) => {
  let configText = JSON.stringify(arg);
  fs.writeFileSync(__parentConfig, configText, {
    encoding: "utf-8",
  });
};
