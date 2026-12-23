import * as THREE from "three";
import "./styles.css";
import { createScene } from "./scene.js";
import { FreeCamera } from "./camera.js";
import { ConstructionGrid } from "./construction.js";
import { createBuildingCatalog, createBuildingMesh } from "./buildings.js";
import { GameState } from "./state.js";
import { GameUI } from "./ui.js";
import { CityAuth } from "./auth.js";
import { Citizens } from "./citizens.js";
import { Vehicles } from "./vehicles.js";
import { StreetLights } from "./streetLights.js";

const canvas = document.querySelector("#game-canvas");
const scene = createScene(canvas);
const cameraController = new FreeCamera(canvas, scene.camera);
const hasLocalSave=Boolean(localStorage.getItem("city-empire-save"));
const shouldShowStartChoice=!hasLocalSave||localStorage.getItem("city-empire-start-pending")==="1";
if(!hasLocalSave) localStorage.setItem("city-empire-start-pending","1");
const gameState = new GameState();
const catalog = createBuildingCatalog();
gameState.ensureStarterTown(catalog);
const construction = new ConstructionGrid(scene, catalog);
const citizens=new Citizens(scene.scene);
const vehicles=new Vehicles(scene.scene);
const streetLights=new StreetLights(scene.scene);
let ui;
const auth=new CityAuth(gameState,(message)=>ui?.notify(message),()=>{
  construction.replace(gameState.items);
  ui?.render();
});

ui = new GameUI({
  catalog,
  state: gameState,
  auth,
  onBuild: (itemId) => construction.selectItem(itemId),
  onCancel: () => construction.cancel(),
  onRotate: () => construction.rotate(),
  onDemolish: () => construction.beginDemolish(),
  onMove: () => construction.beginMove(),
  onSpeed: (speed) => gameState.setSpeed(speed),
  onZoom:(amount)=>cameraController.zoom(amount),
  onControlKey:(key,pressed)=>{
    if(pressed) cameraController.keys.add(key);
    else cameraController.keys.delete(key);
  },
  onControlPerson:(root)=>{
    construction.cancel();
    construction.setWorldInputEnabled(false);
    citizens.control(root);
    cameraController.yaw=root.rotation.y;
    cameraController.enterFirstPerson(root,"person");
    ui.showFirstPerson(`Sen: ${root.userData.citizenProfile.name}`);
  },
  onBoardVehicle:(root)=>{
    construction.cancel();
    construction.setWorldInputEnabled(false);
    const vehicle=root.userData.vehicle;
    vehicle.occupied=true;
    cameraController.yaw=root.rotation.y;
    cameraController.enterFirstPerson(root,"vehicle");
    ui.showFirstPerson(`Sürüş: ${vehicle.label}`);
  },
  onExitFirstPerson:()=>{
    const current=cameraController.firstPerson;
    if(current?.kind==="vehicle") current.target.userData.vehicle.occupied=false;
    cameraController.reset();
    citizens.stopControl();
    construction.setWorldInputEnabled(true);
    ui.exitFirstPerson();
    construction.cancel();
    ui.showSelection(catalog.road[0]);
    ui.notify("Şehir yönetimi görünümüne dönüldü.");
  },
  onUndo: () => {
    const action=gameState.undoLastAction();
    if (!action) {
      ui.notify("Geri alınacak eylem yok.");
      return;
    }
    construction.replace(gameState.items);
    ui.render();
    ui.notify("Son eylem geri alındı.");
  },
  onRestart: async (mode) => {
    const user=auth.auth?.currentUser;
    const current=cameraController.firstPerson;
    if(current?.kind==="vehicle") current.target.userData.vehicle.occupied=false;
    gameState.reset(catalog,mode);
    construction.startNewCity(gameState.items);
    cameraController.reset();
    citizens.stopControl();
    construction.setWorldInputEnabled(true);
    ui.exitFirstPerson();
    ui.reset();
    ui.notify(mode==="empty"
      ?"Boş arazide yeni şehir başladı. Başlangıç bütçeniz ₺ 1.000.000."
      :"Kurulu şehir hazır. Başlangıç bütçeniz ₺ 1.000.000.");
    if(user) {
      try {
        await auth.saveUserSave(user.uid);
      } catch(error) {
        console.error("Bulut kaydı yeni şehre güncellenemedi.",error);
        ui.notify("Şehir bu cihazda sıfırlandı ancak bulut kaydı güncellenemedi.");
      }
    }
  }
});

ui.render();
construction.setCallbacks({
  onPlaced: (item) => {
    const placed = gameState.placeItem(item);
    if (placed) {
      ui.render();
      ui.notify(`${item.label} inşa edildi.`);
    } else {
      ui.notify("Yetersiz belediye bütçesi.");
    }
    return placed;
  },
  onSelection: (item) => ui.showSelection(item,gameState.getBuildingInfo(item),true),
  onEmptyClick:()=>ui.clearSelection(),
  onError: (message) => ui.notify(message),
  onDemolish: (item) => {
    gameState.demolishItem(item);
    ui.render();
    ui.notify(`${item.label} yıkıldı.`);
  },
  onMoved: (oldItem,newItem) => {
    const moved=gameState.moveItem(oldItem,newItem);
    if (moved) ui.notify(`${newItem.label} yeni konuma taşındı.`);
    else ui.notify("Yapı taşınamadı.");
    return moved;
  },
  onCitizen:(root,profile)=>ui.showCitizen(root,profile),
  onVehicle:(root,vehicle)=>ui.showVehicle(root,vehicle)
});
construction.setInteractionTargets([citizens.group,vehicles.group]);
construction.restore(gameState.items);
auth.initialize().then(()=>{
  if(shouldShowStartChoice&&!auth.cloudSaveLoaded) ui.showStartChoice(true);
  else if(auth.cloudSaveLoaded) localStorage.removeItem("city-empire-start-pending");
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  cameraController.setMovementObstacles(gameState.items);
  cameraController.update(delta);
  construction.update(gameState);
  scene.update(delta, gameState);
  gameState.update(delta);
  streetLights.update(gameState.items,gameState.hour);
  citizens.update(gameState,delta);
  vehicles.update(gameState,delta);
  ui.tick(gameState,citizens.visibleCount);
  scene.renderer.render(scene.scene, scene.camera);
}
animate();
