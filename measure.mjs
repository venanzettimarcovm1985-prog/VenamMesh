import * as M from './math.mjs';
export function measurePoints(kind,points){
 const required=kind==='distance'?2:3;if(points.length!==required)throw Error('Seleziona '+required+' punti.');
 if(kind==='distance'){const length=M.length(M.sub(points[1],points[0]));if(length<1e-9)throw Error('I due punti coincidono.');return {kind,length,labelPoint:M.mul(M.add(...points),.5)};}
 if(kind==='face'){const plane=M.fitPlane(points),sides=points.map((p,i)=>M.length(M.sub(p,points[(i+1)%3]))),area=M.length(M.cross(M.sub(points[1],points[0]),M.sub(points[2],points[0])))/2;return {kind,area,sides,perimeter:sides.reduce((a,b)=>a+b,0),normal:plane.normal,labelPoint:plane.center};}
 const circle=M.fitCircle(points),u=M.unit(M.sub(points[0],circle.center)),v=M.cross(circle.normal,u);
 if(kind==='circle')return {kind,...circle,diameter:2*circle.radius,circumference:2*Math.PI*circle.radius,area:Math.PI*circle.radius**2,u,v,labelPoint:circle.center};
 if(kind!=='arc')throw Error('Tipo di misura non supportato.');
 const angle=p=>{const d=M.sub(p,circle.center);return (Math.atan2(M.dot(d,v),M.dot(d,u))+Math.PI*2)%(Math.PI*2);},middle=angle(points[1]),end=angle(points[2]),sweep=middle<=end?end:end-Math.PI*2;
 return {kind,...circle,u,v,sweep,angleDegrees:Math.abs(sweep)*180/Math.PI,length:Math.abs(sweep)*circle.radius,chord:M.length(M.sub(points[2],points[0])),labelPoint:M.add(circle.center,M.add(M.mul(u,circle.radius*Math.cos(sweep/2)),M.mul(v,circle.radius*Math.sin(sweep/2))))};
}
export function measureSurface(triangles){
 if(triangles.length<9||triangles.length%9)throw Error('Dipingi prima una zona della faccia con il pennello.');let area=0;const sample=[],step=Math.max(1,Math.ceil(triangles.length/9/10000));
 for(let k=0;k<triangles.length;k+=9){const a=Array.from(triangles.slice(k,k+3)),b=Array.from(triangles.slice(k+3,k+6)),c=Array.from(triangles.slice(k+6,k+9));area+=M.length(M.cross(M.sub(b,a),M.sub(c,a)))/2;if(k/9%step===0)sample.push(a,b,c);}
 const plane=M.fitPlane(sample),u=M.unit(M.cross(plane.normal,Math.abs(plane.normal[0])<.8?[1,0,0]:[0,1,0])),v=M.cross(plane.normal,u),min=[Infinity,Infinity],max=[-Infinity,-Infinity];for(const p of sample){const d=M.sub(p,plane.center);[M.dot(d,u),M.dot(d,v)].forEach((x,i)=>{min[i]=Math.min(min[i],x);max[i]=Math.max(max[i],x);});}const outline=[[min[0],min[1]],[max[0],min[1]],[max[0],max[1]],[min[0],max[1]]].map(([x,y])=>M.add(plane.center,M.add(M.mul(u,x),M.mul(v,y))));
 return {kind:'surface',area,triangles:triangles.length/9,rms:plane.rms,span:max.map((x,i)=>x-min[i]),outline,labelPoint:plane.center};
}
