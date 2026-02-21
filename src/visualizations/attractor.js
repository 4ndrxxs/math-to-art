import * as THREE from 'three';
import { compileFormula } from '../parser.js';

/**
 * Strange Attractor Visualization
 * Solves a system of ODEs using Euler method and renders the trajectory
 * as a gradient-colored line with particle trail effect.
 */
export class StrangeAttractor {
  constructor() {
    this.line = null;
    this.points = null;
  }

  /**
   * Generate attractor trajectory.
   * @param {Object} formulas - { dx, dy, dz } derivative formula strings
   * @param {Object} params - { steps, dt, scale, trail }
   * @returns {THREE.Object3D}
   */
  generate(formulas, params) {
    const fdx = compileFormula(formulas.dx || '0');
    const fdy = compileFormula(formulas.dy || '0');
    const fdz = compileFormula(formulas.dz || '0');

    if (fdx.error || fdy.error || fdz.error) return null;

    const {
      steps = 30000,
      dt = 0.005,
      scale = 0.1,
    } = params;

    // Integrate ODE using Euler method
    let x = 0.1, y = 0.1, z = 0.1;
    const positions = new Float32Array(steps * 3);
    const colors = new Float32Array(steps * 3);

    for (let i = 0; i < steps; i++) {
      const scope = { x, y, z, t: i * dt };

      let dx, dy, dz;
      try {
        dx = fdx.evaluate(scope);
        dy = fdy.evaluate(scope);
        dz = fdz.evaluate(scope);
      } catch {
        dx = dy = dz = 0;
      }

      x += dx * dt;
      y += dy * dt;
      z += dz * dt;

      // Clamp
      if (!isFinite(x)) x = 0;
      if (!isFinite(y)) y = 0;
      if (!isFinite(z)) z = 0;

      const idx = i * 3;
      positions[idx] = x * scale;
      positions[idx + 1] = y * scale;
      positions[idx + 2] = z * scale;

      // Gradient color: cyan → purple → pink along trajectory
      const t = i / steps;
      colors[idx] = t * 1.0;                     // R: 0 → 1
      colors[idx + 1] = 0.83 * (1 - t * 0.7);   // G: 0.83 → 0.25
      colors[idx + 2] = 1.0 - t * 0.2;           // B: 1 → 0.8
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      linewidth: 1,
    });

    const group = new THREE.Group();

    // Main line
    this.line = new THREE.Line(geometry, material);
    group.add(this.line);

    // Add point cloud for glow effect
    const pointMaterial = new THREE.PointsMaterial({
      vertexColors: true,
      size: 0.02,
      transparent: true,
      opacity: 0.3,
      sizeAttenuation: true,
    });

    // Use subset of points for performance
    const subsetSize = Math.min(steps, 10000);
    const subPositions = new Float32Array(subsetSize * 3);
    const subColors = new Float32Array(subsetSize * 3);
    const stride = Math.floor(steps / subsetSize);

    for (let i = 0; i < subsetSize; i++) {
      const src = i * stride * 3;
      const dst = i * 3;
      subPositions[dst] = positions[src];
      subPositions[dst + 1] = positions[src + 1];
      subPositions[dst + 2] = positions[src + 2];
      subColors[dst] = colors[src];
      subColors[dst + 1] = colors[src + 1];
      subColors[dst + 2] = colors[src + 2];
    }

    const pointGeometry = new THREE.BufferGeometry();
    pointGeometry.setAttribute('position', new THREE.BufferAttribute(subPositions, 3));
    pointGeometry.setAttribute('color', new THREE.BufferAttribute(subColors, 3));

    this.points = new THREE.Points(pointGeometry, pointMaterial);
    group.add(this.points);

    // Center the attractor
    geometry.computeBoundingSphere();
    const center = geometry.boundingSphere.center;
    group.position.set(-center.x, -center.y, -center.z);

    return group;
  }

  dispose() {
    if (this.line) {
      this.line.geometry.dispose();
      this.line.material.dispose();
    }
    if (this.points) {
      this.points.geometry.dispose();
      this.points.material.dispose();
    }
  }
}
