import * as THREE from 'three';

/**
 * Fourier Series Epicycle Visualization
 * Shows how a function can be decomposed into rotating circles (epicycles).
 * The tip of the last circle traces the approximated waveform.
 */

// Compute Fourier coefficients for built-in waveforms
function getCoefficients(type, n) {
  const coeffs = [];
  for (let k = 0; k < n; k++) {
    const freq = 2 * k + 1; // odd harmonics for square/triangle
    switch (type) {
      case 'square':
        coeffs.push({ freq, amp: 4 / (Math.PI * freq), phase: 0 });
        break;
      case 'sawtooth':
        coeffs.push({ freq: k + 1, amp: 2 * Math.pow(-1, k) / (Math.PI * (k + 1)), phase: 0 });
        break;
      case 'triangle':
        if (k % 2 === 0) {
          coeffs.push({ freq, amp: 8 / (Math.PI * Math.PI * freq * freq) * Math.pow(-1, k), phase: 0 });
        }
        break;
      default: // square wave as default
        coeffs.push({ freq, amp: 4 / (Math.PI * freq), phase: 0 });
    }
  }
  return coeffs.filter((c) => c.amp !== 0);
}

export class FourierSeries {
  constructor() {
    this.group = null;
    this.trail = [];
    this.maxTrailLen = 500;
    this.trailLine = null;
    this.circles = [];
    this.arms = [];
  }

  /**
   * Generate the epicycle visualization.
   * @param {Object} formulas - { terms, fx }
   * @param {Object} params - { circles, speed, trailLen }
   * @returns {THREE.Object3D}
   */
  generate(formulas, params) {
    const numCircles = params.circles || parseInt(formulas.terms) || 5;
    const waveType = formulas.fx || 'square';
    this.maxTrailLen = params.trailLen || 500;
    this.trail = [];

    const coeffs = getCoefficients(waveType, numCircles);

    this.group = new THREE.Group();
    this.circles = [];
    this.arms = [];

    // Create circle outlines and arm lines
    for (let i = 0; i < coeffs.length; i++) {
      const { amp } = coeffs[i];

      // Circle outline
      const circleGeom = new THREE.BufferGeometry();
      const circleVerts = [];
      const circleSegs = 64;
      for (let j = 0; j <= circleSegs; j++) {
        const a = (j / circleSegs) * Math.PI * 2;
        circleVerts.push(Math.cos(a) * amp, Math.sin(a) * amp, 0);
      }
      circleGeom.setAttribute('position', new THREE.Float32BufferAttribute(circleVerts, 3));
      const circleMat = new THREE.LineBasicMaterial({
        color: 0x1e1e32,
        transparent: true,
        opacity: 0.4,
      });
      const circle = new THREE.Line(circleGeom, circleMat);
      this.circles.push(circle);
      this.group.add(circle);

      // Arm line (from center to rim)
      const armGeom = new THREE.BufferGeometry();
      armGeom.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
      const armMat = new THREE.LineBasicMaterial({
        color: 0x00D4FF,
        transparent: true,
        opacity: 0.6 - i * 0.05,
      });
      const arm = new THREE.LineSegments(armGeom, armMat);
      this.arms.push(arm);
      this.group.add(arm);
    }

    // Trail line
    const trailGeom = new THREE.BufferGeometry();
    const trailMat = new THREE.LineBasicMaterial({
      color: 0xFF3CAC,
      linewidth: 2,
    });
    this.trailLine = new THREE.Line(trailGeom, trailMat);
    this.group.add(this.trailLine);

    // Tip dot
    const dotGeom = new THREE.SphereGeometry(0.03, 8, 8);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0xFF3CAC });
    this.dot = new THREE.Mesh(dotGeom, dotMat);
    this.group.add(this.dot);

    // Store coefficients for animation
    this.coeffs = coeffs;

    return this.group;
  }

  /**
   * Update epicycles for current time.
   * @param {number} time
   */
  update(time) {
    if (!this.coeffs || !this.group) return;

    let cx = 0, cy = 0;

    for (let i = 0; i < this.coeffs.length; i++) {
      const { freq, amp, phase } = this.coeffs[i];
      const angle = freq * time + phase;

      // Position this circle at current accumulated center
      if (this.circles[i]) {
        this.circles[i].position.set(cx, cy, 0);
      }

      // Arm endpoint
      const nx = cx + Math.cos(angle) * amp;
      const ny = cy + Math.sin(angle) * amp;

      if (this.arms[i]) {
        const armPos = this.arms[i].geometry.attributes.position;
        armPos.array[0] = cx;
        armPos.array[1] = cy;
        armPos.array[3] = nx;
        armPos.array[4] = ny;
        armPos.needsUpdate = true;
      }

      cx = nx;
      cy = ny;
    }

    // Update dot
    if (this.dot) {
      this.dot.position.set(cx, cy, 0);
    }

    // Trail
    this.trail.push(cx, cy, 0);
    while (this.trail.length > this.maxTrailLen * 3) {
      this.trail.shift();
      this.trail.shift();
      this.trail.shift();
    }

    if (this.trailLine && this.trail.length >= 6) {
      const trailGeom = new THREE.BufferGeometry();
      trailGeom.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(this.trail, 3)
      );
      this.trailLine.geometry.dispose();
      this.trailLine.geometry = trailGeom;
    }
  }

  dispose() {
    this.circles = [];
    this.arms = [];
    this.trail = [];
  }
}
