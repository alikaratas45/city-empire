import * as THREE from "three";

export function createBuildingCatalog() {
  return {
    road: [
      { id:"asphalt", label:"Asfalt Yol", category:"road", cost:1200, maintenance:40, size:[1,1], height:0.12 },
      { id:"mainroad", label:"Ana Bulvar", category:"road", cost:2800, maintenance:85, size:[1,2], height:0.16 }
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
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, item.height, depth),
      new THREE.MeshStandardMaterial({ color:item.id==="mainroad"?0x56605f:0x626866, roughness:.95 })
    );
    mesh.position.y=item.height/2; mesh.receiveShadow=true; mesh.castShadow=true; group.add(mesh);
    if (item.id==="mainroad") {
      const lineMat = new THREE.MeshBasicMaterial({color:0xe2d89a});
      for (const z of [-.32,.32]) {
        const line=new THREE.Mesh(new THREE.BoxGeometry(.06,.02,depth*.72),lineMat);
        line.position.set(0,item.height+.01,z); group.add(line);
      }
    }
  } else if (item.id==="park") {
    const ground=new THREE.Mesh(new THREE.BoxGeometry(width,.3,depth),new THREE.MeshStandardMaterial({color:item.color}));
    ground.position.y=.15; ground.receiveShadow=true; group.add(ground);
    for(let i=0;i<5;i++){
      const tree=new THREE.Mesh(new THREE.IcosahedronGeometry(.65,1),new THREE.MeshStandardMaterial({color:0x3f7042}));
      tree.position.set(-1.2+(i%3)*1.2,.9+((i*5)%10)*.03,-.8+(Math.floor(i/3))*1.4); tree.castShadow=true; group.add(tree);
    }
  } else {
    const body=new THREE.Mesh(
      new THREE.BoxGeometry(width,item.height,depth),
      new THREE.MeshStandardMaterial({color:item.color,roughness:.72,metalness:.04})
    );
    body.position.y=item.height/2; body.castShadow=true; body.receiveShadow=true; group.add(body);
    const roof=new THREE.Mesh(
      new THREE.BoxGeometry(width*.92,.18,depth*.92),
      new THREE.MeshStandardMaterial({color:item.category==="industry"?0x4d5551:0x596862,roughness:.8})
    );
    roof.position.y=item.height+.09; roof.castShadow=true; group.add(roof);
    if(item.height>=1.6) addFacadeDetails(group,item,width,depth);
  }
  return group;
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

  const addWindow=(x,y,z,side=false)=>{
    const frame=new THREE.Mesh(new THREE.BoxGeometry(side?.07:.54,.58,side?.54:.07),windowFrameMaterial);
    const pane=new THREE.Mesh(new THREE.BoxGeometry(side?.08:.43,.47,side?.43:.08),glassMaterial);
    frame.position.set(x,y,z);
    pane.position.set(x,y,z+(side?0:.045));
    if(side) {
      frame.position.x=x;
      pane.position.x=x+(x>0?.045:-.045);
    }
    group.add(frame,pane);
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

  if(isUtility&&item.id==="solar") {
    door.visible=false;
    doorFrame.visible=false;
    knob.visible=false;
  }
}
