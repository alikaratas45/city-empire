import * as THREE from "three";

const PERSON_COLORS=[0x426b91,0x985e49,0x667b4c,0x9a8144,0x725b82,0x3f7772,0xa35b62,0x68717d];

export class Citizens {
  constructor(scene) {
    this.scene=scene;
    this.group=new THREE.Group();
    this.scene.add(this.group);
    this.people=[];
    this.roadNodes=new Map();
    this.roadSignature="";
    this.headGeometry=new THREE.SphereGeometry(.15,8,6);
    this.bodyGeometry=new THREE.CapsuleGeometry(.16,.42,3,6);
    this.legGeometry=new THREE.CapsuleGeometry(.055,.34,2,5);
    this.skinMaterial=new THREE.MeshStandardMaterial({color:0xc79570,roughness:.9});
    this.darkMaterial=new THREE.MeshStandardMaterial({color:0x303b3c,roughness:.95});
    this.materials=PERSON_COLORS.map((color)=>new THREE.MeshStandardMaterial({color,roughness:.88}));
  }

  update(state,delta) {
    const target=Math.min(36,Math.ceil(Math.max(0,state.population)/4));
    while (this.people.length<target) this.addPerson(this.people.length);
    while (this.people.length>target) {
      const person=this.people.pop();
      this.group.remove(person.root);
    }

    this.updateRoadNetwork(state.items);
    const nodes=[...this.roadNodes.values()];
    for (let index=0;index<this.people.length;index++) {
      const person=this.people[index];
      if (!nodes.length) {
        person.root.visible=false;
        continue;
      }
      person.root.visible=true;
      if (!person.currentNode || !this.roadNodes.has(person.currentNode)) {
        person.currentNode=nodes[index%nodes.length].key;
        person.nextNode=this.chooseNext(person.currentNode,null,index);
        person.progress=0;
      }
      person.progress+=delta*state.speed*person.speed;
      while (person.progress>=1) {
        person.progress-=1;
        person.previousNode=person.currentNode;
        person.currentNode=person.nextNode;
        person.nextNode=this.chooseNext(person.currentNode,person.previousNode,index);
      }
      const from=this.roadNodes.get(person.currentNode);
      const to=this.roadNodes.get(person.nextNode)||from;
      const dx=to.x-from.x;
      const dz=to.z-from.z;
      const laneOffset=person.lane;
      const x=from.x+(dx*person.progress)-dz*laneOffset;
      const z=from.z+(dz*person.progress)+dx*laneOffset;
      person.root.position.set(x,Math.max(from.height,to.height)-.15,z);
      person.root.rotation.y=Math.atan2(dx,dz);
      const stride=Math.sin(person.progress*Math.PI*2);
      person.leftLeg.rotation.x=stride*.42;
      person.rightLeg.rotation.x=-stride*.42;
      person.leftArm.rotation.x=-stride*.2;
      person.rightArm.rotation.x=stride*.2;
    }
  }

  updateRoadNetwork(items) {
    const roads=items.filter((item)=>item.category==="road");
    const signature=roads.map((item)=>`${item.x},${item.z},${item.id},${item.rotation||0}`).sort().join(";");
    if(signature===this.roadSignature) return;
    this.roadSignature=signature;
    this.roadNodes.clear();
    for(const road of roads) {
      const rotated=Math.round((road.rotation||0)/(Math.PI/2))%2!==0;
      const width=rotated?road.size[1]:road.size[0];
      const depth=rotated?road.size[0]:road.size[1];
      for(let x=-Math.floor(width/2);x<Math.ceil(width/2);x++) {
        for(let z=-Math.floor(depth/2);z<Math.ceil(depth/2);z++) {
          const nodeX=road.x+x;
          const nodeZ=road.z+z;
          const key=`${nodeX},${nodeZ}`;
          this.roadNodes.set(key,{key,x:nodeX,z:nodeZ,height:road.height||0});
        }
      }
    }
    for(const node of this.roadNodes.values()) {
      node.neighbors=[];
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const key=`${node.x+dx},${node.z+dz}`;
        if(this.roadNodes.has(key)) node.neighbors.push(key);
      }
    }
    for(const person of this.people) {
      person.currentNode=null;
      person.nextNode=null;
    }
  }

  chooseNext(currentKey,previousKey,index) {
    const node=this.roadNodes.get(currentKey);
    if(!node?.neighbors.length) return currentKey;
    const choices=node.neighbors.filter((key)=>key!==previousKey);
    const available=choices.length?choices:node.neighbors;
    return available[(index+Math.floor(Math.random()*available.length))%available.length];
  }

  addPerson(index) {
    const root=new THREE.Group();
    const torso=new THREE.Mesh(this.bodyGeometry,this.materials[index%this.materials.length]);
    torso.position.y=.9;
    const head=new THREE.Mesh(this.headGeometry,this.skinMaterial);
    head.position.y=1.35;
    const leftLeg=new THREE.Group();
    leftLeg.position.set(-.09,.62,0);
    const rightLeg=new THREE.Group();
    rightLeg.position.set(.09,.62,0);
    const leftLegMesh=new THREE.Mesh(this.legGeometry,this.darkMaterial);
    const rightLegMesh=new THREE.Mesh(this.legGeometry,this.darkMaterial);
    leftLegMesh.position.y=-.2;
    rightLegMesh.position.y=-.2;
    leftLeg.add(leftLegMesh);
    rightLeg.add(rightLegMesh);

    const leftArm=new THREE.Group();
    leftArm.position.set(-.2,1.05,0);
    const rightArm=new THREE.Group();
    rightArm.position.set(.2,1.05,0);
    const armGeometry=new THREE.CapsuleGeometry(.045,.3,2,5);
    const leftArmMesh=new THREE.Mesh(armGeometry,this.materials[index%this.materials.length]);
    const rightArmMesh=new THREE.Mesh(armGeometry,this.materials[index%this.materials.length]);
    leftArmMesh.position.y=-.2;
    rightArmMesh.position.y=-.2;
    leftArm.add(leftArmMesh);
    rightArm.add(rightArmMesh);

    root.add(torso,head,leftLeg,rightLeg,leftArm,rightArm);
    root.scale.setScalar(.78);
    root.traverse((part)=>{ if(part.isMesh) part.castShadow=true; });
    this.group.add(root);
    this.people.push({
      root,leftLeg,rightLeg,leftArm,rightArm,
      progress:(index*.61803398875)%1,
      lane:index%3===0?-.25:index%3===1?.25:0,
      speed:.7+(index%5)*.12
    });
  }

  get visibleCount() {
    return this.people.filter((person)=>person.root.visible).length;
  }
}
