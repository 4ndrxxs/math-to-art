import * as THREE from 'three';
import { compileFormula } from '../parser.js';

/**
 * Polar / Spherical Plot Visualization
 * Renders r(theta) curves in 2D polar or r(theta, phi) in 3D spherical coordinates.
 */
export class PolarPlot {
  constructor() {
    this.line = null;
  }

  /**
   * Generate polar plot.
   * @param {Object} formulas - { r } formula string using 'theta' variable
   * @param {Object} params - { thetaMax, segments, lineWidth, is3D }
   * @param {number} time - animation time
   * @returns {THREE.Object3D}
   */
  generate(formulas, params, time = 0) {
    const fr = compileFormula(formulas.r || '1');
    if (fr.error) return null;

    const {
      thetaMax = Math.PI * 2,
      segments = 500,
      is3D = 0,
    } = params;

    const group = new THREE.Group();

    if (is3D > 0.5) {
      return this._generate3D(fr, params, time, group);
    }

    // 2D polar plot
    const positions = new Float32Array(segments * 3);
    const colors = new Float32Array(segments * 3);

    for (let i = 0; i < segments; i++) {
      const theta = (i / segments) * thetaMax;
      const scope = { theta, t: time, pi: Math.PI, e: Math.E };

      let r;
      try {
        r = fr.evaluate(scope);
      } catch {
        r = 0;
      }

      if (!isFinite(r)) r = 0;

      const x = r * Math.cos(theta);
      const y = r * Math.sin(theta);
      const idx = i * 3;
      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = 0;

      // Color gradient along curve
      const ct = i / segments;
      colors[idx] = ct * 0.66;
      colors[idx + 1] = 0.83 * (1 - ct * 0.5);
      colors[idx + 2] = 1.0;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.LineBasicMaterial({
      vertexColors: true,
      linewidth: 2,
    });

    this.line = new THREE.Line(geometry, material);
    group.add(this.line);

    // Add a faint reference circle
    const refGeom = new THREE.RingGeometry(0.98, 1.02, 64);
    const refMat = new THREE.MeshBasicMaterial({
      color: 0x1e1e32,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.3,
    });
    group.add(new THREE.Mesh(refGeom, refMat));

    return group;
  }

  _generate3D(fr, params, time, group) {
    const { thetaMax = Math.PI * 2, segments = 500 } = params;
    const res = Math.round(Math.sqrt(segments));

    const positions = [];
    const colors = [];
    const indices = [];

    for (let i = 0; i <= res; i++) {
      for (let j = 0; j <= res; j++) {
        const theta = (i / res) * Math.PI;
        const phi = (j / res) * thetaMax;
        const scope = { theta, phi, t: time, pi: Math.PI, e: Math.E };

        let r;
        try {
          r = fr.evaluate(scope);
        } catch {
          r = 0;
        }
        if (!isFinite(r)) r = 0;

        const x = r * Math.sin(theta) * Math.cos(phi);
        const y = r * Math.sin(theta) * Math.sin(phi);
        const z = r * Math.cos(theta);
        positions.push(x, y, z);

        const ct = i / res;
        colors.push(ct * 0.66, 0.83 * (1 - ct * 0.5), 1.0);
      }
    }

    for (let i = 0; i < res; i++) {
      for (let j = 0; j < res; j++) {
        const a = i * (res + 1) + j;
        const b = a + 1;
        const c = (i + 1) * (res + 1) + j;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const material = new THREE.MeshPhongMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      shininess: 60,
      transparent: true,
      opacity: 0.9,
    });

    group.add(new THREE.Mesh(geometry, material));
    return group;
  }

  dispose() {
    if (this.line) {
      this.line.geometry.dispose();
      this.line.material.dispose();
    }
  }
}
