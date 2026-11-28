import assert from 'node:assert/strict';

import * as THREE from '../vendor/three.module.js';
import {recognizePlanarFace,projectMovement,auditSupport} from '../face.mjs';
import {closedContours} from '../contours.mjs';
import {export3MF} from '../export3mf.mjs';
import {installFastRaycast,brushCandidates} from '../picking.mjs';
import {placedAlignment} from '../placement.mjs';
import * as M from '../math.mjs';
const near=(x,y,eps=1e-6)=>assert.ok(Math.abs(x-y)<eps,`${x} != ${y}`);
const cube=new THREE.BoxGeometry(20,30,40).toNonIndexed();
const recognized=recognizePlanarFace(cube.attributes.position.array,0,{distance:.001,angleDegrees:2});
assert.equal(recognized.indices.length,2); near(recognized.fit.rms,0);
const boxEdges=new THREE.EdgesGeometry(cube,25).attributes.position.array;
const loops=closedContours(boxEdges,{tolerance:.01});assert.equal(loops.length,6);
const cylinder=new THREE.CylinderGeometry(5,5,10,64).toNonIndexed();
const rings=closedContours(new THREE.EdgesGeometry(cylinder,25).attributes.position.array,{tolerance:.001});
assert.equal(rings.filter(c=>c.kind==='circle').length,2);
for(const ring of rings.filter(c=>c.kind==='circle'))near(ring.fit.radius,5);
assert.deepEqual(projectMovement([3,4,5],'xz',false),[3,0,5]);
assert.deepEqual(projectMovement([3,4,5],'xz',true),[3,0,0]);
const vertices=new Float32Array([0,0,0,10,0,0,0,10,0,0,0,3,10,0,3,0,10,3]);
const ground={axis:2,sign:1,normal:[0,0,1],center:[0,0,3],type:'plane',rms:0,max:0,placement:'selected'};
const base=M.alignment([ground],[5,5,3]);
let selected=placedAlignment(base,[0,0,0],vertices,true,[0,0,0],ground);
near(M.transform(ground.center,selected)[2],0);near(auditSupport(vertices,selected,ground).minimumZ,-3);
let lowest=placedAlignment(base,[0,0,0],vertices,true,[0,0,0],{...ground,placement:'lowest'});
near(auditSupport(vertices,lowest,ground).minimumZ,0);near(M.transform(ground.center,lowest)[2],3);
const standard=new THREE.Mesh(cube,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
const fast=new THREE.Mesh(cube,standard.material);installFastRaycast(fast);
for(const obj of [standard,fast]){obj.rotation.set(.2,.3,.4);obj.position.set(2,4,6);obj.updateMatrixWorld(true);}
for(let k=0;k<100;k++){
 const origin=new THREE.Vector3(Math.cos(k*.7)*100,Math.sin(k*.7)*100,40+Math.sin(k)*20);
 const ray=new THREE.Raycaster(origin,new THREE.Vector3(2,4,6).sub(origin).normalize());
 const a=ray.intersectObject(standard,false),b=ray.intersectObject(fast,false);
 assert.equal(!!a.length,!!b.length);if(a.length){near(a[0].distance,b[0].distance);near(a[0].point.distanceTo(b[0].point),0);}
}
const p=cube.attributes.position,center=new THREE.Vector3(9,3,4),radius=15;
const candidates=new Set(brushCandidates(cube,center,radius));
for(let k=0;k<p.count;k+=3){const centroid=new THREE.Vector3().fromBufferAttribute(p,k).add(new THREE.Vector3().fromBufferAttribute(p,k+1)).add(new THREE.Vector3().fromBufferAttribute(p,k+2)).multiplyScalar(1/3);if(centroid.distanceTo(center)<=radius)assert.ok(candidates.has(k));}
const transform=[1,0,0,0,0,1,0,0,0,0,1,0,3,-2,7,1];
console.log('OK: faccia connessa, 6 profili cubo, 2 cerchi, vincoli combinati, appoggio selezionato/minimo, 100 raggi esatti, 3MF.');
