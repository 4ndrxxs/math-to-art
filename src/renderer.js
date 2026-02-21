import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * Core Three.js scene manager.
 * Sets up the scene, camera, lights, controls, and render loop.
 */
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.clock = new THREE.Clock();
    this.time = 0;
    this.speed = 1;
    this.playing = true;
    this.vizObject = null; // current visualization mesh/group
    this.onFrameCallbacks = [];
    this.frameCount = 0;
    this.fpsTime = 0;
    this.fps = 0;

    this._initScene();
    this._initCamera();
    this._initLights();
    this._initControls();
    this._initRenderer();
    this._onResize();
    window.addEventListener('resize', () => this._onResize());
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0a0a0f, 0.015);
  }

  _initCamera() {
    const aspect = this.canvas.clientWidth / this.canvas.clientHeight;
    this.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 1000);
    this.camera.position.set(5, 3, 5);
    this.camera.lookAt(0, 0, 0);
  }

  _initLights() {
    const ambient = new THREE.AmbientLight(0x404060, 0.5);
    this.scene.add(ambient);

    const dir1 = new THREE.DirectionalLight(0x00D4FF, 0.8);
    dir1.position.set(5, 10, 5);
    this.scene.add(dir1);

    const dir2 = new THREE.DirectionalLight(0xA855F7, 0.5);
    dir2.position.set(-5, -5, -5);
    this.scene.add(dir2);

    const point = new THREE.PointLight(0xFF3CAC, 0.3, 50);
    point.position.set(0, 5, 0);
    this.scene.add(point);
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 1;
    this.controls.maxDistance = 100;
    this.controls.autoRotate = false;
    this.controls.autoRotateSpeed = 0.5;
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true, // needed for screenshots
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x0a0a0f, 1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
  }

  _onResize() {
    const container = this.canvas.parentElement;
    const w = container.clientWidth;
    const h = container.clientHeight;
    this.canvas.width = w * Math.min(window.devicePixelRatio, 2);
    this.canvas.height = h * Math.min(window.devicePixelRatio, 2);
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  /** Replace the current visualization object in the scene */
  setVisualization(object) {
    if (this.vizObject) {
      this.scene.remove(this.vizObject);
      this._disposeObject(this.vizObject);
    }
    this.vizObject = object;
    if (object) {
      this.scene.add(object);
    }
  }

  /** Register a callback to run each frame: fn(time, delta) */
  onFrame(fn) {
    this.onFrameCallbacks.push(fn);
  }

  /** Clear all frame callbacks */
  clearFrameCallbacks() {
    this.onFrameCallbacks = [];
  }

  /** Main animation loop */
  start() {
    const animate = () => {
      requestAnimationFrame(animate);

      const delta = this.clock.getDelta();

      // FPS counter
      this.frameCount++;
      this.fpsTime += delta;
      if (this.fpsTime >= 0.5) {
        this.fps = Math.round(this.frameCount / this.fpsTime);
        this.frameCount = 0;
        this.fpsTime = 0;
      }

      if (this.playing) {
        this.time += delta * this.speed;
      }

      this.controls.update();

      for (const cb of this.onFrameCallbacks) {
        cb(this.time, delta);
      }

      this.renderer.render(this.scene, this.camera);
    };

    animate();
  }

  /** Take a screenshot, return data URL */
  screenshot() {
    this.renderer.render(this.scene, this.camera);
    return this.canvas.toDataURL('image/png');
  }

  /** Reset time to zero */
  resetTime() {
    this.time = 0;
  }

  /** Dispose helper */
  _disposeObject(obj) {
    obj.traverse?.((child) => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => m.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
  }

  destroy() {
    window.removeEventListener('resize', this._onResize);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
