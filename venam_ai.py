"""Client locale per agenti: stato, comandi JSON e import di file."""
import argparse,base64,json,pathlib,time,urllib.request
ROOT=pathlib.Path(__file__).resolve().parent
p=argparse.ArgumentParser();p.add_argument('action',choices=['status','command','load']);p.add_argument('value',nargs='?');p.add_argument('--url');p.add_argument('--client');p.add_argument('--timeout',type=float,default=60);args=p.parse_args()
url=(args.url or json.loads((ROOT/'.venam-connection.json').read_text())['url']).rstrip('/')
def request(path,data=None):
    raw=json.dumps(data).encode() if data is not None else None
    req=urllib.request.Request(url+path,data=raw,headers={'Content-Type':'application/json'} if raw else {})
    with urllib.request.urlopen(req,timeout=15) as response:return json.load(response)
if args.action=='status':print(json.dumps(request('/api/status'),ensure_ascii=False,indent=2))
else:
    if args.action=='load':
        file=pathlib.Path(args.value);command={'op':'load_mesh','args':{'name':file.name,'base64':base64.b64encode(file.read_bytes()).decode(),'units':1}}
    else:command=json.loads(args.value)
    queued=request('/api/command',{'client':args.client,'command':command});deadline=time.time()+args.timeout
    while time.time()<deadline:
        result=request('/api/result?id='+queued['id'])
        if result['status']=='done':print(json.dumps(result['result'],ensure_ascii=False,indent=2));break
        time.sleep(.25)
    else:raise SystemExit('Comando non completato entro il tempo previsto; controlla la pagina e il risultato '+queued['id'])
