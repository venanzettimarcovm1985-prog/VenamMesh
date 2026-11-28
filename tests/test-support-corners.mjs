import assert from 'node:assert/strict';
import * as M from '../math.mjs';
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
const normal=M.unit([.3,-.4,1]),u=M.unit(M.cross(normal,[1,0,0])),v=M.cross(normal,u),center=[30,-24,17];
const corners=[[-20,-10],[20,-10],[20,10],[-20,10]].map(([x,y])=>M.add(center,M.add(M.mul(u,x),M.mul(v,y))));
const fit=M.fourCorners(corners);fit.center.forEach((x,i)=>near(x,center[i]));near(fit.rms,0);
for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
 const refs=[{...fit,axis,sign}];const origin=M.supportOrigin(refs),a=M.alignment(refs,origin);for(const p of corners)near(M.transform(p,a)[axis],0);
 const centered=M.alignment(refs,fit.center);M.transform(fit.center,centered).forEach(x=>near(x,0));
}
const refs=[{type:'plane',normal:[1,0,0],center:[12,8,5],axis:0,sign:1},{type:'plane',normal:[0,0,1],center:[9,6,30],axis:2,sign:1}];
const origin=M.supportOrigin(refs),a=M.alignment(refs,origin);near(M.transform(refs[0].center,a)[0],0);near(M.transform(refs[1].center,a)[2],0);near(origin[1],0);
assert.throws(()=>M.fourCorners(corners.slice(0,3)));assert.throws(()=>M.fourCorners([corners[0],corners[0],corners[2],corners[3]]));assert.throws(()=>M.fourCorners([[0,0,0],[1,0,0],[2,0,0],[3,0,0]]));
console.log('OK: centro 4 angoli inclinati, appoggio su X/Y/Z per entrambi i versi, due piani, punti coincidenti e degeneri.');
