/**
 * Dynamic parameter slider generation.
 * Each visualization type defines its own slider configs.
 */

const SLIDER_CONFIGS = {
  parametric: [
    { key: 'uMin', label: 'u min', min: -10, max: 0, step: 0.1, value: 0 },
    { key: 'uMax', label: 'u max', min: 0.1, max: 20, step: 0.1, value: 6.283 },
    { key: 'vMin', label: 'v min', min: -10, max: 0, step: 0.1, value: 0 },
    { key: 'vMax', label: 'v max', min: 0.1, max: 20, step: 0.1, value: 6.283 },
    { key: 'resolution', label: 'resolution', min: 10, max: 200, step: 1, value: 80 },
    { key: 'wireframe', label: 'wireframe', min: 0, max: 1, step: 1, value: 0 },
  ],
  attractor: [
    { key: 'steps', label: 'steps', min: 1000, max: 100000, step: 1000, value: 30000 },
    { key: 'dt', label: 'dt', min: 0.0001, max: 0.02, step: 0.0001, value: 0.005 },
    { key: 'scale', label: 'scale', min: 0.01, max: 0.5, step: 0.01, value: 0.1 },
    { key: 'trail', label: 'trail fade', min: 0, max: 1, step: 0.01, value: 0.5 },
  ],
  polar: [
    { key: 'thetaMax', label: 'theta max', min: 1, max: 50, step: 0.1, value: 6.283 },
    { key: 'segments', label: 'segments', min: 50, max: 2000, step: 10, value: 500 },
    { key: 'lineWidth', label: 'line width', min: 1, max: 10, step: 0.5, value: 2 },
    { key: 'is3D', label: '3D sphere', min: 0, max: 1, step: 1, value: 0 },
  ],
  fourier: [
    { key: 'circles', label: 'circles', min: 1, max: 50, step: 1, value: 5 },
    { key: 'speed', label: 'speed', min: 0.1, max: 5, step: 0.1, value: 1 },
    { key: 'trailLen', label: 'trail length', min: 100, max: 2000, step: 50, value: 500 },
  ],
  fractal: [
    { key: 'power', label: 'power', min: 2, max: 16, step: 0.1, value: 8 },
    { key: 'iterations', label: 'iterations', min: 2, max: 20, step: 1, value: 8 },
    { key: 'bailout', label: 'bailout', min: 1, max: 10, step: 0.1, value: 2 },
    { key: 'detail', label: 'detail', min: 0.5, max: 2, step: 0.1, value: 1 },
  ],
};

export class Sliders {
  constructor(container) {
    this.container = container;
    this.currentType = 'parametric';
    this.values = {};
    this.onChange = null; // callback: (values) => void
  }

  /** Set visualization type and rebuild sliders */
  setType(type) {
    this.currentType = type;
    const config = SLIDER_CONFIGS[type] || [];
    this.values = {};
    for (const s of config) {
      this.values[s.key] = s.value;
    }
    this._render();
  }

  /** Set values programmatically */
  setValues(values) {
    Object.assign(this.values, values);
    this._render();
  }

  /** Get current parameter values */
  getValues() {
    return { ...this.values };
  }

  _render() {
    const config = SLIDER_CONFIGS[this.currentType] || [];
    this.container.innerHTML = '';

    for (const s of config) {
      const row = document.createElement('div');
      row.className = 'slider-row';

      const label = document.createElement('span');
      label.className = 'slider-label';
      label.textContent = s.label;

      const input = document.createElement('input');
      input.className = 'slider-input';
      input.type = 'range';
      input.min = s.min;
      input.max = s.max;
      input.step = s.step;
      input.value = this.values[s.key] ?? s.value;

      const valueDisplay = document.createElement('span');
      valueDisplay.className = 'slider-value';
      valueDisplay.textContent = this._formatValue(input.value, s);

      input.addEventListener('input', () => {
        this.values[s.key] = parseFloat(input.value);
        valueDisplay.textContent = this._formatValue(input.value, s);
        if (this.onChange) this.onChange(this.getValues());
      });

      row.appendChild(label);
      row.appendChild(input);
      row.appendChild(valueDisplay);
      this.container.appendChild(row);
    }
  }

  _formatValue(val, config) {
    const num = parseFloat(val);
    if (config.step >= 1) return Math.round(num).toString();
    if (config.step >= 0.1) return num.toFixed(1);
    if (config.step >= 0.01) return num.toFixed(2);
    return num.toFixed(4);
  }
}
