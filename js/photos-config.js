// =============================================================================
// Luxury Photographic 43-Memory Gallery Manager
// - Uses real photographic crops from the estate's 5 ultra-HD plates (with subtle
//   cinematic twilight/gold color grades) so all 43 default photos look genuinely
//   photorealistic, rich, and completely harmonious with the aerial ocean light show!
// - Supports dynamic count adjustment (6..80, default 43) & custom photo uploads
// =============================================================================

const ESTATE_SOURCES = [
  './assets/hero.jpg?v=hd3',
  './assets/pool.jpg?v=hd2',
  './assets/courtyard.jpg?v=hd3',
  './assets/rotunda.jpg?v=hd2',
  './assets/seashow.jpg?v=hd3'
];

// 43 curated photographic crop windows [srcIdx, cxNorm, cyNorm, zoomScale, warmTint]
const CURATED_CROPS = [
  [0, 0.24, 0.23, 2.3, 'rgba(255,205,130,0.08)'], // Coastal fireworks bloom
  [0, 0.65, 0.34, 2.5, 'rgba(255,215,150,0.07)'], // Curved rotunda chandelier
  [0, 0.35, 0.60, 2.4, 'rgba(255,175,95,0.08)'],  // Pool fire pit island
  [0, 0.09, 0.39, 2.6, 'rgba(255,195,120,0.09)'], // Sunset ocean & superyacht
  [0, 0.80, 0.78, 2.2, 'rgba(255,180,110,0.06)'], // Exotic supercars lineup
  [1, 0.65, 0.58, 2.3, 'rgba(255,190,110,0.08)'], // Sunken pool fire lounge
  [1, 0.22, 0.44, 2.4, 'rgba(255,165,115,0.07)'], // Golden horizon twilight sea
  [1, 0.17, 0.80, 2.6, 'rgba(255,210,130,0.08)'], // Brass pool candle lanterns
  [1, 0.58, 0.28, 2.2, 'rgba(255,180,210,0.06)'], // Rose-gold sky fireworks
  [1, 0.84, 0.42, 2.3, 'rgba(255,215,150,0.08)'], // Colonnade twilight glow
  [2, 0.58, 0.31, 2.4, 'rgba(255,220,160,0.07)'], // Grand rotunda facade
  [2, 0.80, 0.82, 2.5, 'rgba(255,140,120,0.06)'], // Rosso Corsa Ferrari F8
  [2, 0.51, 0.75, 2.5, 'rgba(180,255,170,0.05)'], // Emerald Huracan courtyard
  [2, 0.34, 0.70, 2.4, 'rgba(130,200,255,0.06)'], // Sapphire Ferrari & McLaren
  [2, 0.14, 0.52, 2.5, 'rgba(255,185,120,0.08)'], // Sunset cliff palm silhouette
  [3, 0.63, 0.20, 2.2, 'rgba(255,220,145,0.09)'], // Sparkling crystal chandelier
  [3, 0.68, 0.54, 2.3, 'rgba(255,210,145,0.07)'], // Curved marble spiral stair
  [3, 0.22, 0.34, 2.4, 'rgba(255,185,150,0.07)'], // Fireworks seen from rotunda
  [3, 0.24, 0.65, 2.5, 'rgba(120,220,255,0.06)'], // Glowing pool through glass
  [3, 0.82, 0.62, 2.3, 'rgba(255,205,135,0.08)'], // Warm salon evening glow
  [4, 0.17, 0.54, 2.8, 'rgba(140,220,255,0.08)'], // Midnight illuminated superyacht
  [4, 0.50, 0.80, 2.2, 'rgba(110,230,255,0.08)'], // Starlit turquoise infinity pool
  [4, 0.72, 0.34, 2.4, 'rgba(145,215,255,0.08)'], // Crescent moon coastal lights
  [4, 0.10, 0.86, 2.7, 'rgba(255,200,110,0.10)'], // Night terrace candle lanterns
  [4, 0.88, 0.85, 2.7, 'rgba(255,205,120,0.10)'], // Terrace palms & lanterns
  [0, 0.54, 0.48, 2.6, 'rgba(255,210,145,0.08)'], // Grand piano & dining deck
  [0, 0.87, 0.36, 2.6, 'rgba(255,215,155,0.08)'], // Master ocean suite windows
  [0, 0.45, 0.34, 2.4, 'rgba(255,195,135,0.07)'], // Upper oceanfront lounge
  [0, 0.72, 0.71, 2.6, 'rgba(255,220,140,0.07)'], // Yellow & White supercars
  [0, 0.90, 0.77, 2.6, 'rgba(255,200,130,0.07)'], // Gold & Black supercars
  [1, 0.42, 0.68, 2.2, 'rgba(110,225,255,0.08)'], // Rippling turquoise infinity water
  [1, 0.74, 0.48, 2.5, 'rgba(255,205,140,0.08)'], // Warm terrace colonnade
  [2, 0.71, 0.66, 2.7, 'rgba(255,170,100,0.08)'], // Orange Aventador sunset
  [2, 0.63, 0.80, 2.5, 'rgba(180,200,230,0.06)'], // Matte grey 488 Spider
  [2, 0.85, 0.32, 2.5, 'rgba(255,210,145,0.08)'], // Right wing warm sconces
  [3, 0.48, 0.58, 2.3, 'rgba(255,215,150,0.07)'], // Rotunda lounge seating
  [3, 0.33, 0.42, 2.4, 'rgba(255,200,140,0.08)'], // Fluted classical columns
  [4, 0.86, 0.52, 2.5, 'rgba(150,210,255,0.08)'], // Distant hillside night lights
  [0, 0.28, 0.72, 2.4, 'rgba(120,215,245,0.07)'], // Glass balcony cliff view
  [1, 0.32, 0.34, 2.4, 'rgba(255,180,140,0.08)'], // Sunset clouds over bay
  [2, 0.42, 0.44, 2.4, 'rgba(255,205,145,0.08)'], // Courtyard fire lounge
  [3, 0.60, 0.38, 2.5, 'rgba(255,220,155,0.08)'], // Double-height golden foyer
  [0, 0.22, 0.32, 2.0, 'rgba(255,205,140,0.08)']  // Grand fireworks over coast
];

function createFallbackTile(index) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const palettes = [
    ['#161b30', '#5a3a52', '#e8b36d'],
    ['#0b162a', '#1b476b', '#87d8f0'],
    ['#1c1410', '#704922', '#f2cf88'],
    ['#121629', '#3d3363', '#f0a6ba']
  ];
  const pal = palettes[index % palettes.length];
  const g = ctx.createLinearGradient(0, 0, 256, 256);
  g.addColorStop(0, pal[0]); g.addColorStop(0.55, pal[1]); g.addColorStop(1, pal[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  const rad = ctx.createRadialGradient(128, 118, 12, 128, 128, 148);
  rad.addColorStop(0, 'rgba(255,235,190,0.28)');
  rad.addColorStop(0.7, 'rgba(0,0,0,0)');
  rad.addColorStop(1, 'rgba(4,8,16,0.52)');
  ctx.fillStyle = rad; ctx.fillRect(0, 0, 256, 256);
  return c;
}

function createPhotoCropTile(img, cropDef, size = 320) {
  const [, cx, cy, zoom, tint] = cropDef;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const ctx = c.getContext('2d');

  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  const side = Math.min(iw, ih) / zoom;
  const sx = Math.max(0, Math.min(iw - side, cx * iw - side * 0.5));
  const sy = Math.max(0, Math.min(ih - side, cy * ih - side * 0.5));

  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

  // Subtle luxury tint + soft dark cinematic vignette so tile blends organically into starlight!
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, size, size);

  const vig = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.24, size * 0.5, size * 0.5, size * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4,7,14,0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);
  return c;
}

export class PhotoGalleryManager {
  constructor(initialCount = 43, recipient = '宝哥', onReady = null) {
    this.count = initialCount;
    this.recipient = recipient;
    this.onReady = onReady;
    this.customPhotos = [];
    this.sourceImages = [];
    this.items = [];
    this.rebuild();
    this._loadRealEstatePlates();
  }

  _loadRealEstatePlates() {
    let loaded = 0;
    ESTATE_SOURCES.forEach((src, idx) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => {
        this.sourceImages[idx] = im;
        loaded++;
        if (loaded === ESTATE_SOURCES.length) {
          this.rebuild();
          if (this.onReady) this.onReady();
        }
      };
      im.src = src;
    });
  }

  setCount(n) {
    this.count = Math.max(6, Math.min(80, Math.round(n)));
    this.rebuild();
  }

  setRecipient(name) {
    this.recipient = (name || '宝哥').trim() || '宝哥';
    this.rebuild();
  }

  async addCustomFiles(fileList) {
    const files = Array.from(fileList || []).filter(f => f.type.startsWith('image/'));
    for (const file of files) {
      const url = URL.createObjectURL(file);
      try {
        const img = await new Promise((resolve, reject) => {
          const im = new Image();
          im.onload = () => resolve(im);
          im.onerror = reject;
          im.src = url;
        });
        const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 18) || '珍藏瞬间';
        this.customPhotos.push({ image: img, label: cleanName, isCustom: true });
      } catch (_) {
        URL.revokeObjectURL(url);
      }
    }
    if (this.customPhotos.length > this.count) {
      this.count = Math.min(80, this.customPhotos.length);
    }
    this.rebuild();
  }

  clearCustomPhotos() {
    this.customPhotos = [];
    this.rebuild();
  }

  rebuild() {
    const list = [];
    for (let i = 0; i < this.count; i++) {
      if (i < this.customPhotos.length) {
        const c = this.customPhotos[i];
        list.push({ id: i, image: c.image, label: c.label, isCustom: true });
      } else {
        const cropDef = CURATED_CROPS[i % CURATED_CROPS.length];
        const srcImg = this.sourceImages[cropDef[0]];
        const tile = srcImg ? createPhotoCropTile(srcImg, cropDef, 320) : createFallbackTile(i);
        list.push({ id: i, image: tile, label: `${this.recipient} · No.${String(i + 1).padStart(2, '0')}`, isCustom: false });
      }
    }
    this.items = list;
  }
}
