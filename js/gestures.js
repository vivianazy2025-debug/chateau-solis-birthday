// =============================================================================
// MediaPipe Hands Gesture Controller (High-Sensitivity Edition)
// - Camera ONLY starts directly inside the user's click on "开启手势"
// - Automatic graceful fallback to Pure Touch Mode on non-HTTPS / denied / unsupported
// - 4 Non-Colliding Gestures with Hysteresis + Fast Dwell:
//     1) ✊ 握拳 (Fist): gather cake / close car showcase
//     2) 🖐 五指张开 (Open Palm): disperse cake into "Happy Birthday" starlight
//     3) ✌️ 双指左右挥动 (Two-Finger Wave): smooth panorama pan / 3D car rotation
//        (separated from 5-finger Open Palm so they NEVER collide!)
//     4) 👌 捏合 / 松开 (Pinch Start & Release):
//        - Aim reticle at any button & pinch -> clicks that button
//        - Aim at gift box & pinch -> opens gift box
//        - Pinch photo in Sea Show -> enlarges photo; RELEASE pinch -> restores it!
// =============================================================================

export class GestureController {
  constructor({ videoEl, overlayCanvasEl, cursorEl, statusEl, onGesture, onWave, onCursorMove, onFallback, onStateChange }) {
    this.videoEl = videoEl;
    this.overlayCanvasEl = overlayCanvasEl;
    this.overlayCtx = overlayCanvasEl ? overlayCanvasEl.getContext('2d') : null;
    this.cursorEl = cursorEl;
    this.statusEl = statusEl;

    this.onGesture = onGesture;
    this.onWave = onWave;
    this.onCursorMove = onCursorMove;
    this.onFallback = onFallback;
    this.onStateChange = onStateChange;

    this.active = false;
    this.loading = false;
    this.stream = null;
    this.hands = null;
    this.rafId = 0;
    this.busy = false;

    // Smoothed cursor & two-finger wave tracking
    this.cursorX = 0.5;
    this.cursorY = 0.5;
    this.prevTwoFingerX = null;
    this.smoothVx = 0;
    this.waveLockUntil = 0;

    // Hysteresis latched states
    this.isFistLatched = false;
    this.isOpenLatched = false;
    this.isPinchLatched = false;
    this.isTwoFingerLatched = false;
    this.pinchActiveEmitted = false;

    // Fast dwell timers & cooldowns
    this.candidate = null;
    this.candidateSince = 0;
    this.lastTriggerAt = { fist: 0, open: 0, pinch_start: 0 };
    this.lastStaticEmitted = null;
  }

  // MUST be called directly from the user click handler on the "开启手势" button!
  async toggleFromUserClick() {
    if (this.active || this.loading) {
      this.stop();
      return false;
    }

    const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!window.isSecureContext && !isLocal) {
      this._fallback('当前为非 HTTPS 环境，无法调用摄像头，已自动切换纯触摸模式');
      return false;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this._fallback('当前浏览器不支持摄像头接口，已自动切换纯触摸模式');
      return false;
    }

    this.loading = true;
    this._notifyState();

    // Request camera DIRECTLY within user gesture call stack (critical for iOS Safari & WeChat!)
    let stream = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 320 },
          height: { ideal: 240 }
        },
        audio: false
      });
    } catch (err) {
      this.loading = false;
      this._notifyState();
      this._fallback('摄像头权限未开启，已自动切换纯触摸模式（点击与滑动即可完整体验）');
      return false;
    }

    try {
      await this._loadMediaPipeHands();
      this.stream = stream;
      this.videoEl.srcObject = stream;
      this.videoEl.setAttribute('playsinline', 'true');
      await this.videoEl.play();

      this.hands = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`
      });
      this.hands.setOptions({
        maxNumHands: 1,
        modelComplexity: window.innerWidth < 768 ? 0 : 1,
        minDetectionConfidence: 0.54,
        minTrackingConfidence: 0.50
      });
      this.hands.onResults((res) => this._handleResults(res));

      this.active = true;
      this.loading = false;
      this._notifyState();
      this._loop();
      return true;
    } catch (err) {
      stream.getTracks().forEach(t => t.stop());
      this.loading = false;
      this._notifyState();
      this._fallback('手势识别模型加载失败，已自动切换纯触摸模式');
      return false;
    }
  }

  stop() {
    if (this.pinchActiveEmitted) {
      this.pinchActiveEmitted = false;
      if (this.onGesture) this.onGesture('pinch_end', this.cursorX, this.cursorY);
    }
    this.active = false;
    this.loading = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
    }
    if (this.videoEl) this.videoEl.srcObject = null;
    if (this.cursorEl) {
      this.cursorEl.style.opacity = '0';
      this.cursorEl.classList.remove('pinching', 'waving', 'on-target');
    }
    this.prevTwoFingerX = null;
    this.smoothVx = 0;
    this.isFistLatched = false;
    this.isOpenLatched = false;
    this.isPinchLatched = false;
    this.isTwoFingerLatched = false;
    this.lastStaticEmitted = null;
    this._notifyState();
  }

  _fallback(msg) {
    this.stop();
    if (this.onFallback) this.onFallback(msg);
  }

  _notifyState() {
    if (this.onStateChange) this.onStateChange({ active: this.active, loading: this.loading });
  }

  _loadMediaPipeHands() {
    if (window.Hands) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/hands.js';
      s.async = true;
      s.onload = () => (window.Hands ? resolve() : reject(new Error('Hands unavailable')));
      s.onerror = () => reject(new Error('Failed to load MediaPipe Hands'));
      document.head.appendChild(s);
    });
  }

  _loop() {
    if (!this.active) return;
    this.rafId = requestAnimationFrame(() => this._loop());
    if (this.busy || !this.videoEl || this.videoEl.readyState < 2) return;
    this.busy = true;
    this.hands.send({ image: this.videoEl })
      .catch(() => {})
      .finally(() => { this.busy = false; });
  }

  _dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  _handleResults(results) {
    const now = performance.now();
    if (this.overlayCtx) {
      this.overlayCtx.clearRect(0, 0, this.overlayCanvasEl.width, this.overlayCanvasEl.height);
    }

    const lm = results?.multiHandLandmarks?.[0];
    if (!lm) {
      this.prevTwoFingerX = null;
      this.smoothVx *= 0.65;
      this.candidate = null;
      this.isTwoFingerLatched = false;
      this.isFistLatched = false;
      this.isOpenLatched = false;
      this.isPinchLatched = false;
      this.lastStaticEmitted = null;

      // If hand leaves frame while holding pinch, release cleanly so zoomed photo restores!
      if (this.pinchActiveEmitted) {
        this.pinchActiveEmitted = false;
        if (this.onGesture) this.onGesture('pinch_end', this.cursorX, this.cursorY);
      }

      if (this.cursorEl) {
        this.cursorEl.style.opacity = '0';
        this.cursorEl.classList.remove('pinching', 'waving');
      }
      if (this.statusEl) this.statusEl.textContent = '等待手势进入…';
      return;
    }

    // Draw mirrored crisp hand skeleton on PiP preview
    this._drawMiniSkeleton(lm);

    const wrist = lm[0];
    const palmCenter = lm[9];
    const palmSize = Math.max(0.045, this._dist(wrist, palmCenter));

    // Smooth pointer cursor (index tip & thumb midpoint with mild edge expansion for effortless corner button aiming!)
    const rawX = 1 - (lm[8].x * 0.72 + lm[4].x * 0.28);
    const rawY = (lm[8].y * 0.72 + lm[4].y * 0.28);
    // Gentle 1.18x reach mapping around center so user can effortlessly reach top/bottom HUD buttons
    const mappedX = Math.max(0.02, Math.min(0.98, 0.5 + (rawX - 0.5) * 1.18));
    const mappedY = Math.max(0.02, Math.min(0.98, 0.5 + (rawY - 0.5) * 1.18));
    this.cursorX += (mappedX - this.cursorX) * 0.34;
    this.cursorY += (mappedY - this.cursorY) * 0.34;

    if (this.cursorEl) {
      this.cursorEl.style.opacity = '1';
      this.cursorEl.style.left = `${this.cursorX * 100}%`;
      this.cursorEl.style.top = `${this.cursorY * 100}%`;
    }
    if (this.onCursorMove) this.onCursorMove(this.cursorX, this.cursorY);

    // Dual-metric per-finger extension detection (robust across tilt & camera distance!)
    // [tip, pip, mcp] for Index, Middle, Ring, Pinky
    const fingerSpecs = [
      [8, 6, 5],
      [12, 10, 9],
      [16, 14, 13],
      [20, 18, 17]
    ];
    const fMetrics = fingerSpecs.map(([tip, pip, mcp]) => {
      const wristExt = this._dist(lm[tip], wrist) / Math.max(0.015, this._dist(lm[pip], wrist));
      const mcpExt = this._dist(lm[tip], lm[mcp]) / Math.max(0.015, this._dist(lm[pip], lm[mcp]));
      return {
        wristExt,
        mcpExt,
        extended: wristExt > 1.16 && mcpExt > 1.30,
        curled: wristExt < 1.14 || mcpExt < 1.18
      };
    });

    const [idxF, midF, ringF, pinkyF] = fMetrics;
    const avgWristExt = (idxF.wristExt + midF.wristExt + ringF.wristExt + pinkyF.wristExt) * 0.25;
    const curledCount = fMetrics.filter(f => f.curled).length;
    const extendedCount = fMetrics.filter(f => f.extended).length;
    const pinchRatio = this._dist(lm[4], lm[8]) / palmSize;

    // -------------------------------------------------------------------------
    // 1) ✌️ TWO-FINGER WAVE (Index + Middle extended, Ring + Pinky curled)
    //    Completely decoupled from 5-finger Open Palm so ZERO false collision!
    // -------------------------------------------------------------------------
    const isTwoFingerNow =
      idxF.extended && midF.extended &&
      ringF.curled && pinkyF.curled &&
      pinchRatio > 0.36;
    const isTwoFingerKeep =
      idxF.wristExt > 1.10 && midF.wristExt > 1.10 &&
      ringF.wristExt < 1.22 && pinkyF.wristExt < 1.22 &&
      pinchRatio > 0.34;

    if (!this.isTwoFingerLatched && isTwoFingerNow) {
      this.isTwoFingerLatched = true;
      this.prevTwoFingerX = 1 - (lm[8].x + lm[12].x) * 0.5;
      this.smoothVx = 0;
    } else if (this.isTwoFingerLatched && !isTwoFingerKeep) {
      this.isTwoFingerLatched = false;
      this.prevTwoFingerX = null;
      this.smoothVx = 0;
    }

    if (this.isTwoFingerLatched) {
      // Release any active pinch cleanly if switching straight to two-finger wave
      if (this.pinchActiveEmitted) {
        this.pinchActiveEmitted = false;
        this.isPinchLatched = false;
        if (this.onGesture) this.onGesture('pinch_end', this.cursorX, this.cursorY);
      }
      this.isFistLatched = false;
      this.isOpenLatched = false;
      this.candidate = null;
      this.lastStaticEmitted = null;
      this.waveLockUntil = now + 220;

      const curTwoX = 1 - (lm[8].x + lm[12].x) * 0.5;
      if (this.prevTwoFingerX !== null) {
        const rawVx = curTwoX - this.prevTwoFingerX;
        this.smoothVx = this.smoothVx * 0.52 + rawVx * 0.48;
        if (Math.abs(this.smoothVx) > 0.0045) {
          if (this.onWave) this.onWave(this.smoothVx * 4.8);
          if (this.statusEl) {
            this.statusEl.textContent = this.smoothVx > 0 ? '✌️ 双指右移 · 环视' : '✌️ 双指左移 · 环视';
          }
        } else if (this.statusEl) {
          this.statusEl.textContent = '✌️ 双指环视 · 左右移动';
        }
      }
      this.prevTwoFingerX = curTwoX;
      if (this.cursorEl) {
        this.cursorEl.classList.remove('pinching');
        this.cursorEl.classList.add('waving');
      }
      return;
    } else {
      if (this.cursorEl) this.cursorEl.classList.remove('waving');
    }

    // Brief lockout right after exiting two-finger pose
    if (now < this.waveLockUntil) return;

    // -------------------------------------------------------------------------
    // 2) 👌 PINCH (Hold-to-Zoom & Release-to-Restore + Click Hovered Button!)
    // -------------------------------------------------------------------------
    const notTightFist = midF.wristExt > 1.06 || ringF.wristExt > 1.06 || pinkyF.wristExt > 1.06;
    if (!this.isPinchLatched && pinchRatio < 0.39 && notTightFist) {
      this.isPinchLatched = true;
    } else if (this.isPinchLatched && (pinchRatio > 0.50 || !notTightFist)) {
      this.isPinchLatched = false;
    }

    // Immediate pinch release notification -> restores zoomed photo smoothly!
    if (!this.isPinchLatched && this.pinchActiveEmitted) {
      this.pinchActiveEmitted = false;
      if (this.cursorEl) this.cursorEl.classList.remove('pinching');
      if (this.onGesture) this.onGesture('pinch_end', this.cursorX, this.cursorY);
    }

    // -------------------------------------------------------------------------
    // 3) ✊ FIST (Cake) & 🖐 OPEN PALM (Happy Birthday) — Fast & Forgiving!
    // -------------------------------------------------------------------------
    const isFistNow = !this.isPinchLatched && (
      curledCount === 4 ||
      (curledCount >= 3 && avgWristExt < 1.15)
    );
    if (!this.isFistLatched && isFistNow) {
      this.isFistLatched = true;
    } else if (this.isFistLatched && (curledCount <= 2 || avgWristExt > 1.24)) {
      this.isFistLatched = false;
    }

    // Open palm requires at least 3+ fingers including ring finger so it NEVER collides with 2-finger!
    const isOpenNow = !this.isPinchLatched && !this.isFistLatched && (
      (extendedCount === 4 && avgWristExt > 1.26) ||
      (idxF.extended && midF.extended && ringF.extended && avgWristExt > 1.28 && pinchRatio > 0.45)
    );
    if (!this.isOpenLatched && isOpenNow) {
      this.isOpenLatched = true;
    } else if (this.isOpenLatched && (extendedCount <= 2 || avgWristExt < 1.18)) {
      this.isOpenLatched = false;
    }

    // Priority: Pinch > Fist > Open
    let detected = null;
    if (this.isPinchLatched) detected = 'pinch';
    else if (this.isFistLatched) detected = 'fist';
    else if (this.isOpenLatched) detected = 'open';

    const labelMap = {
      pinch: '👌 捏合 · 放大/点击',
      fist: '✊ 握拳 · 蛋糕/归位',
      open: '🖐 绽放 · Happy Birthday'
    };

    if (detected) {
      if (this.cursorEl) this.cursorEl.classList.toggle('pinching', detected === 'pinch');
      if (this.statusEl) this.statusEl.textContent = labelMap[detected];

      if (this.candidate !== detected) {
        this.candidate = detected;
        this.candidateSince = now;
      } else if (detected === 'pinch') {
        // Trigger pinch_start once per pinch gesture (after brief 75ms anti-jitter dwell)
        if (!this.pinchActiveEmitted && now - this.candidateSince >= 75 && now - this.lastTriggerAt.pinch_start >= 320) {
          this.pinchActiveEmitted = true;
          this.lastTriggerAt.pinch_start = now;
          this.lastStaticEmitted = null;
          if (this.onGesture) this.onGesture('pinch_start', this.cursorX, this.cursorY);
        }
      } else {
        // Fist / Open Palm: ultra-responsive 100ms dwell!
        const dwellNeeded = 100;
        const cooldown = 420;
        if (
          now - this.candidateSince >= dwellNeeded &&
          (this.lastStaticEmitted !== detected || now - this.lastTriggerAt[detected] >= 1200) &&
          now - this.lastTriggerAt[detected] >= cooldown
        ) {
          this.lastTriggerAt[detected] = now;
          this.lastStaticEmitted = detected;
          if (this.onGesture) this.onGesture(detected, this.cursorX, this.cursorY);
        }
      }
    } else {
      this.candidate = null;
      this.lastStaticEmitted = null;
      if (this.cursorEl) this.cursorEl.classList.remove('pinching');
      if (this.statusEl) this.statusEl.textContent = '✊蛋糕 · 🖐绽放 · ✌️环视 · 👌点/放';
    }
  }

  _drawMiniSkeleton(lm) {
    if (!this.overlayCtx) return;
    const ctx = this.overlayCtx;
    const w = this.overlayCanvasEl.width, h = this.overlayCanvasEl.height;
    const pairs = [
      [0, 1], [1, 2], [2, 3], [3, 4],
      [0, 5], [5, 6], [6, 7], [7, 8],
      [5, 9], [9, 10], [10, 11], [11, 12],
      [9, 13], [13, 14], [14, 15], [15, 16],
      [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]
    ];
    ctx.strokeStyle = 'rgba(246, 218, 160, 0.92)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (const [a, b] of pairs) {
      ctx.moveTo((1 - lm[a].x) * w, lm[a].y * h);
      ctx.lineTo((1 - lm[b].x) * w, lm[b].y * h);
    }
    ctx.stroke();

    ctx.fillStyle = '#7be3f6';
    for (let i = 0; i < lm.length; i++) {
      ctx.beginPath();
      const r = (i === 4 || i === 8 || i === 12) ? 3.2 : 1.7;
      ctx.arc((1 - lm[i].x) * w, lm[i].y * h, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
