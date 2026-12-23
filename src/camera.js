export class FreeCamera {
  constructor(canvas, camera) {
    this.canvas = canvas;
    this.camera = camera;
    this.target = { x: 0, y: 0, z: 0 };
    this.distance = 40;
    this.yaw = Math.PI / 4;
    this.pitch = 0.78;
    this.keys = new Set();
    this.dragging = false;
    this.dragMoved = false;
    this.touchPointers=new Map();
    this.lastX = 0;
    this.lastY = 0;

    window.addEventListener("keydown", (event) => this.keys.add(event.key.toLowerCase()));
    window.addEventListener("keyup", (event) => this.keys.delete(event.key.toLowerCase()));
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
      this.pitch = Math.max(0.35, Math.min(1.25, this.pitch + dy * 0.004));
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
        this.pitch=Math.max(.35,Math.min(1.25,this.pitch+dy*.004));
      } else if (this.touchPointers.size===2) {
        const values=[...this.touchPointers.values()];
        const distance=Math.hypot(values[0].x-values[1].x,values[0].y-values[1].y);
        if (!this.lastPinchDistance) this.lastPinchDistance=distance;
        this.distance=Math.max(16,Math.min(95,this.distance+(this.lastPinchDistance-distance)*.08));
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
      this.distance = Math.max(16, Math.min(95, this.distance + event.deltaY * 0.035));
    }, { passive:false });
  }

  update(delta) {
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

  reset() {
    this.target={x:0,y:0,z:0};
    this.distance=40;
    this.yaw=Math.PI/4;
    this.pitch=.78;
  }
}
