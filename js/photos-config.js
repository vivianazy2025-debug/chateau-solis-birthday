// =============================================================================
// Real 43-Memory Photo Gallery Manager
// - Loads the 43 curated real photographs (assets/photos/photo_01.jpg .. photo_43.jpg)
// - Preserves original portrait/landscape aspect ratios for sharp center viewing
// - Supports dynamic count adjustment (6..80, default 43) & additional uploads
// =============================================================================

const REAL_PHOTO_COUNT = 43;
const REAL_PHOTO_URLS = Array.from(
  { length: REAL_PHOTO_COUNT },
  (_, i) => `./assets/photos/photo_${String(i + 1).padStart(2, '0')}.jpg?v=real1`
);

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

export class PhotoGalleryManager {
  constructor(initialCount = 43, recipient = '宝哥', onReady = null) {
    this.count = initialCount;
    this.recipient = recipient;
    this.onReady = onReady;
    this.customPhotos = [];
    this.realImages = new Array(REAL_PHOTO_COUNT).fill(null);
    this.fallbackTiles = Array.from({ length: REAL_PHOTO_COUNT }, (_, i) => createFallbackTile(i));
    this.items = [];
    this._syncTimer = null;
    this.rebuild();
    this._loadRealPhotos();
  }

  _scheduleNotify() {
    if (this._syncTimer) return;
    this._syncTimer = setTimeout(() => {
      this._syncTimer = null;
      this.rebuild();
      if (this.onReady) this.onReady();
    }, 90);
  }

  _loadRealPhotos() {
    let loaded = 0;
    REAL_PHOTO_URLS.forEach((src, idx) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.decoding = 'async';
      im.onload = () => {
        this.realImages[idx] = im;
        loaded++;
        if (loaded === REAL_PHOTO_COUNT) {
          clearTimeout(this._syncTimer);
          this._syncTimer = null;
          this.rebuild();
          if (this.onReady) this.onReady();
        } else if (loaded % 6 === 0 || loaded === 1) {
          this._scheduleNotify();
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
        const realIdx = i % REAL_PHOTO_COUNT;
        const img = this.realImages[realIdx] || this.fallbackTiles[realIdx];
        list.push({
          id: i,
          image: img,
          label: `${this.recipient} · No.${String(realIdx + 1).padStart(2, '0')}`,
          isCustom: false
        });
      }
    }
    this.items = list;
  }
}
