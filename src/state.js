function sameBuilding(left,right) {
  return left.category===right.category && left.id===right.id && left.x===right.x && left.z===right.z;
}

export class GameState {
  constructor() {
    const saved = localStorage.getItem("city-empire-save");
    this.budget = 1000000;
    this.population = 0;
    this.happiness = 82;
    this.tourists = 0;
    this.speed = 1;
    this.day = 23;
    this.month = 4;
    this.year = 2026;
    this.hour = 8.5;
    this.roads = 0;
    this.houses = 0;
    this.items = [];
    this.accumulator = 0;
    this.health = 75;
    this.education = 60;
    this.security = 70;
    this.infrastructure = 55;
    this.environment = 85;
    this.incidents = [];
    this.worldInitialized = false;
    this.startingBudgetInitialized = true;
    this.undoStack = [];
    this.claimedJobs = [];
    this.citizenAccounts={};
    if (saved) this.load(saved);
  }

  ensureStarterTown(catalog) {
    let createdStarterTown=false;
    if (!this.worldInitialized) {
      if (this.items.length===0) {
        createdStarterTown=true;
        const add=(category,id,x,z,extra={})=>{
          const definition=catalog[category]?.find((item)=>item.id===id);
          if(!definition) throw new Error(`Başlangıç şehri yapısı bulunamadı: ${id}`);
          this.items.push({...definition,x,z,rotation:0,...extra});
        };
        const streetRows=[-45,-36,-27,-18,-9,0,9,18,27,36,45];
        for(const z of streetRows) {
          for(let x=-33;x<=33;x+=3) add("road","wide-road",x,z);
        }
        for(const x of [-35,35]) {
          for(let z=-44;z<=43;z+=3) add("road","wide-road",x,z,{rotation:Math.PI/2});
        }
        const services=[
          ["commerce","market"],["commerce","market"],
          ["commerce","restaurant"],["commerce","restaurant"],["commerce","mall"],
          ["industry","factory"],["industry","factory"],["industry","warehouse"],
          ["public","school"],["public","school"],
          ["public","hospital"],["public","hospital"],
          ["public","police"],["public","police"],
          ["public","fire"],["public","fire"],
          ["education","kindergarten"],["education","primary"],
          ["education","highschool"],["education","university"],
          ["tourism","hotel"],["tourism","hotel"],
          ["tourism","museum"],["tourism","museum"],
          ["tourism","park"],["tourism","park"],
          ["recreation","playground"],["recreation","pool"],["recreation","sportsfield"],
          ["transport","bus"],["transport","train"],
          ["utilities","watertower"],["utilities","waterplant"],
          ["utilities","powerplant"],["utilities","solar"],
          ["infrastructure","watermain"],["infrastructure","sewer"],
          ["infrastructure","roadbridge"],["infrastructure","metro"]
        ];
        const cityRows=[-41,-32,-23,-14,-5,4,13,22,32,41];
        const cityColumns=[-30,-24,-18,-12,-6,0,6,12,18,24,30];
        const plots=cityRows.flatMap((z)=>cityColumns.map((x)=>({x,z})));
        const servicePlots=new Map();
        services.forEach((service,index)=>{
          const plotIndex=Math.floor((index+.5)*plots.length/services.length);
          servicePlots.set(plotIndex,service);
        });
        let residentialIndex=0;
        for(let index=0;index<plots.length;index++) {
          const {x,z}=plots[index];
          const service=servicePlots.get(index);
          if(service) {
            add(service[0],service[1],x,z);
            continue;
          }
          const kind=residentialIndex%7;
          const id=kind===5?"house":kind===6?"villa":"apartment";
          const definition=catalog.housing.find((item)=>item.id===id);
          add("housing",id,x,z,{residents:definition.residentCapacity});
          residentialIndex++;
        }
        this.population=this.items.reduce((sum,item)=>sum+(item.category==="housing"?(item.residents||0):0),0);
        this.houses=this.items.filter((item)=>item.category==="housing").length;
        this.roads=this.items.filter((item)=>item.category==="road").length;
        this.tourists=this.items.filter((item)=>item.category==="tourism").reduce((sum,item)=>sum+(item.id==="hotel"?40:12),0);
      }
      this.worldInitialized=true;
    }
    for(const item of this.items) {
      const definition=catalog[item.category]?.find((entry)=>entry.id===item.id);
      if(!definition) continue;
      for(const field of ["residentCapacity","initialResidents","workerCapacity","studentCapacity"]) {
        if(item[field]===undefined&&definition[field]!==undefined) item[field]=definition[field];
      }
    }
    this.migrateResidents();
    if(createdStarterTown) this.recalculateServices();
    this.save();
  }

  setSpeed(speed) { this.speed = speed; }

  reset(catalog,mode="established") {
    this.budget=1000000;
    this.population=0;
    this.happiness=82;
    this.tourists=0;
    this.speed=1;
    this.day=23;
    this.month=4;
    this.year=2026;
    this.hour=8.5;
    this.roads=0;
    this.houses=0;
    this.items=[];
    this.accumulator=0;
    this.health=75;
    this.education=60;
    this.security=70;
    this.infrastructure=55;
    this.environment=85;
    this.incidents=[];
    this.undoStack=[];
    this.claimedJobs=[];
    this.citizenAccounts={};
    this.worldInitialized=mode==="empty";
    this.startingBudgetInitialized=true;
    if(mode==="empty") {
      this.save();
      return;
    }
    this.worldInitialized=false;
    this.ensureStarterTown(catalog);
  }

  placeItem(item) {
    if (this.budget < item.cost) return false;
    const placed={...item};
    if (item.category === "housing") {
      const newResidents=Math.min(item.residentCapacity||0,item.initialResidents||0);
      placed.residents=newResidents;
    }
    this.recordUndo({type:"build",item:{...placed}});
    this.budget -= item.cost;
    this.items.push(placed);
    this.adjustBuildingTotals(placed,1);
    this.save();
    return true;
  }

  demolishItem(item) {
    const index = this.items.findIndex((entry) =>
      entry.category === item.category && entry.id === item.id && entry.x === item.x && entry.z === item.z
    );
    if (index === -1) return;
    const removed=this.items[index];
    this.recordUndo({type:"demolish",item:{...removed}});
    this.items.splice(index,1);
    this.budget += Math.round(removed.cost * 0.25);
    this.adjustBuildingTotals(removed,-1);
    this.save();
  }

  moveItem(oldItem,newItem) {
    const index=this.items.findIndex((entry) =>
      entry.category===oldItem.category && entry.id===oldItem.id && entry.x===oldItem.x && entry.z===oldItem.z
    );
    if (index===-1) return false;
    this.recordUndo({type:"move",from:{...this.items[index]},to:{...newItem}});
    this.items[index]={...this.items[index],x:newItem.x,z:newItem.z,rotation:newItem.rotation};
    this.save();
    return true;
  }

  adjustBuildingTotals(item,direction) {
    if(item.category==="road") this.roads=Math.max(0,this.roads+direction);
    if(item.category==="housing") {
      this.houses=Math.max(0,this.houses+direction);
      this.population=Math.max(0,this.population+direction*(item.residents??item.initialResidents??0));
    }
    if(item.category==="tourism") this.tourists=Math.max(0,this.tourists+direction*(item.id==="hotel"?40:12));
  }

  recordUndo(action) {
    this.undoStack.push(action);
    if(this.undoStack.length>10) this.undoStack.shift();
  }

  undoLastAction() {
    const action=this.undoStack[this.undoStack.length-1];
    if(!action) return null;
    if(action.type==="build") {
      const index=this.items.findIndex((entry)=>sameBuilding(entry,action.item));
      if(index===-1) return null;
      const [item]=this.items.splice(index,1);
      this.budget+=item.cost;
      this.adjustBuildingTotals(item,-1);
    } else if(action.type==="demolish") {
      this.items.push({...action.item});
      this.budget-=Math.round(action.item.cost*.25);
      this.adjustBuildingTotals(action.item,1);
    } else if(action.type==="move") {
      const index=this.items.findIndex((entry)=>sameBuilding(entry,action.to));
      if(index===-1) return null;
      this.items[index]={...this.items[index],x:action.from.x,z:action.from.z,rotation:action.from.rotation};
    } else if(action.type==="job") {
      this.claimedJobs=this.claimedJobs.filter((id)=>id!==action.jobId);
      this.budget-=action.reward;
    } else {
      return null;
    }
    this.undoStack.pop();
    this.save();
    return action;
  }

  getMunicipalJobs() {
    const count=(predicate)=>this.items.filter(predicate).length;
    const definitions=[
      {id:"road-network",title:"Mahalle yollarını tamamla",description:"Toplam 12 yol parçası inşa et.",target:12,current:count((item)=>item.category==="road"),reward:30000},
      {id:"housing-block",title:"Yeni konut bölgesi kur",description:"Toplam 8 konut binasına ulaş.",target:8,current:count((item)=>item.category==="housing"),reward:45000},
      {id:"local-business",title:"Yerel ekonomiyi canlandır",description:"Bir ticaret binası inşa et.",target:1,current:count((item)=>item.category==="commerce"),reward:35000},
      {id:"public-service",title:"Kamu hizmeti aç",description:"Bir eğitim veya kamu binası inşa et.",target:1,current:count((item)=>item.category==="public"||item.category==="education"),reward:40000},
      {id:"tourism-project",title:"Turizm yatırımı yap",description:"Bir turizm tesisi inşa et.",target:1,current:count((item)=>item.category==="tourism"),reward:30000}
    ];
    return definitions.map((job)=>({
      ...job,
      claimed:this.claimedJobs.includes(job.id),
      ready:job.current>=job.target&&!this.claimedJobs.includes(job.id)
    }));
  }

  claimJob(jobId) {
    const job=this.getMunicipalJobs().find((entry)=>entry.id===jobId);
    if(!job||!job.ready) return false;
    this.recordUndo({type:"job",jobId,reward:job.reward});
    this.claimedJobs.push(jobId);
    this.budget+=job.reward;
    this.save();
    return true;
  }

  migrateResidents() {
    let unassigned=Math.max(0,this.population);
    for(const item of this.items) {
      if(item.category!=="housing") continue;
      const capacity=item.residentCapacity||item.initialResidents||0;
      const desired=item.residents===undefined || (item.residents===0&&item.initialResidents>0)
        ? item.initialResidents
        : item.residents;
      item.residents=Math.min(capacity,desired,unassigned);
      unassigned-=item.residents;
    }
  }

  getBuildingInfo(item) {
    let workers=Math.floor(Math.max(0,this.population)*.45);
    let students=Math.floor(this.population*.22);
    let assignedWorkers=0;
    let assignedStudents=0;

    for(const entry of this.items) {
      if(entry.workerCapacity) {
        const assigned=Math.min(workers,entry.workerCapacity);
        workers-=assigned;
        if(sameBuilding(entry,item)) assignedWorkers=assigned;
      }
      if(entry.studentCapacity) {
        const assigned=Math.min(students,entry.studentCapacity);
        students-=assigned;
        if(sameBuilding(entry,item)) assignedStudents=assigned;
      }
    }

    const stored=this.items.find((entry)=>sameBuilding(entry,item))||item;
    const residentCapacity=stored.residentCapacity||item.residentCapacity||0;
    return {
      residents:item.category==="housing"?(stored.residents||0):null,
      vacancies:item.category==="housing"?Math.max(0,residentCapacity-(stored.residents||0)):null,
      residentCapacity:item.category==="housing"?residentCapacity:null,
      workers:item.workerCapacity?assignedWorkers:null,
      workerCapacity:item.workerCapacity||null,
      students:item.studentCapacity?assignedStudents:null,
      studentCapacity:item.studentCapacity||null
    };
  }

  getCitizenProfile(index) {
    const firstNames=["Ayşe","Mehmet","Zeynep","Ali","Elif","Can","Defne","Emir","Ece","Mert","Duru","Kerem","Ada","Eren","Selin","Arda","İpek","Deniz","Yağmur","Eylül"];
    const surnames=["Yılmaz","Kaya","Demir","Şahin","Çelik","Yıldız","Aydın","Öztürk","Arslan","Doğan","Kılıç","Aslan"];
    const roles={
      market:["Market çalışanı",28000,false],
      restaurant:["Aşçı / servis görevlisi",32000,false],
      mall:["Mağaza çalışanı",34000,false],
      factory:["Üretim operatörü",46000,true],
      warehouse:["Lojistik çalışanı",37000,true],
      school:["Öğretmen",49000,false],
      hospital:["Sağlık çalışanı",61000,true],
      police:["Polis memuru",56000,true],
      fire:["İtfaiyeci",54000,true],
      kindergarten:["Okul öncesi öğretmeni",43000,false],
      primary:["Öğretmen",49000,false],
      highschool:["Öğretmen",53000,false],
      university:["Akademisyen",68000,false],
      hotel:["Otel çalışanı",38000,true],
      museum:["Müze rehberi",36000,false],
      park:["Park görevlisi",31000,false],
      playground:["Park görevlisi",31000,false],
      pool:["Cankurtaran",37000,false],
      sportsfield:["Spor tesisi görevlisi",35000,false]
    };
    const openings=[];
    for(const building of this.items) {
      if(!building.workerCapacity) continue;
      const [job,salary,nightWorker]=roles[building.id]||["Belediye çalışanı",40000,false];
      for(let slot=0;slot<building.workerCapacity&&openings.length<this.population;slot++) {
        openings.push({job,salary,workplace:building.label,nightWorker});
      }
    }
    const employment=openings[index]||{job:"İş arıyor",salary:0,workplace:"-",nightWorker:false};
    const variation=0.9+((index*37)%21)/100;
    return {
      id:index,
      name:`${firstNames[index%firstNames.length]} ${surnames[Math.floor(index/firstNames.length)%surnames.length]}`,
      age:18+(index*7)%51,
      ...employment,
      salary:employment.salary?Math.round(employment.salary*variation/100)*100:0,
      balance:Math.floor(Number(this.citizenAccounts?.[index])||0)
    };
  }

  update(delta) {
    this.accumulator += delta * this.speed;
    if (this.accumulator < 1) return;
    this.accumulator = 0;
    this.hour += 0.15;
    if (this.hour >= 24) {
      this.hour -= 24;
      this.day++;
      this.applyDailyEconomy();
      if (this.day > 30) { this.day=1; this.month++; }
      if (this.month > 12) { this.month=1; this.year++; }
    }
  }

  applyDailyEconomy() {
    const income = this.population * 18 + this.items.length * 35 + this.tourists * 12;
    const expenses = this.items.reduce((sum,item)=>sum+(item.maintenance||0),0);
    this.budget += income - expenses;
    for(let index=0;index<Math.min(60,Math.max(0,this.population));index++) {
      const salary=this.getCitizenProfile(index).salary;
      if(salary) this.citizenAccounts[index]=(Number(this.citizenAccounts[index])||0)+salary/30;
    }
    this.recalculateServices();
    this.generateIncident();
    this.save();
  }

  recalculateServices() {
    const count=(category,id) => this.items.filter((item)=>item.category===category && (!id||item.id===id)).length;
    const housing=count("housing");
    const health=count("public","hospital");
    const education=count("public","school")+count("education");
    const police=count("public","police");
    const fire=count("public","fire");
    const power=count("utilities","powerplant")+count("utilities","solar");
    const water=count("utilities","watertower")+count("utilities","waterplant");
    const roads=count("road");
    const parks=count("tourism","park");
    const playAreas=count("recreation");
    const playgrounds=count("recreation","playground");
    this.health=Math.max(0,Math.min(100,70+health*18-water*4-health*4));
    this.education=Math.max(0,Math.min(100,55+education*15-this.population*0.02));
    this.security=Math.max(0,Math.min(100,55+police*15+fire*10));
    this.infrastructure=Math.max(0,Math.min(100,45+roads*3+power*10+water*12));
    this.environment=Math.max(15,Math.min(100,82+parks*6+playgrounds*3-this.items.filter((item)=>item.category==="industry").length*8));
    const services=this.health+this.education+this.security+this.infrastructure+this.environment;
    this.happiness=Math.max(5,Math.min(100,Math.round(services/5+playAreas*2-this.items.filter((item)=>item.category==="industry").length*2)));
    if (housing>0 && this.population===0) this.population=count("housing","house")*8+count("housing","apartment")*85+count("housing","villa")*18;
  }

  generateIncident() {
    if (!this.items.length) return;
    const chance=Math.random();
    let incident=null;
    if (chance<0.22) incident={type:"Hastalık",title:"Mahallede grip vakaları artışı",severity:"orta"};
    else if (chance<0.38) incident={type:"Kaza",title:"Ana arterde trafik kazası",severity:"orta"};
    else if (chance<0.48) incident={type:"Yangın",title:"Sanayi bölgesinde küçük yangın",severity:"yüksek"};
    else if (chance<0.58) incident={type:"Eğlence",title:"Şehir meydanında açık hava etkinliği",severity:"pozitif"};
    else if (chance<0.64) incident={type:"Hava",title:"Şiddetli rüzgar uyarısı",severity:"düşük"};
    if (incident) {
      incident.date=`${this.day} ${this.month}/${this.year}`;
      this.incidents=[incident,...this.incidents].slice(0,8);
      if (incident.severity==="yüksek") this.happiness=Math.max(0,this.happiness-4);
      if (incident.severity==="pozitif") this.happiness=Math.min(100,this.happiness+3);
    }
  }

  save() {
    localStorage.setItem("city-empire-save", JSON.stringify({
      budget:this.budget,population:this.population,happiness:this.happiness,tourists:this.tourists,
      speed:this.speed,day:this.day,month:this.month,year:this.year,hour:this.hour,
      roads:this.roads,houses:this.houses,items:this.items,health:this.health,education:this.education,
      security:this.security,infrastructure:this.infrastructure,environment:this.environment,incidents:this.incidents,
      worldInitialized:this.worldInitialized,startingBudgetInitialized:this.startingBudgetInitialized,
      undoStack:this.undoStack,claimedJobs:this.claimedJobs,citizenAccounts:this.citizenAccounts
    }));
  }

  snapshot() {
    return { saveJson:JSON.stringify({
      budget:this.budget,population:this.population,happiness:this.happiness,tourists:this.tourists,
      speed:this.speed,day:this.day,month:this.month,year:this.year,hour:this.hour,
      roads:this.roads,houses:this.houses,items:this.items,health:this.health,education:this.education,
      security:this.security,infrastructure:this.infrastructure,environment:this.environment,incidents:this.incidents,
      worldInitialized:this.worldInitialized,startingBudgetInitialized:this.startingBudgetInitialized,
      undoStack:this.undoStack,claimedJobs:this.claimedJobs,citizenAccounts:this.citizenAccounts
    }), updatedAt:Date.now() };
  }

  load(raw) {
    try {
      const data=JSON.parse(raw);
      Object.assign(this,data);
      if (!Array.isArray(this.items)) this.items=[];
      if (!Array.isArray(this.undoStack)) this.undoStack=[];
      if (!Array.isArray(this.claimedJobs)) this.claimedJobs=[];
      if (!this.citizenAccounts||typeof this.citizenAccounts!=="object") this.citizenAccounts={};
      if (!data.startingBudgetInitialized) {
        this.budget=Math.max(1000000,Number(this.budget)||0);
        this.startingBudgetInitialized=true;
      }
    } catch {
      localStorage.removeItem("city-empire-save");
    }
  }

  exportJson() {
    const blob=new Blob([JSON.stringify(this, null, 2)],{type:"application/json"});
    const url=URL.createObjectURL(blob);
    const anchor=document.createElement("a");
    anchor.href=url; anchor.download="city-empire-save.json"; anchor.click();
    URL.revokeObjectURL(url);
  }

  importJson(raw) {
    try {
      const data=JSON.parse(raw);
      if (!Array.isArray(data.items) || typeof data.budget !== "number") return false;
      localStorage.setItem("city-empire-save", JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }
}
