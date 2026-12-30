import gsap from 'gsap';

export class LogoCanvas {
  constructor(root = document) {
    this.logo = root.querySelector('.js-logo');
    this.canvas = this.logo ? this.logo.querySelector('.js-logo-canvas') : null;
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.state = { cY: -4, cRot: -8, tY: 0, tRot: 6, aX: -1 };
    this.tl = null;
  }

  init() {
    if (!this.logo || !this.canvas || !this.ctx) return;
    this.isLight = !!this.logo.closest('.fa-nav--light');
    this.draw();
    document.fonts?.ready?.then(() => this.draw());

    this.logo.addEventListener('mouseenter', () => {
      if (this.tl) this.tl.kill();
      this.tl = gsap.timeline({ onUpdate: () => this.draw() });
      this.tl
        .to(this.state, { cY: -11, cRot: -16, duration: 0.22, ease: 'power2.out' }, 0)
        .to(this.state, { tY: -6, tRot: 12, duration: 0.2, ease: 'power2.out' }, 0.04)
        .to(this.state, { aX: -3, duration: 0.22, ease: 'power2.out' }, 0)
        .to(this.state, { cY: -3, cRot: -6, duration: 0.33, ease: 'back.out(2)' }, 0.22)
        .to(this.state, { tY: 0, tRot: 4, duration: 0.33, ease: 'back.out(2)' }, 0.24)
        .to(this.state, { aX: -1, duration: 0.3, ease: 'power2.out' }, 0.24);
    });

    this.logo.addEventListener('mouseleave', () => {
      if (this.tl) this.tl.kill();
      this.tl = gsap.to(this.state, {
        cY: -4,
        cRot: -8,
        tY: 0,
        tRot: 6,
        aX: -1,
        duration: 0.45,
        ease: 'elastic.out(1, 0.5)',
        onUpdate: () => this.draw()
      });
    });
  }

  draw() {
    const ctx = this.ctx;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 205;
    const H = 68;
    if (this.canvas.width !== W * dpr || this.canvas.height !== H * dpr) {
      this.canvas.width = W * dpr;
      this.canvas.height = H * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = this.isLight ? '#ffffff' : '#000000';
    ctx.font = '800 32px "Urbanist", "Helvetica Neue", Arial, sans-serif';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    const baseY = 50;
    const drawChar = (ch, x, y, rotDeg = 0) => {
      ctx.save();
      const m = ctx.measureText(ch);
      const cx = x + m.width / 2;
      const cy = y - 10;
      ctx.translate(cx, cy);
      ctx.rotate((rotDeg * Math.PI) / 180);
      ctx.fillText(ch, -m.width / 2, 10);
      ctx.restore();
      return m.width;
    };

    let x = 2;
    for (const ch of 'GOOD') {
      x += drawChar(ch, x, baseY, 0) - 0.8;
    }
    x += 10;
    x += drawChar('A', x + this.state.aX, baseY, 0) - 0.8;
    x += drawChar('C', x - 1, baseY + this.state.cY, this.state.cRot) - 1.2;
    x += drawChar('T', x - 1, baseY + this.state.tY, this.state.tRot) - 0.8;
    drawChar('S', x, baseY, 0);

    ctx.restore();
  }
}
