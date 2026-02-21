import { Renderer } from './renderer.js';
import { InputPanel } from './ui/input-panel.js';
import { Sliders } from './ui/sliders.js';
import { PresetGallery, PRESETS } from './ui/presets.js';
import { Timeline } from './ui/timeline.js';
import { ParametricSurface } from './visualizations/parametric.js';
import { StrangeAttractor } from './visualizations/attractor.js';
import { PolarPlot } from './visualizations/polar.js';
import { FourierSeries } from './visualizations/fourier.js';
import { Fractal3D } from './visualizations/fractal.js';
import { captureScreenshot } from './export/screenshot.js';
import { GifRecorder } from './export/gif.js';

/**
 * App — main orchestrator.
 * Wires together UI, parser, renderer, and visualizations.
 */
class App {
  constructor() {
    this.currentType = 'parametric';
    this.currentViz = null;
    this.fractalScene = null; // special scene for fullscreen shader

    // Initialize renderer
    const canvas = document.getElementById('three-canvas');
    this.renderer = new Renderer(canvas);

    // Initialize UI components
    this.inputPanel = new InputPanel(
      document.getElementById('formula-inputs'),
      document.getElementById('katex-preview')
    );

    this.sliders = new Sliders(document.getElementById('sliders'));
    this.presets = new PresetGallery(document.getElementById('preset-gallery'));
    this.timeline = new Timeline(this.renderer);
    this.gifRecorder = new GifRecorder(canvas);

    // Visualization instances
    this.visualizations = {
      parametric: new ParametricSurface(),
      attractor: new StrangeAttractor(),
      polar: new PolarPlot(),
      fourier: new FourierSeries(),
      fractal: new Fractal3D(),
    };

    this._bindEvents();
    this._setType('parametric');
    this._loadDefaultPreset();
    this._startRenderLoop();
    this.renderer.start();
  }

  _bindEvents() {
    // Visualization type selector
    document.querySelectorAll('.viz-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.viz-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this._setType(btn.dataset.type);
      });
    });

    // Formula changes
    this.inputPanel.onChange = (values) => this._regenerate();

    // Slider changes
    this.sliders.onChange = (values) => this._regenerate();

    // Preset selection
    this.presets.onSelect = (preset) => {
      this.inputPanel.setValues(preset.formulas);
      this.sliders.setValues(preset.params);
      this.renderer.resetTime();
      this._regenerate();
    };

    // Export buttons
    document.getElementById('btn-screenshot').addEventListener('click', () => {
      captureScreenshot(this.renderer);
    });

    document.getElementById('btn-record').addEventListener('click', () => {
      const recording = this.gifRecorder.toggle();
      document.getElementById('btn-record').classList.toggle('recording', recording);
    });

    // FPS counter
    this.fpsEl = document.getElementById('fps-counter');
  }

  _setType(type) {
    this.currentType = type;
    this.inputPanel.setType(type);
    this.sliders.setType(type);
    this.presets.setType(type);
    this.renderer.resetTime();

    // Reset camera for different viz types
    if (type === 'fourier') {
      this.renderer.camera.position.set(0, 0, 5);
    } else if (type === 'polar') {
      this.renderer.camera.position.set(0, 0, 4);
    } else {
      this.renderer.camera.position.set(5, 3, 5);
    }
    this.renderer.camera.lookAt(0, 0, 0);

    this._loadDefaultPreset();
  }

  _loadDefaultPreset() {
    const typePresets = PRESETS[this.currentType];
    if (typePresets && typePresets.length > 0) {
      const preset = typePresets[0];
      this.inputPanel.setValues(preset.formulas);
      this.sliders.setValues(preset.params);
      this._regenerate();
    }
  }

  _regenerate() {
    const formulas = this.inputPanel.getValues();
    const params = this.sliders.getValues();
    const type = this.currentType;

    // Clean up old fractal scene
    if (this.fractalScene) {
      this.renderer.scene.remove(this.fractalScene);
      this.fractalScene = null;
    }

    let object = null;

    switch (type) {
      case 'parametric':
        object = this.visualizations.parametric.generate(formulas, params, this.renderer.time);
        break;
      case 'attractor':
        object = this.visualizations.attractor.generate(formulas, params);
        break;
      case 'polar':
        object = this.visualizations.polar.generate(formulas, params, this.renderer.time);
        break;
      case 'fourier':
        object = this.visualizations.fourier.generate(formulas, params);
        break;
      case 'fractal':
        object = this.visualizations.fractal.generate(formulas, params);
        break;
    }

    if (object) {
      if (object.userData?.isFullscreenShader) {
        // Fractal uses a special fullscreen overlay
        this.renderer.setVisualization(null);
        this.fractalScene = object;
        this.renderer.scene.add(object);
      } else {
        this.renderer.setVisualization(object);
      }
    }
  }

  _startRenderLoop() {
    this.renderer.onFrame((time, delta) => {
      const params = this.sliders.getValues();
      const formulas = this.inputPanel.getValues();

      // Per-frame updates for animated visualizations
      switch (this.currentType) {
        case 'fourier':
          this.visualizations.fourier.update(time);
          break;
        case 'fractal':
          this.visualizations.fractal.update(
            time,
            params,
            {
              x: this.renderer.canvas.clientWidth,
              y: this.renderer.canvas.clientHeight,
            }
          );
          break;
      }

      // Timeline update
      this.timeline.update();

      // FPS
      if (this.fpsEl) {
        this.fpsEl.textContent = `${this.renderer.fps} FPS`;
      }
    });
  }
}

// Boot
new App();
