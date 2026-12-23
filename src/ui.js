const formatMoney = (value) => `₺ ${Math.max(0, Math.round(value)).toLocaleString("tr-TR")}`;

export class GameUI {
  constructor({catalog,state,auth,onBuild,onCancel,onRotate,onDemolish,onMove,onSpeed,onUndo,onRestart}) {
    this.catalog=catalog; this.state=state;
    this.auth=auth;
    this.onBuild=onBuild; this.onCancel=onCancel; this.onRotate=onRotate;
    this.onDemolish=onDemolish; this.onMove=onMove; this.onSpeed=onSpeed;
    this.onUndo=onUndo; this.onRestart=onRestart;
    this.menu=document.querySelector("#build-menu");
    this.jobsSignature="";
    this.category="road";
    this.toast=document.querySelector("#toast");
    this.toastTimer=null;
    this.bind();
  }

  bind() {
    document.querySelectorAll(".build-category").forEach((button)=>{
      button.addEventListener("click",()=>{
        document.querySelectorAll(".build-category").forEach((entry)=>entry.classList.remove("active"));
        button.classList.add("active");
        this.category=button.dataset.category;
        this.renderMenu();
      });
    });
    document.querySelectorAll(".speed-controls button").forEach((button)=>{
      button.addEventListener("click",()=>{
        document.querySelectorAll(".speed-controls button").forEach((entry)=>entry.classList.remove("active"));
        button.classList.add("active");
        this.onSpeed(Number(button.dataset.speed));
      });
    });
    document.querySelector("#rotate-button").addEventListener("click",()=>this.onRotate());
    document.querySelector("#move-button").addEventListener("click",()=>this.onMove?.());
    document.querySelector("#demolish-button").addEventListener("click",()=>this.onDemolish?.());
    document.querySelector("#bottom-demolish").addEventListener("click",()=>this.onDemolish?.());
    document.querySelector("#cancel-button").addEventListener("click",()=>this.onCancel());
    document.querySelector("#undo-button").addEventListener("click",()=>this.onUndo?.());
    const restart=()=>{
      const message=this.auth?.auth?.currentUser
        ? "Şehir sıfırlanacak. Bu hesaba bağlı bulut kaydı da yeni şehirle değiştirilecek. Devam edilsin mi?"
        : "Bu tarayıcıdaki şehir kaydı silinip ₺ 1.000.000 bütçeli yeni şehir başlatılacak. Devam edilsin mi?";
      if(window.confirm(message)) this.onRestart?.();
    };
    document.querySelector("#restart-button").addEventListener("click",restart);
    document.querySelector("#mobile-restart-button").addEventListener("click",restart);
    window.addEventListener("keydown",(event)=>{
      if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="z") {
        event.preventDefault();
        this.onUndo?.();
      }
    });
    document.querySelector("#jobs-list").addEventListener("click",(event)=>{
      const button=event.target.closest("[data-claim-job]");
      if(!button||button.disabled) return;
      if(this.state.claimJob(button.dataset.claimJob)) {
        this.jobsSignature="";
        this.updateJobs(this.state);
        this.notify("Belediye işi tamamlandı; ödül bütçeye eklendi.");
      }
    });
    document.querySelector("#mobile-panel-toggle").addEventListener("click",()=>{
      const panel=document.querySelector("#left-panel");
      const isOpen=panel.classList.toggle("open");
      document.querySelector("#mobile-panel-toggle").textContent=isOpen?"Paneli Kapat":"Belediye İşleri";
    });
    document.querySelector("#save-button").addEventListener("click",()=>{
      this.state.save();
      if (this.auth?.auth?.currentUser) this.auth.saveUserSave(this.auth.auth.currentUser.uid);
      this.notify("Oyun kaydedildi.");
    });
    document.querySelector("#auth-button").addEventListener("click",()=>this.auth?.signIn());
    document.querySelector("#export-button").addEventListener("click",()=>{
      this.state.exportJson();
      this.notify("Kayıt JSON olarak indirildi.");
    });
    document.querySelector("#import-button").addEventListener("click",()=>{
      document.querySelector("#import-file").click();
    });
    document.querySelector("#import-file").addEventListener("change",(event)=>{
      const file=event.target.files?.[0];
      if (!file) return;
      const reader=new FileReader();
      reader.onload=()=> {
        if (this.state.importJson(reader.result)) {
          this.notify("Kayıt içe aktarıldı. Sayfa yenileniyor.");
          setTimeout(()=>window.location.reload(),900);
        } else {
          this.notify("Geçersiz kayıt dosyası.");
        }
      };
      reader.readAsText(file);
    });
  }

  render() {
    this.renderMenu();
    this.showSelection(this.catalog.road[0]);
    this.updateJobs(this.state);
    document.querySelectorAll(".speed-controls button").forEach((button)=>{
      button.classList.toggle("active",Number(button.dataset.speed)===this.state.speed);
    });
  }

  reset() {
    this.category="road";
    document.querySelector("#left-panel").classList.remove("open");
    document.querySelector("#mobile-panel-toggle").textContent="Belediye İşleri";
    document.querySelectorAll(".build-category").forEach((button)=>{
      button.classList.toggle("active",button.dataset.category==="road");
    });
    this.jobsSignature="";
    this.render();
  }

  renderMenu() {
    this.menu.innerHTML="";
    for (const item of this.catalog[this.category] || []) {
      const button=document.createElement("button");
      button.className="build-item";
      button.innerHTML=`<strong>${item.label}</strong><small>${formatMoney(item.cost)}</small>`;
      button.addEventListener("click",()=>{
        this.menu.querySelectorAll(".build-item").forEach((entry)=>entry.classList.remove("active"));
        button.classList.add("active");
        this.onBuild(item.id);
      });
      this.menu.appendChild(button);
    }
  }

  showSelection(item,info=null,isPlaced=false) {
    const panel=document.querySelector("#right-panel");
    const setRow=(rowId,valueId,value,visible)=>{
      const row=document.querySelector(`#${rowId}`);
      row.hidden=!visible;
      if(visible) document.querySelector(`#${valueId}`).textContent=value;
    };
    document.querySelector("#panel-title").textContent=isPlaced?"YAPI BİLGİSİ":"İNŞAAT";
    document.querySelector("#selected-name").textContent=item.label;
    document.querySelector("#selected-cost").textContent=formatMoney(item.cost);
    document.querySelector("#selected-maintenance").textContent=`${formatMoney(item.maintenance)} / gün`;
    document.querySelector("#selected-capacity").textContent=item.capacity||"-";
    setRow("residents-row","selected-residents",info?`${info.residents} / ${info.residentCapacity} kişi`:"",isPlaced&&item.category==="housing");
    setRow("vacancies-row","selected-vacancies",info?`${info.vacancies} kişi`:"",isPlaced&&item.category==="housing");
    setRow("workers-row","selected-workers",info?`${info.workers} / ${info.workerCapacity} kişi`:"",isPlaced&&Boolean(info?.workerCapacity));
    setRow("students-row","selected-students",info?`${info.students} / ${info.studentCapacity} kişi`:"",isPlaced&&Boolean(info?.studentCapacity));
    setRow("location-row","selected-location",`${item.x}, ${item.z}`,isPlaced);
    panel.classList.toggle("open",isPlaced);
  }

  notify(message) {
    const box=document.querySelector("#notifications");
    const entry=document.createElement("div");
    entry.className="notification";
    entry.innerHTML=`<i></i><span>${message}</span>`;
    box.prepend(entry);
    while(box.children.length>5) box.lastElementChild.remove();
    this.toast.textContent=message;
    this.toast.classList.add("show");
    clearTimeout(this.toastTimer);
    this.toastTimer=setTimeout(()=>this.toast.classList.remove("show"),2200);
  }

  tick(state,visibleCitizens=0) {
    document.querySelector("#budget").textContent=formatMoney(state.budget);
    document.querySelector("#population").textContent=state.population.toLocaleString("tr-TR");
    const visibleElement=document.querySelector("#visible-citizens");
    if (visibleElement) visibleElement.textContent=`${visibleCitizens} yaya`;
    document.querySelector("#happiness").textContent=`${state.happiness}%`;
    document.querySelector("#tourists").textContent=state.tourists.toLocaleString("tr-TR");
    const seasons=["Kış","İlkbahar","Yaz","Sonbahar"];
    document.querySelector("#season").textContent=seasons[Math.floor(((state.month-1)%12)/3)];
    const months=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
    document.querySelector("#date").textContent=`${state.day} ${months[state.month-1]} ${state.year}`;
    const hours=Math.floor(state.hour);
    const minutes=Math.floor((state.hour-hours)*60);
    document.querySelector("#time").textContent=`${String(hours).padStart(2,"0")}:${String(minutes).padStart(2,"0")}`;
    for (const [id,value] of [["health-stat",state.health],["education-stat",state.education],["security-stat",state.security],["infrastructure-stat",state.infrastructure],["environment-stat",state.environment]]) {
      const element=document.querySelector(`#${id}`);
      if (element) element.textContent=`${Math.round(value)}%`;
    }
    if (state.incidents?.length) {
      const box=document.querySelector("#notifications");
      const first=state.incidents[0];
      const marker=`${first.type}:${first.title}:${first.date}`;
      if (box.dataset.lastIncident!==marker) {
        box.dataset.lastIncident=marker;
        const entry=document.createElement("div");
        entry.className="notification";
        entry.innerHTML=`<i></i><span><strong>${first.type}</strong> · ${first.title}</span>`;
        box.prepend(entry);
        while(box.children.length>6) box.lastElementChild.remove();
      }
    }
    this.updateAdvisor(state);
    this.updateJobs(state);
    document.querySelector("#undo-button").disabled=state.undoStack.length===0;
  }

  updateJobs(state) {
    const jobs=state.getMunicipalJobs();
    const signature=jobs.map((job)=>`${job.id}:${job.current}:${job.claimed}`).join("|");
    if(signature===this.jobsSignature) return;
    this.jobsSignature=signature;
    document.querySelector("#jobs-list").innerHTML=jobs.map((job)=>{
      const progress=Math.min(job.target,job.current);
      const actionLabel=job.claimed?"Ödendi":job.ready?"Ödülü al":"Devam ediyor";
      return `<article class="job-card">
        <div class="job-title"><strong>${job.title}</strong><b>${formatMoney(job.reward)}</b></div>
        <p>${job.description}</p>
        <div class="job-progress"><span>${progress} / ${job.target}</span><div><i style="width:${Math.min(100,progress/job.target*100)}%"></i></div></div>
        <button data-claim-job="${job.id}" ${job.ready?"":"disabled"}>${actionLabel}</button>
      </article>`;
    }).join("");
  }

  updateAdvisor(state) {
    const box=document.querySelector("#advisor-list");
    if (!box) return;
    const has=(category,id) => state.items.some((item)=>item.category===category&&(!id||item.id===id));
    const count=(category)=>state.items.filter((item)=>item.category===category).length;
    const tips=[];
    if (count("housing")===0) {
      tips.push(["1. Konut kurun","Konut > Sıra Ev ile nüfusu başlatın. İlki için yaklaşık 18.000 TL yeterlidir."]);
    }
    if (count("road")===0) {
      tips.push(["2. Yol ağı oluşturun","Yol > Asfalt Yol ile şehir merkezine bağlantı sağlayın."]);
    }
    if (!has("public","waterplant")&&!has("utilities","watertower")) {
      tips.push(["Altyapıya su ekleyin","Altyapı İd. > Su Kulesi ile içme suyu kapasitesi sağlayın."]);
    }
    if (!has("utilities","powerplant")&&!has("utilities","solar")) {
      tips.push(["Enerji üretimi kurun","Altyapı İd. > Güneş Enerji Alanı veya Elektrik Santrali seçin."]);
    }
    if (count("education")===0) {
      tips.push(["Eğitim altyapısı ekleyin","Eğitim > Anaokulu veya İlkokul ile nüfusun eğitim ihtiyacını karşılayın."]);
    }
    if (!has("public","hospital")) {
      tips.push(["Bir hastane planlayın","Kamu > Hastane ile sağlık hizmetini güçlendirin."]);
    }
    if (!has("public","police")) {
      tips.push(["Güvenlik açığını kapatın","Kamu > Polis Merkezi inşa edin."]);
    }
    if (!has("commerce")) {
      tips.push(["İş alanı oluşturun","Ticaret > Market kurarak istihdam ve ticaret geliri sağlayın."]);
    }
    if (!has("tourism","hotel")&&count("tourism")>0) {
      tips.push(["Konaklama kapasitesi ekleyin","Turizm > Oteli kurarak turist gelirini artırın."]);
    }
    if (state.budget<10000) {
      tips.push(["Bütçeyi koruyun","Acil olmayan yatırımlar yerine vergi geliri ve bakım giderleri arasını dengeleyin."]);
    }
    if (state.happiness<60) {
      tips.push(["Mutluluğu artırın","Park, okul, hastane ve güvenlik tesisleri ekleyerek memnuniyeti yükseltin."]);
    }
    if (tips.length===0) {
      tips.push(["Şehir dengeli büyüyor","Konut, iş, eğitim, enerji, su ve ulaşım yatırımlarını eşit oranda sürdürün."]);
      tips.push(["Bir sonraki aşama","Otogar veya tren istasyonu ekleyerek turizm ve ulaşım kapasitesini artırın."]);
    }
    box.innerHTML=tips.slice(0,5).map(([title,text])=>`<div class="advisor-tip"><strong>${title}</strong><span>${text}</span></div>`).join("");
  }
}
