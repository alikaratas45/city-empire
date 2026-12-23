import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function createBuildingCatalog() {
  return {
    road: [
      { id:"asphalt", label:"Asfalt Yol", category:"road", cost:1200, maintenance:40, size:[1,1], height:0.12 },
      { id:"mainroad", label:"Ana Bulvar", category:"road", cost:2800, maintenance:85, size:[1,2], height:0.16 },
      { id:"wide-road", label:"Geniş Yol · Araç Yolu", category:"road", cost:4200, maintenance:120, capacity:"3 şerit · 2 parça bağlanınca trafik", size:[3,1], height:0.16 }
    ],
    housing: [
      { id:"house", label:"Sıra Ev", category:"housing", cost:18000, maintenance:260, capacity:"12", residentCapacity:12, initialResidents:8, size:[2,2], height:2.8, color:0xc5b49a },
      { id:"apartment", label:"Apartman", category:"housing", cost:48000, maintenance:720, capacity:"85", residentCapacity:85, initialResidents:65, size:[3,3], height:9, color:0xd1d5cf },
      { id:"villa", label:"Modern Villa", category:"housing", cost:72000, maintenance:950, capacity:"18", residentCapacity:18, initialResidents:12, size:[3,2], height:4.2, color:0xddd5c6 }
    ],
    commerce: [
      { id:"market", label:"Market", category:"commerce", cost:32000, maintenance:480, capacity:"40 ziyaretçi", workerCapacity:8, size:[3,2], height:3.6, color:0x88a97a },
      { id:"restaurant", label:"Restoran", category:"commerce", cost:38000, maintenance:550, capacity:"65 ziyaretçi", workerCapacity:12, size:[3,2], height:3.2, color:0xb46c55 },
      { id:"mall", label:"Alışveriş Merkezi", category:"commerce", cost:150000, maintenance:2100, capacity:"800 ziyaretçi", workerCapacity:80, size:[5,4], height:8, color:0x9baab0 }
    ],
    industry: [
      { id:"factory", label:"Fabrika", category:"industry", cost:95000, maintenance:1350, capacity:"240 üretim kapasitesi", workerCapacity:120, size:[4,3], height:5.5, color:0x718078 },
      { id:"warehouse", label:"Depo", category:"industry", cost:42000, maintenance:620, capacity:"120 yük", workerCapacity:20, size:[4,2], height:4, color:0x777f78 }
    ],
    public: [
      { id:"school", label:"Okul", category:"public", cost:65000, maintenance:1100, capacity:"500 öğrenci", studentCapacity:500, workerCapacity:30, size:[4,3], height:5, color:0xc9b981 },
      { id:"hospital", label:"Hastane", category:"public", cost:180000, maintenance:2800, capacity:"300 yatak", workerCapacity:80, size:[5,4], height:10, color:0xe9eeee },
      { id:"police", label:"Polis Merkezi", category:"public", cost:85000, maintenance:1450, capacity:"160 görevli", workerCapacity:40, size:[3,3], height:5.5, color:0x71879a },
      { id:"fire", label:"İtfaiye", category:"public", cost:90000, maintenance:1500, capacity:"100 görevli", workerCapacity:30, size:[3,3], height:4.8, color:0xb66a58 }
    ],
    infrastructure: [
      { id:"watermain", label:"Su Şebekesi", category:"infrastructure", cost:18000, maintenance:320, capacity:"Su ağı", size:[2,1], height:0.18, color:0x477d91 },
      { id:"sewer", label:"Atık Su Kanalı", category:"infrastructure", cost:22000, maintenance:390, capacity:"Kanalizasyon", size:[2,1], height:0.16, color:0x6c6759 },
      { id:"roadbridge", label:"Köprü", category:"infrastructure", cost:85000, maintenance:900, capacity:"Ulaşım", size:[4,2], height:1.2, color:0x7e8986 },
      { id:"metro", label:"Metro Hattı", category:"infrastructure", cost:180000, maintenance:2600, capacity:"5.000 yolcu", size:[5,2], height:2.2, color:0x5e7182 }
    ],
    utilities: [
      { id:"watertower", label:"Su Kulesi", category:"utilities", cost:48000, maintenance:800, capacity:"15.000 m³", size:[2,2], height:8, color:0x7699a2 },
      { id:"waterplant", label:"Su Arıtma Tesisi", category:"utilities", cost:130000, maintenance:1750, capacity:"40.000 kişi", size:[5,4], height:5, color:0x648e99 },
      { id:"powerplant", label:"Elektrik Santrali", category:"utilities", cost:220000, maintenance:3200, capacity:"80 MW", size:[6,4], height:7, color:0x70766f },
      { id:"solar", label:"Güneş Enerji Alanı", category:"utilities", cost:95000, maintenance:900, capacity:"25 MW", size:[5,4], height:1.5, color:0x31566f }
    ],
    education: [
      { id:"kindergarten", label:"Anaokulu", category:"education", cost:42000, maintenance:680, capacity:"120 çocuk", studentCapacity:120, workerCapacity:12, size:[3,3], height:3.8, color:0xd1b47c },
      { id:"primary", label:"İlkokul", category:"education", cost:72000, maintenance:1150, capacity:"600 öğrenci", studentCapacity:600, workerCapacity:30, size:[4,3], height:5, color:0xbab38a },
      { id:"highschool", label:"Lise", category:"education", cost:98000, maintenance:1500, capacity:"900 öğrenci", studentCapacity:900, workerCapacity:45, size:[5,4], height:6, color:0x8da29a },
      { id:"university", label:"Üniversite", category:"education", cost:260000, maintenance:3800, capacity:"8.000 öğrenci", studentCapacity:8000, workerCapacity:240, size:[6,5], height:9, color:0x9b9d8d }
    ],
    tourism: [
      { id:"hotel", label:"Oteli", category:"tourism", cost:110000, maintenance:1700, capacity:"180 yatak", workerCapacity:40, size:[4,3], height:12, color:0xa2b6ad },
      { id:"museum", label:"Müze", category:"tourism", cost:78000, maintenance:1050, capacity:"300 ziyaretçi", workerCapacity:18, size:[4,3], height:5.2, color:0xb2a17d },
      { id:"park", label:"Şehir Parkı", category:"tourism", cost:22000, maintenance:420, capacity:"450 ziyaretçi", workerCapacity:5, size:[4,4], height:.3, color:0x56854c }
    ],
    recreation: [
      { id:"playground", label:"Çocuk Parkı", category:"recreation", cost:28000, maintenance:500, capacity:"100 çocuk", workerCapacity:3, size:[3,3], height:.25, color:0x74a95f },
      { id:"pool", label:"Açık Yüzme Havuzu", category:"recreation", cost:105000, maintenance:1600, capacity:"120 yüzücü", workerCapacity:12, size:[5,4], height:.28, color:0x4ca9c3 },
      { id:"sportsfield", label:"Spor Sahası", category:"recreation", cost:68000, maintenance:1050, capacity:"250 sporcu", workerCapacity:6, size:[5,4], height:.22, color:0x57955a }
    ],
    transport: [
      { id:"bus", label:"Otogar", category:"transport", cost:125000, maintenance:1900, capacity:"1.200", size:[5,4], height:4.5, color:0x879896 },
      { id:"train", label:"Tren İstasyonu", category:"transport", cost:220000, maintenance:3200, capacity:"2.500", size:[6,4], height:7, color:0x697b78 }
    ]
  };
}

export function createBuildingMesh(item) {
  const group = new THREE.Group();
  const width = item.size[0];
  const depth = item.size[1];
  if (item.category === "road") {
    if (item.id==="wide-road") {
      const parts=[
        {geometry:new THREE.BoxGeometry(width,item.height,depth),color:0x626866,position:[0,item.height/2,0]},
        {geometry:new THREE.BoxGeometry(.045,.02,depth*.82),color:0xd9d3ae,position:[-width*.44,item.height+.01,0]},
        {geometry:new THREE.BoxGeometry(.045,.02,depth*.82),color:0xd9d3ae,position:[width*.44,item.height+.01,0]},
        {geometry:new THREE.BoxGeometry(.07,.02,depth*.5),color:0xe2d89a,position:[0,item.height+.012,0]}
      ];
      const geometries=parts.map(({geometry,color,position})=>{
        geometry.translate(...position);
        const tint=new THREE.Color(color);
        const colors=new Float32Array(geometry.attributes.position.count*3);
        for(let index=0;index<colors.length;index+=3) {
          colors[index]=tint.r;
          colors[index+1]=tint.g;
          colors[index+2]=tint.b;
        }
        geometry.setAttribute("color",new THREE.BufferAttribute(colors,3));
        return geometry;
      });
      const geometry=mergeGeometries(geometries,false);
      geometries.forEach((part)=>part.dispose());
      const mesh=new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95})
      );
      mesh.receiveShadow=true;
      mesh.castShadow=true;
      group.add(mesh);
    } else {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, item.height, depth),
        new THREE.MeshStandardMaterial({ color:item.id==="mainroad"?0x56605f:0x626866, roughness:.95 })
      );
      mesh.position.y=item.height/2;
      mesh.receiveShadow=true;
      mesh.castShadow=true;
      group.add(mesh);
    }
  } else if (item.id==="park") {
    const ground=new THREE.Mesh(new THREE.BoxGeometry(width,.3,depth),new THREE.MeshStandardMaterial({color:item.color}));
    ground.position.y=.15; ground.receiveShadow=true; group.add(ground);
    for(let i=0;i<5;i++){
      const tree=new THREE.Mesh(new THREE.IcosahedronGeometry(.65,1),new THREE.MeshStandardMaterial({color:0x3f7042}));
      tree.position.set(-1.2+(i%3)*1.2,.9+((i*5)%10)*.03,-.8+(Math.floor(i/3))*1.4); tree.castShadow=true; group.add(tree);
    }
  } else if(item.id==="playground") {
    addPlayground(group,width,depth);
  } else if(item.id==="pool") {
    addPool(group,width,depth);
  } else if(item.id==="sportsfield") {
    addSportsField(group,width,depth);
  } else {
    const body=new THREE.Mesh(
      new THREE.BoxGeometry(width,item.height,depth),
      new THREE.MeshStandardMaterial({color:item.color,roughness:.72,metalness:.04})
    );
    body.position.y=item.height/2; body.castShadow=true; body.receiveShadow=true; group.add(body);
    if(item.id==="house"||item.id==="villa") {
      addGabledRoof(group,item,width,depth);
    } else {
      const roof=new THREE.Mesh(
        new THREE.BoxGeometry(width*1.02,.2,depth*1.02),
        new THREE.MeshStandardMaterial({color:item.category==="industry"?0x4d5551:0x596862,roughness:.8})
      );
      roof.position.y=item.height+.1; roof.castShadow=true; group.add(roof);
    }
    if(item.height>=1.6) addFacadeDetails(group,item,width,depth);
  }
  return group;
}

function addPlayground(group,width,depth) {
  const ground=new THREE.Mesh(
    new THREE.BoxGeometry(width,.18,depth),
    new THREE.MeshStandardMaterial({color:0x76a85b,roughness:.92})
  );
  ground.position.y=.09;
  ground.receiveShadow=true;
  group.add(ground);

  const red=new THREE.MeshStandardMaterial({color:0xd85f4c,roughness:.7});
  const yellow=new THREE.MeshStandardMaterial({color:0xf0c94c,roughness:.65});
  const blue=new THREE.MeshStandardMaterial({color:0x438ab1,roughness:.65});
  const metal=new THREE.MeshStandardMaterial({color:0x555d5d,metalness:.4,roughness:.55});
  const platform=new THREE.Mesh(new THREE.BoxGeometry(.8,.3,.8),red);
  platform.position.set(-.4,.55,-.35);
  platform.castShadow=true;
  group.add(platform);
  const tower=new THREE.Mesh(new THREE.BoxGeometry(.9,.12,.9),blue);
  tower.position.set(-.4,.78,-.35);
  group.add(tower);
  const slide=new THREE.Mesh(new THREE.BoxGeometry(.48,.1,1),yellow);
  slide.position.set(-.4,.32,.45);
  slide.rotation.x=-.38;
  slide.castShadow=true;
  group.add(slide);

  const swingBeam=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,1.25),red);
  swingBeam.position.set(.82,1.35,-.3);
  group.add(swingBeam);
  for(const z of [-.85,.25]) {
    const leg=new THREE.Mesh(new THREE.CylinderGeometry(.035,.05,1.25,8),metal);
    leg.position.set(.82,.72,z);
    leg.rotation.z=z<0?-.18:.18;
    group.add(leg);
  }
  for(const z of [-.6,-.3,0]) {
    const chain=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.55,6),metal);
    chain.position.set(.82,.98,z);
    group.add(chain);
  }
  const seat=new THREE.Mesh(new THREE.BoxGeometry(.38,.08,.32),yellow);
  seat.position.set(.82,.68,-.3);
  group.add(seat);
}

function addPool(group,width,depth) {
  const deck=new THREE.Mesh(
    new THREE.BoxGeometry(width,.2,depth),
    new THREE.MeshStandardMaterial({color:0xd6d0bb,roughness:.82})
  );
  deck.position.y=.1;
  deck.receiveShadow=true;
  group.add(deck);
  const water=new THREE.Mesh(
    new THREE.BoxGeometry(width*.62,.08,depth*.62),
    new THREE.MeshStandardMaterial({
      color:0x38a9c5,emissive:0x12566a,emissiveIntensity:.28,
      metalness:.18,roughness:.2,transparent:true,opacity:.88
    })
  );
  water.position.y=.23;
  group.add(water);
  const laneMaterial=new THREE.MeshBasicMaterial({color:0xe9f8f4});
  for(const z of [-depth*.16,0,depth*.16]) {
    const lane=new THREE.Mesh(new THREE.BoxGeometry(width*.58,.015,.025),laneMaterial);
    lane.position.set(0,.28,z);
    group.add(lane);
  }
  const ladderMaterial=new THREE.MeshStandardMaterial({color:0x7f8986,metalness:.65,roughness:.35});
  for(const x of [-width*.35,width*.35]) {
    for(const z of [-.22,.22]) {
      const rail=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.62,8),ladderMaterial);
      rail.position.set(x,.42,z);
      group.add(rail);
    }
  }
}

function addSportsField(group,width,depth) {
  const turf=new THREE.Mesh(
    new THREE.BoxGeometry(width,.18,depth),
    new THREE.MeshStandardMaterial({color:0x4f9851,roughness:.92})
  );
  turf.position.y=.09;
  turf.receiveShadow=true;
  group.add(turf);
  const marking=new THREE.MeshBasicMaterial({color:0xe8edda});
  const addLine=(lineWidth,lineDepth,x,z)=>{
    const line=new THREE.Mesh(new THREE.BoxGeometry(lineWidth,.015,lineDepth),marking);
    line.position.set(x,.19,z);
    group.add(line);
  };
  addLine(width*.78,.035,0,-depth*.38);
  addLine(width*.78,.035,0,depth*.38);
  addLine(.035,depth*.76,-width*.39,0);
  addLine(.035,depth*.76,width*.39,0);
  addLine(.025,depth*.76,0,0);
  const goalMaterial=new THREE.MeshStandardMaterial({color:0xe7e9e3,metalness:.22,roughness:.5});
  for(const z of [-depth*.36,depth*.36]) {
    for(const x of [-.48,.48]) {
      const post=new THREE.Mesh(new THREE.BoxGeometry(.06,.72,.06),goalMaterial);
      post.position.set(x,.55,z);
      group.add(post);
    }
    const crossbar=new THREE.Mesh(new THREE.BoxGeometry(1,.06,.06),goalMaterial);
    crossbar.position.set(0,.9,z);
    group.add(crossbar);
  }
}

function addGabledRoof(group,item,width,depth) {
  const halfWidth=width/2+.18;
  const halfDepth=depth/2+.18;
  const ridgeHeight=Math.max(.55,Math.min(1.25,width*.24));
  const indexedGeometry=new THREE.BufferGeometry();
  indexedGeometry.setAttribute("position",new THREE.Float32BufferAttribute([
    -halfWidth,0,-halfDepth,
    -halfWidth,0,halfDepth,
    halfWidth,0,-halfDepth,
    halfWidth,0,halfDepth,
    0,ridgeHeight,-halfDepth,
    0,ridgeHeight,halfDepth
  ],3));
  indexedGeometry.setIndex([
    0,4,1,1,4,5,
    4,2,5,5,2,3,
    0,2,4,1,5,3
  ]);
  const geometry=indexedGeometry.toNonIndexed();
  indexedGeometry.dispose();
  geometry.computeVertexNormals();
  const roof=new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      color:item.id==="villa"?0x59615e:0x684d41,
      roughness:.88,
      side:THREE.DoubleSide
    })
  );
  roof.position.y=item.height;
  roof.castShadow=true;
  roof.receiveShadow=true;
  group.add(roof);
}

function addFacadeDetails(group,item,width,depth) {
  const isUtility=item.category==="utilities"||item.category==="infrastructure";
  const doorMaterial=new THREE.MeshStandardMaterial({color:0x493a31,roughness:.82});
  const doorFrameMaterial=new THREE.MeshStandardMaterial({color:0xe0d4bd,roughness:.8});
  const glassMaterial=new THREE.MeshStandardMaterial({
    color:0x8db6c3,roughness:.22,metalness:.12,
    emissive:0x172b32,emissiveIntensity:.35
  });
  const windowFrameMaterial=new THREE.MeshStandardMaterial({color:0xd9d8cb,roughness:.75});
  const frontZ=depth/2+.045;

  const doorFrame=new THREE.Mesh(new THREE.BoxGeometry(.62,1.22,.07),doorFrameMaterial);
  doorFrame.position.set(0,.61,frontZ);
  group.add(doorFrame);
  const door=new THREE.Mesh(new THREE.BoxGeometry(.48,1.08,.075),doorMaterial);
  door.position.set(0,.56,frontZ+.045);
  group.add(door);
  const knob=new THREE.Mesh(
    new THREE.SphereGeometry(.035,8,6),
    new THREE.MeshStandardMaterial({color:0xd3b56c,metalness:.55,roughness:.3})
  );
  knob.position.set(.16,.58,frontZ+.09);
  group.add(knob);

  const floorSpacing=item.height>6?1.55:1.35;
  const windowY=[];
  for(let y=1.65;y<item.height-.45;y+=floorSpacing) windowY.push(y);
  if(windowY.length===0&&item.height>2) windowY.push(Math.min(1.75,item.height-.65));

  const windows=[];
  const addWindow=(x,y,z,side=false)=>{
    if(side) {
      windows.push({
        frame:[x,y,z],
        pane:[x+(x>0?.045:-.045),y,z],
        rotation:Math.PI/2
      });
    } else {
      windows.push({
        frame:[x,y,z],
        pane:[x,y,z+.045],
        rotation:0
      });
    }
  };

  const frontCount=Math.max(1,Math.floor(width/1.05));
  for(const y of windowY) {
    for(let i=0;i<frontCount;i++) {
      const x=(i-(frontCount-1)/2)*Math.min(1.05,width*.56);
      addWindow(x,y,frontZ+.035);
    }
    if(width>=2.5) {
      const sideCount=Math.max(1,Math.floor(depth/1.15));
      for(let i=0;i<sideCount;i++) {
        const z=(i-(sideCount-1)/2)*Math.min(1.15,depth*.5);
        addWindow(width/2+.035,y,z,true);
        addWindow(-width/2-.035,y,z,true);
      }
    }
  }

  if(windows.length) {
    const frameInstances=new THREE.InstancedMesh(
      new THREE.BoxGeometry(.54,.58,.07),windowFrameMaterial,windows.length
    );
    const paneInstances=new THREE.InstancedMesh(
      new THREE.BoxGeometry(.43,.47,.07),glassMaterial,windows.length
    );
    const matrix=new THREE.Matrix4();
    const rotation=new THREE.Quaternion();
    const scale=new THREE.Vector3(1,1,1);
    windows.forEach((window,index)=>{
      rotation.setFromAxisAngle(new THREE.Vector3(0,1,0),window.rotation);
      matrix.compose(new THREE.Vector3(...window.frame),rotation,scale);
      frameInstances.setMatrixAt(index,matrix);
      matrix.compose(new THREE.Vector3(...window.pane),rotation,scale);
      paneInstances.setMatrixAt(index,matrix);
    });
    frameInstances.castShadow=true;
    frameInstances.receiveShadow=true;
    paneInstances.castShadow=true;
    paneInstances.receiveShadow=true;
    frameInstances.instanceMatrix.needsUpdate=true;
    paneInstances.instanceMatrix.needsUpdate=true;
    group.add(frameInstances,paneInstances);
  }

  if(isUtility&&item.id==="solar") {
    door.visible=false;
    doorFrame.visible=false;
    knob.visible=false;
  }
}
