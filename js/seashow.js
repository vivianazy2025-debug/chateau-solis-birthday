// =============================================================================
// Haute-Joaillerie 3D Spatial Ocean Light Show Engine
// - Cake Mode: Sculpted 3-Tier Volumetric Starlight Birthday Cake with
//   multi-scale twinkling jewel particles & 9 flickering candles
// - Happy Birthday Mode: AIRY, SCATTERED, SPACIOUS 3D Panoramic Starlight
//   Calligraphy — particles disperse organically across a wide 3D galaxy
//   volume (sweeping concave arc + 3D extruded Z-thickness + foreground/
//   deep-space bokeh starfield) so midnight sky breathes between every star!
// - TRUE Z-DEPTH INTERLEAVED PHOTO INTEGRATION:
//   Each photo is softly edge-feathered into starlight mist (zero hard pasted
//   sticker borders) and interleaved BY REAL 3D Z-DEPTH between back/mid
//   particles and front/foreground sparkling particles — photos live INSIDE
//   the 3D starlight space instead of floating on top!
// =============================================================================

const PALETTE = [
  [255, 252, 246], // 0: Platinum Diamond
  [248, 224, 174], // 1: Pale Champagne Gold
  [246, 176, 206], // 2: Blush Rose Quartz
  [156, 212, 255], // 3: Ice Sapphire
  [202, 172, 255], // 4: Amethyst Mist
  [150, 240, 228], // 5: Aqua Opal
  [255, 214, 134], // 6: Warm Candlelight Gold
];

export class SeaShowEngine {
  constructor(canvas, photoManager, audio) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.photoManager = photoManager;
    this.audio = audio;

    this.active = false;
    this.isMobile = /Mobi|Android|iPhone|iPad|iPod|MicroMessenger/i.test(navigator.userAgent) || window.innerWidth < 768;

    this.mode = 'cake';
    this.morphProgress = 0;
    this.morphTarget = 0;

    this.yaw = 0;
    this.targetYaw = 0;
    this.autoSpin = 0;
    this.zoom = 1.0;
    this.targetZoom = 1.0;

    this.zoomedPhotoIdx = -1;
    this.zoomedAlpha = 0;
    this.hoveredPhotoIdx = -1;

    this.particleCount = this.isMobile ? 5400 : 10800;
    this.particles = [];
    this.letterSkeletonPts = [];
    this.photoSlots = [];
    this.projectedPhotos = [];
    this._featheredCache = new WeakMap();

    this.recipient = '宝哥';
    this.onModeChange = null;
    this.onZoomPhotoChange = null;

    this._sprites = this._buildStarSprites();
    this._initParticles();
    this.syncPhotos();
  }

  _buildStarSprites() {
    const sprites = [];
    for (let c = 0; c < PALETTE.length; c++) {
      const [r, g, b] = PALETTE[c];

      // Crisp pinpoint diamond star (tight incandescent core so scattered letters stay airy & refined!)
      const dot = document.createElement('canvas');
      dot.width = 32; dot.height = 32;
      const dctx = dot.getContext('2d');
      const dg = dctx.createRadialGradient(16, 16, 0.4, 16, 16, 15.0);
      dg.addColorStop(0.00, 'rgba(255,255,255,1.0)');
      dg.addColorStop(0.18, `rgba(${r},${g},${b},0.92)`);
      dg.addColorStop(0.42, `rgba(${r},${g},${b},0.28)`);
      dg.addColorStop(1.00, `rgba(${r},${g},${b},0.0)`);
      dctx.fillStyle = dg;
      dctx.fillRect(0, 0, 32, 32);

      // Optical 4-point + delicate diagonal starburst flare
      const star = document.createElement('canvas');
      star.width = 64; star.height = 64;
      const sctx = star.getContext('2d');
      const sg = sctx.createRadialGradient(32, 32, 0.8, 32, 32, 20);
      sg.addColorStop(0.00, 'rgba(255,255,255,1.0)');
      sg.addColorStop(0.16, `rgba(${r},${g},${b},0.85)`);
      sg.addColorStop(0.44, `rgba(${r},${g},${b},0.16)`);
      sg.addColorStop(1.00, `rgba(${r},${g},${b},0.0)`);
      sctx.fillStyle = sg;
      sctx.fillRect(0, 0, 64, 64);

      const drawRay = (len, thick, ang, alpha) => {
        sctx.save();
        sctx.translate(32, 32);
        sctx.rotate(ang);
        const rg = sctx.createLinearGradient(-len, 0, len, 0);
        rg.addColorStop(0.0, `rgba(${r},${g},${b},0)`);
        rg.addColorStop(0.42, `rgba(${r},${g},${b},${alpha * 0.6})`);
        rg.addColorStop(0.50, `rgba(255,255,255,${alpha})`);
        rg.addColorStop(0.58, `rgba(${r},${g},${b},${alpha * 0.6})`);
        rg.addColorStop(1.0, `rgba(${r},${g},${b},0)`);
        sctx.fillStyle = rg;
        sctx.fillRect(-len, -thick * 0.5, len * 2, thick);
        sctx.restore();
      };
      drawRay(30, 1.6, 0, 0.94);
      drawRay(30, 1.6, Math.PI * 0.5, 0.94);
      drawRay(15, 1.0, Math.PI * 0.25, 0.42);
      drawRay(15, 1.0, -Math.PI * 0.25, 0.42);

      sprites.push({ dot, star });
    }
    return sprites;
  }

  // Pre-bake a soft feathered radial-dissolve canvas for each photo so its edges melt organically
  // into the 3D starlight mist instead of looking like a hard square sticker pasted on top!
  _getFeatheredPhoto(img) {
    if (!img) return null;
    const cached = this._featheredCache.get(img);
    if (cached) return cached;

    const S = 112;
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const g = c.getContext('2d');

    // Draw photo cover-fit (bias vertical framing upward slightly for portraits so faces stay centered!)
    const nw = img.naturalWidth || img.width || S;
    const nh = img.naturalHeight || img.height || S;
    const scale = Math.max(S / nw, S / nh);
    const dw = nw * scale, dh = nh * scale;
    const yBias = nh > nw ? 0.26 : 0.5;
    g.drawImage(img, (S - dw) * 0.5, (S - dh) * yBias, dw, dh);

    // Subtle twilight starlight glaze so photo luminance harmonizes with the night sky particles
    g.fillStyle = 'rgba(246, 224, 192, 0.08)';
    g.fillRect(0, 0, S, S);

    // Soft feathered elliptical alpha mask — vivid sharp center melting organically into starlight edges!
    g.globalCompositeOperation = 'destination-in';
    const mask = g.createRadialGradient(S * 0.5, S * 0.5, S * 0.24, S * 0.5, S * 0.5, S * 0.50);
    mask.addColorStop(0.00, 'rgba(0,0,0,1.0)');
    mask.addColorStop(0.58, 'rgba(0,0,0,0.92)');
    mask.addColorStop(0.80, 'rgba(0,0,0,0.44)');
    mask.addColorStop(1.00, 'rgba(0,0,0,0.0)');
    g.fillStyle = mask;
    g.fillRect(0, 0, S, S);

    this._featheredCache.set(img, c);
    return c;
  }

  setRecipient(name) {
    this.recipient = (name || '宝哥').trim() || '宝哥';
  }

  setActive(flag) {
    this.active = !!flag;
    if (!this.active) {
      this.zoomedPhotoIdx = -1;
      this.zoomedAlpha = 0;
    }
  }

  setMode(newMode) {
    if (newMode !== 'cake' && newMode !== 'text') return;
    if (this.mode === newMode && this.zoomedPhotoIdx === -1) return;
    this.mode = newMode;
    this.morphTarget = newMode === 'text' ? 1 : 0;
    if (newMode === 'cake') this.closeZoomedPhoto(true);
    if (this.audio) this.audio.playMorph(newMode === 'text');
    if (this.onModeChange) this.onModeChange(this.mode);
  }

  toggleMode() {
    if (this.zoomedPhotoIdx >= 0) {
      this.closeZoomedPhoto();
      return;
    }
    this.setMode(this.mode === 'cake' ? 'text' : 'cake');
  }

  openPhoto(idx) {
    const n = this.photoManager.items.length;
    if (n === 0) return;
    const clamped = ((idx % n) + n) % n;
    this.zoomedPhotoIdx = clamped;
    if (this.audio) this.audio.playPhotoZoom(true);
    if (this.onZoomPhotoChange) this.onZoomPhotoChange(this.zoomedPhotoIdx, this.photoManager.items[clamped]);
  }

  closeZoomedPhoto(silent = false) {
    if (this.zoomedPhotoIdx === -1) return;
    this.zoomedPhotoIdx = -1;
    if (!silent && this.audio) this.audio.playPhotoZoom(false);
    if (this.onZoomPhotoChange) this.onZoomPhotoChange(-1, null);
  }

  stepPhoto(delta) {
    if (this.zoomedPhotoIdx < 0) return;
    this.openPhoto(this.zoomedPhotoIdx + delta);
  }

  pickPhotoNear(nx, ny, maxDistNorm = 0.14) {
    if (!this.projectedPhotos.length) return -1;
    const w = this.canvas.width, h = this.canvas.height;
    const px = nx * w, py = ny * h;
    const dpr = w / Math.max(1, window.innerWidth);
    let bestIdx = -1;
    let bestScore = Infinity;

    for (let i = this.projectedPhotos.length - 1; i >= 0; i--) {
      const p = this.projectedPhotos[i];
      if (p.alpha < 0.22) continue;
      const halfW = Math.max(p.drawW * 0.58, 22 * dpr);
      const halfH = Math.max(p.drawH * 0.58, 22 * dpr);
      if (Math.abs(px - p.sx) <= halfW && Math.abs(py - p.sy) <= halfH) {
        return p.idx;
      }
      const dist = Math.hypot((px - p.sx) / w, (py - p.sy) / h);
      if (dist < maxDistNorm && dist < bestScore) {
        bestScore = dist;
        bestIdx = p.idx;
      }
    }
    return bestIdx;
  }

  pinchSelectPhoto(cursorNx, cursorNy) {
    if (this.zoomedPhotoIdx >= 0) return this.zoomedPhotoIdx;
    let picked = this.pickPhotoNear(cursorNx, cursorNy, 0.20);
    if (picked < 0 && this.projectedPhotos.length) {
      let best = null, bestScore = -1e9;
      for (const p of this.projectedPhotos) {
        if (p.alpha < 0.30) continue;
        const centerBias = 1.0 - Math.abs(p.sx / this.canvas.width - 0.5) * 1.4;
        const score = p.depth * 1.8 + centerBias;
        if (score > bestScore) { bestScore = score; best = p; }
      }
      if (best) picked = best.idx;
    }
    if (picked >= 0) this.openPhoto(picked);
    return picked;
  }

  hitTestCenterZone(nx, ny) {
    const dx = nx - 0.5;
    const dy = ny - 0.33;
    return (dx * dx) / (0.38 * 0.38) + (dy * dy) / (0.26 * 0.26) <= 1.0;
  }

  panBy(deltaRad) {
    this.targetYaw += deltaRad;
  }

  // Sweeping 3D panoramic arc + sculpted depth stagger between "Happy" (elevated/receded) & "Birthday" (closer/wider)
  _textArcZ(x, y) {
    const normX = x / 2.15;
    const arch = 0.48 - 0.62 * normX * normX;
    // Slight 3D diagonal sweep across X + tier separation between Happy (deeper) and Birthday (closer)
    const diagSweep = Math.sin(normX * 1.15) * 0.16;
    const rowDepth = y > 0.06 ? -0.14 : 0.16;
    return arch + diagSweep + rowDepth;
  }

  // AIRY, SCATTERED, VOLUMETRIC 3D "Happy Birthday" sampling:
  // Only ~38% of particles sketch airy dispersed starlight strokes (never a solid neon slab!),
  // while ~62% disperse expansively across a vast 3D multi-plane galaxy starfield & orbital ribbons!
  _sampleHappyBirthdayTargets(count) {
    const oc = document.createElement('canvas');
    oc.width = 1200;
    oc.height = 440;
    const octx = oc.getContext('2d');
    octx.fillStyle = '#000';
    octx.fillRect(0, 0, oc.width, oc.height);
    octx.fillStyle = '#fff';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';

    // Slender, airy, widely-tracked luxury serif calligraphy; reinforce thin strokes ('t', 'r', 'i')
    // so the 't' in "Birthday" has an unmistakably crisp stem and crossbar in pure particles!
    const drawTracked = (str, y, fontPx, trackPx) => {
      octx.font = `italic 600 ${fontPx}px "Didot", "Bodoni MT", Georgia, "Times New Roman", serif`;
      octx.strokeStyle = '#fff';
      octx.lineJoin = 'round';
      const chars = [...str];
      const widths = chars.map(c => octx.measureText(c).width);
      const total = widths.reduce((a, b) => a + b, 0) + trackPx * (chars.length - 1);
      let x = (oc.width - total) * 0.5;
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        const cx = x + widths[i] * 0.5;
        octx.fillText(ch, cx, y);
        if (ch === 't') {
          // Reinforce thin italic 't' stem + crisp crossbar so 't' reads clearly alongside 'r' and 'h'!
          octx.lineWidth = 6.5;
          octx.strokeText(ch, cx, y);
          octx.fillRect(cx - widths[i] * 0.44, y - fontPx * 0.25, widths[i] * 0.88, 10);
        } else if (ch === 'i' || ch === 'r') {
          octx.lineWidth = 2.6;
          octx.strokeText(ch, cx, y);
        }
        x += widths[i] + trackPx;
      }
    };
    drawTracked('Happy', 112, 138, 28);
    drawTracked('Birthday', 306, 140, 22);

    const imgData = octx.getImageData(0, 0, oc.width, oc.height).data;
    const pts = [];
    const step = 3;
    for (let y = 0; y < oc.height; y += step) {
      for (let x = 0; x < oc.width; x += step) {
        const v = imgData[(y * oc.width + x) * 4];
        if (v > 115) {
          pts.push([
            ((x / oc.width) - 0.5) * 4.18,
            -((y / oc.height) - 0.5) * 1.54 + 0.04
          ]);
        }
      }
    }
    this.letterSkeletonPts = pts.slice();

    // Deterministic Fisher-Yates shuffle for perfectly uniform airy blue-noise sampling across letters
    for (let i = pts.length - 1; i > 0; i--) {
      const j = (i * 2654435761) % (i + 1);
      const tmp = pts[i]; pts[i] = pts[j]; pts[j] = tmp;
    }

    const targets = [];
    const letterCount = Math.floor(count * 0.59);  // Airy twinkling individual stars with crisp legibility!
    const ribbonCount = Math.floor(count * 0.13);  // 3D sweeping orbital stardust ribbons weaving around letters!

    for (let i = 0; i < count; i++) {
      if (i < letterCount && pts.length > 0) {
        const p = pts[i % pts.length];
        const arcZ = this._textArcZ(p[0], p[1]);
        const layerRoll = (i * 17) % 100;

        let zOff, textColIdx, layerKind, jScale;
        if (layerRoll < 60) {
          // Crisp airy starlight front plane (Platinum + Pale Champagne + Rose Quartz glint)
          zOff = 0.08 + (((i * 13) % 100) / 100) * 0.10;
          textColIdx = (i % 4 === 0) ? 0 : (i % 11 === 0) ? 2 : 1;
          layerKind = 'front';
          jScale = 0.011; // Crisp readable calligraphy with dark midnight sky still breathing between stars!
        } else if (layerRoll < 84) {
          // Volumetric mid-depth 3D letter thickness (Rose Quartz + Ice Sapphire + Champagne)
          zOff = -0.16 + (((i * 23) % 100) / 100) * 0.22;
          const cr = i % 6;
          textColIdx = cr < 2 ? 2 : cr < 4 ? 3 : cr === 4 ? 1 : 0;
          layerKind = 'mid';
          jScale = 0.026;
        } else {
          // Deep receding 3D stardust drift behind every letter stroke (Amethyst + Sapphire + Aqua Opal)
          const wake = ((i * 29) % 100) / 100;
          zOff = -0.20 - wake * 0.58;
          const cr = i % 5;
          textColIdx = cr < 2 ? 4 : cr < 4 ? 3 : 5;
          layerKind = 'wake';
          jScale = 0.052 + wake * 0.068;
        }

        const angJ = i * 2.39996;
        const radJ = (0.35 + ((i * 37) % 100) / 100 * 0.65) * jScale;
        targets.push({
          x: p[0] + Math.cos(angJ) * radJ,
          y: p[1] + Math.sin(angJ) * radJ,
          z: arcZ + zOff,
          isLetter: true,
          textColIdx,
          layerKind
        });
      } else if (i < letterCount + ribbonCount) {
        // 3D Sweeping Galactic Stardust Streams weaving IN FRONT OF & BEHIND the letters!
        const k = i - letterCount;
        const f = k / Math.max(1, ribbonCount);
        const strand = k % 2;
        const theta = (f - 0.5) * Math.PI * 2.15 + strand * Math.PI * 0.6;
        const radX = 2.15 + Math.sin(f * Math.PI * 3.0) * 0.45 + (((k * 19) % 100) / 100 - 0.5) * 0.32;
        const radZ = 1.15 + (((k * 31) % 100) / 100 - 0.5) * 0.35;
        const tx = Math.sin(theta) * radX;
        const tz = Math.cos(theta) * radZ * (strand === 0 ? 1 : -1) - 0.15;
        const ty = (strand === 0 ? 0.35 : -0.35) * Math.sin(theta * 1.4) + (((k * 43) % 100) / 100 - 0.5) * 0.42 + 0.05;
        targets.push({
          x: tx,
          y: ty,
          z: tz,
          isLetter: false,
          textColIdx: [1, 3, 2, 5, 4, 0][k % 6],
          layerKind: tz > 0.35 ? 'fgStar' : 'ribbonStar'
        });
      } else {
        // Expansive 3D Deep-Space & Foreground Scattered Starfield (vast spatial depth!)
        const k = i - letterCount - ribbonCount;
        const a = k * 2.3999632;
        const isFg = (k % 6 === 0);
        const rSpread = Math.pow(((k * 53) % 1000) / 1000, 0.65);
        const rx = (0.35 + rSpread * 3.45);
        const ry = (0.22 + (((k * 71) % 1000) / 1000) * 1.48);
        const tz = isFg
          ? (0.55 + (((k * 19) % 100) / 100) * 0.95)   // Foreground floating starlight passing IN FRONT!
          : (-2.45 + (((k * 29) % 100) / 100) * 2.35); // Deep vast midnight space behind!
        targets.push({
          x: Math.cos(a) * rx,
          y: Math.sin(a) * ry + 0.04,
          z: tz,
          isLetter: false,
          textColIdx: [0, 1, 3, 2, 4, 5][k % 6],
          layerKind: isFg ? 'fgStar' : 'bgStar'
        });
      }
    }
    return targets;
  }

  _initParticles() {
    const N = this.particleCount;
    const textTargets = this._sampleHappyBirthdayTargets(N);

    const tiers = [
      { y0: -0.66, y1: -0.20, r: 1.00 },
      { y0: -0.20, y1:  0.19, r: 0.70 },
      { y0:  0.19, y1:  0.52, r: 0.44 }
    ];

    this.particles = [];
    for (let i = 0; i < N; i++) {
      const u = i / N;
      let cx = 0, cy = 0, cz = 0;
      let colIdx = 1;
      let kind = 'body';

      const sizeRoll = (i * 7919) % 100;
      let sizeTier, size;
      if (sizeRoll < 56) {
        sizeTier = 0;
        size = 0.62 + ((i * 13) % 10) * 0.042;
      } else if (sizeRoll < 86) {
        sizeTier = 1;
        size = 1.18 + ((i * 17) % 10) * 0.07;
      } else if (sizeRoll < 96) {
        sizeTier = 2;
        size = 1.95 + ((i * 23) % 10) * 0.11;
      } else {
        sizeTier = 3;
        size = 2.95 + ((i * 29) % 10) * 0.16;
      }
      let isStar = (sizeTier === 3) || (sizeTier === 2 && (i % 3 === 0));

      if (u < 0.72) {
        const v = u / 0.72;
        const tier = v < 0.47 ? tiers[0] : v < 0.80 ? tiers[1] : tiers[2];
        const ang = i * 2.3999632;
        const sub = i % 14;

        if (sub === 0 || sub === 1) {
          const scallop = Math.abs(Math.sin(ang * (tier === tiers[0] ? 18 : tier === tiers[1] ? 14 : 10))) * 0.034;
          cx = Math.cos(ang) * (tier.r + 0.016);
          cz = Math.sin(ang) * (tier.r + 0.016);
          cy = sub === 0 ? (tier.y1 - scallop) : (tier.y0 + 0.014);
          colIdx = (i % 5 === 0) ? 0 : (i % 9 === 0) ? 2 : 1;
          size *= 1.12;
          kind = 'rim';
        } else if (sub === 2 || sub === 3) {
          const rr = Math.sqrt(((i * 37.3) % 100) / 100) * tier.r;
          cx = Math.cos(ang) * rr;
          cz = Math.sin(ang) * rr;
          cy = tier.y1;
          colIdx = (i % 4 === 0) ? 3 : 0;
        } else if (sub === 4 || sub === 5 || sub === 6) {
          const hFrac = ((i * 53.7) % 100) / 100;
          const dir = sub === 4 ? 1 : -1;
          const latticeAng = ((i % 24) / 24) * Math.PI * 2 + dir * hFrac * 0.44;
          cx = Math.cos(latticeAng) * (tier.r + 0.01);
          cz = Math.sin(latticeAng) * (tier.r + 0.01);
          cy = tier.y0 + hFrac * (tier.y1 - tier.y0);
          const jp = i % 9;
          colIdx = jp < 3 ? 2 : jp < 5 ? 3 : jp === 5 ? 4 : jp === 6 ? 5 : 1;
          if (jp < 2 && sizeTier >= 2) isStar = true;
        } else {
          const hFrac = ((i * 73.13) % 100) / 100;
          const rr = tier.r * (0.955 + ((i * 19) % 12) * 0.0045);
          cx = Math.cos(ang) * rr;
          cz = Math.sin(ang) * rr;
          cy = tier.y0 + hFrac * (tier.y1 - tier.y0);
          const pick = i % 12;
          colIdx = pick < 5 ? 1 : pick < 8 ? 0 : pick < 10 ? 2 : pick === 10 ? 3 : 4;
        }
      } else if (u < 0.82) {
        const s = (u - 0.72) / 0.10;
        const ang = s * Math.PI * 2 * 4.0;
        const y = -0.64 + s * 1.18;
        const r = 1.09 * (1 - s * 0.55);
        cx = Math.cos(ang) * r + Math.cos(i * 3.7) * 0.014;
        cz = Math.sin(ang) * r + Math.sin(i * 3.7) * 0.014;
        cy = y;
        const rp = i % 7;
        colIdx = rp < 3 ? 0 : rp < 5 ? 1 : rp === 5 ? 5 : 2;
        size *= 1.15;
        kind = 'ribbon';
        if (i % 7 === 0) isStar = true;
      } else if (u < 0.91) {
        const cIdx = i % 9;
        const cAng = cIdx === 0 ? 0 : ((cIdx - 1) / 8) * Math.PI * 2;
        const cRad = cIdx === 0 ? 0 : 0.28;
        const bx = Math.cos(cAng) * cRad;
        const bz = Math.sin(cAng) * cRad;
        const part = ((i * 41) % 100) / 100;
        if (part < 0.55) {
          cx = bx + Math.cos(i) * 0.015;
          cz = bz + Math.sin(i) * 0.015;
          cy = 0.53 + (part / 0.55) * 0.27;
          colIdx = (i % 4 === 0) ? 2 : 0;
          kind = 'candle';
        } else {
          const f = (part - 0.55) / 0.45;
          const fr = (1 - f) * 0.032;
          cx = bx + Math.cos(i * 3.1) * fr;
          cz = bz + Math.sin(i * 3.1) * fr;
          cy = 0.81 + f * 0.15;
          colIdx = f > 0.58 ? 0 : 6;
          size *= 1.3;
          kind = 'flame';
          if (f > 0.62 && i % 4 === 0) isStar = true;
        }
      } else {
        const a = i * 2.39996;
        if (i % 3 !== 0) {
          const rr = 1.12 + ((i * 29) % 100) / 100 * 0.46;
          cx = Math.cos(a) * rr;
          cz = Math.sin(a) * rr;
          cy = -0.69 + Math.sin(i * 2.3) * 0.05;
          colIdx = [3, 5, 1, 4, 2][i % 5];
        } else {
          const rr = 1.15 + ((i * 31) % 100) / 100 * 1.25;
          cx = Math.cos(a) * rr;
          cz = Math.sin(a) * rr;
          cy = -0.58 + ((i * 47) % 100) / 100 * 1.6;
          colIdx = [0, 3, 2, 4, 5, 1][i % 6];
        }
        kind = 'halo';
      }

      const tt = textTargets[i];
      this.particles.push({
        cx, cy, cz,
        tx: tt.x, ty: tt.y, tz: tt.z,
        isLetter: tt.isLetter,
        layerKind: tt.layerKind,
        colIdx,
        textColIdx: tt.textColIdx,
        size,
        sizeTier,
        kind,
        isStar,
        phase: (i * 0.6180339) % (Math.PI * 2),
        twinkleSpd: 2.6 + (i % 11) * 0.62,
        swirl: ((i % 2 === 0) ? 1 : -1) * (0.55 + (i % 7) * 0.12)
      });
    }
  }

  // Embed all N photos (default 43) DEEP INSIDE the 3D particle volume:
  //   - Cake Mode: nestled slightly INSIDE the luminous outer star-shell (radius 0.94/0.65/0.41)
  //     so front-facing cake stars & spiral ribbon physically sparkle OVER & AROUND the photos!
  //   - Happy Birthday Mode: ~55% woven organically inside the airy 3D letter strokes at recessed/mid
  //     Z-depths (with front-plane letter stars sparkling right across them!) and ~45% suspended across
  //     the surrounding 3D starfield constellation at staggered Z-depths!
  syncPhotos() {
    const items = this.photoManager.items;
    const N = items.length;
    this.photoSlots = [];
    if (N === 0) return;

    const nBot = Math.round(N * 0.46);
    const nMid = Math.round(N * 0.33);
    const nTop = Math.max(1, N - nBot - nMid);
    const cakeAssignments = [];
    const tierDefs = [
      { count: nBot, r: 0.95, yMid: -0.43, ySpan: 0.14, phase: 0.0 },
      { count: nMid, r: 0.66, yMid: -0.005, ySpan: 0.11, phase: 0.35 },
      { count: nTop, r: 0.42, yMid:  0.355, ySpan: 0.08, phase: 0.70 }
    ];
    for (const td of tierDefs) {
      for (let k = 0; k < td.count && cakeAssignments.length < N; k++) {
        const ang = (k / Math.max(1, td.count)) * Math.PI * 2 + td.phase;
        const yOff = (k % 2 === 0 ? -0.5 : 0.5) * td.ySpan;
        cakeAssignments.push({
          ang,
          r: td.r,
          x: Math.cos(ang) * td.r,
          y: td.yMid + yOff,
          z: Math.sin(ang) * td.r
        });
      }
    }

    // Split photos organically: ~56% woven inside the spacious 3D letter strokes, ~44% drifting in 3D orbital constellation!
    const nInLetters = Math.round(N * 0.56);
    const skel = this.letterSkeletonPts;
    const chosenLetterPts = [];
    if (skel.length > 0 && nInLetters > 0) {
      let firstIdx = 0;
      for (let i = 1; i < skel.length; i++) {
        if (skel[i][0] < skel[firstIdx][0]) firstIdx = i;
      }
      chosenLetterPts.push(skel[firstIdx]);
      const minDist2 = new Float32Array(skel.length).fill(1e9);

      for (let k = 1; k < nInLetters; k++) {
        const last = chosenLetterPts[k - 1];
        let farIdx = 0, farD2 = -1;
        for (let i = 0; i < skel.length; i++) {
          const dx = skel[i][0] - last[0];
          const dy = skel[i][1] - last[1];
          const d2 = dx * dx + dy * dy;
          if (d2 < minDist2[i]) minDist2[i] = d2;
          if (minDist2[i] > farD2) {
            farD2 = minDist2[i];
            farIdx = i;
          }
        }
        chosenLetterPts.push(skel[farIdx]);
      }
      chosenLetterPts.sort((a, b) => (a[1] > 0.05 ? 0 : 1) - (b[1] > 0.05 ? 0 : 1) || a[0] - b[0]);
    }

    const nOrbit = N - chosenLetterPts.length;
    const orbitPts = [];
    for (let k = 0; k < nOrbit; k++) {
      // Golden-angle 3D elliptical constellation halo weaving gracefully around & behind the letters
      const ang = (k / Math.max(1, nOrbit)) * Math.PI * 2 + 0.28;
      const ring = (k % 2 === 0) ? 1.0 : 1.24;
      const ox = Math.cos(ang) * 2.38 * ring;
      const oy = Math.sin(ang) * 0.94 * ring + 0.04;
      const oz = Math.sin(ang * 2.0 + 0.6) * 0.65 - 0.18;
      orbitPts.push([ox, oy, oz]);
    }

    let lPtr = 0, oPtr = 0;
    for (let i = 0; i < N; i++) {
      const ca = cakeAssignments[i];
      let tx, ty, tz, inLetter;
      // Interleave letter-embedded & orbital constellation photos evenly across indices
      const pickLetter = (lPtr < chosenLetterPts.length) && (oPtr >= orbitPts.length || (i % 9) < 5);
      if (pickLetter) {
        const tp = chosenLetterPts[lPtr++];
        tx = tp[0];
        ty = tp[1];
        // Nestled slightly INSIDE the mid-depth of the 3D letter strokes so front stars sparkle OVER them!
        tz = this._textArcZ(tx, ty) - 0.06 + ((lPtr % 5) - 2) * 0.05;
        inLetter = true;
      } else {
        const op = orbitPts[oPtr++] || [0, 0, -0.3];
        tx = op[0];
        ty = op[1];
        tz = op[2];
        inLetter = false;
      }

      this.photoSlots.push({
        idx: i,
        cakeAng: ca.ang,
        cakeX: ca.x,
        cakeY: ca.y,
        cakeZ: ca.z,
        textX: tx,
        textY: ty,
        textZ: tz,
        inLetter,
        bobPhase: i * 0.77
      });
    }
    if (this.zoomedPhotoIdx >= N) this.closeZoomedPhoto(true);
  }

  _drawAtmosphericGlowAndOceanReflection(ctx, w, h, t, px, centerX, centerY, baseScale, easeM, dpr) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    const skyGlowR = baseScale * (1.72 + easeM * 0.55);
    const skyG = ctx.createRadialGradient(centerX, centerY, skyGlowR * 0.05, centerX, centerY, skyGlowR);
    skyG.addColorStop(0.00, 'rgba(248, 224, 174, 0.10)');
    skyG.addColorStop(0.32, 'rgba(232, 168, 210, 0.065)');
    skyG.addColorStop(0.65, 'rgba(136, 188, 255, 0.048)');
    skyG.addColorStop(1.00, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = skyG;
    ctx.beginPath(); ctx.arc(centerX, centerY, skyGlowR, 0, Math.PI * 2); ctx.fill();

    // Physically Rippled Specular Reflection strictly on the DISTANT DARK OCEAN ONLY (y: 0.505 .. 0.685)
    const horizonY = h * 0.505;
    const oceanEndY = h * 0.685;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, horizonY, w, oceanEndY - horizonY);
    ctx.clip();

    const reflCenterX = centerX + px * w * 0.015;
    const reflW = baseScale * (1.35 + easeM * 0.72);
    const bandCount = this.isMobile ? 22 : 34;

    for (let b = 0; b < bandCount; b++) {
      const f = b / bandCount;
      const ry = horizonY + f * (oceanEndY - horizonY);
      const waveOff = Math.sin(t * 2.2 + b * 1.15) * (8 + f * 18) * dpr;
      const bw = reflW * (0.45 + f * 0.72) * (0.72 + 0.28 * Math.sin(t * 3.1 + b * 2.4));
      const bh = Math.max(1.2 * dpr, (1.4 + f * 2.5) * dpr);
      const alpha = (1 - f) * 0.19 * (0.65 + 0.35 * Math.cos(t * 2.6 - b * 0.9));

      const grad = ctx.createLinearGradient(reflCenterX - bw, ry, reflCenterX + bw, ry);
      grad.addColorStop(0.00, 'rgba(156, 212, 255, 0)');
      grad.addColorStop(0.24, `rgba(176, 198, 255, ${alpha * 0.48})`);
      grad.addColorStop(0.42, `rgba(246, 192, 214, ${alpha * 0.64})`);
      grad.addColorStop(0.50, `rgba(255, 244, 218, ${alpha})`);
      grad.addColorStop(0.64, `rgba(248, 224, 174, ${alpha * 0.72})`);
      grad.addColorStop(0.82, `rgba(150, 232, 235, ${alpha * 0.42})`);
      grad.addColorStop(1.00, 'rgba(156, 212, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(reflCenterX + waveOff - bw, ry, bw * 2, bh);
    }
    ctx.restore();
    ctx.restore();
  }

  _drawParticle(ctx, sprites, d, isPortrait, easeM) {
    const sp = sprites[d.cIdx];
    ctx.globalAlpha = d.alpha;
    if (d.useStar) {
      ctx.drawImage(sp.star, d.sx - d.sSize * 0.5, d.sy - d.sSize * 0.5, d.sSize, d.sSize);
    } else {
      ctx.drawImage(sp.dot, d.sx - d.dSize * 0.5, d.sy - d.dSize * 0.5, d.dSize, d.dSize);
    }
  }

  render(t, dt, parallaxX, parallaxY) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);
    if (!this.active) return;

    this.morphProgress += (this.morphTarget - this.morphProgress) * Math.min(1, dt * 2.8);
    const m = this.morphProgress;
    const easeM = m * m * (3 - 2 * m);
    const burstArc = Math.sin(m * Math.PI);

    this.autoSpin += dt * 0.22;
    this.yaw += (this.targetYaw - this.yaw) * Math.min(1, dt * 6.5);
    this.zoom += (this.targetZoom - this.zoom) * Math.min(1, dt * 7.0);

    // Sweeping cinematic 3D viewpoint: stronger perspective yaw in Happy Birthday mode reveals curved 3D volume!
    const cakeYaw = this.yaw + this.autoSpin + parallaxX * 0.34;
    const textYaw = Math.sin(t * 0.38) * 0.19 + Math.max(-0.42, Math.min(0.42, parallaxX * 0.32 + Math.sin(this.yaw) * 0.24));
    const totalYaw = cakeYaw * (1 - easeM) + textYaw * easeM;
    const pitch = (-0.095 + parallaxY * 0.085) * (1 - easeM) + (-0.13 + parallaxY * 0.11) * easeM;

    const cosY = Math.cos(totalYaw), sinY = Math.sin(totalYaw);
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);

    const isPortrait = h > w * 1.05;
    const baseScale = (isPortrait ? w * 0.228 : Math.min(w * 0.208, h * 0.282)) * this.zoom;
    const centerX = w * 0.5;
    const centerY = h * (isPortrait ? 0.33 : 0.325);
    // Closer perspective camera in Text mode creates unmistakable 3D spatial depth & parallax!
    const camDist = 4.45 * (1 - easeM) + 3.35 * easeM;
    const dpr = w / Math.max(1, window.innerWidth);

    const project = (x, y, z) => {
      const rx = x * cosY - z * sinY;
      const rz1 = x * sinY + z * cosY;
      const ry = y * cosP - rz1 * sinP;
      const rz = y * sinP + rz1 * cosP;
      const persp = camDist / Math.max(0.65, camDist - rz);
      return {
        sx: centerX + rx * baseScale * persp,
        sy: centerY - ry * baseScale * persp,
        scale: persp,
        depth: rz
      };
    };

    // 1) Volumetric twilight nebula & distant ocean ripples
    this._drawAtmosphericGlowAndOceanReflection(ctx, w, h, t, parallaxX, centerX, centerY, baseScale, easeM, dpr);

    // 2) Project ALL particles and partition into 3 TRUE 3D DEPTH LAYERS (Back / Mid / Front)
    //    so the 43 softly feathered memory photos live GENUINELY INSIDE the 3D particle cloud!
    const backParticles = [];
    const midParticles = [];
    const frontParticles = [];

    const N = this.particles.length;
    const sprites = this._sprites;

    // In Happy Birthday mode, keep sprites finely scaled & crisp so dark night sky breathes between every star!
    const textFineScale = 1.0 - easeM * (isPortrait ? 0.44 : 0.34);

    for (let i = 0; i < N; i++) {
      const p = this.particles[i];
      const swirlAng = burstArc * p.swirl * 1.45;
      const cs = Math.cos(swirlAng), ss = Math.sin(swirlAng);
      const bx = p.cx + (p.tx - p.cx) * easeM;
      const by = p.cy + (p.ty - p.cy) * easeM;
      const bz = p.cz + (p.tz - p.cz) * easeM;

      let wx = bx * cs - bz * ss + burstArc * Math.cos(p.phase * 3) * 0.42;
      let wz = bx * ss + bz * cs + burstArc * Math.sin(p.phase * 3) * 0.42;
      // Gentle airy organic drift in 3D space!
      const driftAmp = 0.008 + easeM * (p.isLetter ? 0.015 : 0.036);
      let wy = by + Math.sin(t * 1.65 + p.phase) * driftAmp;
      if (easeM > 0.2 && !p.isLetter) {
        wx += Math.cos(t * 0.85 + p.phase * 2.1) * 0.028 * easeM;
        wz += Math.sin(t * 0.72 + p.phase * 1.7) * 0.028 * easeM;
      }

      if (p.kind === 'flame' && easeM < 0.35) {
        wy += Math.sin(t * 14.5 + p.phase) * 0.015;
        wx += Math.cos(t * 11.2 + p.phase) * 0.006;
      }

      const pr = project(wx, wy, wz);
      if (pr.sx < -24 || pr.sx > w + 24 || pr.sy < -24 || pr.sy > h * 0.73) continue;

      const rawTw = Math.sin(t * p.twinkleSpd + p.phase * 6.0);
      const sharpGlint = rawTw > 0.74 ? (rawTw - 0.74) * 1.55 : 0.0;
      const twinkle = 0.52 + 0.48 * (rawTw * 0.5 + 0.5) + sharpGlint;

      const depthNorm = Math.max(0, Math.min(1, (pr.depth + 1.45) / 2.85));
      let volShade;
      if (easeM > 0.5) {
        if (p.layerKind === 'front') volShade = 0.94;
        else if (p.layerKind === 'mid') volShade = 0.56 + depthNorm * 0.32;
        else if (p.layerKind === 'wake') volShade = 0.24 + depthNorm * 0.34;
        else if (p.layerKind === 'fgStar') volShade = 0.88;
        else if (p.layerKind === 'ribbonStar') volShade = 0.42 + depthNorm * 0.44;
        else volShade = 0.26 + depthNorm * 0.48;
      } else {
        volShade = 0.22 + depthNorm * 0.78;
      }

      const cIdx = easeM > 0.48 ? p.textColIdx : p.colIdx;
      const isFgBokeh = easeM > 0.45 && p.layerKind === 'fgStar';
      const layerSizeMult = (easeM > 0.45 && p.isLetter)
        ? (p.layerKind === 'front' ? (isPortrait ? 1.04 : 1.24) : p.layerKind === 'wake' ? 0.84 : 0.98)
        : (isFgBokeh ? 1.38 : 1.0);

      const rad = Math.max(0.64, p.size * pr.scale * dpr * 0.88 * textFineScale * layerSizeMult);
      const letterAlphaDamp = (easeM > 0.45 && p.isLetter) ? (isPortrait ? 0.92 : 1.0) : 1.0;
      const alpha = Math.min(1.0, twinkle * volShade * letterAlphaDamp * (p.sizeTier >= 2 || p.kind === 'flame' || p.layerKind === 'front' ? 1.0 : 0.82));
      if (alpha < 0.04) continue;

      const useStar = p.isStar && (sharpGlint > 0.07 || p.sizeTier === 3) && depthNorm > 0.28;
      const item = {
        sx: pr.sx,
        sy: pr.sy,
        cIdx,
        alpha,
        useStar,
        dSize: rad * (easeM > 0.45 && p.layerKind === 'front' ? 3.08 : 2.85),
        sSize: rad * (5.0 + sharpGlint * 2.8)
      };

      // Partition into Back / Mid / Front relative to the photos' 3D Z-planes!
      const backCutoff = -0.15 * (1 - easeM) + 0.02 * easeM;
      const frontCutoff = 0.38 * (1 - easeM) + 0.28 * easeM;
      if (pr.depth < backCutoff) backParticles.push(item);
      else if (pr.depth < frontCutoff) midParticles.push(item);
      else frontParticles.push(item);
    }

    // Project all 43 photos & split into Deep-Back Photos vs Front-Mid Photos for genuine Z-interleaving!
    const items = this.photoManager.items;
    const projList = [];
    const cakeTileCss = isPortrait ? 19 : 27;
    const textTileCss = isPortrait ? 14 : 21;
    const baseTileCss = cakeTileCss * (1 - easeM) + textTileCss * easeM;

    for (let i = 0; i < this.photoSlots.length && i < items.length; i++) {
      const sl = this.photoSlots[i];
      const wx = sl.cakeX + (sl.textX - sl.cakeX) * easeM;
      const wy = sl.cakeY + (sl.textY - sl.cakeY) * easeM + Math.sin(t * 1.35 + sl.bobPhase) * 0.015;
      const wz = sl.cakeZ + (sl.textZ - sl.cakeZ) * easeM;

      const pr = project(wx, wy, wz);
      const depthNorm = Math.max(0, Math.min(1, (pr.depth + 1.25) / 2.5));

      const worldAng = sl.cakeAng - totalYaw;
      const facing = Math.sin(worldAng);
      const foreshortenCake = Math.max(0.32, Math.abs(facing) * 0.82 + 0.18);
      const textCurveForeshorten = Math.max(0.76, 1.0 - Math.abs(sl.textX / 2.5) * 0.15);
      const foreshorten = foreshortenCake * (1 - easeM) + textCurveForeshorten * easeM;

      // Soft translucent integration so photos dissolve harmoniously INTO the particle starfield!
      const cakeAlpha = facing > -0.15 ? (0.34 + Math.max(0, facing) * 0.44) : (0.12 + depthNorm * 0.14);
      const textAlpha = (0.38 + depthNorm * 0.38) * (0.92 + 0.08 * Math.sin(t * 2.2 + sl.bobPhase));
      const alpha = cakeAlpha * (1 - easeM) + textAlpha * easeM;

      const tileSize = baseTileCss * dpr * (0.68 + depthNorm * 0.48) * Math.min(1.22, Math.max(0.84, this.zoom));
      projList.push({
        idx: i,
        item: items[i],
        sx: pr.sx,
        sy: pr.sy,
        depth: pr.depth,
        alpha,
        drawW: tileSize * foreshorten,
        drawH: tileSize
      });
    }

    projList.sort((a, b) => a.depth - b.depth);
    this.projectedPhotos = projList;

    const midPhotoSplit = 0.08 * (1 - easeM) + 0.14 * easeM;
    const drawPhotoSlice = (minD, maxD) => {
      for (let i = 0; i < projList.length; i++) {
        const p = projList[i];
        if (p.depth < minD || p.depth >= maxD) continue;
        if (p.idx === this.zoomedPhotoIdx && this.zoomedAlpha > 0.6) continue;
        const isHover = p.idx === this.hoveredPhotoIdx;
        const cw = p.drawW * (isHover ? 1.48 : 1.15);
        const ch = p.drawH * (isHover ? 1.48 : 1.15);
        const x = p.sx - cw * 0.5;
        const y = p.sy - ch * 0.5;

        ctx.save();
        if (isHover) {
          // On hover/pinch focus: crystallize sharply so user can preview before enlarging!
          ctx.globalAlpha = 1.0;
          const r = Math.min(5 * dpr, cw * 0.22);
          ctx.shadowColor = 'rgba(255, 240, 200, 0.92)';
          ctx.shadowBlur = 16 * dpr;
          this._roundRect(ctx, x, y, cw, ch, r);
          ctx.save();
          ctx.clip();
          const inw = p.item.image.naturalWidth || p.item.image.width || cw;
          const inh = p.item.image.naturalHeight || p.item.image.height || ch;
          const cScale = Math.max(cw / inw, ch / inh);
          const idw = inw * cScale, idh = inh * cScale;
          const iyBias = inh > inw ? 0.26 : 0.5;
          ctx.drawImage(p.item.image, x + (cw - idw) * 0.5, y + (ch - idh) * iyBias, idw, idh);
          ctx.restore();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = 'rgba(255, 248, 224, 0.95)';
          ctx.lineWidth = Math.max(1.0, 1.5 * dpr);
          this._roundRect(ctx, x, y, cw, ch, r);
          ctx.stroke();
        } else {
          // Integrated Soft-Feathered Starlight Memory Fragment (ZERO harsh square sticker border!)
          const feathered = this._getFeatheredPhoto(p.item.image);
          ctx.globalAlpha = p.alpha;
          ctx.drawImage(feathered || p.item.image, x, y, cw, ch);

          // Soft ambient jewel-dust glow tying the photo edge seamlessly into surrounding stars
          ctx.globalCompositeOperation = 'lighter';
          const sp = sprites[(p.idx % 3 === 0) ? 1 : (p.idx % 3 === 1) ? 2 : 3];
          ctx.globalAlpha = p.alpha * 0.42;
          const gSz = Math.max(cw, ch) * 1.45;
          ctx.drawImage(sp.dot, p.sx - gSz * 0.5, p.sy - gSz * 0.5, gSz, gSz);
        }
        ctx.restore();
      }
    };

    // === TRUE 3D INTERLEAVED RENDER PIPELINE ===
    // Pass 1: Deep-Space & Back-Half Particles (BEHIND everything)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < backParticles.length; i++) this._drawParticle(ctx, sprites, backParticles[i], isPortrait, easeM);
    ctx.restore();

    // Pass 2: Back-Half & Deep Constellation Feathered Photos
    drawPhotoSlice(-1e9, midPhotoSplit);

    // Pass 3: Mid-Volume 3D Particles (sparkling BETWEEN back & front photos!)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < midParticles.length; i++) this._drawParticle(ctx, sprites, midParticles[i], isPortrait, easeM);
    ctx.restore();

    // Pass 4: Front-Mid Feathered Photos
    drawPhotoSlice(midPhotoSplit, 1e9);

    // Pass 5: Front-Plane Letter Stars, Cake Ribbon Highlights & Drifting Foreground Diamond Dust
    //         DRAWN IN FRONT OF THE PHOTOS so photos genuinely live INSIDE the 3D starlight swarm!!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < frontParticles.length; i++) this._drawParticle(ctx, sprites, frontParticles[i], isPortrait, easeM);

    // Candle-crown starlight glow above cake top in Cake mode
    if (easeM < 0.65) {
      const topStar = project(0, 0.92, 0);
      const fade = (1 - easeM / 0.65) * (0.85 + 0.15 * Math.sin(t * 4.5));
      const r = 38 * topStar.scale * dpr;
      ctx.globalAlpha = 1.0;
      const g = ctx.createRadialGradient(topStar.sx, topStar.sy, 0, topStar.sx, topStar.sy, r);
      g.addColorStop(0, `rgba(255, 248, 224, ${0.72 * fade})`);
      g.addColorStop(0.35, `rgba(248, 206, 152, ${0.26 * fade})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(topStar.sx, topStar.sy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 4) Museum-Grade Center Photo Enlargement (100% razor-sharp on Pinch or Tap!)
    const targetZAlpha = this.zoomedPhotoIdx >= 0 ? 1 : 0;
    this.zoomedAlpha += (targetZAlpha - this.zoomedAlpha) * Math.min(1, dt * 9.0);
    if (this.zoomedAlpha > 0.02 && this.zoomedPhotoIdx >= 0 && items[this.zoomedPhotoIdx]) {
      const item = items[this.zoomedPhotoIdx];
      const ea = this.zoomedAlpha;
      const scaleAnim = 0.78 + 0.22 * ea;

      ctx.save();
      ctx.fillStyle = `rgba(3, 6, 14, ${0.70 * ea})`;
      ctx.fillRect(0, 0, w, h);

      const maxW = w * (isPortrait ? 0.78 : 0.42);
      const maxH = h * (isPortrait ? 0.52 : 0.62);
      const natW = item.image.naturalWidth || item.image.width || 320;
      const natH = item.image.naturalHeight || item.image.height || 320;
      const ratio = natW / natH;
      let drawW = maxW;
      let drawH = drawW / ratio;
      if (drawH > maxH) { drawH = maxH; drawW = drawH * ratio; }
      drawW *= scaleAnim;
      drawH *= scaleAnim;

      const fx = w * 0.5 - drawW * 0.5;
      const fy = h * 0.46 - drawH * 0.5;
      const rr = 12 * dpr;

      ctx.globalAlpha = ea;
      const halo = ctx.createRadialGradient(w * 0.5, h * 0.46, drawW * 0.18, w * 0.5, h * 0.46, Math.max(drawW, drawH) * 0.85);
      halo.addColorStop(0, 'rgba(248, 224, 174, 0.26)');
      halo.addColorStop(0.55, 'rgba(186, 178, 255, 0.10)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
      ctx.shadowBlur = 40 * dpr;
      this._roundRect(ctx, fx, fy, drawW, drawH, rr);
      ctx.save();
      ctx.clip();
      ctx.drawImage(item.image, fx, fy, drawW, drawH);
      ctx.restore();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(243, 212, 155, 0.84)';
      ctx.lineWidth = Math.max(1.2, 1.8 * dpr);
      this._roundRect(ctx, fx, fy, drawW, drawH, rr);
      ctx.stroke();

      ctx.fillStyle = `rgba(250, 244, 232, ${0.92 * ea})`;
      ctx.font = `400 ${Math.round(15 * dpr)}px "Didot", "Songti SC", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText(item.label, w * 0.5, fy + drawH + 30 * dpr);

      ctx.fillStyle = `rgba(243, 212, 155, ${0.68 * ea})`;
      ctx.font = `400 ${Math.round(11.5 * dpr)}px -apple-system, "PingFang SC", sans-serif`;
      ctx.fillText(`${this.zoomedPhotoIdx + 1} / ${items.length}`, w * 0.5, fy + drawH + 50 * dpr);

      ctx.restore();
    }
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
