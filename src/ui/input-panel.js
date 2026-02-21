import katex from 'katex';
import { toLatex, validateFormula } from '../parser.js';

/**
 * Manages formula input fields and KaTeX live preview.
 * Different visualization types need different input configurations.
 */

const INPUT_CONFIGS = {
  parametric: [
    { label: 'x =', key: 'x', placeholder: '(2+cos(v))*cos(u)' },
    { label: 'y =', key: 'y', placeholder: '(2+cos(v))*sin(u)' },
    { label: 'z =', key: 'z', placeholder: 'sin(v)' },
  ],
  attractor: [
    { label: 'dx =', key: 'dx', placeholder: '10*(y-x)' },
    { label: 'dy =', key: 'dy', placeholder: 'x*(28-z)-y' },
    { label: 'dz =', key: 'dz', placeholder: 'x*y-8/3*z' },
  ],
  polar: [
    { label: 'r =', key: 'r', placeholder: 'cos(4*theta)' },
  ],
  fourier: [
    { label: 'n =', key: 'terms', placeholder: '5', type: 'number' },
    { label: 'f(x) =', key: 'fx', placeholder: 'square' },
  ],
  fractal: [
    { label: 'power', key: 'power', placeholder: '8', type: 'number' },
    { label: 'iter', key: 'iterations', placeholder: '10', type: 'number' },
  ],
};

export class InputPanel {
  constructor(container, katexContainer) {
    this.container = container;
    this.katexContainer = katexContainer;
    this.currentType = 'parametric';
    this.values = {};
    this.onChange = null; // callback: (values) => void
    this.debounceTimer = null;
  }

  /** Set visualization type and rebuild inputs */
  setType(type) {
    this.currentType = type;
    this.values = {};
    this._render();
  }

  /** Set values programmatically (e.g. from presets) */
  setValues(values) {
    this.values = { ...values };
    this._render();
    this._updatePreview();
    this._notifyChange();
  }

  /** Get current formula values */
  getValues() {
    return { ...this.values };
  }

  _render() {
    const config = INPUT_CONFIGS[this.currentType] || [];
    this.container.innerHTML = '';

    for (const field of config) {
      const row = document.createElement('div');
      row.className = 'formula-row';

      const label = document.createElement('span');
      label.className = 'formula-label';
      label.textContent = field.label;

      const input = document.createElement('input');
      input.className = 'formula-input';
      input.type = field.type || 'text';
      input.placeholder = field.placeholder;
      input.value = this.values[field.key] || '';
      input.spellcheck = false;
      input.autocomplete = 'off';

      input.addEventListener('input', () => {
        this.values[field.key] = input.value;
        const error = validateFormula(input.value);
        input.classList.toggle('error', !!error);
        this._updatePreview();
        this._debouncedChange();
      });

      row.appendChild(label);
      row.appendChild(input);
      this.container.appendChild(row);
    }

    this._updatePreview();
  }

  _updatePreview() {
    const config = INPUT_CONFIGS[this.currentType] || [];
    const parts = [];

    for (const field of config) {
      const val = this.values[field.key];
      if (val && field.type !== 'number') {
        const latex = toLatex(val);
        parts.push(`${field.label}\\;${latex}`);
      }
    }

    const fullLatex = parts.join(',\\quad ');

    try {
      if (fullLatex) {
        katex.render(fullLatex, this.katexContainer, {
          throwOnError: false,
          displayMode: true,
        });
      } else {
        this.katexContainer.innerHTML =
          '<span style="color:var(--text-dim);font-size:11px">Enter a formula above</span>';
      }
    } catch {
      this.katexContainer.innerHTML =
        '<span style="color:var(--text-dim);font-size:11px">...</span>';
    }
  }

  _debouncedChange() {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => this._notifyChange(), 300);
  }

  _notifyChange() {
    if (this.onChange) {
      this.onChange(this.getValues());
    }
  }
}
