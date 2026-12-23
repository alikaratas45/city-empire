import * as THREE from "three";

export class FreeCamera {
  constructor(canvas, camera) {
    this.canvas = canvas;
    this.camera = camera;
    this.target = { x: 0, y: 0, z: 0 };
    this.distance = 40;
    this.yaw = Math.PI / 4;
    this.pitch = 0.78;
    this.keys = new Set();
    this.movementObstacles=[];
    this.obstacleSignature="";
    this.firstPerson = null;
    this.dragging = false;
    this.dragMoved = false;
    this.touchPointers=new Map();
    this.lastX = 0;
    this.lastY = 0;

    window.addEventListener("keydown", (event) => this.keys.add(event.key.toLowerCase()));
    window.addEventListener("keyup", (event) => this.keys.delete(event.key.toLowerCase()));
    window.addEventListener("keydown",(event)=>{
      if(event.key==="+"||event.key==="=") this.zoom(-2);
      if(event.key==="-") this.zoom(2);
    });
    canvas.addEventListener("pointerdown", (event) => {
      if (event.button !== 2) return;
      this.dragging = true;
      this.dragMoved = false;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener("pointermove", (event) => {
      if (!this.dragging) return;
      const dx = event.clientX - this.lastX;
      const dy = event.clientY - this.lastY;
      this.yaw -= dx * 0.005;
      this.pitch = this.firstPerson
        ? Math.max(-0.75,Math.min(0.75,this.pitch+dy*.004))
        : Math.max(0.35, Math.min(1.25, this.pitch + dy * 0.004));
      this.dragMoved = true;
      this.lastX = event.clientX;
      this.lastY = event.clientY;
    });
    canvas.addEventListener("pointerup", () => { this.dragging = false; });
    canvas.addEventListener("pointerdown",(event)=>{
      if (event.pointerType==="touch") {
        this.touchPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      }
    });
    canvas.addEventListener("pointermove",(event)=>{
      if (event.pointerType!=="touch" || !this.touchPointers.has(event.pointerId)) return;
      const previous=this.touchPointers.get(event.pointerId);
      this.touchPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if (this.touchPointers.size===1) {
        const dx=event.clientX-previous.x;
        const dy=event.clientY-previous.y;
        this.yaw-=dx*.006;
        this.pitch=this.firstPerson
          ? Math.max(-.75,Math.min(.75,this.pitch+dy*.004))
          : Math.max(.35,Math.min(1.25,this.pitch+dy*.004));
      } else if (this.touchPointers.size===2) {
        const values=[...this.touchPointers.values()];
        const distance=Math.hypot(values[0].x-values[1].x,values[0].y-values[1].y);
        if (!this.lastPinchDistance) this.lastPinchDistance=distance;
        this.zoom((this.lastPinchDistance-distance)*.08);
        this.lastPinchDistance=distance;
      }
    });
    const endTouch=(event)=>{
      this.touchPointers.delete(event.pointerId);
      if (this.touchPointers.size<2) this.lastPinchDistance=null;
    };
    canvas.addEventListener("pointerup",endTouch);
    canvas.addEventListener("pointercancel",endTouch);
    canvas.addEventListener("contextmenu", (event) => event.preventDefault());
    canvas.addEventListener("wheel", (event) => {
      event.preventDefault();
      this.zoom(event.deltaY * 0.035);
    }, { passive:false });
  }

  update(delta) {
    if(this.firstPerson) {
      const {target,kind}=this.firstPerson;
      if(!target?.position) {
        this.exitFirstPerson();
        return;
      }
      const forwardX=-Math.sin(this.yaw);
      const forwardZ=-Math.cos(this.yaw);
      const rightX=Math.cos(this.yaw);
      const rightZ=-Math.sin(this.yaw);
      let moveX=0,moveZ=0;
      if(kind==="vehicle") {
        if(this.keys.has("w")) { moveX+=forwardX; moveZ+=forwardZ; }
        if(this.keys.has("s")) { moveX-=forwardX; moveZ-=forwardZ; }
        if(this.keys.has("a")||this.keys.has("d")) {
          this.yaw+=(this.keys.has("d")?1:-1)*delta*1.35;
          target.rotation.y=this.yaw;
        }
      } else {
        if(this.keys.has("w")) { moveX+=forwardX; moveZ+=forwardZ; }
        if(this.keys.has("s")) { moveX-=forwardX; moveZ-=forwardZ; }
        if(this.keys.has("d")) { moveX+=rightX; moveZ+=rightZ; }
        if(this.keys.has("a")) { moveX-=rightX; moveZ-=rightZ; }
      }
      if(moveX||moveZ) {
        const length=Math.hypot(moveX,moveZ);
        const speed=(kind==="vehicle"?8:3.2)*delta;
        const nextX=Math.max(-48,Math.min(48,target.position.x+moveX/length*speed));
        const nextZ=Math.max(-48,Math.min(48,target.position.z+moveZ/length*speed));
        if(kind==="vehicle") {
          target.position.x=nextX;
          target.position.z=nextZ;
        } else {
          if(!this.isBlocked(nextX,target.position.z,.28)) target.position.x=nextX;
          if(!this.isBlocked(target.position.x,nextZ,.28)) target.position.z=nextZ;
        }
      }
      const eyeHeight=kind==="vehicle"?.9:1.28;
      const lookDirection=new THREE.Vector3(
        -Math.sin(this.yaw)*Math.cos(this.pitch),
        Math.sin(this.pitch),
        -Math.cos(this.yaw)*Math.cos(this.pitch)
      );
      this.camera.position.set(target.position.x,target.position.y+eyeHeight,target.position.z);
      this.camera.lookAt(
        target.position.x+lookDirection.x,
        target.position.y+eyeHeight+lookDirection.y,
        target.position.z+lookDirection.z
      );
      return;
    }
    const forward = { x: -Math.sin(this.yaw), z: -Math.cos(this.yaw) };
    const right = { x: Math.cos(this.yaw), z: -Math.sin(this.yaw) };
    let dx = 0, dz = 0;
    if (this.keys.has("w")) { dx += forward.x; dz += forward.z; }
    if (this.keys.has("s")) { dx -= forward.x; dz -= forward.z; }
    if (this.keys.has("d")) { dx += right.x; dz += right.z; }
    if (this.keys.has("a")) { dx -= right.x; dz -= right.z; }
    if (dx || dz) {
      const length = Math.hypot(dx,dz);
      const speed = 16 * delta;
      this.target.x = Math.max(-46, Math.min(46, this.target.x + dx / length * speed));
      this.target.z = Math.max(-46, Math.min(46, this.target.z + dz / length * speed));
    }
    const horizontal = Math.cos(this.pitch) * this.distance;
    this.camera.position.set(
      this.target.x + Math.sin(this.yaw) * horizontal,
      this.target.y + Math.sin(this.pitch) * this.distance,
      this.target.z + Math.cos(this.yaw) * horizontal
    );
    this.camera.lookAt(this.target.x, this.target.y, this.target.z);
  }

  setMovementObstacles(items) {
    const signature=items.map((item)=>`${item.category}:${item.id},${item.x},${item.z},${item.rotation||0}`).sort().join(";");
    if(signature===this.obstacleSignature) return;
    this.obstacleSignature=signature;
    this.movementObstacles=[];
    const addBox=(x,z,width,depth,rotation=0)=>{
      const cos=Math.cos(rotation);
      const sin=Math.sin(rotation);
      this.movementObstacles.push({
        x,z,
        width:Math.abs(cos)*width+Math.abs(sin)*depth,
        depth:Math.abs(sin)*width+Math.abs(cos)*depth
      });
    };
    for(const item of items) {
      if(item.category==="road"||item.id==="park"||item.id==="pool"||item.id==="sportsfield") continue;
      if(item.id==="playground") {
        const rotation=item.rotation||0;
        const cos=Math.cos(rotation);
        const sin=Math.sin(rotation);
        const addLocalBox=(localX,localZ,width,depth)=>{
          addBox(
            item.x+cos*localX+sin*localZ,
            item.z-sin*localX+cos*localZ,
            width,depth,rotation
          );
        };
        addLocalBox(-.4,.08,.9,1.66);
        addLocalBox(.82,-.3,.42,1.3);
        continue;
      }
      const quarterTurns=Math.round((item.rotation||0)/(Math.PI/2));
      const rotated=Math.abs(quarterTurns)%2===1;
      const width=rotated?item.size[1]:item.size[0];
      const depth=rotated?item.size[0]:item.size[1];
      addBox(item.x,item.z,width,depth);
    }
  }

  isBlocked(x,z,radius) {
    return this.movementObstacles.some((item)=>
      Math.abs(x-item.x)<item.width/2+radius&&Math.abs(z-item.z)<item.depth/2+radius
    );
  }

  reset() {
    this.exitFirstPerson();
    this.target={x:0,y:0,z:0};
    this.distance=40;
    this.yaw=Math.PI/4;
    this.pitch=.78;
  }

  zoom(amount) {
    this.distance=Math.max(4,Math.min(95,this.distance+amount));
  }

  enterFirstPerson(target,kind="person") {
    this.firstPerson={target,kind};
    this.pitch=0;
  }

  exitFirstPerson() {
    this.firstPerson=null;
    this.pitch=.78;
  }
}
