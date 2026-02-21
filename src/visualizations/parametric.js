import * as THREE from 'three';
import { compileFormula } from '../parser.js';

/**
 * Parametric Surface Generator
 * Takes x(u,v), y(u,v), z(u,v) formulas and builds a 3D mesh.
 */
export class ParametricSurface {
  constructor() {
    this.mesh = null;
    this.material = null;
  }

  /**
   * Generate the surface mesh from formulas and parameters.
   * @param {Object} formulas - { x, y, z } formula strings
   * @param {Object} params - { uMin, uMax, vMin, vMax, resolution, wireframe }
   * @param {number} time - current animation time
   * @returns {THREE.Object3D}
   */
  generate(formulas, params, time = 0) {
    const fx = compileFormula(formulas.x || '0');
    const fy = compileFormula(formulas.y || '0');
    const fz = compileFormula(formulas.z || '0');

    if (fx.error || fy.error || fz.error) return null;

    const {
      uMin = 0,
      uMax = Math.PI * 2,
      vMin = 0,
      vMax = Math.PI * 2,
      resolution = 80,
      wireframe = 0,
    } = params;

    const res = Math.round(resolution);
    const uRange = uMax - uMin;
    const vRange = vMax - vMin;

    const geometry = new THREE.BufferGeometry();
    const vertices = [];
    const normals = [];
    const colors = [];
    const indices = [];

    // Generate vertex grid
    for (let i = 0; i <= res; i++) {
      for (let j = 0; j <= res; j++) {
        const u = uMin + (i / res) * uRange;
        const v = vMin + (j / res) * vRange;

        const scope = { u, v, t: time, pi: Math.PI, e: Math.E };

        let x, y, z;
        try {
          x = fx.evaluate(scope);
          y = fy.evaluate(scope);
          z = fz.evaluate(scope);
        } catch {
          x = y = z = 0;
        }

        // Clamp to avoid NaN/Infinity
        x = isFinite(x) ? x : 0;
        y = isFinite(y) ? y : 0;
        z = isFinite(z) ? z : 0;

        vertices.push(x, y, z);

        // Color based on position — gradient from cyan to purple to pink
        const t1 = i / res;
        const t2 = j / res;
        const r = 0.0 + t1 * 0.66 + t2 * 0.34;
        const g = 0.83 * (1 - t1 * 0.5);
        const b = 1.0 - t2 * 0.3;
        colors.push(r, g, b);
      }
    }

    // Generate indices for triangles
    for (let i = 0; i < res; i++) {
      for (let j = 0; j < res; j++) {
        const a = i * (res + 1) + j;
        const b = a + 1;
        const c = (i + 1) * (res + 1) + j;
        const d = c + 1;

        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    this.material = new THREE.MeshPhongMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      wireframe: wireframe > 0.5,
      shininess: 60,
      transparent: true,
      opacity: 0.92,
    });

    this.mesh = new THREE.Mesh(geometry, this.material);
    return this.mesh;
  }

  /** Update existing mesh for animation (regenerate geometry) */
  update(formulas, params, time) {
    // For animation, we regenerate; Three.js handles disposal
    return this.generate(formulas, params, time);
  }

  dispose() {
    if (this.mesh) {
      this.mesh.geometry.dispose();
      this.material?.dispose();
    }
  }
}
