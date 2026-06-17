const { ipcRenderer } = require('electron');
setTimeout(async () => {
  try {
    let devtoolsSdk;
    try {
      devtoolsSdk = await import('devtools://devtools/bundled/core/sdk/sdk.js');
    } catch (err) {
      !devtoolsSdk && (devtoolsSdk = await import('devtools://devtools/bundled/sdk/sdk.js'));
    }
    function helperFn(arg) {
      ipcRenderer.send('DebuggerPaused');
    }
    let targetManager = devtoolsSdk.SDKModel.TargetManager.instance();
    targetManager.addModelListener(
      devtoolsSdk.DebuggerModel.DebuggerModel,
      devtoolsSdk.DebuggerModel.Events.DebuggerPaused,
      helperFn
    );
  } catch (err) {
    console.error(err);
  }
}, 2000);
