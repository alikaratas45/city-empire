import * as THREE from "three";

export class StreetLights {
  constructor(scene) {
    this.scene=scene;
    this.group=new THREE.Group();
    this.scene.add(this.group);
    this.lamps=[];
    this.signature="";
    this.poleGeometry=new THREE.CylinderGeometry(.045,.075,2.8,8);
    this.armGeometry=new THREE.BoxGeometry(.62,.07,.07);
    this.headGeometry=new THREE.BoxGeometry(.42,.14,.3);
    this.bulbGeometry=new THREE.SphereGeometry(.12,10,8);
    this.metalMaterial=new THREE.MeshStandardMaterial({color:0x343b3c,metalness:.55,roughness:.5});
    this.headMaterial=new THREE.MeshStandardMaterial({color:0x59615d,metalness:.25,roughness:.55});
    this.bulbMaterial=new THREE.MeshStandardMaterial({
      color:0x78643e,emissive:0xffd37a,emissiveIntensity:0,roughness:.35
    });
  }

  update(items,hour) {
    const roads=items.filter((item)=>item.category==="road");
    const signature=items.map((item)=>`${item.category}:${item.id}:${item.x},${item.z},${item.rotation||0}`).sort().join(";");
    if(signature!==this.signature) {
      this.signature=signature;
      this.rebuild(roads,items.filter((item)=>item.category!=="road"));
    }

    const time=(hour+24)%24;
    let glow=0;
    if(time>=18&&time<20) glow=(time-18)/2;
    else if(time>=20||time<5.5) glow=1;
    else if(time<7) glow=(7-time)/1.5;
    glow=THREE.MathUtils.clamp(glow,0,1);
    this.bulbMaterial.emissiveIntensity=glow*2.6;
    for(const lamp of this.lamps) {
      lamp.light.intensity=glow*4.2;
      lamp.light.visible=glow>0;
    }
  }

  rebuild(roads,obstacles=[]) {
    this.group.clear();
    this.lamps=[];
    const candidates=[...roads].sort((a,b)=>a.x-b.x||a.z-b.z);
    const placed=[];
    for(const road of candidates) {
      const rotation=road.rotation||0;
      const quarterTurns=Math.round(rotation/(Math.PI/2));
      const rotated=Math.abs(quarterTurns)%2===1;
      const width=rotated?road.size[1]:road.size[0];
      const depth=rotated?road.size[0]:road.size[1];
      const sides=[
        {dx:0,dz:1,distance:depth/2+.55},
        {dx:0,dz:-1,distance:depth/2+.55},
        {dx:1,dz:0,distance:width/2+.55},
        {dx:-1,dz:0,distance:width/2+.55}
      ];
      for(const side of sides) {
        const x=road.x+side.dx*side.distance;
        const z=road.z+side.dz*side.distance;
        if(roads.some((otherRoad)=>this.overlapsItem(x,z,otherRoad,.12))) continue;
        if(obstacles.some((item)=>this.overlapsItem(x,z,item,.2))) continue;
        if(placed.some((point)=>Math.hypot(point.x-x,point.z-z)<5)) continue;

        placed.push({x,z});
        if(placed.length>=16) break;

        const root=new THREE.Group();
        root.position.set(x,0,z);
        root.rotation.y=Math.atan2(-side.dz,side.dx);
        const pole=new THREE.Mesh(this.poleGeometry,this.metalMaterial);
        pole.position.y=1.4;
        pole.castShadow=true;
        const arm=new THREE.Mesh(this.armGeometry,this.metalMaterial);
        arm.position.set(-.27,2.58,0);
        const head=new THREE.Mesh(this.headGeometry,this.headMaterial);
        head.position.set(-.53,2.51,0);
        const bulb=new THREE.Mesh(this.bulbGeometry,this.bulbMaterial);
        bulb.position.set(-.53,2.4,0);
        const light=new THREE.PointLight(0xffd37a,0,9,2);
        light.position.set(-.53,2.36,0);
        root.add(pole,arm,head,bulb,light);
        this.group.add(root);
        this.lamps.push({light});
      }
      if(placed.length>=16) break;
    }
  }

  overlapsItem(x,z,item,margin=0) {
    const quarterTurns=Math.round((item.rotation||0)/(Math.PI/2));
    const rotated=Math.abs(quarterTurns)%2===1;
    const width=rotated?item.size[1]:item.size[0];
    const depth=rotated?item.size[0]:item.size[1];
    return Math.abs(x-item.x)<width/2+margin&&Math.abs(z-item.z)<depth/2+margin;
  }
}
