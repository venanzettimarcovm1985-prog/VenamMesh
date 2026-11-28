using System;
using System.IO;
using System.IO.Compression;
using System.Security.Cryptography;
using System.Text;
using System.Windows.Forms;
using System.Drawing;
using System.Threading.Tasks;
using System.Diagnostics;
using Microsoft.Win32;
using System.Reflection;
[assembly: AssemblyTitle("Venam Mesh Installer")]
[assembly: AssemblyProduct("Venam Mesh")]
[assembly: AssemblyVersion("0.20.0.0")]
class Installer : Form {
 TextBox folder=new TextBox(); ProgressBar progress=new ProgressBar(); Label status=new Label(); Button install=new Button(); CheckBox launch=new CheckBox();
 static string[] arguments; bool completed=false;
 static bool Has(string flag){return Array.IndexOf(arguments,flag)>=0;}
 static string Value(string flag){int n=Array.IndexOf(arguments,flag);return n>=0&&n+1<arguments.Length?arguments[n+1]:null;}
 [STAThread] static int Main(string[] args){arguments=args;Application.EnableVisualStyles();if(!Environment.Is64BitOperatingSystem){MessageBox.Show("Venam Mesh richiede Windows a 64 bit.");return 1;}if(Has("--silent")){try{Extract(Value("--dir"),Has("--no-integrations"),null);return 0;}catch(Exception e){File.WriteAllText(Path.Combine(Path.GetDirectoryName(Application.ExecutablePath),"install-error.txt"),e.ToString());return 1;}}Application.Run(new Installer());return 0;}
 Installer(){Text="Installa Venam Mesh 0.20";ClientSize=new Size(580,320);FormBorderStyle=FormBorderStyle.FixedDialog;MaximizeBox=false;StartPosition=FormStartPosition.CenterScreen;BackColor=Color.FromArgb(18,28,40);ForeColor=Color.White;Font=new Font("Segoe UI",10);
 Controls.Add(new Label{Text="VENAM MESH",Font=new Font("Segoe UI",23,FontStyle.Bold),Location=new Point(24,20),AutoSize=true});
 Controls.Add(new Label{Text="Allineamenti mesh · Windows 10 / 11 x64\nMotore grafico incluso · Nessun Python richiesto",Location=new Point(25,72),Size=new Size(530,48)});
 folder.SetBounds(25,130,530,28);folder.Text=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Programs","VenamMesh");Controls.Add(folder);
 launch.SetBounds(25,168,520,27);launch.Text="Avvia Venam Mesh al termine";launch.Checked=true;Controls.Add(launch);
 progress.SetBounds(25,210,530,20);Controls.Add(progress);status.SetBounds(25,238,530,28);status.Text="Installazione per l’utente corrente. Non richiede amministratore.";Controls.Add(status);
 install.SetBounds(380,275,175,32);install.Text="Installa";install.BackColor=Color.FromArgb(20,112,170);Controls.Add(install);install.Click+=async(s,e)=>{if(completed){Close();return;}install.Enabled=false;folder.Enabled=false;try{string target=folder.Text;await Task.Run(()=>Extract(target,false,(p,t)=>Invoke(new Action(()=>{progress.Value=p;status.Text=t;}))));status.Text="Installazione completata.";install.Text="Chiudi";completed=true;if(launch.Checked)Process.Start(new ProcessStartInfo(Path.Combine(target,"VenamMesh.exe")){UseShellExecute=true});install.Enabled=true;}catch(Exception ex){MessageBox.Show(this,ex.Message,"Installazione non riuscita");install.Enabled=true;folder.Enabled=true;}};}
 static string CheckedTarget(string input){if(String.IsNullOrWhiteSpace(input))throw new Exception("Indica una cartella di installazione.");string target=Path.GetFullPath(input).TrimEnd(Path.DirectorySeparatorChar);string root=Path.GetPathRoot(target).TrimEnd(Path.DirectorySeparatorChar);if(target.Equals(root,StringComparison.OrdinalIgnoreCase)||target.Equals(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),StringComparison.OrdinalIgnoreCase)||target.StartsWith(Environment.GetFolderPath(Environment.SpecialFolder.Windows),StringComparison.OrdinalIgnoreCase))throw new Exception("Cartella di installazione non valida.");return target;}
 static void RemoveOwned(string directory,string parent){string full=Path.GetFullPath(directory),allowed=Path.GetFullPath(parent).TrimEnd(Path.DirectorySeparatorChar)+Path.DirectorySeparatorChar;if(!full.StartsWith(allowed,StringComparison.OrdinalIgnoreCase))throw new Exception("Percorso temporaneo non valido.");if(Directory.Exists(full))Directory.Delete(full,true);}
 static void Extract(string input,bool noIntegration,Action<int,string> report){
 string target=CheckedTarget(input),parent=Path.GetDirectoryName(target),stage=target+".stage-"+Guid.NewGuid().ToString("N"),backup=target+".previous-"+Guid.NewGuid().ToString("N");Directory.CreateDirectory(parent);
 if(Directory.Exists(target)&&!File.Exists(Path.Combine(target,"venam-install.marker")))throw new Exception("La cartella esiste e non appartiene a Venam Mesh. Scegli una cartella nuova.");
 using(var source=File.OpenRead(Application.ExecutablePath))using(var reader=new BinaryReader(source)){
 source.Seek(-56,SeekOrigin.End);byte[] magic=reader.ReadBytes(8);if(Encoding.ASCII.GetString(magic)!="VENAM020")throw new Exception("Installatore incompleto.");long offset=reader.ReadInt64(),length=reader.ReadInt64();byte[] expected=reader.ReadBytes(32);if(offset<1024||length<1024||offset+length!=source.Length-56)throw new Exception("Payload non valido.");
 string payload=stage+".zip";try{Directory.CreateDirectory(stage);using(var output=File.Create(payload)){source.Position=offset;byte[] block=new byte[1024*1024];long remain=length;while(remain>0){int n=source.Read(block,0,(int)Math.Min(block.Length,remain));if(n<=0)throw new EndOfStreamException();output.Write(block,0,n);remain-=n;}}
 using(var hash=SHA256.Create())using(var inputZip=File.OpenRead(payload)){byte[] actual=hash.ComputeHash(inputZip);if(BitConverter.ToString(expected)!=BitConverter.ToString(actual))throw new Exception("Controllo integrità non riuscito.");}
 using(var archive=ZipFile.OpenRead(payload)){long total=0,done=0;foreach(var entry in archive.Entries)total+=entry.Length;foreach(var entry in archive.Entries){string dest=Path.GetFullPath(Path.Combine(stage,entry.FullName.Replace('/',Path.DirectorySeparatorChar)));if(!dest.StartsWith(stage+Path.DirectorySeparatorChar,StringComparison.OrdinalIgnoreCase))throw new Exception("Percorso archivio non valido.");if(String.IsNullOrEmpty(entry.Name)){Directory.CreateDirectory(dest);continue;}Directory.CreateDirectory(Path.GetDirectoryName(dest));entry.ExtractToFile(dest,true);done+=entry.Length;if(report!=null)report((int)(done*100/Math.Max(total,1)),"Installazione · "+entry.Name);}}
 if(!File.Exists(Path.Combine(stage,"VenamMesh.exe"))||!File.Exists(Path.Combine(stage,"resources","app","main.cjs")))throw new Exception("Componenti mancanti.");File.WriteAllText(Path.Combine(stage,"venam-install.marker"),"Venam Mesh 0.20.0");
 if(Directory.Exists(target))Directory.Move(target,backup);try{Directory.Move(stage,target);}catch{if(Directory.Exists(backup)&&!Directory.Exists(target))Directory.Move(backup,target);throw;}
 File.WriteAllText(Path.Combine(target,"install-result.json"),"{\"product\":\"Venam Mesh\",\"version\":\"0.20.0\",\"integrity\":true,\"runtimeIncluded\":true}");
 if(!noIntegration){Shortcut(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory),"Venam Mesh.lnk"),Path.Combine(target,"VenamMesh.exe"));string start=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs),"Venam Mesh");Directory.CreateDirectory(start);Shortcut(Path.Combine(start,"Venam Mesh.lnk"),Path.Combine(target,"VenamMesh.exe"));Shortcut(Path.Combine(start,"Disinstalla Venam Mesh.lnk"),Path.Combine(target,"Disinstalla.exe"));using(var key=Registry.CurrentUser.CreateSubKey(@"Software\Microsoft\Windows\CurrentVersion\Uninstall\VenamMesh")){key.SetValue("DisplayName","Venam Mesh");key.SetValue("DisplayVersion","0.20.0");key.SetValue("Publisher","Venam3D");key.SetValue("InstallLocation",target);key.SetValue("DisplayIcon",Path.Combine(target,"VenamMesh.exe"));key.SetValue("UninstallString","\""+Path.Combine(target,"Disinstalla.exe")+"\"");key.SetValue("NoModify",1);key.SetValue("NoRepair",1);}}
 if(Directory.Exists(backup))RemoveOwned(backup,parent);
 }finally{if(File.Exists(payload))File.Delete(payload);if(Directory.Exists(stage))RemoveOwned(stage,parent);}
 }}
 static void Shortcut(string file,string target){Type type=Type.GetTypeFromProgID("WScript.Shell");object shell=Activator.CreateInstance(type),link=type.InvokeMember("CreateShortcut",BindingFlags.InvokeMethod,null,shell,new object[]{file});Type lt=link.GetType();lt.InvokeMember("TargetPath",BindingFlags.SetProperty,null,link,new object[]{target});lt.InvokeMember("WorkingDirectory",BindingFlags.SetProperty,null,link,new object[]{Path.GetDirectoryName(target)});lt.InvokeMember("Save",BindingFlags.InvokeMethod,null,link,new object[]{});}
}

