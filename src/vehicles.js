import * as THREE from "three";

const CAR_COLORS=[0x376b91,0x9a493b,0x727d84,0xc3a04c,0x44684c,0x523e69];

export class Vehicles {
  constructor(scene) {
    this.group=new THREE.Group();
    scene.add(this.group);
    this.vehicles=[];
    this.roadNodes=new Map();
    this.roadSignature="";
  }

  update(state,delta) {
    this.updateRoadNetwork(state.items);
    const hasConnectedRoad=[...this.roadNodes.values()].some((node)=>node.neighbors.length>0);
    const target=hasConnectedRoad?Math.min(8,Math.ceil(Math.max(0,state.population)/12)):0;
    while(this.vehicles.length<target) this.addVehicle(this.vehicles.length,state);
    while(this.vehicles.length>target) {
      const vehicle=this.vehicles.pop();
      this.group.remove(vehicle.root);
    }

    const nodes=[...this.roadNodes.values()];
    for(let index=0;index<this.vehicles.length;index++) {
      const vehicle=this.vehicles[index];
      if(vehicle.occupied||!nodes.length) {
        vehicle.root.visible=nodes.length>0;
        continue;
      }
      vehicle.root.visible=true;
      if(!vehicle.currentNode||!this.roadNodes.has(vehicle.currentNode)) {
        vehicle.currentNode=nodes[(index*3)%nodes.length].key;
        vehicle.nextNode=this.chooseNext(vehicle.currentNode,null,index);
        vehicle.progress=0;
      }
      vehicle.progress+=delta*state.speed*.17;
      while(vehicle.progress>=1) {
        vehicle.progress-=1;
        vehicle.previousNode=vehicle.currentNode;
        vehicle.currentNode=vehicle.nextNode;
        vehicle.nextNode=this.chooseNext(vehicle.currentNode,vehicle.previousNode,index);
      }
      const from=this.roadNodes.get(vehicle.currentNode);
      const to=this.roadNodes.get(vehicle.nextNode)||from;
      const directionX=to.x-from.x;
      const directionZ=to.z-from.z;
      const rotation=from.rotation||0;
      const laneOffset=vehicle.lane;
      vehicle.root.position.set(
        from.x+directionX*vehicle.progress+Math.cos(rotation)*laneOffset,
        .18,
        from.z+directionZ*vehicle.progress-Math.sin(rotation)*laneOffset
      );
      if(from!==to) vehicle.root.rotation.y=Math.atan2(directionX,directionZ);
    }
  }

  updateRoadNetwork(items) {
    const roads=items.filter((item)=>item.category==="road"&&item.id==="wide-road");
    const signature=roads.map((item)=>`${item.x},${item.z},${item.id},${item.rotation||0}`).sort().join(";");
    if(signature===this.roadSignature) return;
    this.roadSignature=signature;
    this.roadNodes.clear();
    for(const road of roads) {
      const key=`${road.x},${road.z}`;
      this.roadNodes.set(key,{key,x:road.x,z:road.z,rotation:road.rotation||0});
    }
    for(const node of this.roadNodes.values()) {
      node.neighbors=[];
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const key=`${node.x+dx},${node.z+dz}`;
        if(this.roadNodes.has(key)) node.neighbors.push(key);
      }
    }
    for(const vehicle of this.vehicles) {
      vehicle.currentNode=null;
      vehicle.nextNode=null;
    }
  }

  chooseNext(currentKey,previousKey,index) {
    const node=this.roadNodes.get(currentKey);
    if(!node?.neighbors.length) return currentKey;
    const options=node.neighbors.filter((key)=>key!==previousKey);
    const choices=options.length?options:node.neighbors;
    return choices[(index+Math.floor(Math.random()*choices.length))%choices.length];
  }

  addVehicle(index,state) {
    const root=new THREE.Group();
    const paint=new THREE.MeshStandardMaterial({color:CAR_COLORS[index%CAR_COLORS.length],metalness:.3,roughness:.36});
    const glass=new THREE.MeshStandardMaterial({color:0x9fc3ca,metalness:.25,roughness:.2});
    const rubber=new THREE.MeshStandardMaterial({color:0x202426,roughness:.9});
    const chassis=new THREE.Mesh(new THREE.BoxGeometry(1.45,.42,.78),paint);
    chassis.position.y=.42;
    chassis.castShadow=true;
    const cabin=new THREE.Mesh(new THREE.BoxGeometry(.78,.38,.68),glass);
    cabin.position.set(-.03,.79,0);
    cabin.castShadow=true;
    root.add(chassis,cabin);
    for(const x of [-.47,.47]) for(const z of [-.43,.43]) {
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.1,12),rubber);
      wheel.rotation.x=Math.PI/2;
      wheel.position.set(x,.26,z);
      wheel.castShadow=true;
      root.add(wheel);
    }
    const profile=state.getCitizenProfile(index%Math.max(1,state.population));
    const vehicle={
      id:index+1,
      label:`Otomobil ${index+1}`,
      owner:profile.name,
      occupation:profile.job,
      monthlyIncome:profile.salary,
      root,
      lane:index%2===0?-.45:.45,
      progress:(index*.371)%1,
      speed:.13+(index%3)*.025,
      occupied:false
    };
    root.userData.vehicle=vehicle;
    this.group.add(root);
    this.vehicles.push(vehicle);
  }
}
