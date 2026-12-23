import * as THREE from "three";

const PERSON_COLORS=[0x426b91,0x985e49,0x667b4c,0x9a8144,0x725b82,0x3f7772,0xa35b62,0x68717d];

export class Citizens {
  constructor(scene) {
    this.scene=scene;
    this.group=new THREE.Group();
    this.scene.add(this.group);
    this.playgroundVisitors=new THREE.Group();
    this.scene.add(this.playgroundVisitors);
    this.playgroundKids=[];
    this.playgroundSignature="";
    this.people=[];
    this.roadNodes=new Map();
    this.roadSignature="";
    this.headGeometry=new THREE.SphereGeometry(.15,12,8);
    this.bodyGeometry=new THREE.CapsuleGeometry(.16,.42,5,8);
    this.legGeometry=new THREE.CapsuleGeometry(.055,.34,3,7);
    this.skinMaterial=new THREE.MeshStandardMaterial({color:0xc79570,roughness:.9});
    this.darkMaterial=new THREE.MeshStandardMaterial({color:0x303b3c,roughness:.95});
    this.materials=PERSON_COLORS.map((color)=>new THREE.MeshStandardMaterial({color,roughness:.88}));
    this.childMaterials=[0xe2684e,0x498bb5,0xe3bd4d].map((color)=>new THREE.MeshStandardMaterial({color,roughness:.88}));
    this.childHeadGeometry=new THREE.SphereGeometry(.13,10,8);
    this.childBodyGeometry=new THREE.CapsuleGeometry(.13,.25,4,7);
    this.childLimbGeometry=new THREE.CapsuleGeometry(.04,.22,2,6);
    this.controlledPerson=null;
    this.profileSignature="";
  }

  update(state,delta) {
    const target=Math.min(60,Math.max(0,state.population));
    const signature=`${state.population}:${state.items.filter((item)=>item.workerCapacity).map((item)=>`${item.id},${item.workerCapacity}`).join(";")}`;
    if(signature!==this.profileSignature) {
      this.profileSignature=signature;
      this.people.forEach((person,index)=>{
        person.profile=state.getCitizenProfile(index);
        person.root.userData.citizenProfile=person.profile;
      });
    }
    while (this.people.length<target) this.addPerson(this.people.length,state.getCitizenProfile(this.people.length));
    while (this.people.length>target) {
      const person=this.people.pop();
      if(person===this.controlledPerson) this.controlledPerson=null;
      this.group.remove(person.root);
    }

    this.updateRoadNetwork(state.items);
    this.updatePlaygroundVisitors(state,delta);
    const nodes=[...this.roadNodes.values()];
    const hour=(state.hour+24)%24;
    const night=hour>=22||hour<6;
    const evening=hour>=18&&hour<22;
    for (let index=0;index<this.people.length;index++) {
      const person=this.people[index];
      const onShift=person.profile.nightWorker;
      const scheduled=night?onShift||person===this.controlledPerson:evening?onShift||person.profile.id%2===0:true;
      if(!scheduled) {
        person.root.visible=false;
        continue;
      }
      if (!nodes.length) {
        person.root.visible=false;
        continue;
      }
      person.root.visible=true;
      if(person===this.controlledPerson) continue;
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
      let x=from.x+(dx*person.progress)-dz*laneOffset;
      let z=from.z+(dz*person.progress)+dx*laneOffset;
      if(from.sidewalkSign) {
        const rotation=from.roadRotation||0;
        x+=Math.cos(rotation)*from.sidewalkSign*.3;
        z-=Math.sin(rotation)*from.sidewalkSign*.3;
      }
      person.root.position.set(x,Math.max(from.height,to.height)-.15,z);
      person.root.rotation.y=Math.atan2(dx,dz);
      const stride=Math.sin(person.progress*Math.PI*2);
      person.leftLeg.rotation.x=stride*.42;
      person.rightLeg.rotation.x=-stride*.42;
      person.leftArm.rotation.x=-stride*.2;
      person.rightArm.rotation.x=stride*.2;
    }
  }

  updatePlaygroundVisitors(state,delta) {
    const parks=state.items.filter((item)=>item.id==="playground");
    const signature=parks.map((item)=>`${item.x},${item.z},${item.rotation||0}`).sort().join(";");
    if(signature!==this.playgroundSignature) {
      this.playgroundSignature=signature;
      this.playgroundVisitors.clear();
      this.playgroundKids=[];
      const route=[[-1.28,-1.25],[0,-1.32],[1.3,-1.28],[1.32,0],[1.3,1.3],[0,1.42],[-1.3,1.3],[-1.32,0]];
      let childIndex=0;
      for(const park of parks) {
        const area=new THREE.Group();
        area.position.set(park.x,.22,park.z);
        area.rotation.y=park.rotation||0;
        this.playgroundVisitors.add(area);
        for(let index=0;index<3;index++) {
          const child=this.createPlaygroundChild(childIndex);
          area.add(child.root);
          this.playgroundKids.push({
            ...child,route,
            progress:index*route.length/3,
            colorIndex:childIndex
          });
          childIndex++;
        }
      }
    }

    const hour=(state.hour+24)%24;
    for(const child of this.playgroundKids) {
      const evening=hour>=18&&hour<21;
      child.root.visible=hour>=6&&hour<21&&(!evening||child.colorIndex%2===0);
      if(!child.root.visible) continue;

      child.progress=(child.progress+delta*state.speed*.4)%child.route.length;
      const fromIndex=Math.floor(child.progress);
      const toIndex=(fromIndex+1)%child.route.length;
      const fraction=child.progress-fromIndex;
      const from=child.route[fromIndex];
      const to=child.route[toIndex];
      const x=from[0]+(to[0]-from[0])*fraction;
      const z=from[1]+(to[1]-from[1])*fraction;
      child.root.position.set(x,-.08,z);
      child.root.rotation.y=Math.atan2(to[0]-from[0],to[1]-from[1]);
      const stride=Math.sin(child.progress*Math.PI*2);
      child.leftLeg.rotation.x=stride*.5;
      child.rightLeg.rotation.x=-stride*.5;
      child.leftArm.rotation.x=-stride*.28;
      child.rightArm.rotation.x=stride*.28;
    }
  }

  createPlaygroundChild(index) {
    const root=new THREE.Group();
    const clothes=this.childMaterials[index%this.childMaterials.length];
    const torso=new THREE.Mesh(this.childBodyGeometry,clothes);
    torso.position.y=.56;
    const head=new THREE.Mesh(this.childHeadGeometry,this.skinMaterial);
    head.position.y=.98;
    const leftLeg=new THREE.Group();
    leftLeg.position.set(-.07,.37,0);
    const rightLeg=new THREE.Group();
    rightLeg.position.set(.07,.37,0);
    const leftLegMesh=new THREE.Mesh(this.childLimbGeometry,this.darkMaterial);
    const rightLegMesh=new THREE.Mesh(this.childLimbGeometry,this.darkMaterial);
    leftLegMesh.position.y=-.12;
    rightLegMesh.position.y=-.12;
    leftLeg.add(leftLegMesh);
    rightLeg.add(rightLegMesh);
    const leftArm=new THREE.Group();
    leftArm.position.set(-.17,.73,0);
    const rightArm=new THREE.Group();
    rightArm.position.set(.17,.73,0);
    const leftArmMesh=new THREE.Mesh(this.childLimbGeometry,clothes);
    const rightArmMesh=new THREE.Mesh(this.childLimbGeometry,clothes);
    leftArmMesh.position.y=-.12;
    rightArmMesh.position.y=-.12;
    leftArm.add(leftArmMesh);
    rightArm.add(rightArmMesh);
    root.add(torso,head,leftLeg,rightLeg,leftArm,rightArm);
    root.scale.setScalar(.78);
    root.traverse((part)=>{if(part.isMesh) part.castShadow=true;});
    return {root,leftLeg,rightLeg,leftArm,rightArm};
  }

  updateRoadNetwork(items) {
    const roads=items.filter((item)=>item.category==="road");
    const obstacles=items.filter((item)=>item.category!=="road");
    const signature=items.map((item)=>`${item.category}:${item.id},${item.x},${item.z},${item.rotation||0}`).sort().join(";");
    if(signature===this.roadSignature) return;
    this.roadSignature=signature;
    this.roadNodes.clear();
    for(const road of roads) {
      const rotated=Math.round((road.rotation||0)/(Math.PI/2))%2!==0;
      const width=rotated?road.size[1]:road.size[0];
      const depth=rotated?road.size[0]:road.size[1];
      for(let x=-Math.floor(width/2);x<Math.ceil(width/2);x++) {
        for(let z=-Math.floor(depth/2);z<Math.ceil(depth/2);z++) {
          if(road.id==="wide-road"&&(rotated?z===0:x===0)) continue;
          const nodeX=road.x+x;
          const nodeZ=road.z+z;
          const key=`${nodeX},${nodeZ}`;
          const sidewalkSign=road.id==="wide-road"?(rotated?-z:x):0;
          this.roadNodes.set(key,{
            key,x:nodeX,z:nodeZ,height:road.height||0,
            sidewalkSign,roadRotation:road.rotation||0
          });
        }
      }
    }
    for(const [key,node] of this.roadNodes) {
      const rotation=node.roadRotation||0;
      const walkX=node.x+Math.cos(rotation)*node.sidewalkSign*.3;
      const walkZ=node.z-Math.sin(rotation)*node.sidewalkSign*.3;
      if(obstacles.some((item)=>this.overlapsStructure(walkX,walkZ,item,.55))) {
        this.roadNodes.delete(key);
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

  overlapsStructure(x,z,item,clearance) {
    const quarterTurns=Math.round((item.rotation||0)/(Math.PI/2));
    const rotated=Math.abs(quarterTurns)%2===1;
    const width=rotated?item.size[1]:item.size[0];
    const depth=rotated?item.size[0]:item.size[1];
    return Math.abs(x-item.x)<width/2+clearance&&Math.abs(z-item.z)<depth/2+clearance;
  }

  chooseNext(currentKey,previousKey,index) {
    const node=this.roadNodes.get(currentKey);
    if(!node?.neighbors.length) return currentKey;
    const choices=node.neighbors.filter((key)=>key!==previousKey);
    const available=choices.length?choices:node.neighbors;
    return available[(index+Math.floor(Math.random()*available.length))%available.length];
  }

  addPerson(index,profile) {
    const root=new THREE.Group();
    root.userData.citizenProfile=profile;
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
      root,leftLeg,rightLeg,leftArm,rightArm,profile,
      progress:(index*.61803398875)%1,
      lane:index%3===0?-.25:index%3===1?.25:0,
      speed:.7+(index%5)*.12
    });
  }

  get visibleCount() {
    return this.people.filter((person)=>person.root.visible).length;
  }

  control(personRoot) {
    this.controlledPerson=this.people.find((person)=>person.root===personRoot)||null;
  }

  stopControl() {
    this.controlledPerson=null;
  }
}
