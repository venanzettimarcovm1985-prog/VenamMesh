import assert from 'node:assert/strict';
globalThis.self={};let messages=[];globalThis.postMessage=m=>messages.push(m);
await import('../mesh-worker.mjs');
function run(data){messages=[];self.onmessage({data});const err=messages.find(m=>m.error);if(err)throw Error(err.error);const result=messages.find(m=>m.result!==undefined)?.result;assert.ok(result);return result;}
const buffer=text=>new TextEncoder().encode(text).buffer;
const obj='v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3\n';
const ply='ply\nformat ascii 1.0\nelement vertex 3\nproperty float x\nproperty float y\nproperty float z\nelement face 1\nproperty list uchar int vertex_indices\nend_header\n0 0 0\n1 0 0\n0 1 0\n3 0 1 2\n';
for(const [ext,text] of [['obj',obj],['ply',ply]]){const r=run({op:'import',ext,buffer:buffer(text),units:10});assert.equal(r.positions.length,9);assert.deepEqual(r.max,[10,10,0]);assert.equal(r.normals.length,9);assert.ok(r.edges.length>0);}
const identity=[1,0,0,0,0,1,0,0,0,0,1,0,3,-2,7,1];
const out=run({op:'export',positions:new Float32Array([0,0,0,1,0,0,0,1,0]),matrix:identity});
assert.equal(out.byteLength,134);assert.equal(new DataView(out).getUint32(80,true),1);
const back=run({op:'import',ext:'stl',buffer:out,units:1});assert.deepEqual(back.min,[3,-2,7]);assert.deepEqual(back.max,[4,-1,7]);
assert.throws(()=>run({op:'import',ext:'bad',buffer:buffer('bad'),units:1}),/Formato/);
console.log('OK: worker OBJ/PLY/STL, conversione unità, contorni, export binario e traslazione, file non supportato.');
