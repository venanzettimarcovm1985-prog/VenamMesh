const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function createServer(root){
 const clients=new Map(),jobs=new Map();let port=0;
 const server=http.createServer(async(req,res)=>{
  const host=req.headers.host,allowed=new Set(['127.0.0.1:'+port,'localhost:'+port]);
  const json=(value,status=200)=>{const body=JSON.stringify(value);res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(body);};
  if(!allowed.has(host)||(req.headers.origin&&!allowed.has(req.headers.origin.replace(/^http:\/\//,''))))return json({error:'Origine non ammessa'},403);
  const url=new URL(req.url,'http://'+host);
  try{
   if(req.method==='GET'&&url.pathname==='/api/status')return json({software:'Venam Mesh 0.20 desktop',clients:[...clients].filter(([,v])=>Date.now()-v.seen<120000).map(([id,v])=>({id,...v}))});
   if(req.method==='GET'&&url.pathname==='/api/next'){const client=url.searchParams.get('client');for(const [id,job] of jobs)if(job.client===client&&job.status==='queued'){job.status='running';const command=job.command;delete job.command;return json({id,command});}return json(null);}
   if(req.method==='GET'&&url.pathname==='/api/result'){const job=jobs.get(url.searchParams.get('id'));if(!job)return json({error:'Comando non trovato'},404);const {command,...out}=job;return json(out);}
   if(req.method==='POST'){
    if(!(req.headers['content-type']||'').startsWith('application/json'))return json({error:'Serve application/json'},415);
    let size=0,chunks=[];for await(const chunk of req){size+=chunk.length;if(size>66*1024*1024)return json({error:'Richiesta troppo grande'},413);chunks.push(chunk);}const data=JSON.parse(Buffer.concat(chunks).toString());
    if(url.pathname==='/api/state'){if(typeof data.client!=='string'||!data.state)throw Error('Stato non valido');clients.set(data.client,{seen:Date.now(),state:data.state});return json({ok:true});}
    if(url.pathname==='/api/command'){if(!data.command||typeof data.command.op!=='string')throw Error('Comando non valido');let client=data.client;const available=[...clients].filter(([,v])=>Date.now()-v.seen<120000).map(([id])=>id);if(!client){if(available.length!==1)throw Error('Indica un client connesso');client=available[0];}if(!available.includes(client))throw Error('Pagina non connessa');if([...jobs.values()].filter(j=>j.status!=='done').length>=50)throw Error('Coda piena');const id=crypto.randomUUID();jobs.set(id,{client,status:'queued',command:data.command,created:Date.now()});for(const [key,job]of jobs)if(jobs.size>200&&job.status==='done')jobs.delete(key);return json({id,client,status:'queued'},202);}
    if(url.pathname==='/api/result'){const job=jobs.get(data.id);if(!job||job.client!==data.client)throw Error('Risultato non valido');Object.assign(job,{status:'done',result:data.result,finished:Date.now()});return json({ok:true});}
    return json({error:'Endpoint non trovato'},404);
   }
   if(req.method!=='GET')return json({error:'Metodo non ammesso'},405);
   const relative=decodeURIComponent(url.pathname).replace(/^\/+/,''),target=path.resolve(root,relative||'index.html');
   if(!target.startsWith(path.resolve(root)+path.sep))return json({error:'Percorso non ammesso'},403);
   if(!fs.existsSync(target)||!fs.statSync(target).isFile())return json({error:'File non trovato'},404);
   const ext=path.extname(target),types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
   res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Content-Type',types[ext]||'application/octet-stream');
   if(ext==='.html'){let html=fs.readFileSync(target,'utf8').replace('</head>','<meta name="venam-http-agent" content="true"></head>');return res.end(html);}
   fs.createReadStream(target).pipe(res);
  }catch(error){if(!res.headersSent)json({error:error.message},400);else res.end();}
 });
 return {server,clients,jobs,start:()=>new Promise(resolve=>server.listen(0,'127.0.0.1',()=>{port=server.address().port;resolve('http://127.0.0.1:'+port+'/');}))};
}
module.exports={createServer};
