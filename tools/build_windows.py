"""Build the self-contained Windows x64 installer from a clean checkout."""
import argparse,hashlib,json,os,pathlib,shutil,struct,subprocess,tempfile,urllib.request,zipfile

ROOT=pathlib.Path(__file__).resolve().parent.parent
VERSION='45.3.3'
RUNTIME_NAME=f'electron-v{VERSION}-win32-x64.zip'
# Official Electron SHASUMS256.txt, pinned together with this release.
RUNTIME_SHA256='49dd2d3875944f08de03d34595cd30093c588b9edcabb41a0ac481028a3a5a8a'
RUNTIME_URL=f'https://github.com/electron/electron/releases/download/v{VERSION}/{RUNTIME_NAME}'

def digest(file):
    with file.open('rb') as stream:return hashlib.file_digest(stream,'sha256').hexdigest()

def build(runtime_zip=None):
    if os.name!='nt':raise RuntimeError('La build dell’installatore richiede Windows x64.')
    build_root=ROOT/'build';build_root.mkdir(exist_ok=True)
    if runtime_zip:
        archive=pathlib.Path(runtime_zip).resolve()
    else:
        archive=build_root/RUNTIME_NAME
        if not archive.exists() or digest(archive)!=RUNTIME_SHA256:
            print('Download runtime ufficiale Electron…',flush=True)
            request=urllib.request.Request(RUNTIME_URL,headers={'User-Agent':'VenamMesh-build'})
            with urllib.request.urlopen(request,timeout=90) as response,archive.open('wb') as output:
                shutil.copyfileobj(response,output,1024*1024)
    if digest(archive)!=RUNTIME_SHA256:raise RuntimeError('SHA256 del runtime non corrispondente: build interrotta.')
    compiler=pathlib.Path(os.environ.get('SystemRoot',r'C:\Windows'))/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
    if not compiler.is_file():raise RuntimeError('Compilatore C# .NET Framework x64 non trovato.')
    destination=ROOT/'dist';destination.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix='venam-',dir=build_root) as temporary:
        temp=pathlib.Path(temporary).resolve();release=temp/'release';release.mkdir()
        print('Estrazione e verifica runtime…',flush=True)
        with zipfile.ZipFile(archive) as zipped:
            for member in zipped.infolist():
                path=(release/member.filename).resolve()
                if not path.is_relative_to(release.resolve()):raise RuntimeError('Percorso runtime non valido.')
            zipped.extractall(release)
        (release/'electron.exe').rename(release/'VenamMesh.exe')
        # The official default application is replaced only in this temporary build.
        default=release/'resources/default_app.asar'
        if default.exists():default.unlink()
        app=release/'resources/app';app.mkdir(parents=True)
        for name in ('main.cjs','preload.cjs','server.cjs','package.json'):shutil.copy2(ROOT/'desktop'/name,app/name)
        ui=app/'ui';ui.mkdir()
        for source in ROOT.iterdir():
            if source.is_file() and (source.suffix in ('.mjs','.html','.css','.svg') or source.name=='logo.png'):
                shutil.copy2(source,ui/source.name)
        shutil.copytree(ROOT/'vendor',ui/'vendor')
        for name in ('LICENSE','THIRD_PARTY_NOTICES.md'):
            shutil.copy2(ROOT/name,release/('LICENSE-VENAM-MESH.txt' if name=='LICENSE' else name))
        common=[str(compiler),'/nologo','/target:winexe','/platform:x64','/reference:System.Windows.Forms.dll']
        subprocess.run(common+['/reference:System.Drawing.dll','/reference:System.IO.Compression.dll','/reference:System.IO.Compression.FileSystem.dll',f'/out:{temp / "InstallerStub.exe"}',str(ROOT/'installer/Installer.cs')],check=True)
        subprocess.run(common+[f'/out:{release / "Disinstalla.exe"}',str(ROOT/'installer/Uninstaller.cs')],check=True)
        (release/'venam-install.marker').write_text('Venam Mesh 0.20.0',encoding='utf-8')
        files={str(p.relative_to(release)).replace('\\','/'):digest(p) for p in release.rglob('*') if p.is_file() and p.suffix!='.log'}
        (release/'manifest-sha256.json').write_text(json.dumps(files,indent=2),encoding='utf-8')
        payload=temp/'payload.zip'
        with zipfile.ZipFile(payload,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as zipped:
            for file in sorted(release.rglob('*')):
                if file.is_file() and file.suffix!='.log':zipped.write(file,file.relative_to(release))
        stub=(temp/'InstallerStub.exe').read_bytes();data=payload.read_bytes()
        installer=destination/'Installa-VenamMesh-0.20-x64.exe'
        installer.write_bytes(stub+data+b'VENAM020'+struct.pack('<qq',len(stub),len(data))+hashlib.sha256(data).digest())
        (destination/'SHA256.txt').write_text(digest(installer)+'  '+installer.name+'\n',encoding='utf-8')
        print(f'Creato {installer.name} · {installer.stat().st_size:,} byte · {len(files)} file',flush=True)
    return installer

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--runtime-zip',help='Archivio ufficiale Electron win32-x64 già scaricato')
    args=parser.parse_args();build(args.runtime_zip)
