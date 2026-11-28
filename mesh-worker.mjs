import {buildPickBlocks} from './picking.mjs';
import {export3MF} from './export3mf.mjs';
import {closedContours} from './contours.mjs';
import {recognizePlanarFace} from './face.mjs';
import {connectedParts,removePart} from './parts.mjs';
import * as THREE from './vendor/three.module.js';
import {STLLoader} from './vendor/STLLoader.worker.js';
import {OBJLoader} from './vendor/OBJLoader.worker.js';
import {PLYLoader} from './vendor/PLYLoader.worker.js';
const progress=(value,label)=>postMessage({progress:value,label});
self.onmessage=({data})=>{try{
 if(data.op==='export3mf'){const result=export3MF(data.positions,data.matrix,data.name,p=>progress(p,'Creazione geometria 3MF'));postMessage({result},[result]);return;}
 if(data.op==='contours'){progress(20,'Ricerca contorni chiusi');const result=closedContours(data.segments,data.options);postMessage({result});return;}
 if(data.op==='face'){const result=recognizePlanarFace(data.positions,data.seed,data.options,p=>progress(p*100,'Riconoscimento faccia piana'));postMessage({result},[result.indices.buffer]);return;}
 if(data.op==='parts'){const result=connectedParts(data.positions,data.tolerance,p=>progress(p*95,'Riconoscimento oggetti separati'));postMessage({result},[result.labels.buffer]);return;}
 if(data.op==='raw'){const positions=data.positions;if(!positions.length||positions.length%9||!positions.every(Number.isFinite))throw Error('Geometria salvata non valida.');const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(positions,3));progress(50,'Ripristino superfici');g.computeVertexNormals();g.computeBoundingBox();const normals=g.attributes.normal.array,edges=new THREE.EdgesGeometry(g,25).attributes.position.array,pickBlocks=buildPickBlocks(positions);postMessage({result:{positions,normals,edges,pickBlocks,min:g.boundingBox.min.toArray(),max:g.boundingBox.max.toArray()}},[positions.buffer,normals.buffer,edges.buffer,pickBlocks.buffer]);return;}
 if(data.op==='remove'){const positions=removePart(data.positions,data.labels,data.id,data.keepOnly),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(positions,3));progress(65,'Aggiornamento superfici');g.computeVertexNormals();g.computeBoundingBox();const normals=g.attributes.normal.array,edges=new THREE.EdgesGeometry(g,25).attributes.position.array;const pickBlocks=buildPickBlocks(positions);postMessage({result:{positions,normals,edges,pickBlocks,min:g.boundingBox.min.toArray(),max:g.boundingBox.max.toArray()}},[positions.buffer,normals.buffer,edges.buffer,pickBlocks.buffer]);return;}
 if(data.op==='export'){
 const p=data.positions,m=new THREE.Matrix4().fromArray(data.matrix),count=p.length/9,buffer=new ArrayBuffer(84+count*50),v=new DataView(buffer),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),ab=new THREE.Vector3(),ac=new THREE.Vector3();
 v.setUint32(80,count,true);let o=84;
 for(let t=0;t<count;t++){a.fromArray(p,t*9).applyMatrix4(m);b.fromArray(p,t*9+3).applyMatrix4(m);c.fromArray(p,t*9+6).applyMatrix4(m);n.crossVectors(ab.subVectors(b,a),ac.subVectors(c,a)).normalize();for(const q of [n,a,b,c])for(const x of [q.x,q.y,q.z]){v.setFloat32(o,x,true);o+=4;}v.setUint16(o,0,true);o+=2;if(t%20000===0)progress(5+90*t/count,'Scrittura triangoli STL');}
 progress(100,'STL pronto');postMessage({result:buffer},[buffer]);return;}
 progress(30,'Analisi del file');let g;const ext=data.ext;
 if(ext==='stl')g=new STLLoader().parse(data.buffer);
 else if(ext==='ply'){g=new PLYLoader().parse(data.buffer);if(!g.index)throw Error('PLY senza facce: serve una mesh triangolata.');}
 else if(ext==='obj'){const object=new OBJLoader().parse(new TextDecoder().decode(data.buffer)),arrays=[];object.updateMatrixWorld(true);object.traverse(o=>{if(o.isMesh){const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(o.matrixWorld);arrays.push(geo.attributes.position.array.slice());geo.dispose();}});let len=arrays.reduce((s,a)=>s+a.length,0);if(!len)throw Error('OBJ senza superfici.');let all=new Float32Array(len),at=0;for(const a of arrays){all.set(a,at);at+=a.length;}g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(all,3));}
 else throw Error('Formato non supportato: usa STL, OBJ o PLY.');
 if(g.index)g=g.toNonIndexed();const attr=g.attributes.position;if(!attr||attr.count<3||attr.count%3)throw Error('Superficie triangolata non valida.');progress(55,'Controllo coordinate');for(const x of attr.array)if(!Number.isFinite(x))throw Error('Coordinate non valide nel file.');
 g.scale(data.units,data.units,data.units);progress(65,'Calcolo superfici');g.computeVertexNormals();g.computeBoundingBox();if(g.boundingBox.getSize(new THREE.Vector3()).length()<1e-8)throw Error('Mesh di dimensioni nulle.');progress(80,'Calcolo contorni');const edges=new THREE.EdgesGeometry(g,25).attributes.position.array,positions=g.attributes.position.array,normals=g.attributes.normal.array;progress(95,'Preparazione vista 3D');const pickBlocks=buildPickBlocks(positions);postMessage({result:{positions,normals,edges,pickBlocks,min:g.boundingBox.min.toArray(),max:g.boundingBox.max.toArray()}},[positions.buffer,normals.buffer,edges.buffer,pickBlocks.buffer]);
 }catch(error){postMessage({error:error.message});}};
