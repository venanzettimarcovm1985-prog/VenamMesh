// Geometria numerica indipendente dal visualizzatore. Coordinate nelle unità del file.
export const add=(a,b)=>a.map((v,i)=>v+b[i]);
export const sub=(a,b)=>a.map((v,i)=>v-b[i]);
export const mul=(a,s)=>a.map(v=>v*s);
export const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const length=a=>Math.sqrt(dot(a,a));
export function unit(a){const n=length(a);if(n<1e-12)throw Error('Riferimenti degeneri: scegli punti più distanti e non allineati.');return mul(a,1/n);}
export function eigenSymmetric(input){
 const a=input.map(r=>r.slice()),v=[[1,0,0],[0,1,0],[0,0,1]];
 for(let k=0;k<60;k++){
  let p=0,q=1;for(const [i,j] of [[0,2],[1,2]])if(Math.abs(a[i][j])>Math.abs(a[p][q])){p=i;q=j;}
  if(Math.abs(a[p][q])<1e-14*Math.max(1,...a.map((r,i)=>Math.abs(r[i]))))break;
  const t=.5*Math.atan2(2*a[p][q],a[q][q]-a[p][p]),c=Math.cos(t),s=Math.sin(t);
  const ap=a[p][p],aq=a[q][q],apq=a[p][q];
  a[p][p]=c*c*ap-2*s*c*apq+s*s*aq;a[q][q]=s*s*ap+2*s*c*apq+c*c*aq;a[p][q]=a[q][p]=0;
  for(let i=0;i<3;i++)if(i!==p&&i!==q){const x=a[i][p],y=a[i][q];a[i][p]=a[p][i]=c*x-s*y;a[i][q]=a[q][i]=s*x+c*y;}
  for(let i=0;i<3;i++){const x=v[i][p],y=v[i][q];v[i][p]=c*x-s*y;v[i][q]=s*x+c*y;}
 }
 return [0,1,2].map(i=>({value:a[i][i],vector:v.map(r=>r[i])})).sort((a,b)=>a.value-b.value);
}
export function fitPlane(points){
 if(points.length<3)throw Error('Servono almeno tre punti.');
 const center=mul(points.reduce(add,[0,0,0]),1/points.length),c=Array.from({length:3},()=>[0,0,0]);
 for(const p of points){const d=sub(p,center);for(let i=0;i<3;i++)for(let j=0;j<3;j++)c[i][j]+=d[i]*d[j]/points.length;}
 const e=eigenSymmetric(c);
 if(e[2].value<1e-20||e[1].value/e[2].value<1e-8)throw Error('Punti quasi allineati: seleziona una zona più larga.');
 const normal=unit(e[0].vector),dist=points.map(p=>dot(normal,sub(p,center)));
 return {center,normal,rms:Math.sqrt(dist.reduce((s,x)=>s+x*x,0)/points.length),max:Math.max(...dist.map(Math.abs)),count:points.length};
}
export function solve3(a,b){
 const m=a.map((r,i)=>[...r,b[i]]);
 for(let i=0;i<3;i++){let best=i;for(let j=i+1;j<3;j++)if(Math.abs(m[j][i])>Math.abs(m[best][i]))best=j;
  [m[i],m[best]]=[m[best],m[i]];if(Math.abs(m[i][i])<1e-12)throw Error('Riferimenti insufficienti o quasi paralleli.');
  const s=m[i][i];for(let k=i;k<4;k++)m[i][k]/=s;
  for(let j=0;j<3;j++)if(j!==i){const f=m[j][i];for(let k=i;k<4;k++)m[j][k]-=f*m[i][k];}
 }return m.map(r=>r[3]);
}
export function fitCircle(points){
 const plane=fitPlane(points),n=plane.normal;
 const u=unit(cross(n,Math.abs(n[0])<.8?[1,0,0]:[0,1,0])),v=cross(n,u);
 const xy=points.map(p=>{const d=sub(p,plane.center);return [dot(d,u),dot(d,v)];});
 const a=Array.from({length:3},()=>[0,0,0]),b=[0,0,0];
 for(const [x,y] of xy){const r=[2*x,2*y,1],z=x*x+y*y;for(let i=0;i<3;i++){b[i]+=r[i]*z;for(let j=0;j<3;j++)a[i][j]+=r[i]*r[j];}}
 const [x,y,k]=solve3(a,b),radius=Math.sqrt(k+x*x+y*y);
 if(!Number.isFinite(radius)||radius<1e-10)throw Error('Impossibile ricavare un cerchio da questi punti.');
 const residuals=xy.map(([px,py])=>Math.hypot(px-x,py-y)-radius);
 return {...plane,center:add(plane.center,add(mul(u,x),mul(v,y))),radius,radialRms:Math.sqrt(residuals.reduce((s,x)=>s+x*x,0)/points.length)};
}
// Righe della rotazione: assi del sistema finale espressi nelle coordinate originali.
export function alignment(refs,origin){
 if(!refs.length)throw Error('Assegna almeno una faccia o un asse.');
 const rows=[null,null,null],primary=refs[0];rows[primary.axis]=mul(unit(primary.normal),primary.sign);
 if(refs.length>1){const secondary=refs[1];if(secondary.axis===primary.axis)throw Error('Scegli due assi diversi.');
  const n=mul(unit(secondary.normal),secondary.sign),p=rows[primary.axis],projection=sub(n,mul(p,dot(n,p)));
  if(length(projection)<.02)throw Error('Le due direzioni sono quasi parallele. Scegli un altro riferimento.');rows[secondary.axis]=unit(projection);
 }else{const next=(primary.axis+1)%3,p=rows[primary.axis],seed=Math.abs(p[0])<.8?[1,0,0]:[0,1,0];rows[next]=unit(sub(seed,mul(p,dot(seed,p))));}
 if(!rows[0])rows[0]=unit(cross(rows[1],rows[2]));else if(!rows[1])rows[1]=unit(cross(rows[2],rows[0]));else rows[2]=unit(cross(rows[0],rows[1]));
 return {rows,origin:origin.slice(),matrix:[...rows[0],-dot(rows[0],origin),...rows[1],-dot(rows[1],origin),...rows[2],-dot(rows[2],origin),0,0,0,1]};
}
export function intersection(refs){if(refs.length!==3)throw Error('Servono tre piani per la loro intersezione.');return solve3(refs.map(r=>r.normal),refs.map(r=>dot(r.normal,r.center)));}
export function linePlane(center,normal,plane){const d=dot(normal,plane.normal);if(Math.abs(d)<1e-8)throw Error('Asse parallelo al piano.');return add(center,mul(normal,dot(sub(plane.center,center),plane.normal)/d));}
export function transform(p,a){return a.rows.map(r=>dot(r,sub(p,a.origin)));}
export function fourCorners(points){
 if(points.length!==4)throw Error('Scegli esattamente quattro angoli.');
 const scale=Math.max(...points.flatMap((p,i)=>points.slice(i+1).map(q=>length(sub(p,q)))));
 for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(length(sub(points[i],points[j]))<Math.max(1e-10,scale*1e-6))throw Error('Due angoli coincidono: scegli quattro punti distinti.');
 return {...fitPlane(points),type:'plane',source:'corners',corners:points.map(p=>p.slice())};
}
// Ogni faccia assegnata porta il proprio centro sulla coordinata zero del suo asse.
// La prima normale è rispettata esattamente; le successive seguono la base ortogonale.
export function supportOrigin(refs,seed=[0,0,0]){
 const {rows}=alignment(refs,[0,0,0]),coordinates=rows.map(r=>dot(r,seed));
 for(const ref of refs)if(ref.type==='plane')coordinates[ref.axis]=dot(rows[ref.axis],ref.center)-(ref.offset??0);
 return rows.reduce((origin,row,i)=>add(origin,mul(row,coordinates[i])),[0,0,0]);
}
export function projectPlane(point,plane){const n=unit(plane.normal);return sub(point,mul(n,dot(n,sub(point,plane.center))));}
export function alignedBoundsCenter(positions,refs){
 const {rows}=alignment(refs,[0,0,0]),min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(let k=0;k<positions.length;k+=3){const p=[positions[k],positions[k+1],positions[k+2]];for(let i=0;i<3;i++){const x=dot(rows[i],p);min[i]=Math.min(min[i],x);max[i]=Math.max(max[i],x);}}
 if(!min.every(Number.isFinite))throw Error('Mesh priva di vertici.');
 const center=min.map((x,i)=>(x+max[i])/2);return rows.reduce((sum,row,i)=>add(sum,mul(row,center[i])),[0,0,0]);
}
export function correctAlignment(base,degrees,positions,keepFloor=true,shift=[0,0,0]){
 if(degrees.length!==3||!degrees.every(x=>Number.isFinite(x)&&Math.abs(x)<=360))throw Error('Inserisci angoli validi tra −360° e +360°.');
 if(shift.length!==3||!shift.every(Number.isFinite))throw Error('Inserisci tre spostamenti validi in millimetri.');
 const a=degrees.map(x=>x*Math.PI/180),c=a.map(Math.cos),s=a.map(Math.sin);
 function rotate(p){let [x,y,z]=p;[y,z]=[c[0]*y-s[0]*z,s[0]*y+c[0]*z];[x,z]=[c[1]*x+s[1]*z,-s[1]*x+c[1]*z];return [c[2]*x-s[2]*y,s[2]*x+c[2]*y,z];}
 const columns=[0,1,2].map(j=>rotate(base.rows.map(r=>r[j]))),rows=[0,1,2].map(i=>columns.map(col=>col[i]));
 const translation=rotate(base.rows.map(r=>-dot(r,base.origin)));let lift=0;
 if(keepFloor){let minZ=Infinity;for(let k=0;k<positions.length;k+=3)minZ=Math.min(minZ,rows[2][0]*positions[k]+rows[2][1]*positions[k+1]+rows[2][2]*positions[k+2]+translation[2]);if(!Number.isFinite(minZ))throw Error('Mesh priva di vertici.');lift=-minZ;translation[2]+=lift;}
 for(let i=0;i<3;i++)translation[i]+=shift[i];
 const origin=[0,1,2].map(j=>-rows.reduce((sum,r,i)=>sum+r[j]*translation[i],0));
 return {rows,origin,matrix:[...rows[0],translation[0],...rows[1],translation[1],...rows[2],translation[2],0,0,0,1],baseAlignment:base,manual:{degrees:degrees.slice(),keepFloor,lift,shift:shift.slice()}};
}
// Il piano contiene la linea reale. La base viene adattata per contenerla:
// si proietta la normale base sul piano perpendicolare alla linea.
export function planeFromLine(start,end,baseNormal,degrees){
 if(!Number.isFinite(degrees)||degrees < -360 || degrees > 360)throw Error('Inserisci un angolo tra −360° e +360°.');
 const direction=unit(sub(end,start)),base=unit(baseNormal),projected=sub(base,mul(direction,dot(base,direction)));
 if(length(projected)<.001)throw Error('La linea è perpendicolare alla base: scegli un altro piano base.');
 const zeroNormal=unit(projected),radians=degrees*Math.PI/180;
 const normal=unit(add(mul(zeroNormal,Math.cos(radians)),mul(cross(direction,zeroNormal),Math.sin(radians))));
 return {type:'plane',source:'line',center:mul(add(start,end),.5),normal,start:start.slice(),end:end.slice(),direction,baseNormal:base,angleDegrees:degrees,baseAdjustmentDegrees:Math.acos(Math.min(1,Math.abs(dot(base,zeroNormal))))*180/Math.PI};
}

export function boundsCenterInRows(positions,rows){const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let k=0;k<positions.length;k+=3){const p=[positions[k],positions[k+1],positions[k+2]];for(let i=0;i<3;i++){const value=dot(rows[i],p);min[i]=Math.min(min[i],value);max[i]=Math.max(max[i],value);}}if(!min.every(Number.isFinite))throw Error('Mesh senza vertici.');const center=min.map((x,i)=>(x+max[i])/2);return rows.reduce((out,row,i)=>add(out,mul(row,center[i])),[0,0,0]);}
