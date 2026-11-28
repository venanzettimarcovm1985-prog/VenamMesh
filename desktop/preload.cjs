const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('venamDesktop',{
 version:'0.20',
 diagnostics:()=>ipcRenderer.invoke('venam:diagnostics'),
 cacheGeometry:data=>ipcRenderer.invoke('venam:cache-geometry',data),
 saveWorkspace:data=>ipcRenderer.invoke('venam:save-workspace',data),
 getWorkspace:()=>ipcRenderer.invoke('venam:get-workspace'),
 readGeometry:data=>ipcRenderer.invoke('venam:read-geometry',data),
 onDownload:callback=>ipcRenderer.on('venam:download',(_event,data)=>callback(data)),
 openDriverHelp:()=>ipcRenderer.invoke('venam:driver-help'),
 onCloseRequest:callback=>ipcRenderer.on('venam:request-save',()=>callback()),
 closeReady:()=>ipcRenderer.invoke('venam:close-ready'),
 saveError:message=>ipcRenderer.invoke('venam:save-error',String(message))
});

