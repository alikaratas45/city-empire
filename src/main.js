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

const canvas = document.querySelector("#game-canvas");
const scene = createScene(canvas);
const cameraController = new FreeCamera(canvas, scene.camera);
const gameState = new GameState();
const catalog = createBuildingCatalog();
gameState.ensureStarterTown(catalog);
const construction = new ConstructionGrid(scene, catalog);
const citizens=new Citizens(scene.scene);
let ui;
const auth=new CityAuth(gameState,(message)=>ui?.notify(message));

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
  onRestart: async () => {
    const user=auth.auth?.currentUser;
    gameState.reset(catalog);
    construction.startNewCity(gameState.items);
    cameraController.reset();
    ui.reset();
    ui.notify("Yeni şehir başladı. Başlangıç bütçeniz ₺ 1.000.000.");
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
  }
});
construction.restore(gameState.items);
auth.initialize();

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);
  cameraController.update(delta);
  construction.update(gameState);
  scene.update(delta, gameState);
  gameState.update(delta);
  citizens.update(gameState,delta);
  ui.tick(gameState,citizens.visibleCount);
  scene.renderer.render(scene.scene, scene.camera);
}
animate();
