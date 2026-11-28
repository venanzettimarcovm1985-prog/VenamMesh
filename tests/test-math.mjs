import assert from 'node:assert/strict';
import * as M from '../math.mjs';
const near=(a,b,t=1e-7)=>assert(Math.abs(a-b)<t,`${a} != ${b}`);
const n=M.unit([.2,.4,1]),u=M.unit(M.cross(n,[1,0,0])),v=M.cross(n,u),c=[15,-7,23];
const pts=[];for(let x=-4;x<=4;x++)for(let y=-3;y<=3;y++)pts.push(M.add(c,M.add(M.mul(u,x*3),M.mul(v,y*2))));
const p=M.fitPlane(pts);near(Math.abs(M.dot(p.normal,n)),1);near(p.rms,0);
const ring=[];for(let i=0;i<60;i++){const a=i/60*2*Math.PI;ring.push(M.add(c,M.add(M.mul(u,8*Math.cos(a)),M.mul(v,8*Math.sin(a)))));}
const circle=M.fitCircle(ring);near(circle.radius,8);circle.center.forEach((x,i)=>near(x,c[i]));near(circle.radialRms,0);
const three=M.fitCircle([ring[0],ring[20],ring[40]]);near(three.radius,8);
for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(a!==b)for(const sign of [-1,1]){
 const refs=[{axis:a,normal:n,center:c,sign},{axis:b,normal:M.unit(M.add(u,M.mul(n,.05))),center:c,sign:1}];
 const r=M.alignment(refs,c);near(M.dot(r.rows[a],n),sign);near(M.dot(r.rows[a],r.rows[b]),0);near(M.dot(M.cross(r.rows[0],r.rows[1]),r.rows[2]),1);M.transform(c,r).forEach(x=>near(x,0));
}
for(let a=0;a<3;a++){const r=M.alignment([{axis:a,normal:n,sign:1}],c);near(M.dot(r.rows[a],n),1);near(M.dot(M.cross(r.rows[0],r.rows[1]),r.rows[2]),1);}
const inter=M.intersection([{normal:[1,0,0],center:[3,0,0]},{normal:[0,1,0],center:[0,4,0]},{normal:[0,0,1],center:[0,0,5]}]);assert.deepEqual(inter,[3,4,5]);
assert.deepEqual(M.linePlane([3,4,8],[0,0,1],{center:[0,0,5],normal:[0,0,1]}),[3,4,5]);
assert.throws(()=>M.fitPlane([[0,0,0],[1,0,0],[2,0,0]]));assert.throws(()=>M.alignment([{axis:0,normal:n,sign:1},{axis:1,normal:n,sign:1}],c));
console.log('OK: piani, cerchi 3/multipunti, 12 coppie assi/versi, 3 allineamenti singoli, intersezioni, degenerazioni.');
