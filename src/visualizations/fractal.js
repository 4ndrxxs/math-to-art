import * as THREE from 'three';

/**
 * 3D Fractal (Mandelbulb) via Raymarching Shader
 * Uses a fullscreen quad with a fragment shader that raymarchs a Mandelbulb.
 */

const vertexShader = /* glsl */ `
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uPower;
  uniform int uIterations;
  uniform float uBailout;
  uniform float uDetail;
  uniform vec3 uCameraPos;
  uniform mat4 uCameraMatrix;

  #define MAX_STEPS 100
  #define MAX_DIST 20.0
  #define EPSILON 0.001

  // Mandelbulb distance estimator
  float mandelbulbDE(vec3 pos) {
    vec3 z = pos;
    float dr = 1.0;
    float r = 0.0;
    float power = uPower;

    for (int i = 0; i < 20; i++) {
      if (i >= uIterations) break;
      r = length(z);
      if (r > uBailout + 2.0) break;

      // Convert to polar
      float theta = acos(z.z / r);
      float phi = atan(z.y, z.x);
      dr = pow(r, power - 1.0) * power * dr + 1.0;

      // Scale and rotate
      float zr = pow(r, power);
      theta = theta * power;
      phi = phi * power;

      // Convert back to cartesian
      z = zr * vec3(
        sin(theta) * cos(phi),
        sin(theta) * sin(phi),
        cos(theta)
      );
      z += pos;
    }

    return 0.5 * log(r) * r / dr;
  }

  // Raymarching
  float raymarch(vec3 ro, vec3 rd) {
    float t = 0.0;
    for (int i = 0; i < MAX_STEPS; i++) {
      vec3 p = ro + rd * t;
      float d = mandelbulbDE(p) * uDetail;
      if (d < EPSILON) return t;
      if (t > MAX_DIST) break;
      t += d;
    }
    return -1.0;
  }

  // Normal estimation via gradient
  vec3 estimateNormal(vec3 p) {
    float e = EPSILON;
    return normalize(vec3(
      mandelbulbDE(p + vec3(e,0,0)) - mandelbulbDE(p - vec3(e,0,0)),
      mandelbulbDE(p + vec3(0,e,0)) - mandelbulbDE(p - vec3(0,e,0)),
      mandelbulbDE(p + vec3(0,0,e)) - mandelbulbDE(p - vec3(0,0,e))
    ));
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / min(uResolution.x, uResolution.y);

    // Camera setup
    vec3 ro = uCameraPos;
    vec3 forward = normalize(-ro);
    vec3 right = normalize(cross(vec3(0,1,0), forward));
    vec3 up = cross(forward, right);
    vec3 rd = normalize(forward + uv.x * right + uv.y * up);

    // Raymarch
    float t = raymarch(ro, rd);

    vec3 color = vec3(0.04, 0.04, 0.06); // background

    if (t > 0.0) {
      vec3 p = ro + rd * t;
      vec3 n = estimateNormal(p);

      // Lighting
      vec3 lightDir = normalize(vec3(1.0, 1.0, 0.5));
      float diff = max(dot(n, lightDir), 0.0);
      float spec = pow(max(dot(reflect(-lightDir, n), -rd), 0.0), 32.0);

      // Gradient coloring based on position
      float posColor = length(p) * 0.8;
      vec3 col1 = vec3(0.0, 0.83, 1.0);   // cyan
      vec3 col2 = vec3(0.66, 0.33, 0.97);  // purple
      vec3 col3 = vec3(1.0, 0.24, 0.67);   // pink

      vec3 baseColor = mix(col1, col2, clamp(posColor, 0.0, 1.0));
      baseColor = mix(baseColor, col3, clamp(posColor - 1.0, 0.0, 1.0));

      color = baseColor * (0.15 + 0.7 * diff) + vec3(1.0) * spec * 0.3;

      // Ambient occlusion approximation
      float ao = 1.0 - float(t) / MAX_DIST;
      color *= ao;
    }

    // Gamma correction
    color = pow(color, vec3(1.0 / 2.2));
    gl_FragColor = vec4(color, 1.0);
  }
`;

export class Fractal3D {
  constructor() {
    this.mesh = null;
    this.material = null;
    this.cameraAngle = 0;
  }

  /**
   * Generate the fullscreen raymarching quad.
   * @param {Object} formulas - { power, iterations }
   * @param {Object} params - { power, iterations, bailout, detail }
   * @returns {THREE.Object3D}
   */
  generate(formulas, params) {
    const geometry = new THREE.PlaneGeometry(2, 2);

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uResolution: { value: new THREE.Vector2(800, 600) },
        uTime: { value: 0 },
        uPower: { value: params.power || 8 },
        uIterations: { value: Math.round(params.iterations || 10) },
        uBailout: { value: params.bailout || 2 },
        uDetail: { value: params.detail || 1 },
        uCameraPos: { value: new THREE.Vector3(0, 0, 3) },
        uCameraMatrix: { value: new THREE.Matrix4() },
      },
      depthWrite: false,
      depthTest: false,
    });

    this.mesh = new THREE.Mesh(geometry, this.material);
    this.mesh.frustumCulled = false;

    // Wrap in a special group that signals "override camera"
    const group = new THREE.Group();
    group.userData.isFullscreenShader = true;
    group.add(this.mesh);

    return group;
  }

  /**
   * Update uniforms each frame.
   */
  update(time, params, resolution) {
    if (!this.material) return;

    this.material.uniforms.uTime.value = time;
    this.material.uniforms.uResolution.value.set(resolution.x, resolution.y);

    if (params) {
      this.material.uniforms.uPower.value = params.power || 8;
      this.material.uniforms.uIterations.value = Math.round(params.iterations || 10);
      this.material.uniforms.uBailout.value = params.bailout || 2;
      this.material.uniforms.uDetail.value = params.detail || 1;
    }

    // Orbit camera around fractal
    this.cameraAngle = time * 0.2;
    const dist = 3;
    const camX = Math.sin(this.cameraAngle) * dist;
    const camZ = Math.cos(this.cameraAngle) * dist;
    const camY = Math.sin(time * 0.1) * 0.5;
    this.material.uniforms.uCameraPos.value.set(camX, camY, camZ);
  }

  dispose() {
    if (this.mesh) {
      this.mesh.geometry.dispose();
      this.material?.dispose();
    }
  }
}
