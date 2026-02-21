# ∿ math→art

**Transform mathematical formulas into stunning real-time 3D art & animations.**

Type a formula. Watch it come alive in 3D.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2F4ndrxxs%2Fmath-to-art)

---

## Features

**5 Visualization Engines:**

| Type | Description | Example |
|------|-------------|---------|
| **Parametric Surface** | x(u,v), y(u,v), z(u,v) → 3D mesh | Torus, Klein Bottle, Mobius Strip |
| **Strange Attractor** | ODE system → particle trajectory | Lorenz, Rossler, Aizawa |
| **Polar Plot** | r(θ) → 2D/3D curves | Rose Curve, Butterfly, Cardioid |
| **Fourier Series** | Epicycle animation | Square Wave, Sawtooth |
| **3D Fractal** | Raymarched Mandelbulb | Power 2-16 fractals |

**Plus:**
- Real-time KaTeX formula preview
- Interactive parameter sliders
- Preset gallery with famous formulas
- OrbitControls (drag to rotate, scroll to zoom)
- Screenshot (PNG) & video recording (WebM)
- Animation timeline with speed control
- Dark theme with gradient accents

## Quick Start

```bash
git clone https://github.com/4ndrxxs/math-to-art.git
cd math-to-art
npm install
npm run dev
```

Open `http://localhost:3000` and start creating.

## Formula Examples

### Parametric Surfaces

```
# Torus
x = (2+cos(v))*cos(u)
y = (2+cos(v))*sin(u)
z = sin(v)

# Klein Bottle
x = (2+cos(u/2)*sin(v)-sin(u/2)*sin(2*v))*cos(u)
y = (2+cos(u/2)*sin(v)-sin(u/2)*sin(2*v))*sin(u)
z = sin(u/2)*sin(v)+cos(u/2)*sin(2*v)
```

### Strange Attractors

```
# Lorenz Attractor
dx = 10*(y-x)
dy = x*(28-z)-y
dz = x*y-8/3*z

# Aizawa Attractor
dx = (z-0.7)*x-3.5*y
dy = 3.5*x+(z-0.7)*y
dz = 0.6+0.95*z-z^3/3-(x^2+y^2)*(1+0.25*z)+0.1*z*x^3
```

### Polar Curves

```
# Rose Curve
r = cos(4*theta)

# Butterfly Curve
r = exp(sin(theta))-2*cos(4*theta)+sin((2*theta-pi)/24)^5
```

## Tech Stack

- **Three.js** — 3D rendering, OrbitControls, shader materials
- **math.js** — Formula parsing, AST walking, compiled evaluation
- **KaTeX** — LaTeX math rendering
- **Vite** — Build tool & dev server
- **Vanilla JS** — No framework overhead

## Project Structure

```
src/
├── main.js                 # App orchestrator
├── parser.js               # math.js formula parsing & compilation
├── renderer.js             # Three.js scene, camera, lights, controls
├── visualizations/
│   ├── parametric.js       # Parametric surface mesh generation
│   ├── attractor.js        # ODE solver + gradient trail
│   ├── polar.js            # Polar/spherical coordinate plots
│   ├── fourier.js          # Epicycle animation
│   └── fractal.js          # Mandelbulb raymarching shader
├── ui/
│   ├── input-panel.js      # Formula inputs + KaTeX preview
│   ├── sliders.js          # Dynamic parameter sliders
│   ├── presets.js          # Preset gallery data & UI
│   └── timeline.js         # Animation playback controls
├── export/
│   ├── screenshot.js       # PNG capture
│   └── gif.js              # WebM video recording
└── styles/
    └── main.css            # Dark theme + gradient accents
```

## Deploy

### Vercel (recommended)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2F4ndrxxs%2Fmath-to-art)

### GitHub Pages
```bash
npm run build
# Push the dist/ folder to gh-pages branch
```

### Manual
```bash
npm run build
# Serve the dist/ directory with any static file server
npx serve dist
```

## Contributing

Contributions are welcome! Some ideas:

- Add new presets (famous surfaces, attractors, curves)
- Implement new visualization types (vector fields, flow lines)
- Improve the fractal shader (add Julia sets, more coloring algorithms)
- Add more export formats (SVG, OBJ mesh export)
- Mobile UI improvements

## License

MIT
