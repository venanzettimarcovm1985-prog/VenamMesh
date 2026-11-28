import * as THREE from 'three';
export function thickLine(points,color,radius){
 const group=new THREE.Group(),material=new THREE.MeshBasicMaterial({color,depthTest:false});
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],d=b.clone().sub(a);if(d.length()<1e-10)continue;
  const segment=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,d.length(),8),material);
  segment.position.copy(a).add(b).multiplyScalar(.5);segment.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());segment.renderOrder=6;group.add(segment);
 }return group;
}
export function axisLabel(text,color,size=.035){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const c=canvas.getContext('2d');c.font='900 85px Arial';c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#09121f';c.lineWidth=12;c.strokeText(text,64,67);c.fillStyle=color;c.fillText(text,64,67);
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map,depthTest:false,sizeAttenuation:false}));sprite.scale.set(size,size,1);sprite.renderOrder=20;return sprite;
}
