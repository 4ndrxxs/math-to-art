/**
 * Preset gallery — famous mathematical formulas with one-click loading.
 */

export const PRESETS = {
  parametric: [
    {
      name: 'Torus',
      icon: '🍩',
      formulas: { x: '(2+cos(v))*cos(u)', y: '(2+cos(v))*sin(u)', z: 'sin(v)' },
      params: { uMin: 0, uMax: 6.283, vMin: 0, vMax: 6.283, resolution: 80 },
    },
    {
      name: 'Klein Bottle',
      icon: '🧪',
      formulas: {
        x: '(2+cos(u/2)*sin(v)-sin(u/2)*sin(2*v))*cos(u)',
        y: '(2+cos(u/2)*sin(v)-sin(u/2)*sin(2*v))*sin(u)',
        z: 'sin(u/2)*sin(v)+cos(u/2)*sin(2*v)',
      },
      params: { uMin: 0, uMax: 6.283, vMin: 0, vMax: 6.283, resolution: 80 },
    },
    {
      name: 'Mobius Strip',
      icon: '♾️',
      formulas: {
        x: '(1+v/2*cos(u/2))*cos(u)',
        y: '(1+v/2*cos(u/2))*sin(u)',
        z: 'v/2*sin(u/2)',
      },
      params: { uMin: 0, uMax: 6.283, vMin: -1, vMax: 1, resolution: 80 },
    },
    {
      name: 'Seashell',
      icon: '🐚',
      formulas: {
        x: '2*(1-exp(u/(6*pi)))*cos(u)*cos(v/2)^2',
        y: '2*(-1+exp(u/(6*pi)))*sin(u)*cos(v/2)^2',
        z: '1-exp(u/(3*pi))-sin(v)+exp(u/(6*pi))*sin(v)',
      },
      params: { uMin: 0, uMax: 18.85, vMin: 0, vMax: 6.283, resolution: 100 },
    },
    {
      name: 'Heart Surface',
      icon: '❤️',
      formulas: {
        x: 'sin(u)*cos(v)',
        y: '0.8*cos(u)+sin(u)*sin(v)',
        z: 'sin(u)*(1+0.4*sin(20*u))*0.5',
      },
      params: { uMin: 0, uMax: 3.14159, vMin: 0, vMax: 6.283, resolution: 80 },
    },
    {
      name: 'Spring',
      icon: '🌀',
      formulas: {
        x: '(1+0.3*cos(v))*cos(u)',
        y: '(1+0.3*cos(v))*sin(u)',
        z: '0.3*sin(v)+0.5*u',
      },
      params: { uMin: 0, uMax: 18.85, vMin: 0, vMax: 6.283, resolution: 100 },
    },
  ],
  attractor: [
    {
      name: 'Lorenz',
      icon: '🦋',
      formulas: { dx: '10*(y-x)', dy: 'x*(28-z)-y', dz: 'x*y-8/3*z' },
      params: { steps: 30000, dt: 0.005, scale: 0.1 },
    },
    {
      name: 'Rossler',
      icon: '🌪️',
      formulas: { dx: '-(y+z)', dy: 'x+0.2*y', dz: '0.2+z*(x-5.7)' },
      params: { steps: 50000, dt: 0.005, scale: 0.15 },
    },
    {
      name: 'Aizawa',
      icon: '🌊',
      formulas: {
        dx: '(z-0.7)*x-3.5*y',
        dy: '3.5*x+(z-0.7)*y',
        dz: '0.6+0.95*z-z^3/3-(x^2+y^2)*(1+0.25*z)+0.1*z*x^3',
      },
      params: { steps: 50000, dt: 0.002, scale: 1 },
    },
    {
      name: 'Thomas',
      icon: '🔮',
      formulas: {
        dx: 'sin(y)-0.208186*x',
        dy: 'sin(z)-0.208186*y',
        dz: 'sin(x)-0.208186*z',
      },
      params: { steps: 80000, dt: 0.03, scale: 0.5 },
    },
  ],
  polar: [
    {
      name: 'Rose Curve',
      icon: '🌹',
      formulas: { r: 'cos(4*theta)' },
      params: { thetaMax: 6.283, segments: 500 },
    },
    {
      name: 'Spiral',
      icon: '🌀',
      formulas: { r: '0.1*theta' },
      params: { thetaMax: 25, segments: 1000 },
    },
    {
      name: 'Cardioid',
      icon: '💜',
      formulas: { r: '1+cos(theta)' },
      params: { thetaMax: 6.283, segments: 500 },
    },
    {
      name: 'Butterfly',
      icon: '🦋',
      formulas: { r: 'exp(sin(theta))-2*cos(4*theta)+sin((2*theta-pi)/24)^5' },
      params: { thetaMax: 25, segments: 2000 },
    },
  ],
  fourier: [
    {
      name: 'Square Wave',
      icon: '⬜',
      formulas: { terms: '10', fx: 'square' },
      params: { circles: 10, speed: 1, trailLen: 500 },
    },
    {
      name: 'Sawtooth',
      icon: '⚡',
      formulas: { terms: '10', fx: 'sawtooth' },
      params: { circles: 10, speed: 1, trailLen: 500 },
    },
  ],
  fractal: [
    {
      name: 'Mandelbulb',
      icon: '🔵',
      formulas: { power: '8', iterations: '10' },
      params: { power: 8, iterations: 10, bailout: 2, detail: 1 },
    },
    {
      name: 'Julia 3D',
      icon: '🟣',
      formulas: { power: '4', iterations: '8' },
      params: { power: 4, iterations: 8, bailout: 2, detail: 1 },
    },
  ],
};

export class PresetGallery {
  constructor(container) {
    this.container = container;
    this.currentType = 'parametric';
    this.onSelect = null; // callback: (preset) => void
  }

  setType(type) {
    this.currentType = type;
    this._render();
  }

  _render() {
    const presets = PRESETS[this.currentType] || [];
    this.container.innerHTML = '';

    for (const preset of presets) {
      const card = document.createElement('div');
      card.className = 'preset-card';
      card.innerHTML = `
        <span class="preset-icon">${preset.icon}</span>
        <span class="preset-name">${preset.name}</span>
      `;
      card.addEventListener('click', () => {
        // Remove active from all
        this.container.querySelectorAll('.preset-card').forEach((c) => c.classList.remove('active'));
        card.classList.add('active');
        if (this.onSelect) this.onSelect(preset);
      });
      this.container.appendChild(card);
    }
  }
}
