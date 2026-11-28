const {app,BrowserWindow,ipcMain,dialog,shell}=require('electron');
const fs=require('node:fs'),fsp=fs.promises,path=require('node:path');
const {createServer}=require('./server.cjs');
const uiRoot=fs.existsSync(path.join(__dirname,'ui'))?path.join(__dirname,'ui'):path.join(__dirname,'..');
const args=process.argv.slice(1),value=flag=>{const i=args.indexOf(flag);return i>=0?args[i+1]:null;};
const profile=path.resolve(value('--profile')||path.join(app.getPath('appData'),'VenamMesh'));
app.setName('Venam Mesh');app.setPath('userData',profile);app.setPath('sessionData',path.join(profile,'Chromium'));app.setAppLogsPath(path.join(profile,'logs'));
if(args.includes('--software'))app.disableHardwareAcceleration();
app.setAppUserModelId('Venam.Mesh');
if(!app.requestSingleInstanceLock()){app.quit();}else{
 let win,service,url,closeReady=false;const downloads=[];let closeTimer=null;
 app.on('second-instance',(_event,argv)=>{if(win){if(argv.includes('--close')){win.close();return;}if(win.isMinimized())win.restore();win.show();win.focus();}});
 function cachePath(session,id){if(!/^[a-f0-9-]{8,64}$/i.test(session)||!Number.isInteger(id)||id<1)throw Error('ID geometria non valido');return path.join(profile,'Projects',session,id+'.bin');}
 const stateFile=path.join(profile,'workspace.json');
 ipcMain.handle('venam:diagnostics',async()=>({version:app.getVersion(),electron:process.versions.electron,chromium:process.versions.chrome,hardwareAccelerationRequested:app.isHardwareAccelerationEnabled(),features:app.getGPUFeatureStatus(),gpu:await app.getGPUInfo('complete'),profile,url,downloads}));
 ipcMain.handle('venam:cache-geometry',async(_e,{session,id,bytes})=>{const target=cachePath(session,id),data=Buffer.from(bytes);if(!data.length||data.length%36||data.length>1024*1024*1024)throw Error('Geometria non valida');await fsp.mkdir(path.dirname(target),{recursive:true});await fsp.writeFile(target,data);return {ok:true,bytes:data.length};});
 ipcMain.handle('venam:read-geometry',async(_e,{session,id})=>new Uint8Array(await fsp.readFile(cachePath(session,id))));
 ipcMain.handle('venam:save-workspace',async(_e,data)=>{if(data?.format!=='venam-workspace-1'||!Array.isArray(data.documents))throw Error('Progetto non valido');await fsp.mkdir(profile,{recursive:true});const temporary=stateFile+'.tmp';await fsp.writeFile(temporary,JSON.stringify(data));if(fs.existsSync(stateFile))await fsp.copyFile(stateFile,stateFile+'.bak');await fsp.rename(temporary,stateFile);return {ok:true,documents:data.documents.length};});
 ipcMain.handle('venam:get-workspace',async()=>{try{return JSON.parse(await fsp.readFile(stateFile,'utf8'));}catch{return null;}});
 ipcMain.handle('venam:close-ready',()=>{clearTimeout(closeTimer);closeReady=true;win?.close();});
 ipcMain.handle('venam:save-error',(_e,message)=>{clearTimeout(closeTimer);dialog.showErrorBox('Progetto non salvato',String(message)+'\nLa finestra resta aperta: riprova Salva progetto.');});
 ipcMain.handle('venam:driver-help',()=>dialog.showMessageBox(win,{type:'info',title:'Driver video',message:'Il runtime grafico è incluso. I driver video dipendono dalla scheda installata.',detail:'Controlla la diagnostica in Grafica. Se appare rendering software, verifica i driver AMD, NVIDIA o Intel e le impostazioni di Windows. Non vengono installati driver di un produttore diverso.',buttons:['Chiudi','AMD','NVIDIA','Intel'],defaultId:0}).then(({response})=>{const urls=['','https://www.amd.com/en/support/download/drivers.html','https://www.nvidia.com/en-us/drivers/','https://www.intel.com/content/www/us/en/support/detect.html'];if(urls[response])shell.openExternal(urls[response]);}));
 app.whenReady().then(async()=>{
  await fsp.mkdir(profile,{recursive:true});service=createServer(uiRoot);url=await service.start();await fsp.writeFile(path.join(profile,'connection.json'),JSON.stringify({url,pid:process.pid,version:app.getVersion()}));
  win=new BrowserWindow({width:1440,height:920,minWidth:1000,minHeight:650,show:!args.includes('--test-hidden'),backgroundColor:'#101823',title:'Venam Mesh',icon:path.join(uiRoot,'logo.png'),webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}});
  win.setMenuBarVisibility(false);win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',(event,target)=>{if(!target.startsWith(url))event.preventDefault();});
  win.on('close',event=>{if(!closeReady){event.preventDefault();win.webContents.send('venam:request-save');closeTimer=setTimeout(async()=>{if(win&&!win.isDestroyed()){const r=await dialog.showMessageBox(win,{type:'warning',message:'Il salvataggio sta impiegando molto tempo.',detail:'Attendi per conservare le ultime modifiche.',buttons:['Attendi','Chiudi senza attendere'],defaultId:0,cancelId:0});if(r.response===1){closeReady=true;win.close();}}},20000);closeTimer.unref();}});
  win.webContents.session.setPermissionRequestHandler((_w,_permission,callback)=>callback(false));
  win.webContents.session.on('will-download',(_event,item)=>{
   const file=path.basename(item.getFilename());const destination=value('--download-dir');
   if(destination){fs.mkdirSync(path.resolve(destination),{recursive:true});item.setSavePath(path.join(path.resolve(destination),file));}
   else item.setSaveDialogOptions({title:'Salva esportazione Venam Mesh',defaultPath:path.join(app.getPath('downloads'),file)});
   item.on('updated',()=>win?.setProgressBar(item.getTotalBytes()?item.getReceivedBytes()/item.getTotalBytes():2));
   item.once('done',(_e,state)=>{win?.setProgressBar(-1);const result={file,path:item.getSavePath(),state,bytes:item.getReceivedBytes()};downloads.push(result);if(win&&!win.isDestroyed())win.webContents.send('venam:download',result);});
  });
  win.webContents.on('render-process-gone',(_e,details)=>fsp.writeFile(path.join(profile,'renderer-crash.json'),JSON.stringify(details)));
  await win.loadURL(url);
  if(args.includes('--test-hidden'))console.log(JSON.stringify({url,profile,pid:process.pid}));
 });
 app.on('window-all-closed',()=>{service?.server.close();app.quit();});
 app.on('before-quit',()=>service?.server.close());
}

