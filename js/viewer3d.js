/* ==========================================================================
   MyCase Interactive 3D Phone Case Viewer (Three.js + OrbitControls)
   - Full 360-degree horizontal & vertical orbit with damped natural inertia
   - Mouse drag, scroll wheel zoom, and mobile 1-finger rotate / 2-finger pinch
   - Proportion-accurate procedural 3D phone case meshes per device model
     (iPhone 16 Pro Max, iPhone 16 Pro, iPhone 16, Galaxy S25 Ultra, Pixel 9 Pro)
   - Procedural PBR textures (600D Aramid weave, pebbled full-grain leather,
     translucent polycarbonate, micro-knurled rugged TPU, liquid silicone)
   - Built-in GLTFLoader hook for optional future .glb CAD models
   ========================================================================== */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODEL_SPECS = {
  'iphone-16-pro-max': {
    w: 0.785,
    h: 1.635,
    d: 0.118,
    r: 0.125,
    wall: 0.032,
    camera: { type: 'squircle', w: 0.355, h: 0.355, r: 0.088, x: -0.155, y: 0.565 },
    bottomPort: 'usbc'
  },
  'iphone-16-pro': {
    w: 0.735,
    h: 1.515,
    d: 0.115,
    r: 0.12,
    wall: 0.031,
    camera: { type: 'squircle', w: 0.345, h: 0.345, r: 0.085, x: -0.135, y: 0.515 },
    bottomPort: 'usbc'
  },
  'iphone-16': {
    w: 0.725,
    h: 1.49,
    d: 0.112,
    r: 0.118,
    wall: 0.03,
    camera: { type: 'pill-vertical', w: 0.175, h: 0.34, r: 0.084, x: -0.205, y: 0.51 },
    bottomPort: 'usbc'
  },
  'galaxy-s25-ultra': {
    w: 0.79,
    h: 1.635,
    d: 0.118,
    r: 0.05,
    wall: 0.032,
    camera: { type: 'samsung-vertical', w: 0.23, h: 0.44, r: 0.06, x: -0.21, y: 0.51 },
    bottomPort: 'spen'
  },
  'pixel-9-pro': {
    w: 0.735,
    h: 1.545,
    d: 0.116,
    r: 0.115,
    wall: 0.031,
    camera: { type: 'pixel-visor', w: 0.54, h: 0.175, r: 0.085, x: 0.0, y: 0.49 },
    bottomPort: 'usbc'
  }
};

const FINISH_MATERIALS = {
  'Obsidian Weave': {
    style: 'aramid',
    color: 0x222325,
    roughness: 0.52,
    metalness: 0.08,
    bezelColor: 0x4b4d50,
    bezelMetal: 0.85,
    buttonColor: 0x45474a,
    actionButtonColor: 0x45474a,
    liningColor: 0x1b1b1c,
    ringColor: 0x3b3c3f
  },
  'Saddle Terracotta': {
    style: 'leather',
    color: 0x9c4c27,
    roughness: 0.66,
    metalness: 0.02,
    bezelColor: 0x232221,
    bezelMetal: 0.78,
    buttonColor: 0x21201f,
    actionButtonColor: 0x21201f,
    liningColor: 0x3a251b,
    ringColor: 0x5c3c2d
  },
  'Obsidian Grain': {
    style: 'leather',
    color: 0x1f1f1e,
    roughness: 0.62,
    metalness: 0.03,
    bezelColor: 0x47494c,
    bezelMetal: 0.82,
    buttonColor: 0x3c3e40,
    actionButtonColor: 0x3c3e40,
    liningColor: 0x181818,
    ringColor: 0x38383a
  },
  'Crystal Clear': {
    style: 'clear',
    color: 0xf6f8fa,
    roughness: 0.06,
    metalness: 0.0,
    transmission: 0.84,
    opacity: 0.42,
    bezelColor: 0xe6e8eb,
    bezelMetal: 0.12,
    buttonColor: 0xdce0e4,
    actionButtonColor: 0xdce0e4,
    liningColor: 0xf4f6f8,
    ringColor: 0xffffff
  },
  'Frosted Smoke': {
    style: 'frosted',
    color: 0x72757a,
    roughness: 0.44,
    metalness: 0.02,
    transmission: 0.52,
    opacity: 0.78,
    bezelColor: 0x43464a,
    bezelMetal: 0.25,
    buttonColor: 0x3c3f43,
    actionButtonColor: 0x3c3f43,
    liningColor: 0x5d6065,
    ringColor: 0x36383c
  },
  'Graphite / Sienna': {
    style: 'rugged',
    color: 0x323336,
    roughness: 0.76,
    metalness: 0.04,
    bezelColor: 0x292a2c,
    bezelMetal: 0.45,
    buttonColor: 0x222325,
    actionButtonColor: 0xb84c24,
    liningColor: 0x202123,
    ringColor: 0x4a4c50
  },
  'Mineral Sage': {
    style: 'rugged',
    color: 0x626e5e,
    roughness: 0.76,
    metalness: 0.03,
    bezelColor: 0x2a2c2b,
    bezelMetal: 0.55,
    buttonColor: 0x292b2a,
    actionButtonColor: 0x292b2a,
    liningColor: 0x2b302a,
    ringColor: 0x4e584b
  },
  'Warm Sandstone': {
    style: 'silicone',
    color: 0xb7a996,
    roughness: 0.82,
    metalness: 0.0,
    bezelColor: 0xa89a87,
    bezelMetal: 0.0,
    buttonColor: 0xa39582,
    actionButtonColor: 0xa39582,
    liningColor: 0x877c6f,
    ringColor: 0x9b8f80
  },
  'Sandstone Matte': {
    style: 'silicone',
    color: 0xb9ab98,
    roughness: 0.8,
    metalness: 0.0,
    bezelColor: 0xaa9c89,
    bezelMetal: 0.0,
    buttonColor: 0xa49683,
    actionButtonColor: 0xa49683,
    liningColor: 0x887d70,
    ringColor: 0x9c9081
  }
};

/* --------------------------------------------------------------------------
   Procedural PBR Texture Generators (cached per style)
   -------------------------------------------------------------------------- */
const textureCache = {};

function getAramidTextures() {
  if (textureCache.aramid) return textureCache.aramid;

  const size = 512;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');

  cCtx.fillStyle = '#1e1f21';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#606060';
  bCtx.fillRect(0, 0, size, size);

  const cell = 12;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const idx = ((x / cell) + (y / cell)) % 4;
      const isWarp = idx < 2;
      const shade = isWarp ? '#2c2e31' : '#18191b';
      const bump = isWarp ? '#d4d4d4' : '#3a3a3a';
      cCtx.fillStyle = shade;
      cCtx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
      bCtx.fillStyle = bump;
      bCtx.fillRect(x + 1, y + 1, cell - 2, cell - 2);

      // Fine fiber sheen line
      cCtx.fillStyle = isWarp ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)';
      cCtx.fillRect(x + 2, y + 2, isWarp ? cell - 4 : 2, isWarp ? 2 : cell - 4);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  [map, bumpMap].forEach((tex) => {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3.2, 6.4);
    tex.anisotropy = 8;
  });
  map.colorSpace = THREE.SRGBColorSpace;

  textureCache.aramid = { map, bumpMap };
  return textureCache.aramid;
}

function getLeatherBumpTexture() {
  if (textureCache.leatherBump) return textureCache.leatherBump;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random organic pebbled grain
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 2.5 + rand() * 5.2;
    const ry = 2.2 + rand() * 4.5;
    const rot = rand() * Math.PI;
    const bright = Math.floor(138 + rand() * 90);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = `rgb(${bright},${bright},${bright})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,30,30,0.45)';
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.4, 4.8);
  tex.anisotropy = 8;
  textureCache.leatherBump = tex;
  return tex;
}

function getKnurledBumpTexture() {
  if (textureCache.knurled) return textureCache.knurled;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#383838';
  ctx.fillRect(0, 0, size, size);

  const step = 12;
  ctx.fillStyle = '#e5e5e5';
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + step / 2, y + 1);
      ctx.lineTo(x + step - 1, y + step / 2);
      ctx.lineTo(x + step / 2, y + step - 1);
      ctx.lineTo(x + 1, y + step / 2);
      ctx.closePath();
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.2, 16);
  tex.anisotropy = 8;
  textureCache.knurled = tex;
  return tex;
}

function getMicroMatteBumpTexture() {
  if (textureCache.matte) return textureCache.matte;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(size, size);
  let seed = 4242;
  for (let i = 0; i < imgData.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = 112 + (seed % 32);
    imgData.data[i] = v;
    imgData.data[i + 1] = v;
    imgData.data[i + 2] = v;
    imgData.data[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 6);
  textureCache.matte = tex;
  return tex;
}

/* --------------------------------------------------------------------------
   2D Shape Builders for Extruded Case Shell, Camera Cutouts & Bezels
   -------------------------------------------------------------------------- */
function createRoundedRectPath(w, h, r, cx = 0, cy = 0, isHole = false) {
  const hw = w / 2;
  const hh = h / 2;
  const cr = Math.min(r, hw - 0.002, hh - 0.002);
  const path = isHole ? new THREE.Path() : new THREE.Shape();

  if (!isHole) {
    path.moveTo(cx - hw + cr, cy - hh);
    path.lineTo(cx + hw - cr, cy - hh);
    path.quadraticCurveTo(cx + hw, cy - hh, cx + hw, cy - hh + cr);
    path.lineTo(cx + hw, cy + hh - cr);
    path.quadraticCurveTo(cx + hw, cy + hh, cx + hw - cr, cy + hh);
    path.lineTo(cx - hw + cr, cy + hh);
    path.quadraticCurveTo(cx - hw, cy + hh, cx - hw, cy + hh - cr);
    path.lineTo(cx - hw, cy - hh + cr);
    path.quadraticCurveTo(cx - hw, cy - hh, cx - hw + cr, cy - hh);
  } else {
    // Clockwise for holes so Three.js winding is strictly correct
    path.moveTo(cx - hw + cr, cy - hh);
    path.quadraticCurveTo(cx - hw, cy - hh, cx - hw, cy - hh + cr);
    path.lineTo(cx - hw, cy + hh - cr);
    path.quadraticCurveTo(cx - hw, cy + hh, cx - hw + cr, cy + hh);
    path.lineTo(cx + hw - cr, cy + hh);
    path.quadraticCurveTo(cx + hw, cy + hh, cx + hw, cy + hh - cr);
    path.lineTo(cx + hw, cy - hh + cr);
    path.quadraticCurveTo(cx + hw, cy - hh, cx + hw - cr, cy - hh);
    path.lineTo(cx - hw + cr, cy - hh);
  }
  return path;
}

function createBodyMaterial(preset) {
  const isClear = preset.style === 'clear' || preset.style === 'frosted';
  if (isClear) {
    return new THREE.MeshPhysicalMaterial({
      color: preset.color,
      roughness: preset.roughness,
      metalness: preset.metalness,
      transmission: preset.transmission,
      thickness: 0.14,
      ior: 1.52,
      transparent: true,
      opacity: preset.opacity,
      clearcoat: preset.style === 'clear' ? 0.95 : 0.18,
      clearcoatRoughness: preset.style === 'clear' ? 0.08 : 0.5,
      envMapIntensity: 1.15
    });
  }

  const matConfig = {
    color: preset.color,
    roughness: preset.roughness,
    metalness: preset.metalness,
    envMapIntensity: 0.9
  };

  if (preset.style === 'aramid') {
    const aramid = getAramidTextures();
    matConfig.map = aramid.map;
    matConfig.bumpMap = aramid.bumpMap;
    matConfig.bumpScale = 0.008;
    matConfig.clearcoat = 0.12;
    matConfig.clearcoatRoughness = 0.55;
  } else if (preset.style === 'leather') {
    matConfig.bumpMap = getLeatherBumpTexture();
    matConfig.bumpScale = 0.0075;
    matConfig.sheen = 0.25;
    matConfig.sheenRoughness = 0.65;
  } else if (preset.style === 'rugged') {
    matConfig.bumpMap = getMicroMatteBumpTexture();
    matConfig.bumpScale = 0.004;
  } else if (preset.style === 'silicone') {
    matConfig.bumpMap = getMicroMatteBumpTexture();
    matConfig.bumpScale = 0.0018;
    matConfig.sheen = 0.18;
    matConfig.sheenRoughness = 0.8;
  }

  return new THREE.MeshPhysicalMaterial(matConfig);
}

/* --------------------------------------------------------------------------
   Build Procedural 3D Phone Case Group (Centered at Origin)
   Note: Back face points toward +Z, Front hollow screen opening faces -Z
   -------------------------------------------------------------------------- */
function resolveFinishPreset(finishName, finishHex) {
  if (FINISH_MATERIALS[finishName]) {
    return FINISH_MATERIALS[finishName];
  }
  const fallbackColor = typeof finishHex === 'string'
    ? parseInt(finishHex.replace('#', ''), 16)
    : 0x222325;
  const safeColor = Number.isFinite(fallbackColor) ? fallbackColor : 0x222325;
  return {
    style: 'silicone',
    color: safeColor,
    roughness: 0.72,
    metalness: 0.02,
    bezelColor: safeColor,
    bezelMetal: 0.15,
    buttonColor: safeColor,
    actionButtonColor: safeColor,
    liningColor: 0x242423,
    ringColor: 0x6b6a66
  };
}

function buildPhoneCaseGroup(modelId, finishName, finishHex) {
  const spec = MODEL_SPECS[modelId] || MODEL_SPECS['iphone-16-pro'];
  const preset = resolveFinishPreset(finishName, finishHex);
  const group = new THREE.Group();

  const isClear = preset.style === 'clear' || preset.style === 'frosted';
  const isRugged = preset.style === 'rugged';
  const wallThickness = isRugged ? spec.wall * 1.24 : spec.wall;
  const backThickness = isRugged ? 0.028 : 0.022;
  const shellDepth = isRugged ? spec.d * 1.1 : spec.d;

  const bodyMat = createBodyMaterial(preset);

  const bezelMat = new THREE.MeshStandardMaterial({
    color: preset.bezelColor,
    roughness: isClear ? 0.15 : 0.32,
    metalness: preset.bezelMetal,
    transparent: isClear,
    opacity: isClear ? 0.72 : 1.0
  });

  const buttonMat = new THREE.MeshStandardMaterial({
    color: preset.buttonColor,
    roughness: 0.3,
    metalness: isClear ? 0.15 : 0.72
  });

  const actionButtonMat = new THREE.MeshStandardMaterial({
    color: preset.actionButtonColor,
    roughness: 0.32,
    metalness: preset.actionButtonColor === 0xb84c24 ? 0.65 : (isClear ? 0.15 : 0.72)
  });

  const liningMat = new THREE.MeshStandardMaterial({
    color: preset.liningColor,
    roughness: 0.92,
    metalness: 0.0,
    bumpMap: getMicroMatteBumpTexture(),
    bumpScale: 0.0025
  });

  const magRingMat = new THREE.MeshStandardMaterial({
    color: preset.ringColor,
    roughness: isClear ? 0.25 : 0.55,
    metalness: isClear ? 0.05 : 0.2
  });

  const cam = spec.camera;

  // 1. Backplate with true boolean hole for camera module
  const backShape = createRoundedRectPath(spec.w, spec.h, spec.r, 0, 0, false);
  const camHole = createRoundedRectPath(cam.w, cam.h, cam.r, cam.x, cam.y, true);
  backShape.holes.push(camHole);

  const backGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: backThickness,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 4,
    curveSegments: 24
  });
  // Place backplate at the +Z side of the case
  backGeo.translate(0, 0, shellDepth / 2 - backThickness);
  const backMesh = new THREE.Mesh(backGeo, bodyMat);
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  group.add(backMesh);

  // 2. Perimeter Side Walls + Raised Front Lip (hollow interior)
  const wallShape = createRoundedRectPath(spec.w, spec.h, spec.r, 0, 0, false);
  const innerW = spec.w - wallThickness * 2;
  const innerH = spec.h - wallThickness * 2;
  const innerR = Math.max(0.025, spec.r - wallThickness * 0.85);
  const innerHole = createRoundedRectPath(innerW, innerH, innerR, 0, 0, true);
  wallShape.holes.push(innerHole);

  const wallGeo = new THREE.ExtrudeGeometry(wallShape, {
    depth: shellDepth - 0.012,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 4,
    curveSegments: 24
  });
  wallGeo.translate(0, 0, -shellDepth / 2 + 0.006);
  const wallMesh = new THREE.Mesh(wallGeo, bodyMat);
  wallMesh.castShadow = true;
  wallMesh.receiveShadow = true;
  group.add(wallMesh);

  // 3. Subtle Front Screen Retention Lip (inner chamfer toward -Z)
  const lipShape = createRoundedRectPath(spec.w - 0.004, spec.h - 0.004, spec.r - 0.003, 0, 0, false);
  const lipHole = createRoundedRectPath(innerW - 0.012, innerH - 0.012, Math.max(0.02, innerR - 0.006), 0, 0, true);
  lipShape.holes.push(lipHole);
  const lipGeo = new THREE.ExtrudeGeometry(lipShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 3,
    curveSegments: 20
  });
  lipGeo.translate(0, 0, -shellDepth / 2 - 0.004);
  const lipMesh = new THREE.Mesh(lipGeo, bodyMat);
  group.add(lipMesh);

  // 4. Interior Microfiber Lining (on opaque cases, visible when rotating to Front)
  const liningFaceZ = shellDepth / 2 - backThickness - 0.011;
  if (!isClear) {
    const lineShape = createRoundedRectPath(innerW + 0.008, innerH + 0.008, innerR, 0, 0, false);
    const lineCamHole = createRoundedRectPath(cam.w + 0.006, cam.h + 0.006, cam.r, cam.x, cam.y, true);
    lineShape.holes.push(lineCamHole);
    const lineGeo = new THREE.ExtrudeGeometry(lineShape, {
      depth: 0.005,
      bevelEnabled: false,
      curveSegments: 20
    });
    lineGeo.translate(0, 0, liningFaceZ);
    const lineMesh = new THREE.Mesh(lineGeo, liningMat);
    lineMesh.receiveShadow = true;
    group.add(lineMesh);
  }

  // 5. Flush N52 MagSafe Magnetic Ring + Alignment Bar
  const ringZ = isClear
    ? shellDepth / 2 - backThickness * 0.45
    : liningFaceZ - 0.003;
  magRingMat.side = THREE.DoubleSide;
  const ringGeo = new THREE.RingGeometry(0.175, 0.215, 64);
  const ringMesh = new THREE.Mesh(ringGeo, magRingMat);
  ringMesh.position.set(0, -0.02, ringZ);
  group.add(ringMesh);

  const alignGeo = new THREE.CapsuleGeometry(0.017, 0.075, 6, 12);
  const alignMesh = new THREE.Mesh(alignGeo, magRingMat);
  alignMesh.scale.set(1, 1, 0.22);
  alignMesh.position.set(0, -0.325, ringZ);
  group.add(alignMesh);

  // 6. Raised Machined Camera Bezel Ring (protruding cleanly from +Z backplate)
  const bezelPad = 0.03;
  const bezelShape = createRoundedRectPath(cam.w + bezelPad * 2, cam.h + bezelPad * 2, cam.r + bezelPad * 0.85, cam.x, cam.y, false);
  const bezelHole = createRoundedRectPath(cam.w, cam.h, cam.r, cam.x, cam.y, true);
  bezelShape.holes.push(bezelHole);

  const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.006,
    bevelSegments: 4,
    curveSegments: 24
  });
  bezelGeo.translate(0, 0, shellDepth / 2 + 0.003);
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.castShadow = true;
  group.add(bezelMesh);

  // 7. Precision Machined Side Buttons (Right edge +X = Volume/Action, Left edge -X = Power)
  const addPillButton = (x, y, h, mat, protrude = 0.015) => {
    const geo = new THREE.CapsuleGeometry(0.015, Math.max(0.01, h - 0.03), 6, 12);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.scale.set(0.85, 1, 1.35);
    mesh.position.set(x, y, 0.002);
    mesh.castShadow = true;
    group.add(mesh);
  };

  const rightX = spec.w / 2 + 0.008;
  const leftX = -spec.w / 2 - 0.008;

  // Action button + Volume Up + Volume Down on +X rail
  addPillButton(rightX, 0.43, 0.068, actionButtonMat);
  addPillButton(rightX, 0.27, 0.125, buttonMat);
  addPillButton(rightX, 0.105, 0.125, buttonMat);

  // Power button + subtle Camera Control capacitive bar on -X rail
  addPillButton(leftX, 0.23, 0.165, buttonMat);
  if (modelId.startsWith('iphone-16')) {
    const capGeo = new THREE.BoxGeometry(0.012, 0.12, 0.032);
    const capMat = new THREE.MeshStandardMaterial({ color: 0x161617, roughness: 0.25, metalness: 0.5 });
    const capMesh = new THREE.Mesh(capGeo, capMat);
    capMesh.position.set(leftX + 0.004, -0.22, 0.002);
    group.add(capMesh);
  }

  // 8. Micro-Knurled Side Grip Rails & Chamfered Corner Bumpers for Terra Rugged
  if (isRugged) {
    const knurlMat = new THREE.MeshStandardMaterial({
      color: preset.color,
      roughness: 0.85,
      metalness: 0.04,
      bumpMap: getKnurledBumpTexture(),
      bumpScale: 0.014
    });
    const railH = spec.h * 0.62;
    const railGeo = new THREE.BoxGeometry(0.014, railH, shellDepth * 0.62);

    const railRight = new THREE.Mesh(railGeo, knurlMat);
    railRight.position.set(spec.w / 2 + 0.002, -0.1, 0);
    group.add(railRight);

    const railLeft = new THREE.Mesh(railGeo, knurlMat);
    railLeft.position.set(-spec.w / 2 - 0.002, -0.1, 0);
    group.add(railLeft);
  }

  // 9. Bottom Port Detail (USB-C opening + Speaker Grilles, visible when inspecting Bottom)
  const portMat = new THREE.MeshStandardMaterial({ color: 0x111112, roughness: 0.9, metalness: 0.1 });
  const bottomY = -spec.h / 2 - 0.001;
  const usbcGeo = new THREE.CapsuleGeometry(0.018, 0.09, 4, 8);
  const usbcMesh = new THREE.Mesh(usbcGeo, portMat);
  usbcMesh.rotation.z = Math.PI / 2;
  usbcMesh.scale.set(1, 1, 0.65);
  usbcMesh.position.set(0, bottomY, 0);
  group.add(usbcMesh);

  for (let i = 0; i < 4; i++) {
    const dotGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.012, 10);
    const dotL = new THREE.Mesh(dotGeo, portMat);
    dotL.position.set(-0.14 - i * 0.024, bottomY, 0);
    group.add(dotL);

    const dotR = new THREE.Mesh(dotGeo, portMat);
    dotR.position.set(0.14 + i * 0.024, bottomY, 0);
    group.add(dotR);
  }

  if (spec.bottomPort === 'spen') {
    const spenGeo = new THREE.CapsuleGeometry(0.016, 0.028, 4, 8);
    const spenMesh = new THREE.Mesh(spenGeo, portMat);
    spenMesh.rotation.z = Math.PI / 2;
    spenMesh.position.set(-0.275, bottomY, 0);
    group.add(spenMesh);
  }

  // Center strictly by bounding box so orbit pivot is exact optical center
  const box = new THREE.Box3().setFromObject(group);
  const center = box.getCenter(new THREE.Vector3());
  group.position.sub(center);

  return group;
}

/* --------------------------------------------------------------------------
   Soft Contact Shadow Plane (Warm Studio Plinth)
   -------------------------------------------------------------------------- */
function createContactShadow() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(21, 21, 20, 0.22)');
  grad.addColorStop(0.55, 'rgba(21, 21, 20, 0.07)');
  grad.addColorStop(1, 'rgba(21, 21, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.9), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.92;
  return mesh;
}

/* --------------------------------------------------------------------------
   Camera Presets (Centered on Origin)
   -------------------------------------------------------------------------- */
const CAMERA_PRESETS = {
  default: new THREE.Vector3(1.04, 0.36, 2.98),
  back: new THREE.Vector3(0.0, 0.06, 3.16),
  front: new THREE.Vector3(0.0, 0.06, -3.16),
  side: new THREE.Vector3(3.12, 0.06, 0.2),
  top: new THREE.Vector3(0.0, 3.12, 0.46),
  bottom: new THREE.Vector3(0.0, -3.12, 0.46)
};

/* --------------------------------------------------------------------------
   Public Controller Factory
   -------------------------------------------------------------------------- */
function createViewer(container, initialConfig) {
  let disposed = false;
  let rafId = null;
  let caseRoot = new THREE.Group();
  let currentMeshGroup = null;
  let tween = null;
  const gltfLoader = new GLTFLoader();

  // Renderer
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = false;

  const canvas = renderer.domElement;
  canvas.className = 'viewer3d__canvas';
  canvas.setAttribute('aria-label', 'Interactive 3D phone case viewer. Drag to rotate 360 degrees, scroll or pinch to zoom.');
  container.innerHTML = '';
  container.appendChild(canvas);

  // Scene & Studio Environment (harmonized with warm stone studio plinth)
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xefeeeb);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  // Multi-point studio lighting so all 6 faces (front, back, sides, top, bottom) read clearly
  const hemiLight = new THREE.HemisphereLight(0xfffdf8, 0xdfd8cc, 0.88);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff7ec, 1.4);
  keyLight.position.set(2.4, 3.2, 3.6);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xf2f6ff, 0.8);
  fillLight.position.set(-2.8, 1.4, -2.6);
  scene.add(fillLight);

  const bottomBounce = new THREE.DirectionalLight(0xf5f0e6, 0.55);
  bottomBounce.position.set(0.4, -3.0, 1.2);
  scene.add(bottomBounce);

  scene.add(caseRoot);
  const contactShadow = createContactShadow();
  scene.add(contactShadow);

  // Camera
  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 320);
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
  camera.position.copy(CAMERA_PRESETS.default);
  renderer.setSize(width, height, false);

  // OrbitControls — smooth damped full 360° orbit + scroll/pinch zoom + centered pivot
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.zoomSpeed = 0.85;
  controls.rotateSpeed = 0.78;
  controls.minDistance = 1.65;
  controls.maxDistance = 4.6;
  controls.minPolarAngle = 0.02;
  controls.maxPolarAngle = Math.PI - 0.02;
  controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_ROTATE
  };
  controls.update();

  // Interrupt smooth camera preset tween if user manually interacts
  controls.addEventListener('start', () => {
    tween = null;
  });

  function clearCaseGroup() {
    if (!currentMeshGroup) return;
    caseRoot.remove(currentMeshGroup);
    currentMeshGroup.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    currentMeshGroup = null;
  }

  function loadCase(config) {
    if (disposed) return;
    clearCaseGroup();

    // Optional future .glb support if model3dUrl is provided on a product/finish
    if (config && config.model3dUrl) {
      gltfLoader.load(
        config.model3dUrl,
        (gltf) => {
          if (disposed) return;
          clearCaseGroup();
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          model.scale.setScalar(1.55 / maxDim);
          const scaledBox = new THREE.Box3().setFromObject(model);
          const center = scaledBox.getCenter(new THREE.Vector3());
          model.position.sub(center);
          currentMeshGroup = model;
          caseRoot.add(model);
        },
        undefined,
        () => {
          // Fall back cleanly to procedural case if .glb fails
          if (disposed) return;
          currentMeshGroup = buildPhoneCaseGroup(config.modelId, config.finishName, config.finishHex);
          caseRoot.add(currentMeshGroup);
        }
      );
      return;
    }

    currentMeshGroup = buildPhoneCaseGroup(config.modelId, config.finishName, config.finishHex);
    caseRoot.add(currentMeshGroup);
  }

  function animateCameraTo(targetPos) {
    tween = {
      startPos: camera.position.clone(),
      endPos: targetPos.clone(),
      startTime: performance.now(),
      duration: 420
    };
  }

  function setPreset(name) {
    const presetPos = CAMERA_PRESETS[name] || CAMERA_PRESETS.default;
    animateCameraTo(presetPos);
  }

  function resetView() {
    animateCameraTo(CAMERA_PRESETS.default);
  }

  function snapCamera(posArray) {
    tween = null;
    if (Array.isArray(posArray) && posArray.length === 3) {
      camera.position.set(posArray[0], posArray[1], posArray[2]);
      controls.target.set(0, 0, 0);
      controls.update();
      renderer.render(scene, camera);
    }
  }

  // Responsive ResizeObserver
  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return;
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w <= 0 || h <= 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  });
  resizeObserver.observe(container);

  // Animation loop
  function tick(now) {
    if (disposed) return;
    rafId = requestAnimationFrame(tick);

    if (tween) {
      const t = Math.min(1, (now - tween.startTime) / tween.duration);
      const eased = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(tween.startPos, tween.endPos, eased);
      controls.target.set(0, 0, 0);
      if (t >= 1) tween = null;
    }

    controls.update();
    renderer.render(scene, camera);
  }

  loadCase(initialConfig);
  rafId = requestAnimationFrame(tick);

  return {
    update: loadCase,
    resetView,
    setPreset,
    snapCamera,
    getCameraState: () => ({
      position: camera.position.toArray(),
      target: controls.target.toArray(),
      distance: camera.position.distanceTo(controls.target)
    }),
    getActiveFinishColor: () => {
      if (!currentMeshGroup) return null;
      const mesh = currentMeshGroup.children[0];
      return mesh && mesh.material && mesh.material.color
        ? '#' + mesh.material.color.getHexString()
        : null;
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      clearCaseGroup();
      contactShadow.geometry.dispose();
      contactShadow.material.map.dispose();
      contactShadow.material.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    }
  };
}

window.MyCase3DViewer = {
  create: createViewer,
  isWebGLSupported: () => {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (_) {
      return false;
    }
  }
};

window.dispatchEvent(new CustomEvent('mycase:3d-ready'));
