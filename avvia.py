"""Venam Mesh: HTTP locale e coda comandi IA, solo loopback."""
import argparse, functools, http.server, json, pathlib, threading, time, uuid, webbrowser
from urllib.parse import urlsplit, parse_qs
ROOT=pathlib.Path(__file__).resolve().parent
LOCK=threading.Lock(); CLIENTS={}; JOBS={}
class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.mjs':'text/javascript','.js':'text/javascript'}
    def end_headers(self):
        self.send_header('Cache-Control','no-store'); super().end_headers()
    def log_message(self,*_): pass
    def allowed(self):
        host=self.headers.get('Host',''); expected={f'127.0.0.1:{self.server.server_port}',f'localhost:{self.server.server_port}'}
        origin=self.headers.get('Origin'); return host in expected and (not origin or origin in {'http://'+h for h in expected})
    def send_json(self,data,status=200):
        body=json.dumps(data,ensure_ascii=False,allow_nan=False).encode();self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
    def do_GET(self):
        if not self.allowed(): return self.send_json({'error':'Origine non ammessa'},403)
        path=urlsplit(self.path);q=parse_qs(path.query)
        if path.path=='/api/status':
            with LOCK: data={'software':'Venam Mesh 0.20','clients':[{'id':k,**v} for k,v in CLIENTS.items() if time.time()-v['seen']<120]}
            return self.send_json(data)
        if path.path=='/api/next':
            client=q.get('client',[''])[0];out=None
            with LOCK:
                for key,job in JOBS.items():
                    if job['client']==client and job['status']=='queued':
                        job['status']='running';out={'id':key,'command':job.pop('command')};break
            return self.send_json(out)
        if path.path=='/api/result':
            with LOCK: job=JOBS.get(q.get('id',[''])[0]);out={k:v for k,v in job.items() if k!='command'} if job else {'error':'Comando non trovato'}
            return self.send_json(out,200 if job else 404)
        if path.path in ('/','/index.html'):
            body=(ROOT/'index.html').read_text(encoding='utf-8').replace('</head>','<meta name="venam-http-agent" content="true"></head>').encode();self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body);return
        return super().do_GET()
    def do_POST(self):
        if not self.allowed():return self.send_json({'error':'Origine non ammessa'},403)
        if self.headers.get_content_type()!='application/json':return self.send_json({'error':'Serve application/json'},415)
        try:
            size=int(self.headers.get('Content-Length','0'))
            if size<=0 or size>66*1024*1024: return self.send_json({'error':'Dimensione richiesta non ammessa'},413)
            data=json.loads(self.rfile.read(size));path=urlsplit(self.path).path
            if path=='/api/state':
                client=data['client'];state=data['state']
                if not isinstance(client,str) or len(client)>100 or not isinstance(state,dict):raise ValueError('Stato non valido')
                with LOCK:CLIENTS[client]={'seen':time.time(),'state':state}
                return self.send_json({'ok':True})
            if path=='/api/command':
                command=data['command'];client=data.get('client')
                if not isinstance(command,dict) or not isinstance(command.get('op'),str):raise ValueError('Comando non valido')
                with LOCK:
                    available=[k for k,v in CLIENTS.items() if time.time()-v['seen']<120]
                    if not client:
                        if len(available)!=1:raise ValueError('Indica il client: nessuna pagina oppure più pagine connesse')
                        client=available[0]
                    if client not in available:raise ValueError('Pagina non connessa')
                    if sum(j['status']!='done' for j in JOBS.values())>=50:raise ValueError('Coda piena')
                    key=uuid.uuid4().hex;JOBS[key]={'client':client,'status':'queued','command':command,'created':time.time()}
                    if len(JOBS)>200:
                        for old in list(JOBS):
                            if JOBS[old]['status']=='done':JOBS.pop(old)
                            if len(JOBS)<=200:break
                return self.send_json({'id':key,'client':client,'status':'queued'},202)
            if path=='/api/result':
                with LOCK:
                    job=JOBS.get(data['id'])
                    if not job or job['client']!=data['client']:raise ValueError('Risultato non valido')
                    job.update(status='done',result=data['result'],finished=time.time())
                return self.send_json({'ok':True})
            return self.send_json({'error':'Endpoint non trovato'},404)
        except (ValueError,KeyError,TypeError,json.JSONDecodeError) as error:return self.send_json({'error':str(error)},400)
def main():
    parser=argparse.ArgumentParser();parser.add_argument('--no-browser',action='store_true');parser.add_argument('--port',type=int,default=0);args=parser.parse_args()
    server=http.server.ThreadingHTTPServer(('127.0.0.1',args.port),functools.partial(Handler,directory=str(ROOT)))
    url=f'http://127.0.0.1:{server.server_port}/';(ROOT/'.venam-connection.json').write_text(json.dumps({'url':url}),encoding='utf-8')
    print('VENAM MESH 0.20 — locale',flush=True);print('Indirizzo:',url,flush=True)
    if not args.no_browser:threading.Timer(.5,lambda:webbrowser.open(url)).start()
    try:server.serve_forever()
    except KeyboardInterrupt:pass
    finally:server.server_close()
if __name__=='__main__':main()
