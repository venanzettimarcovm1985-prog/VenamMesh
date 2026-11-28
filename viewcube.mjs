import * as THREE from 'three';
import {axisLabel,thickLine} from './graphics.mjs?v=015';

export function createViewCube(host,mainCamera,controls,onView){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(128,128);host.prepend(renderer.domElement);
 renderer.domElement.setAttribute('aria-label','Cubo degli assi: clicca una faccia per orientare la vista');
 const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1.65,1.65,1.65,-1.65,.1,20);
 function face(label,color){const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const c=canvas.getContext('2d');const g=c.createLinearGradient(0,0,256,256);g.addColorStop(0,'#f7f9fc');g.addColorStop(1,'#b2c0cf');c.fillStyle=g;c.fillRect(0,0,256,256);c.strokeStyle='#708297';c.lineWidth=5;c.strokeRect(5,5,246,246);c.fillStyle=color;c.font='900 93px Segoe UI,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(label,128,132);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:texture});}
 const geometry=new THREE.BoxGeometry(1.45,1.45,1.45,8,8,8),positions=geometry.attributes.position;for(let i=0;i<positions.count;i++){const p=new THREE.Vector3().fromBufferAttribute(positions,i),q=p.clone().clampScalar(-.615,.615),d=p.clone().sub(q).normalize().multiplyScalar(.11);positions.setXYZ(i,q.x+d.x,q.y+d.y,q.z+d.z);}geometry.computeVertexNormals();const cube=new THREE.Mesh(geometry,[face('+X','#b03935'),face('−X','#b03935'),face('+Y','#267945'),face('−Y','#267945'),face('+Z','#2569aa'),face('−Z','#2569aa')]);scene.add(cube);
 for(let i=0;i<3;i++){const end=new THREE.Vector3().setComponent(i,1.3);scene.add(thickLine([new THREE.Vector3(),end],[0xff625e,0x60e782,0x51acff][i],.025));const label=axisLabel('XYZ'[i],['#ff625e','#60e782','#51acff'][i],.48);label.position.copy(end).multiplyScalar(1.12);scene.add(label);}const ray=new THREE.Raycaster();
 renderer.domElement.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();});
 renderer.domElement.addEventListener('pointerup',e=>{e.stopPropagation();if(e.button!==0)return;const b=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),camera);const hit=ray.intersectObject(cube)[0];if(hit){const n=hit.face.normal.clone();const axis=[Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)].indexOf(Math.max(Math.abs(n.x),Math.abs(n.y),Math.abs(n.z)));const sign=Math.sign(n.getComponent(axis));n.set(0,0,0).setComponent(axis,sign);if(Math.abs(n.z)>.99)n.y=-.000001;onView(n);}});
 renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
 return {update(){camera.up.copy(mainCamera.up);camera.position.copy(mainCamera.position).sub(controls.target).normalize().multiplyScalar(5);camera.lookAt(0,0,0);renderer.render(scene,camera);}};
}
