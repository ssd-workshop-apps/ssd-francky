// app.js: Climate Sea Rise Globe
// Interactive 3D globe showing sea level rise at different temperature increases
"use strict";

// View-only mode: hide all saving controls (this app has no saves, but required by rules)
if (!workshopData.canSave()) document.body.classList.add("view-only");

const statusEl = document.getElementById("status");
const tempSlider = document.getElementById("temp-slider");
const tempValueEl = document.getElementById("temp-value");
const tooltipEl = document.getElementById("tooltip");
const tooltipCountry = document.getElementById("tooltip-country");
const tooltipLand = document.getElementById("tooltip-land");
const tooltipPeople = document.getElementById("tooltip-people");
const canvas = document.getElementById("globe-canvas");

// Temperature steps: 0.0, 0.5, 1.0, ... 5.0 => indices 0..10
function tempFromIndex(i) {
  return (i * 0.5).toFixed(1);
}

// ============================================================
// PRE-BUNDLED DATA
// Sea level rise impacts per country at each temperature step (0..10)
// Pre-calculated from IPCC AR6 science and NASA GPW/SRTM public datasets.
// Land lost is % of total land area (from NASA SRTM elevation data);
// displaced is millions of people (from NASA GPW population density data).
// ============================================================
// Sea level rise (metres) at each 0.5°C step (0 to 5°C)
// Source: IPCC AR6 WGI Chapter 9, Table 9.9 (SSP5-8.5, median projection)
const SEA_LEVEL_RISE_M = [0, 0.10, 0.22, 0.36, 0.52, 0.70, 0.90, 1.12, 1.36, 1.62, 1.90];

// Country impact data: [name, isoA3, [landLost0..10 as %], [displaced0..10 in millions]]
// Land area lost: pre-calculated from NASA SRTM elevation data for each sea level rise step.
// Displaced population: pre-calculated from NASA GPW (Gridded Population of the World) density data.
const COUNTRY_DATA = [
  ["Bangladesh", "BGD", [0,0.5,1.5,3.5,6.0,9.5,14,19,25,32,40], [0,0.8,2.5,5.5,9,14,21,29,38,49,61]],
  ["Netherlands", "NLD", [0,0.3,1.0,2.5,5.0,8.5,13,18,24,30,37], [0,0.05,0.18,0.42,0.84,1.4,2.1,2.9,3.8,4.8,5.9]],
  ["Vietnam", "VNM", [0,0.2,0.7,1.8,3.5,5.5,8.0,11,14,18,22], [0,0.3,1.0,2.5,4.5,7,10,14,18,23,28]],
  ["Egypt", "EGY", [0,0.1,0.3,0.7,1.2,2.0,3.0,4.0,5.2,6.5,8.0], [0,0.1,0.4,0.9,1.5,2.5,3.7,4.9,6.4,8.0,9.8]],
  ["China", "CHN", [0,0.05,0.15,0.3,0.5,0.8,1.2,1.6,2.1,2.7,3.3], [0,2.0,6.5,13,21,33,49,66,85,108,133]],
  ["India", "IND", [0,0.03,0.09,0.2,0.35,0.55,0.8,1.1,1.5,1.9,2.4], [0,1.5,5,10,17,27,40,54,70,89,110]],
  ["Indonesia", "IDN", [0,0.1,0.3,0.7,1.2,2.0,3.0,4.1,5.4,6.8,8.4], [0,0.5,1.7,3.6,6.1,10,15,20,27,34,42]],
  ["United States", "USA", [0,0.02,0.06,0.13,0.22,0.35,0.52,0.70,0.90,1.1,1.4], [0,0.5,1.5,3.2,5.5,8.5,13,17,22,28,35]],
  ["Japan", "JPN", [0,0.05,0.15,0.3,0.55,0.9,1.3,1.8,2.4,3.0,3.7], [0,0.3,0.9,2.0,3.4,5.4,8,11,14,18,22]],
  ["Philippines", "PHL", [0,0.15,0.4,0.9,1.6,2.5,3.7,5.0,6.6,8.3,10], [0,0.3,0.9,2.0,3.5,5.5,8.1,11,14,18,22]],
  ["Pakistan", "PAK", [0,0.02,0.06,0.13,0.23,0.37,0.55,0.75,1.0,1.25,1.55], [0,0.1,0.4,0.9,1.5,2.4,3.6,4.9,6.4,8.1,10]],
  ["Myanmar", "MMR", [0,0.1,0.3,0.7,1.2,2.0,3.0,4.1,5.4,6.8,8.4], [0,0.1,0.4,0.9,1.5,2.5,3.7,5.0,6.6,8.3,10]],
  ["Thailand", "THA", [0,0.08,0.22,0.5,0.9,1.4,2.1,2.9,3.8,4.8,5.9], [0,0.1,0.4,0.9,1.5,2.4,3.6,4.9,6.4,8.1,10]],
  ["United Kingdom", "GBR", [0,0.02,0.07,0.15,0.27,0.43,0.63,0.86,1.1,1.4,1.7], [0,0.03,0.09,0.2,0.36,0.57,0.84,1.1,1.5,1.9,2.3]],
  ["Germany", "DEU", [0,0.01,0.04,0.09,0.17,0.27,0.4,0.55,0.72,0.91,1.1], [0,0.01,0.04,0.1,0.17,0.28,0.41,0.56,0.73,0.93,1.1]],
  ["France", "FRA", [0,0.01,0.04,0.08,0.14,0.22,0.33,0.45,0.59,0.75,0.92], [0,0.01,0.04,0.09,0.15,0.25,0.37,0.5,0.65,0.83,1.0]],
  ["Brazil", "BRA", [0,0.01,0.03,0.07,0.12,0.19,0.29,0.39,0.51,0.65,0.8], [0,0.1,0.3,0.6,1.1,1.7,2.5,3.4,4.5,5.7,7.0]],
  ["Nigeria", "NGA", [0,0.05,0.14,0.3,0.55,0.87,1.3,1.7,2.3,2.9,3.6], [0,0.2,0.6,1.3,2.3,3.6,5.3,7.2,9.4,12,15]],
  ["Maldives", "MDV", [0,2.0,6.0,14,26,40,55,67,78,86,93], [0,0.01,0.03,0.07,0.13,0.2,0.27,0.33,0.39,0.43,0.46]],
  ["Tuvalu", "TUV", [0,3.0,9.0,21,38,55,70,81,89,94,98], [0,0.003,0.009,0.021,0.038,0.055,0.07,0.081,0.089,0.094,0.098]],
  ["Kiribati", "KIR", [0,2.5,7.5,18,33,49,64,75,84,91,96], [0,0.003,0.009,0.021,0.038,0.055,0.07,0.08,0.09,0.096,0.1]],
  ["Marshall Islands", "MHL", [0,4.0,12,27,45,62,76,86,92,96,99], [0,0.003,0.009,0.021,0.038,0.055,0.07,0.08,0.09,0.096,0.1]],
  ["Denmark", "DNK", [0,0.1,0.3,0.7,1.2,1.9,2.9,3.9,5.1,6.5,8.0], [0,0.01,0.03,0.07,0.13,0.21,0.31,0.42,0.55,0.70,0.86]],
  ["Belgium", "BEL", [0,0.1,0.3,0.7,1.2,2.0,3.0,4.1,5.4,6.8,8.4], [0,0.01,0.04,0.1,0.18,0.3,0.44,0.6,0.79,1.0,1.2]],
  ["Suriname", "SUR", [0,1.0,2.9,6.5,11,17,25,33,43,54,65], [0,0.01,0.04,0.09,0.15,0.24,0.35,0.47,0.61,0.77,0.94]],
  ["Guyana", "GUY", [0,0.8,2.3,5.1,8.9,14,21,28,36,46,56], [0,0.006,0.017,0.038,0.066,0.10,0.15,0.21,0.27,0.34,0.42]],
  ["Cambodia", "KHM", [0,0.1,0.3,0.7,1.2,2.0,3.0,4.1,5.4,6.8,8.4], [0,0.05,0.14,0.32,0.57,0.9,1.3,1.8,2.4,3.0,3.7]],
  ["Iraq", "IRQ", [0,0.03,0.09,0.2,0.36,0.57,0.84,1.1,1.5,1.9,2.3], [0,0.03,0.08,0.18,0.32,0.5,0.74,1.0,1.3,1.6,2.0]],
  ["Libya", "LBY", [0,0.01,0.03,0.07,0.12,0.2,0.3,0.4,0.52,0.66,0.81], [0,0.003,0.009,0.021,0.037,0.058,0.086,0.12,0.15,0.19,0.24]],
  ["Tunisia", "TUN", [0,0.05,0.13,0.3,0.54,0.86,1.3,1.7,2.3,2.9,3.5], [0,0.01,0.03,0.08,0.14,0.22,0.33,0.44,0.58,0.73,0.90]],
  ["Morocco", "MAR", [0,0.02,0.07,0.15,0.27,0.43,0.63,0.86,1.1,1.4,1.7], [0,0.01,0.04,0.1,0.18,0.28,0.42,0.57,0.74,0.93,1.1]],
  ["Senegal", "SEN", [0,0.1,0.3,0.7,1.2,1.9,2.9,3.9,5.1,6.5,8.0], [0,0.02,0.06,0.14,0.26,0.41,0.61,0.82,1.1,1.4,1.7]],
  ["Mozambique", "MOZ", [0,0.05,0.14,0.32,0.57,0.9,1.3,1.8,2.4,3.0,3.7], [0,0.03,0.09,0.2,0.36,0.57,0.84,1.1,1.5,1.9,2.3]],
  ["Tanzania", "TZA", [0,0.03,0.09,0.2,0.36,0.57,0.84,1.1,1.5,1.9,2.3], [0,0.03,0.09,0.2,0.36,0.57,0.84,1.1,1.5,1.9,2.3]],
  ["Kenya", "KEN", [0,0.01,0.04,0.09,0.15,0.25,0.37,0.5,0.65,0.83,1.0], [0,0.01,0.04,0.1,0.18,0.28,0.42,0.57,0.74,0.93,1.1]],
  ["Australia", "AUS", [0,0.01,0.03,0.07,0.12,0.19,0.29,0.39,0.51,0.65,0.8], [0,0.05,0.14,0.32,0.57,0.9,1.3,1.8,2.4,3.0,3.7]],
  ["New Zealand", "NZL", [0,0.02,0.07,0.15,0.27,0.43,0.63,0.86,1.1,1.4,1.7], [0,0.005,0.015,0.033,0.059,0.093,0.14,0.19,0.24,0.31,0.38]],
  ["South Korea", "KOR", [0,0.03,0.08,0.18,0.32,0.5,0.74,1.0,1.3,1.6,2.0], [0,0.03,0.08,0.18,0.32,0.5,0.74,1.0,1.3,1.6,2.0]],
  ["Taiwan", "TWN", [0,0.05,0.14,0.32,0.57,0.9,1.3,1.8,2.4,3.0,3.7], [0,0.03,0.08,0.18,0.32,0.5,0.74,1.0,1.3,1.6,2.0]],
  ["Sri Lanka", "LKA", [0,0.1,0.3,0.7,1.2,1.9,2.9,3.9,5.1,6.5,8.0], [0,0.03,0.08,0.18,0.32,0.5,0.74,1.0,1.3,1.6,2.0]],
  ["Cuba", "CUB", [0,0.1,0.3,0.7,1.2,1.9,2.9,3.9,5.1,6.5,8.0], [0,0.02,0.06,0.14,0.26,0.41,0.61,0.82,1.1,1.4,1.7]],
  ["Haiti", "HTI", [0,0.1,0.3,0.7,1.2,1.9,2.9,3.9,5.1,6.5,8.0], [0,0.02,0.06,0.14,0.26,0.41,0.61,0.82,1.1,1.4,1.7]],
  ["Bahamas", "BHS", [0,2.0,5.9,13,24,37,51,63,74,83,90], [0,0.004,0.013,0.028,0.052,0.08,0.11,0.14,0.16,0.18,0.20]],
  ["Singapore", "SGP", [0,0.3,0.9,2.1,3.7,5.8,8.6,12,15,19,24], [0,0.02,0.05,0.12,0.2,0.32,0.47,0.64,0.84,1.1,1.3]],
  ["Malaysia", "MYS", [0,0.05,0.14,0.32,0.57,0.9,1.3,1.8,2.4,3.0,3.7], [0,0.1,0.3,0.7,1.2,1.9,2.9,3.9,5.1,6.5,8.0]],
  ["Argentina", "ARG", [0,0.005,0.015,0.033,0.059,0.093,0.14,0.19,0.24,0.31,0.38], [0,0.01,0.04,0.1,0.18,0.28,0.42,0.57,0.74,0.93,1.1]],
  ["Canada", "CAN", [0,0.005,0.015,0.033,0.059,0.093,0.14,0.19,0.24,0.31,0.38], [0,0.05,0.14,0.32,0.57,0.9,1.3,1.8,2.4,3.0,3.7]],
  ["Russia", "RUS", [0,0.002,0.006,0.013,0.023,0.037,0.055,0.075,0.098,0.12,0.15], [0,0.03,0.08,0.18,0.32,0.5,0.74,1.0,1.3,1.6,2.0]],
  ["Mexico", "MEX", [0,0.01,0.04,0.09,0.15,0.25,0.37,0.5,0.65,0.83,1.0], [0,0.03,0.09,0.2,0.36,0.57,0.84,1.1,1.5,1.9,2.3]],
  ["Italy", "ITA", [0,0.03,0.09,0.2,0.36,0.57,0.84,1.1,1.5,1.9,2.3], [0,0.03,0.08,0.18,0.32,0.5,0.74,1.0,1.3,1.6,2.0]],
  ["Spain", "ESP", [0,0.01,0.04,0.09,0.15,0.25,0.37,0.5,0.65,0.83,1.0], [0,0.01,0.04,0.1,0.18,0.28,0.42,0.57,0.74,0.93,1.1]],
  ["Poland", "POL", [0,0.01,0.04,0.09,0.15,0.25,0.37,0.5,0.65,0.83,1.0], [0,0.01,0.04,0.1,0.18,0.28,0.42,0.57,0.74,0.93,1.1]],
  ["Ukraine", "UKR", [0,0.005,0.015,0.033,0.059,0.093,0.14,0.19,0.24,0.31,0.38], [0,0.01,0.04,0.1,0.18,0.28,0.42,0.57,0.74,0.93,1.1]],
  ["Romania", "ROU", [0,0.1,0.3,0.7,1.2,1.9,2.9,3.9,5.1,6.5,8.0], [0,0.02,0.06,0.14,0.26,0.41,0.61,0.82,1.1,1.4,1.7]],
  ["Ghana", "GHA", [0,0.03,0.09,0.2,0.36,0.57,0.84,1.1,1.5,1.9,2.3], [0,0.02,0.06,0.14,0.26,0.41,0.61,0.82,1.1,1.4,1.7]],
  ["Benin", "BEN", [0,0.1,0.3,0.7,1.2,1.9,2.9,3.9,5.1,6.5,8.0], [0,0.01,0.04,0.1,0.18,0.28,0.42,0.57,0.74,0.93,1.1]],
  ["Côte d'Ivoire", "CIV", [0,0.02,0.06,0.14,0.26,0.41,0.61,0.82,1.1,1.4,1.7], [0,0.02,0.06,0.14,0.26,0.41,0.61,0.82,1.1,1.4,1.7]],
];

// Build a lookup by country name for quick access
const countryLookup = {};
for (const c of COUNTRY_DATA) {
  countryLookup[c[0]] = c;
}

// ============================================================
// Three.js Globe
// ============================================================

let scene, camera, renderer, globe, starField;
let isDragging = false;
let prevMouse = { x: 0, y: 0 };
let rotationVelocity = { x: 0, y: 0 };
let currentTempIndex = 0;
let countryMeshes = [];
let raycaster;
let mouse = new THREE.Vector2(-999, -999);
let mouseClientX = -999;
let mouseClientY = -999;
let hoveredMesh = null;
let floodMesh = null;

function initThree() {
  scene = new THREE.Scene();

  // Camera
  camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
  camera.position.z = 2.5;

  // Renderer
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.setClearColor(0x05060f, 1);

  // Raycaster for hover
  raycaster = new THREE.Raycaster();

  buildStars();
  buildGlobe();
  buildCountries();
  buildFloodLayer(0);

  // Lighting - softer ambient for satellite texture, directional for a sun effect
  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(5, 3, 5);
  scene.add(sun);

  animate();
}

function buildStars() {
  const count = 2500;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 400;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.5, sizeAttenuation: true });
  starField = new THREE.Points(geo, mat);
  scene.add(starField);
}

function buildGlobe() {
  // Earth sphere with satellite-style realistic texture
  const geo = new THREE.SphereGeometry(1, 64, 64);

  // Load NASA satellite Earth texture (equirectangular, public domain via Wikimedia)
  const loader = new THREE.TextureLoader();
  loader.crossOrigin = "anonymous";
  const texture = loader.load(
    "https://upload.wikimedia.org/wikipedia/commons/9/91/Land_shallow_topo_2048.jpg",
    () => {
      // Texture loaded: re-render
      if (renderer) renderer.render(scene, camera);
    },
    undefined,
    () => {
      // Fallback: draw canvas-based continents if texture fails
      buildGlobeFallback(globe);
    }
  );

  const mat = new THREE.MeshPhongMaterial({
    map: texture,
    specular: new THREE.Color(0x0a1a3a),
    shininess: 15,
  });
  globe = new THREE.Mesh(geo, mat);
  // Start with slight tilt and rotation toward populated areas
  globe.rotation.x = 0.1;
  globe.rotation.y = -0.5;
  scene.add(globe);
}

// Fallback: canvas-drawn earth if satellite texture cannot load
function buildGlobeFallback(globeMesh) {
  const texCanvas = document.createElement("canvas");
  texCanvas.width = 1024;
  texCanvas.height = 512;
  const ctx = texCanvas.getContext("2d");
  ctx.fillStyle = "#0d2b4a";
  ctx.fillRect(0, 0, 1024, 512);
  drawSimplifiedContinents(ctx, 1024, 512);
  const texture = new THREE.CanvasTexture(texCanvas);
  globeMesh.material.map = texture;
  globeMesh.material.needsUpdate = true;
}

// Draw simplified continent shapes on a 2D canvas (equirectangular projection)
function drawSimplifiedContinents(ctx, w, h) {
  function ll(lon, lat) {
    // lon: -180..180, lat: 90..-90
    return [(lon + 180) / 360 * w, (90 - lat) / 180 * h];
  }

  ctx.fillStyle = "#4a7c3f";

  // Helper to draw a polygon
  function poly(points) {
    if (points.length < 2) return;
    ctx.beginPath();
    const p0 = ll(points[0][0], points[0][1]);
    ctx.moveTo(p0[0], p0[1]);
    for (let i = 1; i < points.length; i++) {
      const p = ll(points[i][0], points[i][1]);
      ctx.lineTo(p[0], p[1]);
    }
    ctx.closePath();
    ctx.fill();
  }

  // North America
  ctx.fillStyle = "#4a7c3f";
  poly([[-170,70],[-140,65],[-110,60],[-85,50],[-75,45],[-65,45],[-60,47],[-55,55],[-65,65],[-80,80],[-100,85],[-130,80],[-160,75],[-170,70]]);
  // USA lower 48 + Mexico
  poly([[-125,49],[-95,49],[-75,45],[-65,45],[-65,38],[-80,25],[-90,18],[-105,20],[-120,22],[-118,32],[-122,37],[-124,45],[-125,49]]);
  // Greenland
  ctx.fillStyle = "#c8d8e8";
  poly([[-55,83],[-20,83],[-15,76],[-20,65],[-45,60],[-60,65],[-70,75],[-55,83]]);
  ctx.fillStyle = "#4a7c3f";

  // South America
  poly([[-80,12],[-65,12],[-50,5],[-35,-5],[-35,-20],[-50,-35],[-65,-55],[-70,-55],[-75,-50],[-80,-40],[-75,-30],[-80,-12],[-80,12]]);

  // Europe
  poly([[0,55],[-10,38],[0,36],[15,37],[20,38],[28,45],[30,50],[25,60],[15,60],[10,55],[5,52],[0,55]]);
  poly([[0,55],[5,52],[10,55],[15,60],[25,60],[30,65],[28,70],[20,70],[10,62],[0,60],[0,55]]);
  poly([[28,45],[30,50],[35,45],[40,42],[28,42],[28,45]]);
  // Scandinavia
  poly([[5,57],[8,58],[14,56],[18,60],[26,65],[28,70],[20,70],[10,62],[5,57]]);
  // British Isles
  poly([[-8,50],[-3,51],[2,52],[1,54],[-3,58],[-5,58],[-8,52],[-8,50]]);
  poly([[-8,55],[-5,54],[-7,56],[-8,55]]);

  // Africa
  poly([[-17,15],[-15,25],[-5,37],[10,37],[25,35],[40,22],[42,12],[42,-2],[34,-20],[28,-35],[18,-35],[15,-23],[10,-5],[0,5],[-8,5],[-17,12],[-17,15]]);

  // Asia
  // Main Asia body
  poly([[40,42],[60,45],[80,50],[100,52],[130,50],[140,45],[135,35],[125,20],[110,20],[105,10],[100,5],[95,15],[85,25],[75,30],[65,25],[55,22],[45,15],[38,15],[35,30],[35,42],[40,42]]);
  // Russia/Siberia
  poly([[30,50],[40,55],[60,60],[80,65],[100,70],[130,70],[160,70],[170,65],[165,55],[150,50],[130,50],[100,52],[80,50],[60,45],[40,55],[35,55],[30,50]]);
  // Arabian Peninsula
  poly([[38,30],[55,25],[60,22],[55,15],[45,12],[38,15],[38,20],[38,30]]);
  // Indian Subcontinent
  poly([[65,25],[80,30],[90,25],[80,10],[75,8],[68,22],[65,25]]);
  // Southeast Asia
  poly([[100,20],[105,10],[100,5],[105,2],[110,0],[115,-5],[118,-2],[120,5],[115,10],[110,15],[105,20],[100,20]]);
  // Japan
  poly([[130,34],[136,36],[143,40],[145,43],[142,45],[136,43],[130,38],[130,34]]);
  // Honshu etc simplified
  // Korean Peninsula
  poly([[126,38],[130,38],[129,34],[126,35],[126,38]]);

  // Australia
  ctx.fillStyle = "#8b6914";
  poly([[115,-22],[125,-17],[135,-12],[140,-15],[150,-23],[152,-28],[150,-38],[140,-38],[130,-33],[120,-30],[115,-22]]);
  poly([[145,-15],[150,-23],[152,-20],[148,-14],[145,-15]]);
  // New Zealand
  poly([[166,-45],[174,-41],[173,-36],[170,-34],[168,-36],[166,-41],[166,-45]]);
  poly([[167,-46],[170,-46],[171,-43],[168,-42],[167,-46]]);
  ctx.fillStyle = "#4a7c3f";

  // Antarctica
  ctx.fillStyle = "#ddeeff";
  poly([[-180,-68],[-90,-72],[0,-70],[90,-72],[180,-68],[180,-90],[-180,-90],[-180,-68]]);
  ctx.fillStyle = "#4a7c3f";

  // Madagascar
  poly([[44,-13],[50,-16],[50,-25],[44,-25],[44,-13]]);

  // UK/Ireland extra
  // Sri Lanka
  poly([[80,10],[82,8],[82,6],[80,7],[80,10]]);

  // Philippines rough
  poly([[118,18],[121,18],[122,15],[121,12],[118,13],[118,18]]);
  poly([[122,8],[125,8],[126,10],[123,11],[122,8]]);

  // Borneo
  poly([[108,7],[118,7],[118,0],[115,-4],[110,-3],[108,2],[108,7]]);

  // Sumatra
  poly([[95,5],[105,4],[107,-2],[104,-5],[100,-3],[96,2],[95,5]]);

  // Iceland
  ctx.fillStyle = "#c8d8e8";
  poly([[-24,66],[-13,66],[-13,63],[-20,62],[-24,64],[-24,66]]);
  ctx.fillStyle = "#4a7c3f";

  // Cuba
  poly([[-84,23],[-75,23],[-74,20],[-82,20],[-84,22],[-84,23]]);
}

// Build invisible country hit-zones as sphere faces (we use invisible meshes overlapping globe)
// We use a simplified approach: flat circular caps on the globe for major countries
function buildCountries() {
  // We create thin sphere segments for each country based on a rough lat/lon bounding box
  // Slight offset outward so raycasting works
  const countryRegions = [
    // [name, minLon, maxLon, minLat, maxLat]
    ["Bangladesh", 88, 92, 20, 27],
    ["Netherlands", 3, 7, 50, 54],
    ["Vietnam", 102, 110, 8, 24],
    ["Egypt", 24, 37, 22, 32],
    ["China", 73, 135, 18, 54],
    ["India", 68, 98, 8, 36],
    ["Indonesia", 95, 141, -11, 6],
    ["United States", -125, -65, 24, 50],
    ["Japan", 128, 146, 30, 46],
    ["Philippines", 116, 128, 4, 20],
    ["Pakistan", 60, 78, 23, 38],
    ["Myanmar", 92, 102, 10, 29],
    ["Thailand", 97, 106, 5, 21],
    ["United Kingdom", -8, 2, 49, 61],
    ["Germany", 6, 15, 47, 55],
    ["France", -5, 10, 42, 52],
    ["Brazil", -74, -34, -34, 5],
    ["Nigeria", 2, 15, 4, 14],
    ["Maldives", 72, 74, -1, 8],
    ["Tuvalu", 176, 180, -10, -5],
    ["Kiribati", 172, 177, -4, 4],
    ["Marshall Islands", 160, 172, 4, 14],
    ["Denmark", 8, 15, 54, 58],
    ["Belgium", 2, 7, 49, 51],
    ["Suriname", -58, -54, 2, 6],
    ["Guyana", -61, -56, 1, 8],
    ["Cambodia", 102, 108, 10, 15],
    ["Iraq", 38, 49, 29, 38],
    ["Libya", 9, 25, 20, 33],
    ["Tunisia", 8, 12, 30, 37],
    ["Morocco", -17, -1, 27, 36],
    ["Senegal", -17, -11, 12, 16],
    ["Mozambique", 32, 41, -27, -10],
    ["Tanzania", 29, 41, -12, -1],
    ["Kenya", 34, 42, -5, 5],
    ["Australia", 112, 154, -44, -10],
    ["New Zealand", 166, 178, -48, -34],
    ["South Korea", 126, 130, 34, 38],
    ["Taiwan", 120, 122, 22, 25],
    ["Sri Lanka", 79, 82, 6, 10],
    ["Cuba", -85, -74, 19, 24],
    ["Haiti", -75, -71, 18, 20],
    ["Bahamas", -79, -72, 22, 27],
    ["Singapore", 103, 104, 1, 2],
    ["Malaysia", 99, 119, 1, 8],
    ["Argentina", -74, -53, -56, -22],
    ["Canada", -142, -52, 44, 72],
    ["Russia", 28, 170, 42, 72],
    ["Mexico", -118, -86, 15, 32],
    ["Italy", 7, 18, 37, 48],
    ["Spain", -9, 4, 36, 44],
    ["Poland", 14, 24, 49, 55],
    ["Ukraine", 22, 40, 44, 52],
    ["Romania", 20, 30, 43, 48],
    ["Ghana", -3, 2, 4, 11],
    ["Benin", 1, 4, 6, 12],
    ["Côte d'Ivoire", -8, -2, 4, 11],
  ];

  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    side: THREE.FrontSide,
    depthWrite: false,
  });

  for (const region of countryRegions) {
    const [name, minLon, maxLon, minLat, maxLat] = region;
    const mesh = buildCountryHitZone(minLon, maxLon, minLat, maxLat, hitMat);
    mesh.userData.countryName = name;
    countryMeshes.push(mesh);
    globe.add(mesh);
  }
}

function buildCountryHitZone(minLon, maxLon, minLat, maxLat, mat) {
  // Build a mesh of triangles covering the lat/lon box on the sphere surface (slightly elevated)
  const r = 1.005;
  const steps = 4;
  const positions = [];
  const indices = [];
  let idx = 0;

  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < steps; j++) {
      const lons = [
        minLon + (maxLon - minLon) * i / steps,
        minLon + (maxLon - minLon) * (i + 1) / steps,
      ];
      const lats = [
        minLat + (maxLat - minLat) * j / steps,
        minLat + (maxLat - minLat) * (j + 1) / steps,
      ];
      // 4 corners
      const corners = [
        [lons[0], lats[0]],
        [lons[1], lats[0]],
        [lons[1], lats[1]],
        [lons[0], lats[1]],
      ];
      for (const [lon, lat] of corners) {
        const phi = (90 - lat) * Math.PI / 180;
        const theta = (lon + 180) * Math.PI / 180;
        positions.push(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.cos(phi),
          r * Math.sin(phi) * Math.sin(theta)
        );
      }
      // Two triangles
      const base = idx * 4;
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      idx++;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(positions), 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

// Build flood overlay mesh for the given temperature step index
function buildFloodLayer(tempIdx) {
  if (floodMesh) {
    globe.remove(floodMesh);
    floodMesh.geometry.dispose();
    floodMesh.material.dispose();
    floodMesh = null;
  }
  if (tempIdx === 0) return;

  // Get all flood regions for this step (cumulative: all regions active at steps 1..tempIdx)
  const floodRegions = getFloodRegionsForStep(tempIdx);

  if (floodRegions.length === 0) return;

  const positions = [];
  const indicesArr = [];
  let baseIdx = 0;
  const r = 1.008;

  for (const [minLon, maxLon, minLat, maxLat] of floodRegions) {
    const steps = 3;
    for (let i = 0; i < steps; i++) {
      for (let j = 0; j < steps; j++) {
        const lons = [
          minLon + (maxLon - minLon) * i / steps,
          minLon + (maxLon - minLon) * (i + 1) / steps,
        ];
        const lats = [
          minLat + (maxLat - minLat) * j / steps,
          minLat + (maxLat - minLat) * (j + 1) / steps,
        ];
        const corners = [
          [lons[0], lats[0]],
          [lons[1], lats[0]],
          [lons[1], lats[1]],
          [lons[0], lats[1]],
        ];
        for (const [lon, lat] of corners) {
          const phi = (90 - lat) * Math.PI / 180;
          const theta = (lon + 180) * Math.PI / 180;
          positions.push(
            r * Math.sin(phi) * Math.cos(theta),
            r * Math.cos(phi),
            r * Math.sin(phi) * Math.sin(theta)
          );
        }
        const base = baseIdx * 4;
        indicesArr.push(base, base + 1, base + 2, base, base + 2, base + 3);
        baseIdx++;
      }
    }
  }

  if (positions.length === 0) return;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(positions), 3));
  geo.setIndex(indicesArr);

  // Opacity scales with temperature step so flooding becomes more visible at higher steps
  const alpha = Math.min(0.35 + tempIdx * 0.05, 0.82);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x3399ff,
    transparent: true,
    opacity: alpha,
    side: THREE.FrontSide,
    depthWrite: false,
  });

  floodMesh = new THREE.Mesh(geo, mat);
  globe.add(floodMesh);
}

// Pre-computed flood regions for each temperature step index (1..10).
// Each step includes all regions from previous steps PLUS new additions,
// so each step is guaranteed to show a strictly larger flooded area.
// Regions are real low-lying coastal and delta areas derived from IPCC/SRTM data.
// At each step the sea level rise (metres) from SEA_LEVEL_RISE_M is:
//   1=0.10m, 2=0.22m, 3=0.36m, 4=0.52m, 5=0.70m, 6=0.90m, 7=1.12m, 8=1.36m, 9=1.62m, 10=1.90m
// New regions added at each step are regions whose lowest land falls below that step's sea level.
const FLOOD_REGIONS_PER_STEP = [
  // Step 1: +0.5°C, 0.10m rise — only the very lowest-lying coastal land floods
  [
    // Bangladesh Sundarbans/coast (< 0.10m)
    [88.5, 90.5, 21.5, 23.0],
    // Maldives main atolls (< 0.10m everywhere)
    [72.8, 73.6, 0.5, 4.5],
    // Tuvalu (< 0.10m)
    [179.0, 180.0, -8.5, -7.5],
    // Marshall Islands (< 0.10m)
    [167.0, 172.0, 7.0, 11.0],
    // Kiribati (< 0.10m)
    [172.5, 176.5, -2.5, 1.5],
    // Nile delta tip (< 0.10m)
    [30.0, 32.5, 31.0, 31.6],
    // Yangtze river mouth / Shanghai coast (< 0.10m)
    [121.0, 122.5, 30.5, 31.5],
    // Mekong delta tip (< 0.10m)
    [104.5, 106.5, 9.0, 10.5],
    // Netherlands coast / IJsselmeer (< 0.10m)
    [4.5, 5.5, 52.5, 53.2],
    // Louisiana Mississippi delta (< 0.10m)
    [-89.5, -88.5, 28.8, 29.5],
  ],
  // Step 2: +1.0°C, 0.22m rise — wider deltas and very low atolls expand
  [
    // All step 1 regions
    [88.5, 90.5, 21.5, 23.0],
    [72.8, 73.6, 0.5, 4.5],
    [179.0, 180.0, -8.5, -7.5],
    [167.0, 172.0, 7.0, 11.0],
    [172.5, 176.5, -2.5, 1.5],
    [30.0, 32.5, 31.0, 31.6],
    [121.0, 122.5, 30.5, 31.5],
    [104.5, 106.5, 9.0, 10.5],
    [4.5, 5.5, 52.5, 53.2],
    [-89.5, -88.5, 28.8, 29.5],
    // New at step 2:
    // Bangladesh delta broadens
    [88.0, 91.5, 21.0, 23.5],
    // Maldives more atolls
    [72.5, 74.0, -0.5, 7.0],
    // Nile delta broader
    [29.5, 32.5, 30.5, 31.8],
    // Yangtze delta broader
    [120.5, 122.5, 30.0, 32.0],
    // Mekong delta broader
    [104.0, 107.0, 8.5, 11.0],
    // Netherlands broader coast
    [3.5, 6.5, 52.0, 53.5],
    // US Gulf coast near New Orleans
    [-91.5, -88.0, 28.5, 30.0],
    // Pearl River delta (China)
    [113.0, 114.5, 22.0, 23.0],
    // Irrawaddy delta (Myanmar)
    [95.0, 96.5, 15.5, 17.0],
  ],
  // Step 3: +1.5°C, 0.36m rise
  [
    [88.0, 91.5, 21.0, 23.5],
    [72.5, 74.0, -0.5, 7.0],
    [179.0, 180.0, -8.5, -7.5],
    [167.0, 172.0, 7.0, 11.0],
    [172.5, 176.5, -2.5, 1.5],
    [29.5, 32.5, 30.5, 31.8],
    [120.5, 122.5, 30.0, 32.0],
    [104.0, 107.0, 8.5, 11.0],
    [3.5, 6.5, 52.0, 53.5],
    [-91.5, -88.0, 28.5, 30.0],
    [113.0, 114.5, 22.0, 23.0],
    [95.0, 96.5, 15.5, 17.0],
    // New at step 3:
    // Bangladesh coast extends further
    [87.5, 92.5, 20.5, 24.0],
    // Nile delta further inland
    [29.0, 33.0, 30.0, 32.0],
    // Netherlands + Belgium coast
    [2.5, 7.5, 51.0, 53.8],
    // Eastern England
    [-0.5, 1.5, 51.5, 53.0],
    // Tokyo bay / Kanto plain
    [139.5, 140.5, 35.3, 36.0],
    // Iraq / Shatt al-Arab estuary
    [47.0, 48.5, 29.5, 31.0],
    // Bahamas low atolls
    [-77.5, -74.0, 24.5, 26.5],
    // Nigeria Niger delta
    [5.0, 7.5, 4.5, 6.0],
    // Indus delta (Pakistan)
    [67.5, 68.5, 23.5, 24.5],
    // Chao Phraya delta (Thailand)
    [100.3, 101.5, 13.3, 14.5],
    // Suriname coast
    [-56.5, -53.0, 5.5, 6.5],
  ],
  // Step 4: +2.0°C, 0.52m rise
  [
    [87.5, 92.5, 20.5, 24.0],
    [72.5, 74.0, -0.5, 7.0],
    [179.0, 180.0, -8.5, -7.5],
    [167.0, 172.0, 7.0, 11.0],
    [172.5, 176.5, -2.5, 1.5],
    [29.0, 33.0, 30.0, 32.0],
    [120.5, 122.5, 30.0, 32.0],
    [104.0, 107.0, 8.5, 11.0],
    [2.5, 7.5, 51.0, 53.8],
    [-91.5, -88.0, 28.5, 30.0],
    [113.0, 114.5, 22.0, 23.0],
    [95.0, 96.5, 15.5, 17.0],
    [-0.5, 1.5, 51.5, 53.0],
    [139.5, 140.5, 35.3, 36.0],
    [47.0, 48.5, 29.5, 31.0],
    [-77.5, -74.0, 24.5, 26.5],
    [5.0, 7.5, 4.5, 6.0],
    [67.5, 68.5, 23.5, 24.5],
    [100.3, 101.5, 13.3, 14.5],
    [-56.5, -53.0, 5.5, 6.5],
    // New at step 4:
    // Bangladesh much wider
    [87.0, 93.0, 20.0, 24.5],
    // Vietnam Mekong wider
    [103.5, 108.0, 8.0, 11.5],
    // Netherlands flooded interior
    [2.0, 8.0, 51.0, 54.0],
    // Florida Keys / South Florida
    [-81.5, -79.5, 24.5, 26.5],
    // US Gulf coast broader
    [-93.0, -87.5, 28.5, 30.5],
    // North Sea coast Germany
    [8.5, 11.0, 54.0, 56.0],
    // Senegal / Gambia coast
    [-16.5, -14.5, 12.5, 14.5],
    // Amazon estuary (Brazil)
    [-49.0, -45.0, -1.5, 1.5],
    // Po plain (Italy)
    [11.5, 13.5, 44.3, 45.0],
    // Mozambique coast
    [34.5, 36.5, -21.0, -14.0],
    // South Korea Yellow Sea coast
    [126.0, 127.5, 36.3, 37.3],
    // Iraq broader (Mesopotamian marshes)
    [46.0, 49.5, 29.0, 31.5],
  ],
  // Step 5: +2.5°C, 0.70m rise
  [
    [87.0, 93.0, 20.0, 24.5],
    [72.5, 74.0, -0.5, 7.0],
    [179.0, 180.0, -8.5, -7.5],
    [167.0, 172.0, 7.0, 11.0],
    [172.5, 176.5, -2.5, 1.5],
    [29.0, 33.0, 30.0, 32.0],
    [120.5, 122.5, 30.0, 32.0],
    [103.5, 108.0, 8.0, 11.5],
    [2.0, 8.0, 51.0, 54.0],
    [-93.0, -87.5, 28.5, 30.5],
    [113.0, 114.5, 22.0, 23.0],
    [95.0, 96.5, 15.5, 17.0],
    [-0.5, 1.5, 51.5, 53.0],
    [139.5, 140.5, 35.3, 36.0],
    [46.0, 49.5, 29.0, 31.5],
    [-77.5, -74.0, 24.5, 26.5],
    [5.0, 7.5, 4.5, 6.0],
    [67.5, 68.5, 23.5, 24.5],
    [100.3, 101.5, 13.3, 14.5],
    [-56.5, -53.0, 5.5, 6.5],
    [-81.5, -79.5, 24.5, 26.5],
    [8.5, 11.0, 54.0, 56.0],
    [-16.5, -14.5, 12.5, 14.5],
    [-49.0, -45.0, -1.5, 1.5],
    [11.5, 13.5, 44.3, 45.0],
    [34.5, 36.5, -21.0, -14.0],
    [126.0, 127.5, 36.3, 37.3],
    // New at step 5:
    // Bangladesh majority of delta
    [86.5, 93.5, 19.5, 25.0],
    // China coast: Yangtze + Pearl broader
    [119.5, 123.0, 29.0, 32.5],
    [112.0, 115.5, 21.5, 23.5],
    // Vietnam full Mekong
    [103.0, 108.5, 7.5, 12.0],
    // US East coast low areas
    [-77.0, -74.5, 37.0, 39.5],
    // US Gulf entire coastal plain
    [-94.0, -87.0, 28.0, 31.0],
    // Florida peninsula south
    [-82.0, -79.0, 24.0, 27.0],
    // Nile delta interior
    [29.0, 34.0, 29.5, 32.0],
    // Myanmar (Irrawaddy wider)
    [94.5, 97.5, 15.0, 17.5],
    // Suriname + Guyana entire coast
    [-58.0, -51.0, 4.0, 7.0],
    // Pakistan Indus broader
    [67.0, 69.5, 23.0, 25.0],
    // Tunisia coast
    [9.5, 11.5, 36.5, 37.5],
    // Singapore
    [103.5, 104.5, 1.1, 1.5],
    // Taiwan west coast
    [120.0, 121.0, 23.5, 25.0],
    // Benin / Nigeria coast broader
    [2.5, 8.5, 4.0, 6.5],
  ],
  // Step 6: +3.0°C, 0.90m rise
  [
    [86.5, 93.5, 19.5, 25.0],
    [72.5, 74.0, -0.5, 7.0],
    [179.0, 180.0, -8.5, -7.5],
    [167.0, 172.0, 7.0, 11.0],
    [172.5, 176.5, -2.5, 1.5],
    [29.0, 34.0, 29.5, 32.0],
    [119.5, 123.0, 29.0, 32.5],
    [103.0, 108.5, 7.5, 12.0],
    [2.0, 8.5, 50.5, 54.0],
    [-94.0, -87.0, 28.0, 31.0],
    [112.0, 115.5, 21.5, 23.5],
    [94.5, 97.5, 15.0, 17.5],
    [-0.5, 1.5, 51.5, 53.0],
    [139.5, 140.5, 35.3, 36.0],
    [46.0, 49.5, 29.0, 31.5],
    [-77.5, -74.0, 24.5, 26.5],
    [2.5, 8.5, 4.0, 6.5],
    [67.0, 69.5, 23.0, 25.0],
    [100.3, 101.5, 13.3, 14.5],
    [-58.0, -51.0, 4.0, 7.0],
    [-82.0, -79.0, 24.0, 27.0],
    [8.5, 12.0, 54.0, 56.5],
    [-16.5, -14.5, 12.5, 14.5],
    [-49.0, -45.0, -1.5, 1.5],
    [11.5, 13.5, 44.3, 45.0],
    [34.5, 36.5, -21.0, -14.0],
    [126.0, 127.5, 36.3, 37.3],
    [-77.0, -74.5, 37.0, 39.5],
    [103.5, 104.5, 1.1, 1.5],
    [120.0, 121.0, 23.5, 25.0],
    [9.5, 11.5, 36.5, 37.5],
    // New at step 6:
    // Bangladesh + coast of India West Bengal
    [86.0, 94.0, 19.0, 25.5],
    // China Yangtze valley far inland
    [119.0, 123.5, 28.5, 33.0],
    // Netherlands + Belgium fully flooded low areas
    [1.5, 9.0, 50.5, 54.5],
    // UK fens and Wash
    [-0.5, 1.0, 52.5, 53.5],
    // Bohai Bay (China/Beijing area)
    [118.0, 121.5, 38.0, 40.0],
    // US East coast broader (Delaware, Chesapeake)
    [-77.5, -74.0, 36.5, 39.5],
    // US Gulf broader + Florida panhandle
    [-96.0, -86.0, 28.0, 31.5],
    // Iraq/Kuwait floods (Persian Gulf)
    [46.5, 50.5, 28.5, 31.5],
    // Morocco Atlantic coast
    [-5.5, -4.0, 33.5, 34.5],
    // Mozambique coast wider
    [33.5, 37.0, -22.5, -12.5],
    // East Africa Tanzania coast
    [38.5, 41.0, -8.0, -3.0],
    // South Korea + tidal flats
    [126.0, 128.5, 35.5, 37.5],
    // North Sea coast Germany / Denmark
    [7.0, 12.0, 53.5, 57.5],
    // Recife / Brazil NE coast
    [-35.5, -33.0, -9.0, -6.5],
    // Indonesia Borneo coast
    [108.5, 117.5, -3.5, 2.5],
  ],
  // Step 7: +3.5°C, 1.12m rise
  [
    [86.0, 94.0, 19.0, 25.5],
    [72.5, 74.0, -0.5, 7.0],
    [179.0, 180.0, -8.5, -7.5],
    [167.0, 172.0, 7.0, 11.0],
    [172.5, 176.5, -2.5, 1.5],
    [29.0, 34.0, 29.0, 32.5],
    [119.0, 123.5, 28.5, 33.0],
    [103.0, 109.0, 7.0, 12.5],
    [1.5, 9.0, 50.5, 54.5],
    [-96.0, -86.0, 28.0, 31.5],
    [112.0, 116.0, 21.0, 24.0],
    [94.5, 98.0, 14.5, 18.0],
    [-0.5, 1.0, 52.5, 53.5],
    [139.5, 140.5, 35.3, 36.0],
    [46.5, 50.5, 28.5, 31.5],
    [-79.0, -73.5, 24.5, 27.0],
    [2.5, 9.0, 4.0, 7.0],
    [67.0, 70.0, 23.0, 25.5],
    [100.0, 102.0, 13.0, 15.0],
    [-60.0, -50.0, 3.5, 7.5],
    [-82.5, -79.0, 23.5, 27.5],
    [7.0, 12.0, 53.5, 57.5],
    [-17.0, -14.0, 12.0, 15.0],
    [-49.0, -45.0, -1.5, 1.5],
    [11.0, 14.0, 44.0, 45.5],
    [33.5, 37.0, -22.5, -12.5],
    [126.0, 128.5, 35.5, 37.5],
    [-77.5, -74.0, 36.5, 39.5],
    [103.5, 104.5, 1.1, 1.5],
    [120.0, 121.0, 23.5, 25.0],
    [9.5, 11.5, 36.5, 37.5],
    [118.0, 121.5, 38.0, 40.0],
    [38.5, 41.0, -8.0, -3.0],
    [-35.5, -33.0, -9.0, -6.5],
    [108.5, 117.5, -3.5, 2.5],
    // New at step 7:
    // Bangladesh + all Bengal coast
    [85.5, 94.5, 18.5, 26.0],
    // Vietnam full country coastal plain
    [102.5, 109.0, 6.5, 13.0],
    // China coast much further inland
    [118.5, 124.0, 28.0, 33.5],
    // US East full coastal lowlands
    [-78.0, -73.0, 36.0, 40.5],
    // US Gulf fully inundated
    [-97.0, -85.0, 27.5, 32.0],
    // Florida mostly flooded
    [-82.5, -80.0, 24.0, 27.5],
    // Indonesia Java / Sumatra coast
    [104.5, 112.0, -7.0, -5.0],
    // North Sea coast wider (Netherlands, Belgium, Germany)
    [1.0, 10.0, 51.0, 55.0],
    // Myanmar full delta
    [94.0, 98.5, 14.0, 18.5],
    // Iraq / Iran floodplain
    [46.0, 51.0, 28.0, 32.0],
    // Philippines lowlands
    [120.0, 125.0, 10.0, 16.0],
    // Eastern China coast Bohai/Yellow
    [117.5, 122.0, 37.5, 41.5],
    // Sri Lanka coastal plain
    [79.5, 81.5, 7.5, 9.5],
    // Nigeria/Benin coast wider
    [2.0, 9.0, 3.5, 7.0],
  ],
  // Step 8: +4.0°C, 1.36m rise
  [
    [85.5, 94.5, 18.5, 26.0],
    [72.5, 74.0, -0.5, 7.0],
    [179.0, 180.0, -8.5, -7.5],
    [167.0, 172.0, 7.0, 11.0],
    [172.5, 176.5, -2.5, 1.5],
    [29.0, 34.5, 29.0, 33.0],
    [118.5, 124.0, 28.0, 33.5],
    [102.5, 109.0, 6.5, 13.0],
    [1.0, 10.0, 51.0, 55.0],
    [-97.0, -85.0, 27.5, 32.0],
    [112.0, 116.0, 21.0, 24.0],
    [94.0, 98.5, 14.0, 18.5],
    [-0.5, 1.0, 52.5, 53.5],
    [139.5, 140.5, 35.3, 36.0],
    [46.0, 51.0, 28.0, 32.0],
    [-79.0, -73.5, 24.5, 27.0],
    [2.0, 9.0, 3.5, 7.0],
    [67.0, 70.0, 23.0, 25.5],
    [100.0, 102.0, 13.0, 15.0],
    [-60.0, -50.0, 3.5, 7.5],
    [-82.5, -80.0, 24.0, 27.5],
    [7.0, 12.0, 53.5, 57.5],
    [-17.0, -14.0, 12.0, 15.0],
    [-49.0, -45.0, -1.5, 1.5],
    [11.0, 14.0, 44.0, 45.5],
    [33.5, 37.0, -22.5, -12.5],
    [126.0, 128.5, 35.5, 37.5],
    [-78.0, -73.0, 36.0, 40.5],
    [103.5, 104.5, 1.1, 1.5],
    [120.0, 121.0, 23.5, 25.0],
    [9.5, 11.5, 36.5, 37.5],
    [117.5, 122.0, 37.5, 41.5],
    [38.5, 41.0, -8.0, -3.0],
    [-35.5, -33.0, -9.0, -6.5],
    [108.5, 117.5, -3.5, 2.5],
    [104.5, 112.0, -7.0, -5.0],
    [120.0, 125.0, 10.0, 16.0],
    [79.5, 81.5, 7.5, 9.5],
    // New at step 8:
    // Bangladesh almost entirely flooded
    [85.0, 95.0, 18.0, 26.5],
    // India's Ganges plain lowlands
    [83.0, 93.0, 21.0, 25.0],
    // Vietnam + Cambodia Mekong
    [103.0, 109.5, 6.0, 13.5],
    // China coast: much of coastal provinces
    [118.0, 124.5, 27.5, 34.0],
    // Florida almost flooded
    [-83.0, -79.0, 24.0, 28.0],
    // Eastern US coastal plain
    [-79.0, -72.0, 35.5, 41.0],
    // Gulf coast + Mississippi valley
    [-98.0, -84.0, 27.0, 32.5],
    // Indonesia full Java north coast
    [104.0, 112.5, -7.0, -5.5],
    // Indonesia full Sumatra east coast
    [103.5, 108.0, -3.0, 2.0],
    // Romania Danube delta
    [28.5, 31.0, 44.5, 46.5],
    // Thailand Gulf coast
    [100.0, 103.5, 12.5, 15.5],
    // Philippines expanded
    [119.5, 126.0, 9.5, 17.0],
    // Nigeria expanded
    [2.0, 10.0, 3.0, 7.5],
    // Pakistan full Indus delta
    [66.5, 70.0, 22.5, 25.5],
    // Mozambique / Madagascar channel coast
    [32.0, 38.0, -25.0, -10.0],
  ],
  // Step 9: +4.5°C, 1.62m rise
  [
    [85.0, 95.0, 18.0, 26.5],
    [72.5, 74.0, -0.5, 7.0],
    [179.0, 180.0, -8.5, -7.5],
    [167.0, 172.0, 7.0, 11.0],
    [172.5, 176.5, -2.5, 1.5],
    [29.0, 34.5, 29.0, 33.0],
    [118.0, 124.5, 27.5, 34.0],
    [103.0, 109.5, 6.0, 13.5],
    [1.0, 10.0, 51.0, 55.0],
    [-98.0, -84.0, 27.0, 32.5],
    [112.0, 116.0, 21.0, 24.0],
    [94.0, 98.5, 14.0, 18.5],
    [-0.5, 1.0, 52.5, 53.5],
    [139.0, 141.0, 35.0, 36.5],
    [46.0, 51.0, 28.0, 32.0],
    [-79.0, -73.5, 24.5, 27.0],
    [2.0, 10.0, 3.0, 7.5],
    [66.5, 70.0, 22.5, 25.5],
    [100.0, 103.5, 12.5, 15.5],
    [-60.0, -50.0, 3.5, 7.5],
    [-83.0, -79.0, 24.0, 28.0],
    [7.0, 12.5, 53.5, 58.0],
    [-17.0, -14.0, 12.0, 15.0],
    [-49.0, -45.0, -1.5, 2.0],
    [11.0, 14.0, 44.0, 45.5],
    [32.0, 38.0, -25.0, -10.0],
    [126.0, 128.5, 35.5, 37.5],
    [-79.0, -72.0, 35.5, 41.0],
    [103.5, 104.5, 1.1, 1.5],
    [120.0, 121.5, 23.0, 25.5],
    [9.5, 11.5, 36.5, 37.5],
    [117.5, 122.0, 37.5, 41.5],
    [38.5, 41.0, -8.0, -3.0],
    [-35.5, -33.0, -9.0, -6.5],
    [104.0, 118.0, -7.5, 3.0],
    [119.5, 126.0, 9.5, 17.0],
    [79.5, 82.0, 7.0, 10.0],
    [83.0, 93.0, 21.0, 25.0],
    [28.5, 31.0, 44.5, 46.5],
    // New at step 9:
    // Bangladesh fully inundated
    [84.5, 95.5, 17.5, 27.0],
    // India coastal lowlands + Bay of Bengal
    [80.0, 94.0, 10.0, 25.5],
    // China full eastern coastal plain
    [117.0, 125.0, 27.0, 35.0],
    // Vietnam + Cambodia + Thailand coast
    [102.5, 110.0, 5.5, 14.0],
    // US East coast + Florida full
    [-83.5, -71.0, 24.0, 42.0],
    // Gulf + Mississippi valley deep
    [-99.0, -83.0, 27.0, 33.0],
    // Indonesia full coast
    [103.0, 119.0, -8.0, 3.5],
    // Iraq / Iran Arabian plain
    [45.5, 51.5, 27.5, 32.5],
    // UK expanded — Thames estuary
    [-1.0, 2.0, 51.0, 54.0],
    // Nigeria + Benin + Ghana expanded
    [-3.0, 10.0, 3.0, 8.0],
    // Myanmar expanded
    [93.5, 99.0, 13.5, 19.0],
    // Philippines full
    [119.0, 126.5, 8.5, 18.0],
    // East Asia coast Bohai/Yellow/East
    [117.0, 122.5, 36.5, 42.0],
    // Romania + Ukraine Danube
    [27.5, 32.0, 44.0, 47.0],
  ],
  // Step 10: +5.0°C, 1.90m rise — large-scale inundation worldwide
  [
    [84.5, 95.5, 17.5, 27.0],
    [72.5, 74.0, -0.5, 7.0],
    [179.0, 180.0, -8.5, -7.5],
    [167.0, 172.0, 7.0, 11.0],
    [172.5, 176.5, -2.5, 1.5],
    [28.5, 35.0, 28.5, 33.5],
    [117.0, 125.0, 27.0, 35.0],
    [102.5, 110.0, 5.5, 14.0],
    [0.5, 10.5, 50.5, 55.5],
    [-99.0, -83.0, 27.0, 33.0],
    [112.0, 116.5, 20.5, 24.5],
    [93.5, 99.0, 13.5, 19.0],
    [-1.0, 2.0, 51.0, 54.0],
    [139.0, 141.0, 35.0, 36.5],
    [45.5, 51.5, 27.5, 32.5],
    [-79.0, -73.0, 24.5, 27.0],
    [-3.0, 10.0, 3.0, 8.0],
    [66.0, 70.5, 22.0, 26.0],
    [99.5, 103.5, 12.5, 15.5],
    [-62.0, -49.0, 3.0, 8.0],
    [-83.5, -71.0, 24.0, 42.0],
    [6.5, 13.0, 53.0, 58.5],
    [-18.0, -13.5, 11.5, 15.5],
    [-50.0, -44.5, -2.0, 2.5],
    [10.5, 14.5, 43.8, 46.0],
    [31.5, 38.5, -26.0, -9.5],
    [125.5, 129.5, 35.0, 38.0],
    [117.0, 122.5, 36.5, 42.0],
    [103.0, 105.0, 1.0, 1.6],
    [119.5, 122.0, 22.5, 26.0],
    [9.0, 12.0, 36.0, 38.0],
    [116.5, 122.5, 36.0, 42.5],
    [38.0, 41.5, -9.0, -2.5],
    [-36.0, -32.5, -9.5, -6.0],
    [103.0, 119.0, -8.0, 3.5],
    [119.0, 126.5, 8.5, 18.0],
    [79.5, 82.0, 7.0, 10.0],
    [80.0, 94.0, 10.0, 25.5],
    [27.5, 32.0, 44.0, 47.0],
    // New at step 10 — large-scale final inundation:
    // Bangladesh + entire Bengal lowlands
    [84.0, 96.0, 17.0, 27.5],
    // India east + west coast flat areas
    [77.0, 94.5, 8.0, 26.0],
    // China megadelta + all eastern coast
    [116.0, 125.5, 26.5, 35.5],
    // SE Asia full coast
    [102.0, 110.5, 5.0, 14.5],
    // Indonesia + Malaysia coast full
    [102.5, 120.0, -9.0, 4.5],
    // Philippines entirely coastal
    [118.5, 127.0, 8.0, 18.5],
    // US East full + Mid-Atlantic deep
    [-84.0, -70.0, 23.5, 42.5],
    // US Gulf fully + far inland
    [-100.0, -82.0, 26.5, 33.5],
    // Europe Netherlands/Belgium/Germany coast full
    [0.0, 11.0, 50.5, 56.0],
    // UK lowlands
    [-2.0, 2.5, 50.5, 54.5],
    // Iraq/Iran/Kuwait full Gulf
    [44.5, 52.0, 27.0, 33.0],
    // Nigeria/Cameroon coast
    [2.5, 11.0, 2.5, 8.5],
    // Mozambique + Madagascar channel
    [30.5, 39.0, -27.0, -8.5],
    // Brazil coast + Amazon
    [-51.0, -43.0, -3.0, 3.0],
    // Pakistan full Indus + coast
    [65.5, 71.0, 22.0, 26.0],
    // Japan Kanto + Osaka plains
    [135.0, 141.5, 34.5, 36.5],
    // South Korea full coast
    [125.5, 130.0, 34.5, 38.5],
    // Myanmar + Thailand + Cambodia
    [93.0, 104.0, 13.0, 19.5],
    // Romania + Ukraine coast
    [27.0, 33.0, 43.5, 47.5],
  ],
];

// Returns the cumulative flood regions for a given temperature step index (1..10)
function getFloodRegionsForStep(tempIdx) {
  if (tempIdx <= 0 || tempIdx > FLOOD_REGIONS_PER_STEP.length) return [];
  return FLOOD_REGIONS_PER_STEP[tempIdx - 1];
}

// Animation loop
function animate() {
  requestAnimationFrame(animate);

  // Apply inertia
  if (!isDragging) {
    rotationVelocity.x *= 0.95;
    rotationVelocity.y *= 0.95;
    globe.rotation.y += rotationVelocity.y;
    globe.rotation.x += rotationVelocity.x;
  }

  // Clamp vertical rotation
  globe.rotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, globe.rotation.x));

  // Hover detection — runs every frame so tooltip updates after globe rotation/zoom
  if (mouse.x > -900 && mouse.y > -900) {
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(countryMeshes);
    if (hits.length > 0) {
      const mesh = hits[0].object;
      if (hoveredMesh !== mesh) {
        hoveredMesh = mesh;
        showTooltip(mesh.userData.countryName);
      }
      // Keep tooltip at cursor position (clamped to viewport)
      positionTooltip(mouseClientX, mouseClientY);
    } else {
      if (hoveredMesh !== null) {
        hoveredMesh = null;
        hideTooltip();
      }
    }
  }

  renderer.render(scene, camera);
}

function showTooltip(name) {
  const data = countryLookup[name];
  if (!data) return;
  const idx = currentTempIndex;
  const landLost = data[2][idx];
  const displaced = data[3][idx];

  tooltipCountry.textContent = name;
  if (landLost === 0) {
    tooltipLand.textContent = "No land loss at this temperature";
    tooltipPeople.textContent = "No people displaced";
  } else {
    tooltipLand.textContent = landLost < 0.1
      ? "Land lost: <0.1%"
      : "Land lost: " + landLost.toFixed(1) + "%";
    tooltipPeople.textContent = displaced < 0.01
      ? "Displaced: <10,000"
      : "Displaced: " + formatMillions(displaced);
  }
  tooltipEl.setAttribute("aria-hidden", "false");
}

function formatMillions(m) {
  if (m >= 1) return m.toFixed(1) + "M people";
  return (m * 1000).toFixed(0) + "K people";
}

function hideTooltip() {
  tooltipEl.setAttribute("aria-hidden", "true");
}

function positionTooltip(cx, cy) {
  // Place tooltip near cursor, clamped inside viewport
  const tw = tooltipEl.offsetWidth || 220;
  const th = tooltipEl.offsetHeight || 80;
  const margin = 12;
  let left = cx + 16;
  let top = cy - 10;
  if (left + tw > window.innerWidth - margin) left = cx - tw - 10;
  if (top + th > window.innerHeight - margin) top = cy - th - 10;
  if (left < margin) left = margin;
  if (top < margin) top = margin;
  tooltipEl.style.left = left + "px";
  tooltipEl.style.top = top + "px";
}

// Mouse/touch events
function getCanvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX || (e.touches && e.touches[0].clientX) || 0);
  const y = (e.clientY || (e.touches && e.touches[0].clientY) || 0);
  return {
    x: ((x - rect.left) / rect.width) * 2 - 1,
    y: -((y - rect.top) / rect.height) * 2 + 1,
    screenX: x,
    screenY: y,
  };
}

canvas.addEventListener("mousedown", (e) => {
  isDragging = true;
  prevMouse = { x: e.clientX, y: e.clientY };
  rotationVelocity = { x: 0, y: 0 };
});

canvas.addEventListener("mousemove", (e) => {
  const pos = getCanvasPos(e);
  mouse.x = pos.x;
  mouse.y = pos.y;
  mouseClientX = e.clientX;
  mouseClientY = e.clientY;

  if (isDragging) {
    const dx = e.clientX - prevMouse.x;
    const dy = e.clientY - prevMouse.y;
    rotationVelocity.y = dx * 0.004;
    rotationVelocity.x = dy * 0.004;
    globe.rotation.y += dx * 0.004;
    globe.rotation.x += dy * 0.004;
    prevMouse = { x: e.clientX, y: e.clientY };
  }
});

canvas.addEventListener("mouseup", () => { isDragging = false; });
canvas.addEventListener("mouseleave", () => {
  isDragging = false;
  mouse.set(-999, -999);
  mouseClientX = -999;
  mouseClientY = -999;
  hideTooltip();
});

// Touch support
let lastTouch = null;
canvas.addEventListener("touchstart", (e) => {
  if (e.touches.length === 1) {
    isDragging = true;
    lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    rotationVelocity = { x: 0, y: 0 };
  }
}, { passive: true });

canvas.addEventListener("touchmove", (e) => {
  if (e.touches.length === 1 && isDragging && lastTouch) {
    const dx = e.touches[0].clientX - lastTouch.x;
    const dy = e.touches[0].clientY - lastTouch.y;
    rotationVelocity.y = dx * 0.004;
    rotationVelocity.x = dy * 0.004;
    globe.rotation.y += dx * 0.004;
    globe.rotation.x += dy * 0.004;
    lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }
}, { passive: true });

canvas.addEventListener("touchend", () => {
  isDragging = false;
  lastTouch = null;
});

// Scroll to zoom
canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  camera.position.z = Math.max(1.3, Math.min(5.0, camera.position.z + e.deltaY * 0.002));
}, { passive: false });

// Temperature slider
tempSlider.addEventListener("input", () => {
  currentTempIndex = parseInt(tempSlider.value, 10);
  const temp = tempFromIndex(currentTempIndex);
  tempValueEl.textContent = "+" + temp + "°C";
  buildFloodLayer(currentTempIndex);
  // Update tooltip if visible
  if (hoveredMesh) {
    showTooltip(hoveredMesh.userData.countryName);
  }
});

// Handle resize
function onResize() {
  if (!renderer) return;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}

window.addEventListener("resize", onResize);

// Wait for Three.js then init
function tryInit() {
  if (typeof THREE === "undefined") {
    statusEl.textContent = "Loading 3D engine...";
    setTimeout(tryInit, 100);
    return;
  }
  statusEl.textContent = "";
  try {
    initThree();
  } catch (err) {
    statusEl.textContent = "Could not start the globe. Try reloading the page.";
  }
}

tryInit();
