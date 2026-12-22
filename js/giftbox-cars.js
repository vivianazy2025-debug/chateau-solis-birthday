// =============================================================================
// 10 Photorealistic Matte Satin Gift Boxes + Private Viewing 3D Supercar Stage
// - Uses alpha-matted photographic 3D isometric gift boxes (assets/giftbox_0..9.png)
//   with realistic sunset ground contact shadows on the travertine courtyard
// - Full-bleed Private Viewing stage: volumetric car-colored spotlight cone,
//   subtle architectural sunburst rays, dark obsidian mirror floor reflection,
//   razor-thin concentric orbital halo ring + tracking dot, high-poly GLB car
// - Directly under car body: ONLY elegant serif Chinese & italic gold English name
// =============================================================================

export const SUPERCARS = [
  {
    id: 0, roman: 'I', brandZh: '兰博基尼', en: 'Huracán EVO',
    color: 0xe6b417, caliper: 0xd92626, glowRgb: '230, 178, 30', ringHex: 0xf4cf68, style: 'lambo',
    hero: { x: 0.662, y: 0.706, depth: 0.72, scale: 0.76 },
    courtyard: { x: 0.548, y: 0.642, depth: 0.66, scale: 0.92 }
  },
  {
    id: 1, roman: 'II', brandZh: '保时捷', en: '718 Cayman GT4 RS',
    color: 0xeef1f5, caliper: 0xe6b800, glowRgb: '215, 224, 240', ringHex: 0xe9eef8, style: 'porsche',
    hero: { x: 0.722, y: 0.728, depth: 0.74, scale: 0.79 },
    courtyard: { x: 0.626, y: 0.654, depth: 0.68, scale: 0.96 }
  },
  {
    id: 2, roman: 'III', brandZh: '兰博基尼', en: 'Aventador SVJ',
    color: 0xe55512, caliper: 0xffc830, glowRgb: '232, 92, 32', ringHex: 0xff9d5c, style: 'lambo',
    hero: { x: 0.787, y: 0.750, depth: 0.76, scale: 0.82 },
    courtyard: { x: 0.714, y: 0.668, depth: 0.70, scale: 1.00 }
  },
  {
    id: 3, roman: 'IV', brandZh: '法拉利', en: '488 Pista',
    color: 0x161922, caliper: 0xe0b526, glowRgb: '185, 162, 118', ringHex: 0xe6c989, style: 'ferrari',
    hero: { x: 0.858, y: 0.772, depth: 0.78, scale: 0.85 },
    courtyard: { x: 0.816, y: 0.682, depth: 0.72, scale: 1.04 }
  },
  {
    id: 4, roman: 'V', brandZh: '兰博基尼', en: 'Huracán STO',
    color: 0xc5a05d, caliper: 0xd92626, glowRgb: '218, 178, 108', ringHex: 0xf4d898, style: 'lambo',
    hero: { x: 0.935, y: 0.796, depth: 0.81, scale: 0.88 },
    courtyard: { x: 0.936, y: 0.704, depth: 0.75, scale: 1.08 }
  },
  {
    id: 5, roman: 'VI', brandZh: '法拉利', en: '488 GTB',
    color: 0x1a5fd4, caliper: 0xf0c228, glowRgb: '52, 128, 240', ringHex: 0x7cb8ff, style: 'ferrari',
    hero: { x: 0.562, y: 0.808, depth: 0.84, scale: 0.94 },
    courtyard: { x: 0.320, y: 0.710, depth: 0.78, scale: 1.12 }
  },
  {
    id: 6, roman: 'VII', brandZh: '迈凯伦', en: '570S Coupé',
    color: 0xc0c8d4, caliper: 0xff621a, glowRgb: '190, 204, 224', ringHex: 0xdbe5f2, style: 'mclaren',
    hero: { x: 0.629, y: 0.842, depth: 0.87, scale: 0.98 },
    courtyard: { x: 0.398, y: 0.742, depth: 0.82, scale: 1.20 }
  },
  {
    id: 7, roman: 'VIII', brandZh: '兰博基尼', en: 'Huracán Performante',
    color: 0x26b82e, caliper: 0xffc824, glowRgb: '58, 196, 86', ringHex: 0x7ee892, style: 'lambo',
    hero: { x: 0.705, y: 0.874, depth: 0.90, scale: 1.02 },
    courtyard: { x: 0.503, y: 0.768, depth: 0.86, scale: 1.28 }
  },
  {
    id: 8, roman: 'IX', brandZh: '法拉利', en: '488 Spider',
    color: 0x525a66, caliper: 0xe62020, glowRgb: '148, 162, 184', ringHex: 0xc8d2e0, style: 'ferrari',
    hero: { x: 0.789, y: 0.906, depth: 0.93, scale: 1.07 },
    courtyard: { x: 0.638, y: 0.812, depth: 0.91, scale: 1.38 }
  },
  {
    id: 9, roman: 'X', brandZh: '法拉利', en: 'F8 Tributo',
    color: 0xb81020, caliper: 0xf2c226, glowRgb: '196, 28, 46', ringHex: 0xe86472, style: 'ferrari',
    hero: { x: 0.881, y: 0.938, depth: 0.96, scale: 1.12 },
    courtyard: { x: 0.822, y: 0.864, depth: 0.96, scale: 1.48 }
  }
];

export class GiftBoxCarSystem {
  constructor({ overlayEl, modalEl, canvasEl, zhNameEl, enNameEl, giftIndexEl, audio, onStateUpdate, onAllOpened }) {
    this.overlayEl = overlayEl;
    this.modalEl = modalEl;
    this.canvasEl = canvasEl;
    this.zhNameEl = zhNameEl;
    this.enNameEl = enNameEl;
    this.giftIndexEl = giftIndexEl;
    this.audio = audio;
    this.onStateUpdate = onStateUpdate;
    this.onAllOpened = onAllOpened;

    this.opened = new Array(10).fill(false);
    this.revealTarget = new Float32Array(10);
    this.revealCurrent = new Float32Array(10);
    this.burstFX = [];
    this.boxEls = [];
    this.activeCarId = -1;
    this.allCelebrated = false;

    this.THREE = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.carGroup = null;
    this.reflectGroup = null;
    this.ringMesh = null;
    this.ringDot = null;
    this.spotLight = null;
    this.glbTemplate = null;
    this.glbLoadPromise = null;

    this.carRotY = 0.56;
    this.carRotX = 0.11;
    this.targetRotY = 0.56;
    this.targetRotX = 0.11;
    this.carZoom = 1.0;
    this.targetCarZoom = 1.0;
    this.isDraggingCar = false;
    this.lastX = 0;
    this.lastY = 0;
    this.rafId = 0;

    this._buildGiftBoxDOM();
    this._bindCarControls();
  }

  getOpenedCount() {
    return this.opened.filter(Boolean).length;
  }

  resetAll() {
    this.opened.fill(false);
    this.revealTarget.fill(0);
    this.revealCurrent.fill(0);
    this.allCelebrated = false;
    this.closeShowcase(true);
    this.boxEls.forEach(el => {
      el.classList.remove('opened', 'opening');
      el.style.display = '';
    });
    if (this.onStateUpdate) this.onStateUpdate(0, 10);
  }

  _buildGiftBoxDOM() {
    this.overlayEl.innerHTML = '';
    this.boxEls = SUPERCARS.map((car) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gift-box-btn';
      btn.dataset.carId = String(car.id);
      btn.setAttribute('aria-label', `开启第 ${car.id + 1} 号礼盒`);
      btn.innerHTML = `
        <span class="gift-pedestal-glow"></span>
        <span class="gift-shadow"></span>
        <img class="gift-photo-img" src="./assets/giftbox_${car.id}.png?v=lux3" alt="" draggable="false" />
        <span class="gift-num-tag">NO.${car.roman}</span>
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.openGiftBox(car.id);
      });
      this.overlayEl.appendChild(btn);
      return btn;
    });
  }

  updatePositions(viewKey, imgToScreen, effectiveZoom, curPx, curPy, dpr, transitioning, blend, plateH = 900) {
    const show = (viewKey === 'hero' || viewKey === 'courtyard');
    this.overlayEl.style.display = show ? '' : 'none';
    if (!show) return { leftOff: 0, rightOff: 0 };

    const fade = transitioning ? Math.max(0, 1 - Math.sin(blend * Math.PI) * 2.4) : 1;
    // Universal viewport-proportional scaling anchored to rendered 16:9 image height:
    // guarantees 1:1 exact perspective fit on Desktop, Portrait Phone, Landscape Phone & Tablet!
    const refScale = Math.max(0.42, Math.min(1.16, plateH / 900));
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let leftOff = 0;
    let rightOff = 0;

    for (let i = 0; i < SUPERCARS.length; i++) {
      const car = SUPERCARS[i];
      const el = this.boxEls[i];
      if (this.opened[i]) {
        el.style.display = 'none';
        continue;
      }
      el.style.display = '';
      const pos = viewKey === 'courtyard' ? car.courtyard : car.hero;
      const [sx, sy] = imgToScreen(pos.x, pos.y, pos.depth, effectiveZoom, curPx, curPy);
      const cssX = sx / dpr;
      const cssY = sy / dpr;
      const sc = pos.scale * refScale;

      const margin = 46 * sc;
      const offLeft = cssX < -margin;
      const offRight = cssX > vw + margin;
      const offVert = cssY < -margin || cssY > vh + margin;
      if (offLeft) leftOff++;
      if (offRight) rightOff++;

      const hidden = offLeft || offRight || offVert;
      el.style.visibility = hidden ? 'hidden' : 'visible';
      el.style.pointerEvents = hidden ? 'none' : 'auto';
      el.style.left = `${cssX}px`;
      el.style.top = `${cssY}px`;
      el.style.zIndex = String(10 + Math.round(pos.y * 100));
      el.style.opacity = hidden ? '0' : String(fade);
      el.style.transform = `translate(-50%, -66%) scale(${sc.toFixed(3)})`;
      el.dataset.sx = String(cssX);
      el.dataset.sy = String(cssY);
    }
    return { leftOff, rightOff };
  }

  tick(dt) {
    for (let i = 0; i < 10; i++) {
      const diff = this.revealTarget[i] - this.revealCurrent[i];
      if (Math.abs(diff) > 0.001) {
        this.revealCurrent[i] += diff * Math.min(1, dt * 4.5);
      } else {
        this.revealCurrent[i] = this.revealTarget[i];
      }
    }
    for (let i = this.burstFX.length - 1; i >= 0; i--) {
      this.burstFX[i].t += dt;
      if (this.burstFX[i].t > 1.25) this.burstFX.splice(i, 1);
    }
  }

  drawBursts(ctx, dpr) {
    if (!this.burstFX.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of this.burstFX) {
      const life = b.t / 1.25;
      const alpha = Math.max(0, 1 - life);
      const cx = b.x * dpr, cy = b.y * dpr;
      const r = (18 + life * 94) * dpr;
      ctx.strokeStyle = `rgba(255, 224, 152, ${alpha * 0.78})`;
      ctx.lineWidth = Math.max(1.4, 2.8 * (1 - life) * dpr);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();

      for (let k = 0; k < 18; k++) {
        const ang = (k / 18) * Math.PI * 2 + b.seed;
        const dist = (14 + life * (65 + (k % 4) * 18)) * dpr;
        const px = cx + Math.cos(ang) * dist;
        const py = cy + Math.sin(ang) * dist - life * 26 * dpr;
        ctx.fillStyle = k % 2 ? `rgba(255, 246, 208, ${alpha})` : `rgba(255, 204, 112, ${alpha})`;
        ctx.beginPath(); ctx.arc(px, py, (2.2 * (1 - life * 0.5)) * dpr, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  pickUnopenedBoxNear(nx, ny, maxDist = 135) {
    const px = nx * window.innerWidth;
    const py = ny * window.innerHeight;
    let bestId = -1, bestDist = maxDist;
    for (let i = 0; i < SUPERCARS.length; i++) {
      if (this.opened[i]) continue;
      const el = this.boxEls[i];
      if (!el || el.style.display === 'none' || el.style.visibility === 'hidden') continue;
      const sx = parseFloat(el.dataset.sx || '-999');
      const sy = parseFloat(el.dataset.sy || '-999');
      if (sx < 0 || sx > window.innerWidth || sy < 0 || sy > window.innerHeight) continue;
      const d = Math.hypot(px - sx, py - sy);
      if (d < bestDist) { bestDist = d; bestId = i; }
    }
    return bestId;
  }

  highlightBoxNear(nx, ny) {
    const px = nx * window.innerWidth;
    const py = ny * window.innerHeight;
    let bestId = -1, bestDist = 115;
    for (let i = 0; i < SUPERCARS.length; i++) {
      const el = this.boxEls[i];
      if (!el) continue;
      el.classList.remove('hand-hover');
      if (this.opened[i] || el.style.display === 'none' || el.style.visibility === 'hidden') continue;
      const sx = parseFloat(el.dataset.sx || '-999');
      const sy = parseFloat(el.dataset.sy || '-999');
      if (sx < 0 || sx > window.innerWidth || sy < 0 || sy > window.innerHeight) continue;
      const d = Math.hypot(px - sx, py - sy);
      if (d < bestDist) { bestDist = d; bestId = i; }
    }
    if (bestId >= 0) this.boxEls[bestId].classList.add('hand-hover');
    return bestId;
  }

  async openGiftBox(carId) {
    if (this.activeCarId >= 0) return;
    const car = SUPERCARS[carId];
    if (!car || this.opened[carId]) return;

    this.activeCarId = carId;
    const boxEl = this.boxEls[carId];
    const bx = parseFloat(boxEl.dataset.sx || String(window.innerWidth * 0.5));
    const by = parseFloat(boxEl.dataset.sy || String(window.innerHeight * 0.6));

    boxEl.classList.add('opening');
    this.burstFX.push({ x: bx, y: by, t: 0, seed: carId * 1.1 });
    if (this.audio) this.audio.playGiftOpen();

    // Update Private Viewing spotlight tint & ONLY serif Chinese + italic gold English car name
    this.modalEl.style.setProperty('--car-glow-rgb', car.glowRgb);
    this.zhNameEl.textContent = car.brandZh;
    this.enNameEl.textContent = car.en;
    if (this.giftIndexEl) {
      this.giftIndexEl.textContent = `礼物 ${String(this.getOpenedCount() + 1).padStart(2, '0')} / 10`;
    }

    const stageWrap = this.modalEl.querySelector('.pv-stage-wrap');
    stageWrap.style.transition = 'none';
    stageWrap.style.transform = `translate(${(bx - window.innerWidth * 0.5) * 0.45}px, ${(by - window.innerHeight * 0.5) * 0.45}px) scale(0.24)`;
    stageWrap.style.opacity = '0';

    this.modalEl.classList.add('visible');
    requestAnimationFrame(() => {
      stageWrap.style.transition = 'transform 0.68s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease';
      stageWrap.style.transform = 'translate(0px, 0px) scale(1)';
      stageWrap.style.opacity = '1';
    });

    await this._ensureThree();
    await this._buildCarModel(car);

    this.targetRotY = 0.52;
    this.carRotY = -0.32;
    this.targetRotX = 0.08;
    this.carRotX = 0.08;
    this.targetCarZoom = 1.0;
    this.carZoom = 0.88;
    this._startCarRenderLoop();
  }

  closeShowcase(silent = false) {
    if (this.activeCarId < 0) {
      this.modalEl.classList.remove('visible');
      return;
    }
    const carId = this.activeCarId;
    this.activeCarId = -1;

    const boxEl = this.boxEls[carId];
    const bx = parseFloat(boxEl?.dataset.sx || String(window.innerWidth * 0.5));
    const by = parseFloat(boxEl?.dataset.sy || String(window.innerHeight * 0.72));
    const stageWrap = this.modalEl.querySelector('.pv-stage-wrap');

    if (!silent) {
      if (this.audio) this.audio.playCarPark();
      stageWrap.style.transition = 'transform 0.56s cubic-bezier(0.32, 0, 0.22, 1), opacity 0.45s ease';
      stageWrap.style.transform = `translate(${(bx - window.innerWidth * 0.5) * 0.58}px, ${(by - window.innerHeight * 0.5) * 0.58}px) scale(0.16)`;
      stageWrap.style.opacity = '0';

      setTimeout(() => {
        this.modalEl.classList.remove('visible');
        this._stopCarRenderLoop();

        this.opened[carId] = true;
        this.revealTarget[carId] = 1.0;
        if (boxEl) {
          boxEl.classList.remove('opening');
          boxEl.classList.add('opened');
          boxEl.style.display = 'none';
        }
        this.burstFX.push({ x: bx, y: by, t: 0, seed: carId * 2.3 });

        const count = this.getOpenedCount();
        if (this.onStateUpdate) this.onStateUpdate(count, SUPERCARS.length);

        if (count === SUPERCARS.length && !this.allCelebrated) {
          this.allCelebrated = true;
          setTimeout(() => {
            if (this.onAllOpened) this.onAllOpened();
          }, 520);
        }
      }, 460);
    } else {
      this.modalEl.classList.remove('visible');
      this._stopCarRenderLoop();
    }
  }

  rotateByWave(delta) {
    if (this.activeCarId < 0) return;
    this.targetRotY += delta * 2.2;
  }

  _bindCarControls() {
    const el = this.canvasEl;
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.isDraggingCar = true;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      el.setPointerCapture?.(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!this.isDraggingCar) return;
      e.stopPropagation();
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this.targetRotY += dx * 0.011;
      this.targetRotX = Math.max(-0.04, Math.min(0.42, this.targetRotX + dy * 0.005));
    });
    const endDrag = () => { this.isDraggingCar = false; };
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
    el.addEventListener('wheel', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.targetCarZoom = Math.max(0.78, Math.min(1.45, this.targetCarZoom - e.deltaY * 0.0008));
    }, { passive: false });

    let pinchDist0 = 0, zoom0 = 1;
    el.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        this.isDraggingCar = false;
        pinchDist0 = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        zoom0 = this.targetCarZoom;
      }
    }, { passive: true });
    el.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && pinchDist0 > 10) {
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        this.targetCarZoom = Math.max(0.78, Math.min(1.45, zoom0 * (d / pinchDist0)));
      }
    }, { passive: true });
  }

  async _ensureThree() {
    if (this.THREE && this.renderer) return;
    const [THREE, { GLTFLoader }, { DRACOLoader }] = await Promise.all([
      import('three'),
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/loaders/DRACOLoader.js')
    ]);
    this.THREE = THREE;
    this._GLTFLoader = GLTFLoader;
    this._DRACOLoader = DRACOLoader;

    const renderer = new THREE.WebGLRenderer({ canvas: this.canvasEl, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    this.renderer = renderer;

    const scene = new THREE.Scene();

    // Luxury dark-velvet automotive studio reflection rig (dramatic crisp specular lines on bodywork!)
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x05060b);
    const panels = [
      { pos: [0, 7.2, 0.5],   scale: [11, 0.16, 3.2], color: 0xfff4e0, mult: 6.2 }, // Razor overhead strip
      { pos: [7.2, 3.0, 4.0], scale: [0.2, 2.8, 9.0], color: 0xffd7a8, mult: 3.6 }, // Warm champagne side strip
      { pos: [-7.2, 2.6, -2], scale: [0.2, 2.4, 8.0], color: 0x9ac8ff, mult: 2.6 }, // Cool rim accent
      { pos: [0, 1.8, 8.0],   scale: [8.5, 1.2, 0.2], color: 0xffffff, mult: 2.2 }  // Subtle nose catchlight
    ];
    panels.forEach(cfg => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(cfg.color).multiplyScalar(cfg.mult) })
      );
      m.position.set(...cfg.pos);
      m.scale.set(...cfg.scale);
      envScene.add(m);
    });
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(envScene, 0.035).texture;
    pmrem.dispose();
    this.scene = scene;

    const camera = new THREE.PerspectiveCamera(31, 16 / 9, 0.1, 60);
    camera.position.set(0, 1.05, 6.2);
    camera.lookAt(0, 0.12, 0);
    this.camera = camera;

    const key = new THREE.DirectionalLight(0xfff1dc, 2.6);
    key.position.set(3.5, 8.0, 5.0);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xc2dcff, 1.3);
    rim.position.set(-6.0, 4.0, -5.0);
    scene.add(rim);

    this.spotLight = new THREE.PointLight(0xe86472, 2.2, 12);
    this.spotLight.position.set(0, 3.6, 2.2);
    scene.add(this.spotLight);

    // NO ugly solid plastic cylinder! Instead:
    // 1) Razor-thin luminous concentric orbital halo ring + delicate inner dashed ring + front tracking pearl!
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.68, 0.0085, 10, 128),
      new THREE.MeshBasicMaterial({ color: 0xe86472, transparent: true, opacity: 0.72 })
    );
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.y = 0.015;
    scene.add(outerRing);
    this.ringMesh = outerRing;

    const innerPts = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      innerPts.push(new THREE.Vector3(Math.cos(a) * 2.38, 0.014, Math.sin(a) * 2.38));
    }
    const innerGeo = new THREE.BufferGeometry().setFromPoints(innerPts);
    const innerMat = new THREE.LineDashedMaterial({ color: 0xf4d89c, dashSize: 0.14, gapSize: 0.14, transparent: true, opacity: 0.30 });
    const innerRing = new THREE.Line(innerGeo, innerMat);
    innerRing.computeLineDistances();
    scene.add(innerRing);

    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff2d2 })
    );
    dot.scale.set(1.6, 0.35, 1.0);
    dot.position.set(0, 0.02, 2.68);
    scene.add(dot);
    this.ringDot = dot;

    // 2) Soft dark obsidian mirror floor fade veil (blends the vertical mirrored car reflection seamlessly!)
    const veilCanvas = document.createElement('canvas');
    veilCanvas.width = 256; veilCanvas.height = 256;
    const vctx = veilCanvas.getContext('2d');
    const vg = vctx.createRadialGradient(128, 128, 12, 128, 128, 126);
    vg.addColorStop(0, 'rgba(7, 8, 13, 0.72)');
    vg.addColorStop(0.55, 'rgba(7, 8, 13, 0.88)');
    vg.addColorStop(1, 'rgba(7, 8, 13, 0.0)');
    vctx.fillStyle = vg;
    vctx.fillRect(0, 0, 256, 256);
    const veilTex = new THREE.CanvasTexture(veilCanvas);

    const floorVeil = new THREE.Mesh(
      new THREE.PlaneGeometry(8.8, 8.8),
      new THREE.MeshBasicMaterial({ map: veilTex, transparent: true, depthWrite: false })
    );
    floorVeil.rotation.x = -Math.PI / 2;
    floorVeil.position.y = 0.005;
    scene.add(floorVeil);

    // Real car group + mirrored vertical reflection group underneath!
    this.carGroup = new THREE.Group();
    this.reflectGroup = new THREE.Group();
    this.reflectGroup.scale.set(1, -0.82, 1);
    this.reflectGroup.position.y = -0.01;
    scene.add(this.reflectGroup);
    scene.add(this.carGroup);
  }

  async _loadGlbTemplate() {
    if (this.glbTemplate) return this.glbTemplate;
    if (!this.glbLoadPromise) {
      this.glbLoadPromise = new Promise((resolve) => {
        try {
          const loader = new this._GLTFLoader();
          const draco = new this._DRACOLoader();
          draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/');
          loader.setDRACOLoader(draco);
          loader.load('./assets/ferrari.glb', (gltf) => {
            this.glbTemplate = gltf.scene;
            resolve(this.glbTemplate);
          }, undefined, () => resolve(null));
        } catch (_) {
          resolve(null);
        }
      });
    }
    return this.glbLoadPromise;
  }

  _configurePaintedCar(template, car, isReflection) {
    const THREE = this.THREE;
    const model = template.clone(true);
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 4.5;
    const s = 4.65 / maxDim;
    model.scale.setScalar(s);
    const scaledBox = new THREE.Box3().setFromObject(model);
    const center = scaledBox.getCenter(new THREE.Vector3());
    model.position.set(-center.x, -scaledBox.min.y, -center.z);
    model.rotation.y = Math.PI * 0.5;

    const paintMat = new THREE.MeshPhysicalMaterial({
      color: car.color,
      metalness: car.color === 0x161922 ? 0.84 : car.color === 0xc0c8d4 ? 0.86 : 0.65,
      roughness: isReflection ? 0.34 : (car.color === 0x525a66 ? 0.32 : 0.14),
      clearcoat: isReflection ? 0.4 : (car.color === 0x525a66 ? 0.48 : 1.0),
      clearcoatRoughness: 0.04,
      envMapIntensity: isReflection ? 0.55 : 1.4,
      transparent: isReflection,
      opacity: isReflection ? 0.38 : 1.0
    });
    const detailMat = new THREE.MeshStandardMaterial({
      color: 0xe2e7ef, metalness: 0.94, roughness: 0.16,
      transparent: isReflection, opacity: isReflection ? 0.35 : 1.0
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a0f1a, metalness: 0.18, roughness: 0.04, clearcoat: 1.0,
      transparent: true, opacity: isReflection ? 0.25 : 0.86
    });
    const brakeMat = new THREE.MeshStandardMaterial({
      color: car.caliper, metalness: 0.35, roughness: 0.25,
      transparent: isReflection, opacity: isReflection ? 0.3 : 1.0
    });

    model.traverse((obj) => {
      if (!obj.isMesh) return;
      const name = (obj.name || '').toLowerCase();
      const matName = (obj.material?.name || '').toLowerCase();
      if (name.includes('body') || matName.includes('body') || matName.includes('paint')) {
        obj.material = paintMat;
      } else if (name.includes('glass') || matName.includes('glass')) {
        obj.material = glassMat;
      } else if (name.includes('rim') || matName.includes('rim') || name.includes('trim') || matName.includes('chrome')) {
        obj.material = detailMat;
      } else if (name.includes('brake') || matName.includes('brake') || name.includes('caliper')) {
        obj.material = brakeMat;
      } else if (isReflection && obj.material) {
        const m = obj.material.clone();
        m.transparent = true;
        m.opacity = 0.28;
        obj.material = m;
      }
    });

    return model;
  }

  async _buildCarModel(car) {
    const THREE = this.THREE;
    while (this.carGroup.children.length) this.carGroup.children.pop();
    while (this.reflectGroup.children.length) this.reflectGroup.children.pop();

    if (this.ringMesh) this.ringMesh.material.color.setHex(car.ringHex);
    if (this.spotLight) this.spotLight.color.setHex(car.ringHex);

    const template = await this._loadGlbTemplate();
    if (template) {
      this.carGroup.add(this._configurePaintedCar(template, car, false));
      this.reflectGroup.add(this._configurePaintedCar(template, car, true));

      if (car.style === 'lambo' || car.style === 'porsche') {
        const addWing = (parent, isRefl) => {
          const carbonMat = new THREE.MeshPhysicalMaterial({
            color: 0x151820, metalness: 0.5, roughness: 0.24, clearcoat: 0.8,
            transparent: isRefl, opacity: isRefl ? 0.26 : 1.0
          });
          const wing = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.034, 1.72), carbonMat);
          wing.position.set(1.94, 1.10, 0);
          wing.rotation.z = 0.09;
          parent.add(wing);
          [-0.52, 0.52].forEach(z => {
            const strut = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.24, 0.03), carbonMat);
            strut.position.set(1.86, 0.96, z);
            strut.rotation.z = -0.22;
            parent.add(strut);
          });
        };
        addWing(this.carGroup, false);
        addWing(this.reflectGroup, true);
      }
    }
  }

  _startCarRenderLoop() {
    this._stopCarRenderLoop();
    const tick = () => {
      this.rafId = requestAnimationFrame(tick);
      if (!this.renderer || !this.scene || !this.camera) return;

      const rect = this.canvasEl.getBoundingClientRect();
      let aspect = window.innerWidth / Math.max(1, window.innerHeight);
      if (rect.width > 10 && rect.height > 10) {
        const w = Math.round(rect.width), h = Math.round(rect.height);
        aspect = w / h;
        const targetFov = aspect < 0.85 ? 34 : 30;
        const needResize = this.canvasEl.width !== Math.round(w * this.renderer.getPixelRatio());
        if (needResize || Math.abs(this.camera.fov - targetFov) > 0.1 || Math.abs(this.camera.aspect - aspect) > 0.005) {
          this.renderer.setSize(w, h, false);
          this.camera.fov = targetFov;
          this.camera.aspect = aspect;
          this.camera.updateProjectionMatrix();
        }
      }

      if (!this.isDraggingCar) this.targetRotY += 0.0042;
      this.carRotY += (this.targetRotY - this.carRotY) * 0.095;
      this.carRotX += (this.targetRotX - this.carRotX) * 0.095;
      this.carZoom += (this.targetCarZoom - this.carZoom) * 0.1;

      this.carGroup.rotation.y = this.carRotY;
      this.reflectGroup.rotation.y = this.carRotY;
      if (this.ringDot) {
        this.ringDot.position.x = Math.sin(this.carRotY) * 2.68;
        this.ringDot.position.z = Math.cos(this.carRotY) * 2.68;
      }

      // Aspect-aware luxury gallery framing:
      // - Desktop (~16:10): car + orbital halo occupy ~58-64% width with generous museum breathing room
      // - Mobile portrait (~9:19.5): automatically pulls camera back so the ENTIRE car & orbital ring
      //   fit 100% inside the phone screen with ZERO nose/tail clipping!
      const tanHalf = Math.tan((this.camera.fov * Math.PI / 180) * 0.5);
      const desiredWidth = aspect < 0.85 ? 5.95 : 8.55;
      const distByWidth = desiredWidth / (2 * tanHalf * Math.max(0.38, aspect));
      const baseDist = Math.max(8.4, distByWidth);
      const dist = baseDist / this.carZoom;
      const lookY = aspect < 0.85 ? -0.18 : -0.14;
      const camY = (aspect < 0.85 ? 1.55 : 1.18) + this.carRotX * (aspect < 0.85 ? 2.4 : 1.75);
      this.camera.position.set(0, camY, dist);
      this.camera.lookAt(0, lookY, 0);

      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }

  _stopCarRenderLoop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }
}
