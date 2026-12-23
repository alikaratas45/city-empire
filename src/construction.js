import * as THREE from "three";
import { createBuildingMesh } from "./buildings.js";

function getFootprint(item,rotation=0) {
  const rotated=Math.round(rotation/(Math.PI/2))%2!==0;
  return rotated?[item.size[1],item.size[0]]:item.size;
}

export class ConstructionGrid {
  constructor(scene, catalog) {
    this.sceneData = scene;
    this.catalog = catalog;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.selectedItem = catalog.road[0];
    this.preview = null;
    this.rotation = 0;
    this.occupied = new Map();
    this.placedObjects = [];
    this.interactionTargets=[];
    this.worldInputEnabled=true;
    this.detailSelectionOpen=false;
    this.callbacks = {};
    this.mode = "build";
    this.pointerStart=null;
    this.pointerMoved=false;
    this.createPreview();
    this.bindEvents();
  }

  setCallbacks(callbacks) { this.callbacks = callbacks; }
  setInteractionTargets(targets) { this.interactionTargets=targets; }
  setWorldInputEnabled(enabled) { this.worldInputEnabled=enabled; }

  restore(items) {
    for (const savedItem of items) {
      const item = this.catalog[savedItem.category]?.find((entry) => entry.id === savedItem.id);
      if (!item) continue;
      const pos = { x: savedItem.x, z: savedItem.z };
      const mesh = createBuildingMesh(item);
      mesh.position.set(pos.x, 0.04, pos.z);
      mesh.rotation.y = savedItem.rotation || 0;
      mesh.userData.item = { ...item, ...savedItem };
      this.sceneData.scene.add(mesh);
      this.placedObjects.push(mesh);
      const [w,d] = getFootprint(item,savedItem.rotation||0);
      for (let x=-Math.floor(w/2); x<Math.ceil(w/2); x++) {
        for (let z=-Math.floor(d/2); z<Math.ceil(d/2); z++) {
          this.occupied.set(`${pos.x+x},${pos.z+z}`, mesh);
        }
      }
    }
  }

  replace(items) {
    for(const object of this.placedObjects) {
      this.sceneData.scene.remove(object);
      object.traverse((child)=>{
        if(!child.isMesh) return;
        child.geometry?.dispose();
        if(Array.isArray(child.material)) child.material.forEach((material)=>material.dispose());
        else child.material?.dispose();
      });
    }
    this.placedObjects=[];
    this.occupied.clear();
    this.restore(items);
  }

  startNewCity(items) {
    this.replace(items);
    this.movingItem=null;
    this.rotation=0;
    this.selectItem("asphalt");
  }

  selectItem(itemId) {
    for (const items of Object.values(this.catalog)) {
      const item = items.find((entry) => entry.id === itemId);
      if (item) {
        this.selectedItem = item;
        this.mode = "build";
        this.detailSelectionOpen=false;
        this.createPreview();
        this.callbacks.onSelection?.(item);
        return;
      }
    }
  }

  cancel() {
    if (this.movingItem) {
      const item=this.movingItem;
      const mesh=createBuildingMesh(this.catalog[item.category]?.find((entry)=>entry.id===item.id) || item);
      mesh.position.set(item.x,0.04,item.z);
      mesh.rotation.y=item.rotation||0;
      mesh.userData.item={...item};
      this.sceneData.scene.add(mesh);
      this.placedObjects.push(mesh);
      const definition=this.catalog[item.category]?.find((entry)=>entry.id===item.id) || item;
      const [w,d]=getFootprint(definition,item.rotation||0);
      for (let x=-Math.floor(w/2); x<Math.ceil(w/2); x++) {
        for (let z=-Math.floor(d/2); z<Math.ceil(d/2); z++) {
          this.occupied.set(`${item.x+x},${item.z+z}`,mesh);
        }
      }
      this.movingItem=null;
    }
    this.mode = "idle";
    if (this.preview) this.preview.visible = false;
  }

  beginDemolish() {
    this.mode = "demolish";
    this.detailSelectionOpen=false;
    if (this.preview) this.preview.visible=false;
    this.callbacks.onError?.("Yıkmak istediğiniz binaya tıklayın.");
  }

  beginMove() {
    this.mode = "move";
    this.detailSelectionOpen=false;
    if (this.preview) this.preview.visible=false;
    this.callbacks.onError?.("Taşınacak yapıyı seçin.");
  }

  rotate() {
    this.rotation = (this.rotation + Math.PI / 2) % (Math.PI * 2);
    if (this.preview) this.preview.rotation.y = this.rotation;
  }

  createPreview() {
    if (this.preview) this.sceneData.scene.remove(this.preview);
    this.preview = createBuildingMesh(this.selectedItem);
    this.preview.traverse((child) => {
      if (child.isMesh) {
        child.material = child.material.clone();
        child.material.transparent = true;
        child.material.opacity = 0.58;
        child.material.depthWrite = false;
      }
    });
    this.preview.visible = false;
    this.preview.rotation.y = this.rotation;
    this.sceneData.scene.add(this.preview);
  }

  bindEvents() {
    window.addEventListener("keydown", (event) => {
      if (event.key.toLowerCase() === "r") this.rotate();
      if (event.key === "Escape") this.cancel();
      if (event.key === "Delete") this.demolishAtPointer();
    });

    this.sceneData.renderer.domElement.addEventListener("pointermove", (event) => {
      if (this.pointerStart) {
        const dx=event.clientX-this.pointerStart.x;
        const dy=event.clientY-this.pointerStart.y;
        if (Math.hypot(dx,dy)>7) this.pointerMoved=true;
      }
      if (this.mode !== "build") return;
      this.updatePointer(event);
      const point = this.getGroundPoint();
      if (!point) { if (this.preview) this.preview.visible=false; return; }
      const snapped = this.snap(point);
      this.preview.visible = true;
      this.preview.position.set(snapped.x, 0.03, snapped.z);
      this.preview.rotation.y = this.rotation;
      const valid = this.isValid(snapped);
      this.preview.traverse((child) => {
        if (child.isMesh) child.material.color.set(valid ? 0xaedb72 : 0xe06a65);
      });
    });

    this.sceneData.renderer.domElement.addEventListener("pointerdown", (event) => {
      if (!this.worldInputEnabled || event.button !== 0 || event.target!==this.sceneData.renderer.domElement) return;
      this.pointerStart={x:event.clientX,y:event.clientY,pointerId:event.pointerId};
      this.pointerMoved=false;
      this.updatePointer(event);
    });

    this.sceneData.renderer.domElement.addEventListener("pointerup", (event) => {
      if(!this.worldInputEnabled) {
        this.pointerStart=null;
        return;
      }
      if (
        event.button!==0 ||
        !this.pointerStart ||
        event.pointerId!==this.pointerStart.pointerId ||
        event.target!==this.sceneData.renderer.domElement ||
        this.pointerMoved
      ) {
        this.pointerStart=null;
        return;
      }
      this.updatePointer(event);
      if (this.mode === "demolish") {
        this.demolishAtPointer();
        this.pointerStart=null;
        return;
      }
      if (this.mode === "move") {
        this.startMoveAtPointer();
        this.pointerStart=null;
        return;
      }
      if(this.tryWorldInteraction()) {
        this.detailSelectionOpen=true;
        event.preventDefault();
        event.stopPropagation();
        this.pointerStart=null;
        return;
      }
      const selectedObject=this.raycastObjects();
      if (selectedObject) {
        this.trySelect(selectedObject);
        this.pointerStart=null;
        return;
      }
      if(this.detailSelectionOpen) {
        this.detailSelectionOpen=false;
        this.mode="idle";
        if(this.preview) this.preview.visible=false;
        this.callbacks.onEmptyClick?.();
        this.pointerStart=null;
        return;
      }
      const point = this.getGroundPoint();
      if (!point) { this.pointerStart=null; return; }
      if (this.mode === "build") this.place(this.snap(point));
      else this.trySelect(this.raycastObjects());
      this.pointerStart=null;
    });
  }

  updatePointer(event) {
    this.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  getGroundPoint() {
    this.raycaster.setFromCamera(this.pointer, this.sceneData.camera);
    const hits = this.raycaster.intersectObject(this.sceneData.terrain);
    return hits[0]?.point ?? null;
  }

  raycastObjects() {
    this.raycaster.setFromCamera(this.pointer, this.sceneData.camera);
    const hits = this.raycaster.intersectObjects(this.placedObjects, true);
    return hits[0]?.object ?? null;
  }

  tryWorldInteraction() {
    if(!this.interactionTargets.length) return false;
    this.raycaster.setFromCamera(this.pointer,this.sceneData.camera);
    const hit=this.raycaster.intersectObjects(this.interactionTargets,true)[0]?.object;
    if(!hit) return false;
    let root=hit;
    while(root?.parent&&!root.userData.citizenProfile&&!root.userData.vehicle) root=root.parent;
    if(root?.userData.citizenProfile) {
      this.callbacks.onCitizen?.(root,root.userData.citizenProfile);
      return true;
    }
    if(root?.userData.vehicle) {
      this.callbacks.onVehicle?.(root,root.userData.vehicle);
      return true;
    }
    return false;
  }

  snap(point) {
    return { x: Math.round(point.x), z: Math.round(point.z) };
  }

  isValid(pos) {
    if (pos.x < -49 || pos.x > 49 || pos.z < -49 || pos.z > 49) return false;
    if (pos.x < -44 || pos.x > 44) return false;
    const [w,d] = getFootprint(this.selectedItem,this.rotation);
    for (let x=-Math.floor(w/2); x<Math.ceil(w/2); x++) {
      for (let z=-Math.floor(d/2); z<Math.ceil(d/2); z++) {
        if (this.occupied.has(`${pos.x+x},${pos.z+z}`)) return false;
      }
    }
    return true;
  }

  place(pos) {
    if (!this.isValid(pos)) {
      this.callbacks.onError?.("Bu alana inşaat yapılamaz.");
      return;
    }
    const placedItem={ ...this.selectedItem, x:pos.x, z:pos.z, rotation:this.rotation };
    if (this.movingItem) {
      const oldItem=this.movingItem;
      this.movingItem=null;
      if (this.callbacks.onMoved) {
        const moved=this.callbacks.onMoved(oldItem,placedItem);
        if (moved===false) return;
      }
    } else if (this.callbacks.onPlaced) {
      const shouldPlace=this.callbacks.onPlaced(placedItem);
      if (shouldPlace === false) return;
    }
    const mesh = createBuildingMesh(this.selectedItem);
    mesh.position.set(pos.x, 0.04, pos.z);
    mesh.rotation.y = this.rotation;
    mesh.userData.item = { ...this.selectedItem, x:pos.x, z:pos.z, rotation:this.rotation };
    this.sceneData.scene.add(mesh);
    this.placedObjects.push(mesh);
    const [w,d] = getFootprint(this.selectedItem,this.rotation);
    for (let x=-Math.floor(w/2); x<Math.ceil(w/2); x++) {
      for (let z=-Math.floor(d/2); z<Math.ceil(d/2); z++) {
        this.occupied.set(`${pos.x+x},${pos.z+z}`, mesh);
      }
    }
  }

  trySelect(object) {
    let root = object;
    while (root?.parent && !root.userData.item) root = root.parent;
    if (root?.userData?.item) {
      this.detailSelectionOpen=true;
      this.callbacks.onSelection?.(root.userData.item);
    }
  }

  startMoveAtPointer() {
    const object=this.raycastObjects();
    if (!object) return;
    let root=object;
    while (root?.parent && !root.userData.item) root=root.parent;
    if (!root?.userData?.item) return;
    const item=root.userData.item;
    this.movingItem={...item};
    this.sceneData.scene.remove(root);
    this.placedObjects=this.placedObjects.filter((entry)=>entry!==root);
    for (const [key,value] of this.occupied) if (value===root) this.occupied.delete(key);
    this.selectedItem=this.catalog[item.category]?.find((entry)=>entry.id===item.id) || item;
    this.rotation=item.rotation||0;
    this.mode="build";
    this.detailSelectionOpen=false;
    this.createPreview();
    this.callbacks.onSelection?.(this.selectedItem);
    this.callbacks.onError?.("Yapıyı yeni konuma taşıyın.");
  }

  demolishAtPointer() {
    const object = this.raycastObjects();
    if (!object) return;
    let root = object;
    while (root?.parent && !root.userData.item) root=root.parent;
    if (!root?.userData?.item) return;
    const item = root.userData.item;
    this.detailSelectionOpen=false;
    this.sceneData.scene.remove(root);
    this.placedObjects = this.placedObjects.filter((entry)=>entry!==root);
    for (const [key,value] of this.occupied) if (value===root) this.occupied.delete(key);
    this.callbacks.onDemolish?.(item);
  }

  update() {}
}
