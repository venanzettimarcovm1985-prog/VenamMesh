import assert from 'node:assert/strict';
import * as M from '../math.mjs';
const near=(a,b,t=1e-7)=>assert(Math.abs(a-b)<t,`${a} != ${b}`);
const positions=[];for(const x of [10,50])for(const y of [-30,-10])for(const z of [7,27])positions.push(x,y,z);
const refs=[{type:'plane',role:'ground',axis:2,sign:1,normal:[0,0,1],center:[10,-30,7]}];
const center=M.projectPlane(M.alignedBoundsCenter(positions,refs),refs[0]);assert.deepEqual(center,[30,-20,7]);
const base=M.alignment(refs,center);near(M.transform(center,base)[0],0);near(M.transform(center,base)[1],0);
for(const angles of [[0,0,0],[10,0,0],[0,-20,0],[0,0,45],[12,-8,32]]){
 const corrected=M.correctAlignment(base,angles,positions,true);const points=[];for(let k=0;k<positions.length;k+=3)points.push(M.transform(positions.slice(k,k+3),corrected));near(Math.min(...points.map(p=>p[2])),0);
 near(M.dot(M.cross(corrected.rows[0],corrected.rows[1]),corrected.rows[2]),1);
 for(let i=0;i<3;i++)near(M.length(corrected.rows[i]),1);
 const p=positions.slice(0,3),matrixResult=corrected.rows.map((r,i)=>M.dot(r,p)+corrected.matrix[4*i+3]);M.transform(p,corrected).forEach((v,i)=>near(v,matrixResult[i]));
}
assert.throws(()=>M.correctAlignment(base,[NaN,0,0],positions));
const shifted=M.correctAlignment(base,[10,-5,30],positions,true,[3,-7,5]);
const shiftedPoints=[];for(let k=0;k<positions.length;k+=3)shiftedPoints.push(M.transform(positions.slice(k,k+3),shifted));
near(Math.min(...shiftedPoints.map(p=>p[2])),5);const movedCenter=M.transform(center,shifted);near(movedCenter[0],3);near(movedCenter[1],-7);
assert.throws(()=>M.correctAlignment(base,[0,0,0],positions,true,[NaN,0,0]));
console.log('OK: centro ingombro proiettato a terra; 5 correzioni XYZ, Z minimo zero, rotazioni rigide, matrice coerente, angoli invalidi.');
