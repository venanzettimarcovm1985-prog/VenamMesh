import assert from 'node:assert/strict';
import * as M from '../math.mjs';
const close=(a,b,t=1e-8)=>assert(Math.abs(a-b)<t,`${a} != ${b}`);
for(const degrees of [-360,-180,-90,-45,0,30,45,90,180,360]){
 const p=M.planeFromLine([1,2,3],[11,2,3],[0,0,1],degrees);
 close(M.dot(p.normal,M.sub(p.start,p.center)),0);close(M.dot(p.normal,M.sub(p.end,p.center)),0);
 close(p.normal[0],0);close(p.normal[1],-Math.sin(degrees*Math.PI/180));close(p.normal[2],Math.cos(degrees*Math.PI/180));close(p.baseAdjustmentDegrees,0);
}
const tilted=M.planeFromLine([1,2,3],[11,2,13],[0,0,1],45);close(tilted.baseAdjustmentDegrees,45);close(M.dot(tilted.normal,M.sub(tilted.end,tilted.start)),0);
assert.throws(()=>M.planeFromLine([0,0,0],[0,0,0],[0,0,1],90));assert.throws(()=>M.planeFromLine([0,0,0],[0,0,1],[0,0,1],90));assert.throws(()=>M.planeFromLine([0,0,0],[1,0,0],[0,0,1],NaN));assert.throws(()=>M.planeFromLine([0,0,0],[1,0,0],[0,0,1],361));
console.log('OK: piano contenente la linea, 10 angoli positivi/negativi, adattamento base, casi degeneri.');
