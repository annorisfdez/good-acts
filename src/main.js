import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import Matter from 'matter-js';
import { LogoCanvas } from './logoCanvas.js';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, MorphSVGPlugin);
if (!CustomEase.get('customEase')) CustomEase.create('customEase', '0.33, 0.00, 0.00, 1.00');
if (!CustomEase.get('whatWeDoOut')) CustomEase.create('whatWeDoOut', '0.33, 0, 0, 1');

function applyLineMaskPadding(split, container, pad = '0.2em') {
  if (!split || !container) return () => {};
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  split.lines.forEach((line) => {
    const parent = line.parentElement;
    if (parent && parent !== container) {
      parent.style.overflow = 'hidden';
      parent.style.padding = pad;
      parent.style.margin = `-${pad}`;
    }
  });
  return () => {
    container.style.removeProperty('display');
    container.style.removeProperty('flex-direction');
  };
}

class IntroOverlay {
  constructor() {
    this.config = {
      storageKey: 'ga-intro-seen',
      replayAfter: 864e5,
      selectors: {
        root: '.fa-io',
        fineInner: '.fa-io__word--fine .fa-io__word-inner',
        artsInner: '.fa-io__word--arts .fa-io__word-inner',
        letterA: '.fa-io__letter--a',
        letterR: '.fa-io__letter--r',
        letterT: '.fa-io__letter--t',
        letterS: '.fa-io__letter--s',
        letterC: '.fa-io__letter--c',
        replay: '.js-intro-replay'
      }
    };
    this.root = document.querySelector(this.config.selectors.root);
    this.html = document.documentElement;
  }

  init() {
    if (!this.root) return this._finish(true);
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        this.replay();
      }
    });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      this._finish(true);
    } else {
      this._play();
    }
  }

  replay() {
    try {
      localStorage.removeItem(this.config.storageKey);
    } catch {}
    gsap.killTweensOf([this.root, this.config.selectors.root + ' *']);
    this.root.classList.remove('is-exiting');
    this.root.style.display = '';
    this.root.style.pointerEvents = '';
    gsap.set(this.root, { y: 0, clearProps: 'transform' });
    this.html.classList.add('has-intro');
    this._play();
  }

  _play() {
    const fineInner = this.root.querySelector(this.config.selectors.fineInner);
    const artsInner = this.root.querySelector(this.config.selectors.artsInner);
    const letterA = this.root.querySelector(this.config.selectors.letterA);
    const letterR = this.root.querySelector(this.config.selectors.letterR);
    const letterT = this.root.querySelector(this.config.selectors.letterT);
    const letterC = this.root.querySelector(this.config.selectors.letterC);

    gsap.set(fineInner, { y: '110%' });
    gsap.set(artsInner, { y: '110%' });
    gsap.set(letterA, { x: 0 });
    gsap.set(letterR, { y: 0, rotation: 0, opacity: 1 });
    gsap.set(letterT, { x: 0, y: 0, rotation: 0 });
    gsap.set(letterC, { x: 0, y: '220%', opacity: 0 });

    const ease = 'power3.out';
    const tl = gsap.timeline({ onComplete: () => this._finish(false) });
    tl.to(fineInner, { y: '0%', duration: 0.75, ease }, 0);
    tl.to(artsInner, { y: '0%', duration: 0.75, ease }, 0.22);
    tl.to({}, { duration: 0.1 });

    const t1 = tl.duration();
    tl.to(letterC, { opacity: 1, duration: 0.2, ease: 'none' }, t1);
    tl.to(letterC, { y: '100%', duration: 0.4, ease: 'power2.out' }, t1);

    const t2 = tl.duration();
    tl.to(letterC, { x: '-20%', y: '-20%', duration: 0.35, ease: 'power1.inOut' }, t2);
    tl.to(letterR, { y: '-100%', rotation: -8, duration: 0.28, ease: 'power1.inOut' }, t2);
    tl.to(letterA, { x: '-8%', duration: 0.45, ease: 'power2.out' }, t2);
    tl.to(letterT, { x: '-4%', y: '-90%', rotation: 6, duration: 0.28, ease: 'power1.out' }, t2 + 0.02);
    tl.to(letterT, { x: '-12%', y: 0, rotation: 6, duration: 0.5, ease: 'back.out(1.6)' }, t2 + 0.3);

    const rect = letterR.getBoundingClientRect();
    const dropY = -(rect.bottom + rect.height || window.innerHeight * 0.8);
    tl.to(
      letterR,
      {
        y: dropY,
        rotation: -28,
        duration: 0.45,
        ease: 'power2.in',
        onComplete: () => gsap.set(letterR, { opacity: 0 })
      },
      t2 + 0.22
    );

    tl.to({}, { duration: 0.45 });
    tl.to(this.root, {
      y: '-100%',
      duration: 0.85,
      ease: 'power3.inOut',
      onStart: () => {
        this.root.style.pointerEvents = 'none';
        this.root.classList.add('is-exiting');
        this.html.classList.remove('has-intro');
      }
    });
  }

  _finish(skipped) {
    try {
      if (!skipped) localStorage.setItem(this.config.storageKey, String(Date.now()));
    } catch {}
    this.html.classList.remove('has-intro');
    if (this.root) {
      this.root.classList.remove('is-exiting');
      if (skipped) this.root.style.display = 'none';
    }
    queueMicrotask(() => document.dispatchEvent(new CustomEvent('fa:intro:done', { detail: { skipped } })));
    ScrollTrigger.refresh();
  }
}

class Navigation {
  constructor(root = document) {
    this.navigation = root.querySelector('.js-navigation');
    this.scrolling = false;
    this.offset = 100;
    this.prevTop = 0;
  }

  init() {
    if (!this.navigation) return;
    document.addEventListener(
      'scroll',
      () => {
        if (!this.scrolling) {
          this.scrolling = true;
          requestAnimationFrame(() => this.check());
        }
      },
      { passive: true }
    );
  }

  check() {
    const top = window.scrollY || document.body.scrollTop;
    this.navigation.classList.toggle('has-scrolled', top > this.offset);
    if (this.prevTop >= top || top < this.offset) {
      this.navigation.classList.remove('slide-up');
    } else if (top > this.offset) {
      this.navigation.classList.add('slide-up');
    }
    this.prevTop = top;
    this.scrolling = false;
  }
}

class MobileNavigation {
  constructor(root = document) {
    this.menu = root.querySelector('.js-mobile-navigation');
    this.toggle = root.querySelector('.js-navigation-toggle');
    this.close = root.querySelector('.js-mobile-navigation-close');
    this.tl = null;
  }

  init() {
    if (!this.menu || !this.toggle) return;
    this.items = Array.from(this.menu.querySelectorAll('.fa-mn__item'));
    this.tagline = this.menu.querySelector('.fa-mn__tagline');
    this.targets = [...this.items, this.tagline].filter(Boolean);
    gsap.set(this.menu, { clipPath: 'inset(0 0 100% 0)' });
    gsap.set(this.targets, { y: 20, autoAlpha: 0 });

    this.toggle.addEventListener('click', () => (this.isOpen() ? this.closeMenu() : this.open()));
    if (this.close) this.close.addEventListener('click', () => this.closeMenu());
    this.menu.querySelectorAll('.fa-mn__link').forEach((link) => link.addEventListener('click', () => this.closeMenu()));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen()) this.closeMenu();
    });
  }

  isOpen() {
    return this.menu.classList.contains('is-open');
  }

  open() {
    if (this.isOpen()) return;
    this.menu.classList.add('is-open');
    this.menu.setAttribute('aria-hidden', 'false');
    this.toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('is-mobile-nav-open');
    if (this.tl) this.tl.kill();
    this.tl = gsap.timeline();
    this.tl.set(this.menu, { pointerEvents: 'auto' });
    this.tl.to(this.menu, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'power2.inOut' });
    this.tl.to(this.targets, { y: 0, autoAlpha: 1, duration: 0.667, stagger: 0.033, ease: 'customEase' }, '-=0.3');
  }

  closeMenu() {
    if (!this.isOpen()) return;
    this.menu.classList.remove('is-open');
    this.menu.setAttribute('aria-hidden', 'true');
    this.toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-mobile-nav-open');
    if (this.tl) this.tl.kill();
    this.tl = gsap.timeline({
      onComplete: () => {
        gsap.set(this.targets, { y: 20, autoAlpha: 0 });
        gsap.set(this.menu, { pointerEvents: 'none' });
      }
    });
    this.tl.to(this.menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'power2.inOut' });
  }
}

class AnchorScroll {
  init() {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href || href.length < 2) return;
        const target = document.getElementById(href.slice(1));
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }
}

class HomeHeader {
  constructor(root = document) {
    this.config = {
      timing: { hold: 1, titleDuration: 0.667, bgDuration: 0.9, wordStagger: 0.033, ease: 'power3.inOut', load: { duration: 0.667, ease: 'customEase', wordStagger: 0.033 } },
      offscreen: 125
    };
    this.root = root.querySelector('.js-home-header');
    this.bgs = this.root ? Array.from(this.root.querySelectorAll('.js-home-header-bg')) : [];
    this.swaps = this.root ? Array.from(this.root.querySelectorAll('.js-home-header-swap')) : [];
    this.swapSplits = [];
    this.staticSplit = null;
    this._revertStaticMask = null;
    this.current = 0;
    this.started = false;
    this._z = 0;
    this.tintColor = '';
    this.tintActive = false;
  }

  init() {
    if (!this.root || this.bgs.length < 2 || this.swaps.length < 2) return this.root?.classList.add('is-ready', 'is-loaded');
    this._initTint();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.root.classList.add('is-ready', 'is-loaded');
      return;
    }
    this._splitsReady = document.fonts.ready.then(() => this._buildSplits());
    if (document.documentElement.classList.contains('has-intro')) {
      document.addEventListener('fa:intro:done', (e) => this._start(!!e.detail?.skipped), { once: true });
    } else {
      this._start(true);
    }
  }

  _initTint() {
    const r = this.root.getBoundingClientRect();
    this.tintActive = r.bottom > 0 && r.top < window.innerHeight;
    this._setTint(this.bgs[0]);
    ScrollTrigger.create({
      trigger: this.root,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (st) => {
        this.tintActive = st.isActive;
        this._applyTint();
      }
    });
  }

  _setTint(bg) {
    this.tintColor = getComputedStyle(bg).backgroundColor;
    this._applyTint();
  }

  _applyTint() {
    document.body.style.backgroundColor = this.tintActive ? this.tintColor : '';
  }

  _buildSplits() {
    this.swapSplits = this.swaps.map((el) => new SplitText(el, { type: 'words' }));
    this.swaps.forEach((el, idx) => {
      gsap.set(el, { y: 0, yPercent: 0 });
      gsap.set(this.swapSplits[idx].words, { yPercent: this.config.offscreen });
    });
    const st = this.root.querySelector('.fa-hhm__title-static');
    if (st) {
      this.staticSplit = new SplitText(st, { type: 'lines, words', mask: 'lines' });
      this._revertStaticMask = applyLineMaskPadding(this.staticSplit, st);
      gsap.set(this.staticSplit.words, { yPercent: this.config.offscreen });
    }
    this.root.classList.add('is-ready');
  }

  async _start(skipped) {
    if (this.started) return;
    this.started = true;
    await this._splitsReady;
    const { duration, ease, wordStagger } = this.config.timing.load;
    const words = [];
    if (this.staticSplit) words.push(...this.staticSplit.words);
    if (this.swapSplits[0]?.words?.length) words.push(...this.swapSplits[0].words);
    if (words.length) {
      gsap.to(words, {
        yPercent: 0,
        duration,
        ease,
        stagger: wordStagger,
        delay: skipped ? 0.25 : 0,
        onComplete: () => {
          if (this.staticSplit) {
            this.staticSplit.revert();
            this.staticSplit = null;
            this._revertStaticMask?.();
            this._revertStaticMask = null;
          }
          this.root.classList.add('is-loaded');
          this._scheduleNext();
        }
      });
    } else {
      this._scheduleNext();
    }
  }

  _scheduleNext() {
    gsap.delayedCall(this.config.timing.hold, () => this._advance());
  }

  _advance() {
    const cur = this.current;
    const next = (cur + 1) % this.bgs.length;
    const curWords = this.swapSplits[cur].words;
    const nextWords = this.swapSplits[next].words;
    const nextBg = this.bgs[next];
    this._z += 1;
    gsap.set(nextBg, { scaleY: 0, zIndex: this._z });
    gsap.set(nextWords, { yPercent: this.config.offscreen });
    const { titleDuration, bgDuration, wordStagger, ease } = this.config.timing;
    gsap
      .timeline({
        onComplete: () => {
          this.current = next;
          this._scheduleNext();
        }
      })
      .to(curWords, { yPercent: -this.config.offscreen, duration: titleDuration, ease, stagger: wordStagger }, 0)
      .to(nextWords, { yPercent: 0, duration: titleDuration, ease, stagger: wordStagger }, 0)
      .to(nextBg, { scaleY: 1, duration: bgDuration, ease }, 0)
      .call(() => this._setTint(nextBg), null, bgDuration * 0.8);
  }
}

class FeaturedWork {
  constructor(root = document) {
    this.section = root.querySelector('.js-featured-work');
    this.items = this.section ? this.section.querySelectorAll('.js-featured-work-item') : [];
    this.images = this.section ? this.section.querySelectorAll('.js-featured-work-image') : [];
    this.activeIndex = 0;
    this.swapCount = 0;
    this.activeTween = null;
    this.isAnimating = false;
    this.pendingIndex = null;
    this.handlers = [];
  }

  init() {
    if (!this.section || this.items.length < 2) return;
    this.setInitialImages();
    const start = () => this.createMatchMedia();
    if (document.documentElement.classList.contains('has-intro')) {
      document.addEventListener('fa:intro:done', start, { once: true });
    } else {
      start();
    }
  }

  setInitialImages() {
    this.images.forEach((img, idx) => {
      gsap.set(img, idx === 0 ? { yPercent: 0, rotation: 0, scale: 1, opacity: 1, zIndex: 1 } : { yPercent: 115, rotation: 5, scale: 1.1, opacity: 1, zIndex: 0 });
    });
  }

  createMatchMedia() {
    gsap.matchMedia().add({ desktop: '(min-width: 801px)', mobile: '(max-width: 800px)' }, (ctx) => {
      if (ctx.conditions.desktop) this.initDesktop();
      else this.initMobile();
      return () => {
        this.handlers.forEach(({ item, fn }) => item.removeEventListener('mouseenter', fn));
        this.handlers = [];
        this.activeIndex = 0;
        this.swapCount = 0;
        this.isAnimating = false;
        this.pendingIndex = null;
        this.activeTween?.kill();
        this.items.forEach((el, i) => {
          el.classList.toggle('is-active', i === 0);
          if (i === 0) el.setAttribute('aria-current', 'true');
          else el.removeAttribute('aria-current');
        });
        this.images.forEach((el, i) => {
          el.classList.toggle('is-active', i === 0);
          gsap.set(el, { clearProps: 'all' });
        });
        this.setInitialImages();
      };
    });
  }

  initDesktop() {
    this.items.forEach((item, idx) => {
      const fn = () => this.setActiveHover(idx);
      item.addEventListener('mouseenter', fn);
      this.handlers.push({ item, fn });
    });
  }

  initMobile() {
    const count = this.items.length;
    ScrollTrigger.create({
      trigger: this.section,
      start: 'top top',
      end: () => '+=' + count * window.innerHeight * 0.6,
      pin: true,
      scrub: false,
      invalidateOnRefresh: true,
      onUpdate: (st) => {
        const idx = Math.min(Math.floor(st.progress * count), count - 1);
        this.setActiveHover(idx);
      }
    });
  }

  setActiveHover(idx) {
    if (this.isAnimating) {
      this.pendingIndex = idx === this.activeIndex ? null : idx;
      return;
    }
    if (idx === this.activeIndex) return;
    this.activeIndex = idx;
    this.swapCount += 1;
    this.isAnimating = true;
    this.pendingIndex = null;

    this.items.forEach((el, i) => {
      const active = i === idx;
      el.classList.toggle('is-active', active);
      if (active) el.setAttribute('aria-current', 'true');
      else el.removeAttribute('aria-current');
    });
    this.images.forEach((el, i) => el.classList.toggle('is-active', i === idx));
    const img = this.images[idx];
    if (img) {
      this.activeTween?.kill();
      gsap.set(img, { yPercent: 115, rotation: 5, scale: 1.1, opacity: 1, zIndex: this.swapCount + 1 });
      this.activeTween = gsap.to(img, {
        yPercent: 0,
        rotation: 0,
        scale: 1,
        duration: 0.667,
        ease: 'customEase',
        onComplete: () => {
          this.isAnimating = false;
          if (this.pendingIndex !== null && this.pendingIndex !== this.activeIndex) {
            const p = this.pendingIndex;
            this.pendingIndex = null;
            this.setActiveHover(p);
          }
        }
      });
    } else {
      this.isAnimating = false;
    }
  }
}

class WhatWeDo {
  constructor(root = document) {
    this.section = root.querySelector('.js-what-we-do');
    this.list = this.section?.querySelector('.js-what-we-do-list');
    this.items = this.section ? this.section.querySelectorAll('.js-what-we-do-item') : [];
    this.images = this.section ? this.section.querySelectorAll('.js-what-we-do-image') : [];
    this.activeIndex = 0;
  }

  init() {
    if (!this.section || this.items.length < 2) return;
    const start = () => this.createMatchMedia();
    if (document.documentElement.classList.contains('has-intro')) {
      document.addEventListener('fa:intro:done', start, { once: true });
    } else {
      start();
    }
  }

  createMatchMedia() {
    gsap.matchMedia().add({ desktop: '(min-width: 801px)', mobile: '(max-width: 800px)' }, (ctx) => {
      if (ctx.conditions.desktop) this.initDesktop();
      else this.initMobile();
      return () => {
        this.activeIndex = 0;
        this.items.forEach((el, i) => {
          el.classList.toggle('is-active', i === 0);
          gsap.set(el, { clearProps: 'all' });
        });
        this.images.forEach((el, i) => {
          el.classList.toggle('is-active', i === 0);
          gsap.set(el, { clearProps: 'all' });
        });
        gsap.set(this.list, { clearProps: 'all' });
      };
    });
  }

  getMeasurements() {
    gsap.set(this.list, { clearProps: 'height' });
    gsap.set(this.items, { clearProps: 'y' });
    const listH = this.list.offsetHeight;
    const itemH = this.items[0].offsetHeight;
    const offset = (listH - itemH) / 2;
    gsap.set(this.list, { height: listH });
    gsap.set(this.items, { y: offset });
    return { itemH, offset };
  }

  initDesktop() {
    const count = this.items.length;
    let { itemH, offset } = this.getMeasurements();
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: this.section,
        start: 'top top',
        end: () => '+=' + count * itemH,
        scrub: true,
        pin: true,
        invalidateOnRefresh: true,
        onRefresh: () => {
          const m = this.getMeasurements();
          offset = m.offset;
          itemH = m.itemH;
        }
      }
    });
    for (let i = 0; i < count - 1; i++) {
      tl.to(
        this.items,
        {
          y: () => offset - (i + 1) * itemH,
          duration: 1,
          ease: 'none',
          onStart: () => this.setActiveDesktop(i + 1),
          onReverseComplete: () => this.setActiveDesktop(i)
        },
        i
      );
    }
  }

  initMobile() {
    let totalH = 0;
    this.items.forEach((el) => (totalH += el.offsetHeight));
    const count = this.items.length;
    ScrollTrigger.create({
      trigger: this.list,
      start: 'top 60%',
      end: `+=${totalH}`,
      scrub: false,
      onUpdate: (st) => {
        const idx = Math.min(Math.floor(st.progress * count), count - 1);
        if (idx !== this.activeIndex) {
          this.activeIndex = idx;
          this.items.forEach((el, i) => el.classList.toggle('is-active', i === idx));
        }
      }
    });
  }

  setActiveDesktop(idx) {
    if (idx === this.activeIndex) return;
    const forward = idx > this.activeIndex;
    const prev = this.activeIndex;
    this.activeIndex = idx;
    this.items.forEach((el, i) => el.classList.toggle('is-active', i === idx));
    if (forward) {
      const img = this.images[idx];
      if (!img) return;
      gsap.set(img, { yPercent: 100, rotation: 5, scale: 1.1, opacity: 1, zIndex: idx + 1 });
      img.classList.add('is-active');
      gsap.to(img, { yPercent: 0, rotation: 0, scale: 1, duration: 0.667, ease: 'whatWeDoOut' });
    } else {
      const oldImg = this.images[prev];
      const newImg = this.images[idx];
      if (newImg) {
        gsap.set(newImg, { yPercent: 0, rotation: 0, opacity: 1, zIndex: idx + 1 });
        newImg.classList.add('is-active');
      }
      if (oldImg) {
        gsap.set(oldImg, { zIndex: prev + 1 });
        gsap.to(oldImg, {
          yPercent: 110,
          rotation: 5,
          scale: 1.1,
          duration: 0.667,
          ease: 'whatWeDoOut',
          onComplete: () => {
            oldImg.classList.remove('is-active');
            gsap.set(oldImg, { opacity: 0, yPercent: 0, rotation: 0 });
          }
        });
      }
    }
  }
}

class Stats {
  constructor(root = document) {
    this.section = root.querySelector('.js-stats');
    this.list = this.section?.querySelector('.js-stats-list');
    this.items = this.section ? this.section.querySelectorAll('.js-stats-item') : [];
    this.numberEl = this.section?.querySelector('.js-stats-number');
    this.activeIndex = 0;
    this.currentTween = null;
    this.currentSplit = null;
    this.pendingIndex = null;
  }

  init() {
    if (!this.section || this.items.length === 0) return;
    gsap.matchMedia().add({ desktop: '(min-width: 801px)', mobile: '(max-width: 800px)' }, (ctx) => {
      if (ctx.conditions.desktop) this.initDesktop();
      else this.initMobile();
      return () => {
        this.activeIndex = 0;
        this.currentTween?.kill();
        this.currentTween = null;
        this.currentSplit?.revert();
        this.currentSplit = null;
        this.pendingIndex = null;
        this.items.forEach((el, i) => {
          el.classList.toggle('is-active', i === 0);
          const span = el.querySelector('.js-stats-inline-text');
          if (span) {
            span.textContent = '0';
            span._counted = false;
          }
        });
      };
    });
  }

  initDesktop() {
    if (!this.numberEl) return;
    this.currentSplit = new SplitText(this.numberEl, { type: 'chars' });
    this.items.forEach((item, idx) => {
      item.addEventListener('mouseenter', () => this.setActiveDesktop(idx));
      item.addEventListener('click', () => this.setActiveDesktop(idx));
    });
  }

  initMobile() {
    let totalH = 0;
    this.items.forEach((el) => (totalH += el.offsetHeight));
    const count = this.items.length;
    ScrollTrigger.create({
      trigger: this.list,
      start: 'top 60%',
      end: `+=${totalH}`,
      scrub: false,
      onUpdate: (st) => {
        const idx = Math.min(Math.floor(st.progress * count), count - 1);
        if (idx !== this.activeIndex) {
          this.activeIndex = idx;
          this.items.forEach((el, i) => {
            const active = i === idx;
            el.classList.toggle('is-active', active);
            if (active) this.countUp(el.querySelector('.js-stats-inline-text'));
          });
        }
      }
    });
    this.countUp(this.items[0]?.querySelector('.js-stats-inline-text'));
  }

  setActiveDesktop(idx) {
    if (idx === this.activeIndex) return;
    this.activeIndex = idx;
    this.items.forEach((el, i) => el.classList.toggle('is-active', i === idx));
    if (this.currentTween) {
      this.pendingIndex = idx;
      this.currentTween.timeScale(3);
      return;
    }
    this.animateNumber(this.items[idx].dataset.number || '');
  }

  animateNumber(value) {
    const oldChars = this.currentSplit.chars;
    this.currentTween = gsap.to(oldChars, {
      yPercent: -100,
      duration: 0.35,
      stagger: 0.03,
      ease: 'power2.in',
      onComplete: () => {
        this.currentSplit.revert();
        this.numberEl.textContent = value;
        this.currentSplit = new SplitText(this.numberEl, { type: 'chars' });
        const newChars = this.currentSplit.chars;
        gsap.set(newChars, { yPercent: 100 });
        this.currentTween = gsap.to(newChars, {
          yPercent: 0,
          duration: 0.45,
          stagger: 0.035,
          ease: 'power2.out',
          onComplete: () => {
            this.currentTween = null;
            if (this.pendingIndex !== null) {
              const p = this.pendingIndex;
              this.pendingIndex = null;
              this.animateNumber(this.items[p].dataset.number || '');
            }
          }
        });
      }
    });
  }

  countUp(el) {
    if (!el || el._counted) return;
    el._counted = true;
    const target = el.dataset.target || '';
    const m = target.match(/^(\D*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
    if (!m) {
      el.textContent = target;
      return;
    }
    const [, pre, num, suf] = m;
    const state = { value: 0 };
    gsap.to(state, {
      value: parseFloat(num.replace(/,/g, '')),
      duration: 1.2,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = pre + Math.round(state.value) + suf;
      },
      onComplete: () => {
        el.textContent = target;
      }
    });
  }
}

class JournalFeatured {
  constructor(root = document) {
    this.section = root.querySelector('.js-journal-featured');
    this.tabs = this.section ? this.section.querySelectorAll('.js-journal-featured-tab') : [];
    this.panels = this.section ? this.section.querySelectorAll('.js-journal-featured-panel') : [];
    this.activeIndex = 0;
    this.isAnimating = false;
    this.pendingIndex = null;
    this.swapCount = 0;
    this.activeTween = null;
  }

  init() {
    if (!this.section || this.tabs.length === 0) return;
    this.tabs.forEach((tab, idx) => tab.addEventListener('click', () => this.setActive(idx)));
  }

  setActive(idx) {
    if (this.isAnimating) {
      this.pendingIndex = idx === this.activeIndex ? null : idx;
      return;
    }
    if (idx === this.activeIndex) return;
    const prev = this.activeIndex;
    this.activeIndex = idx;
    this.isAnimating = true;
    this.pendingIndex = null;
    this.swapCount += 1;
    this.tabs.forEach((t, i) => t.classList.toggle('is-active', i === idx));

    const prevPanel = this.panels[prev];
    const nextPanel = this.panels[idx];
    const contentSel = '.fa-jfm__post-title, .fa-jfm__date, .fa-jfm__excerpt';
    if (prevPanel) {
      gsap.to(prevPanel.querySelectorAll(contentSel), {
        autoAlpha: 0,
        duration: 0.15,
        ease: 'power2.out',
        onComplete: () => prevPanel.classList.remove('is-active')
      });
    }
    if (!nextPanel) {
      this.isAnimating = false;
      return;
    }
    nextPanel.classList.add('is-active');
    nextPanel.style.zIndex = String(this.swapCount + 1);
    gsap.fromTo(nextPanel.querySelectorAll(contentSel), { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.667, stagger: 0.066, delay: 0.15, ease: 'customEase' });
    const img = nextPanel.querySelector('.fa-jfm__panel-image');
    if (img) {
      this.activeTween?.kill();
      gsap.set(img, { yPercent: 115, rotation: 5, scale: 1.1 });
      this.activeTween = gsap.to(img, {
        yPercent: 0,
        rotation: 0,
        scale: 1,
        duration: 0.667,
        ease: 'customEase',
        onComplete: () => {
          this.isAnimating = false;
          if (this.pendingIndex !== null && this.pendingIndex !== this.activeIndex) {
            const p = this.pendingIndex;
            this.pendingIndex = null;
            this.setActive(p);
          }
        }
      });
    } else {
      this.isAnimating = false;
    }
  }
}

class Partners {
  init() {
    document.querySelectorAll('.js-partners-items').forEach((wrap) => {
      const divs = wrap.querySelectorAll('.js-partners-divider');
      const imgs = wrap.querySelectorAll('.js-lazy-load');
      if (divs.length) gsap.set(divs, { scaleY: 0, transformOrigin: 'top center' });
      ScrollTrigger.create({
        trigger: wrap,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          if (divs.length) gsap.to(divs, { scaleY: 1, duration: 0.667, ease: 'customEase', stagger: 0.066 });
          if (imgs.length) gsap.fromTo(imgs, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.667, ease: 'customEase', stagger: 0.066 });
        }
      });
    });
  }
}

class WheelsOfWork {
  constructor(root = document) {
    this.section = root.querySelector('.js-wheels-of-work');
    this.wheels = [];
    this.spinning = false;
  }

  init() {
    if (!this.section) return;
    this.viewBtn = this.section.querySelector('.js-wheels-view');
    this.spinBtn = this.section.querySelector('.js-wheels-spin');
    this.section.querySelectorAll('.js-wheels-wheel').forEach((el) => {
      const terms = el.querySelectorAll('.js-wheels-term');
      const group = el.querySelector('.js-wheels-terms');
      if (!terms.length || !group) return;
      group.setAttribute('transform', 'rotate(0 250 250)');
      this.wheels.push({
        el,
        group,
        terms,
        count: terms.length,
        step: 360 / terms.length,
        type: el.dataset.wheel,
        currentIndex: 0,
        groupAngle: 0
      });
    });
    this.spinBtn?.addEventListener('click', () => this.spinAll());
    this.updateViewUrl();
  }

  spinAll() {
    if (this.spinning) return;
    this.spinning = true;
    this.section.classList.add('is-spinning');
    let done = 0;
    this.wheels.forEach((w) => {
      w.terms.forEach((t) => t.classList.remove('is-active'));
      let nextIdx;
      do {
        nextIdx = Math.floor(Math.random() * w.count);
      } while (nextIdx === w.currentIndex && w.count > 1);
      const turns = 3 + Math.floor(Math.random() * 3);
      const targetAngle = w.groupAngle - (360 * turns + nextIdx * w.step - w.currentIndex * w.step);
      w.currentIndex = nextIdx;
      const proxy = { angle: w.groupAngle };
      gsap.to(proxy, {
        angle: targetAngle,
        duration: 2 + Math.random() * 0.5,
        ease: 'power4.out',
        onUpdate: () => w.group.setAttribute('transform', `rotate(${proxy.angle} 250 250)`),
        onComplete: () => {
          w.groupAngle = targetAngle;
          w.terms.forEach((t, i) => t.classList.toggle('is-active', i === w.currentIndex));
          done += 1;
          if (done === this.wheels.length) {
            this.spinning = false;
            this.section.classList.remove('is-spinning');
            this.updateViewUrl();
          }
        }
      });
    });
  }

  updateViewUrl() {
    if (!this.viewBtn) return;
    const base = this.viewBtn.getAttribute('href').split('?')[0];
    const params = new URLSearchParams();
    this.wheels.forEach((w) => {
      const slug = w.terms[w.currentIndex]?.getAttribute('data-slug');
      if (slug) params.set(w.type, slug);
    });
    this.viewBtn.setAttribute('href', `${base}?${params.toString()}`);
  }
}

class NewsletterModule {
  constructor() {
    this.paths = {
      focus: {
        eyeLeft: 'M83.2129 148.268C83.2916 147.583 83.3703 146.897 84.2849 142.246C85.1995 137.595 86.9476 128.998 87.8975 124.368C88.8474 119.739 88.9461 119.338 89.0886 118.724C89.2312 118.111 89.4145 117.297 89.4344 116.458',
        eyeRight: 'M113.471 150.516C114.362 147.017 115.99 140.033 116.891 136.291C118.884 128.016 120.633 122.098 120.867 120.868C121.142 119.51 121.499 118.16 121.858 117.014C122.01 116.491 122.104 116.085 122.061 115.613',
        mouth: 'M79.8643 177.593C106.571 219.966 182.417 185.114 171.604 131.508'
      },
      success: {
        eyeLeft: 'M96.6934 117.713C96.7712 117.028 96.8491 116.343 97.7578 111.69C98.6665 107.037 100.404 98.4384 101.348 93.8079C102.292 89.1774 102.39 88.7761 102.532 88.1623C102.673 87.5485 102.856 86.7343 102.875 85.8955',
        eyeRight: 'M126.787 115.706C133.77 103.326 148.596 102.002 157.35 107.734',
        mouth: 'M49.5312 133.229C64.8238 206.652 162.259 200.508 176.732 147.773'
      }
    };
  }

  init() {
    document.querySelectorAll('.js-newsletter-module').forEach((mod) => this.initModule(mod));
  }

  initModule(mod) {
    const form = mod.querySelector('.js-newsletter-form');
    const input = mod.querySelector('.js-newsletter-input');
    const title = mod.querySelector('.js-newsletter-module-title');
    const submit = mod.querySelector('.js-newsletter-submit');
    const label = mod.querySelector('.fa-nm__submit-label');
    const msg = mod.querySelector('.js-newsletter-message');
    const graphic = mod.querySelector('.js-newsletter-module-graphic');
    const eyeL = mod.querySelector('.js-newsletter-module-graphic-eye-left');
    const eyeR = mod.querySelector('.js-newsletter-module-graphic-eye-right');
    const mouth = mod.querySelector('.js-newsletter-module-graphic-mouth');

    if (!input || !form) return;
    const orig = {
      eyeLeft: eyeL?.getAttribute('data-original') || eyeL?.getAttribute('d'),
      eyeRight: eyeR?.getAttribute('data-original') || eyeR?.getAttribute('d'),
      mouth: mouth?.getAttribute('data-original') || mouth?.getAttribute('d')
    };
    const state = { succeeded: false };

    const morphTo = (rot, set) => {
      if (graphic) gsap.to(graphic, { rotation: rot, duration: 0.5, ease: 'power2.out' });
      try {
        if (eyeL && set.eyeLeft) gsap.to(eyeL, { morphSVG: set.eyeLeft, duration: 0.5, ease: 'power2.out' });
        if (eyeR && set.eyeRight) gsap.to(eyeR, { morphSVG: set.eyeRight, duration: 0.5, ease: 'power2.out' });
        if (mouth && set.mouth) gsap.to(mouth, { morphSVG: set.mouth, duration: 0.5, ease: 'power2.out' });
      } catch {
        if (eyeL && set.eyeLeft) eyeL.setAttribute('d', set.eyeLeft);
        if (eyeR && set.eyeRight) eyeR.setAttribute('d', set.eyeRight);
        if (mouth && set.mouth) mouth.setAttribute('d', set.mouth);
      }
    };

    if (graphic) gsap.set(graphic, { rotation: 11 });
    input.addEventListener('focus', () => !state.succeeded && morphTo(0, this.paths.focus));
    input.addEventListener('blur', () => !state.succeeded && !input.value && morphTo(11, orig));
    input.addEventListener('input', () => submit?.classList.toggle('is-visible', input.value.trim().length > 0));
    mod.addEventListener('mouseenter', () => !state.succeeded && morphTo(0, this.paths.focus));
    mod.addEventListener('mouseleave', () => !state.succeeded && document.activeElement !== input && morphTo(11, orig));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input.value.trim() || !input.checkValidity()) {
        if (msg) msg.textContent = 'Please enter a valid email address.';
        return;
      }
      state.succeeded = true;
      morphTo(-11, this.paths.success);
      if (title && title.dataset.tyMessage) title.innerHTML = title.dataset.tyMessage;
      if (label && submit?.dataset.sentMessage) label.textContent = submit.dataset.sentMessage;
      if (msg) msg.textContent = '';
      input.disabled = true;
      if (submit) { submit.disabled = true; submit.classList.add('is-sent'); }
    });
  }
}

class FooterMarquee {
  constructor(root = document) {
    this.marquee = root.querySelector('.js-footer-marquee');
    this.footer = root.querySelector('.fa-ft');
    this.menus = root.querySelector('.fa-ft__menus');
    this.hasTriggered = false;
    this.letterBodies = new Map();
    this.spans = [];
    this.previousPointer = null;
    this.mouseClientX = -9999;
    this.mouseClientY = -9999;
    this.config = {
      gravity: 0.8,
      restitution: 0.65,
      friction: 0.1,
      frictionAir: 0.003,
      maxSpeed: 30,
      pushWidth: 24,
      pushTransfer: 0.6,
      pushSpin: 0.5
    };
  }

  init() {
    if (!this.marquee || !this.menus) return;
    const hasHover = window.matchMedia('(hover: hover)').matches;
    document.fonts.ready.then(() => {
      if (hasHover) {
        this.onFirstHover = () => this.trigger();
        this.marquee.addEventListener('mouseenter', this.onFirstHover);
      } else {
        const io = new IntersectionObserver(
          (entries) => {
            if (entries.some((en) => en.isIntersecting) && !this.hasTriggered) {
              io.disconnect();
              setTimeout(() => this.trigger(), 900);
            }
          },
          { threshold: 0.6 }
        );
        io.observe(this.marquee);
      }
    });
  }

  trigger() {
    if (this.hasTriggered) return;
    this.hasTriggered = true;
    if (this.onFirstHover) this.marquee.removeEventListener('mouseenter', this.onFirstHover);
    this.splitText();
    this.initPhysics();
    this.prepareForPhysics();
    this.initMouse();
    this.startFalling();
  }

  splitText() {
    const inner = this.marquee.querySelector('.js-footer-marquee-inner');
    const items = [...inner.querySelectorAll('.fa-ft__marquee-item')];
    const chars = [];
    items.forEach((item) => {
      const r = item.getBoundingClientRect();
      if (r.right < 0 || r.left > window.innerWidth) return;
      const txt = item.textContent;
      item.innerHTML = '';
      for (let i = 0; i < txt.length; i++) {
        const sp = document.createElement('span');
        sp.textContent = txt[i];
        sp.style.display = 'inline-block';
        item.appendChild(sp);
        chars.push({ span: sp, char: txt[i] });
      }
    });

    const measured = [];
    chars.forEach(({ span, char }) => {
      const r = span.getBoundingClientRect();
      if (r.right < 0 || r.left > window.innerWidth) return;
      measured.push({ char, vpLeft: r.left, vpTop: r.top, width: r.width, height: r.height, ink: this.measureInk(span, char, r) });
    });

    this.footer.classList.add('is-fa-ft--falling');
    const container = document.createElement('div');
    container.className = 'fa-mq__physics-container';
    this.spans = [];
    measured.forEach((m, idx) => {
      const el = document.createElement('span');
      el.textContent = m.char;
      el.className = 'fa-mq__letter';
      el.dataset.index = String(idx);
      el._vpLeft = m.vpLeft;
      el._vpTop = m.vpTop;
      el._ink = m.ink;
      if (m.char.trim() === '') {
        el.dataset.type = 'separator';
        el.style.display = 'none';
      }
      container.appendChild(el);
      this.spans.push(el);
    });
    inner.innerHTML = '';
    inner.appendChild(container);
    this.letterContainer = container;
  }

  measureInk(span, ch, rect) {
    const fallback = { left: rect.left, top: rect.top, width: Math.max(10, rect.width), height: Math.max(10, rect.height) };
    const probe = document.createElement('i');
    probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline;';
    span.appendChild(probe);
    const baseY = probe.getBoundingClientRect().top;
    probe.remove();
    const ctx = (this._mctx ||= document.createElement('canvas').getContext('2d'));
    const cs = getComputedStyle(span);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = ctx.measureText(ch);
    const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    if (!Number.isFinite(w) || !Number.isFinite(h) || w < 1 || h < 1) return fallback;
    return { left: rect.left - m.actualBoundingBoxLeft, top: baseY - m.actualBoundingBoxAscent, width: w, height: h };
  }

  initPhysics() {
    const { Engine, Bodies, Composite } = Matter;
    this.engine = Engine.create({ gravity: { x: 0, y: this.config.gravity } });
    this.engine.enableSleeping = false;
    this.letterContainer.style.height = '0';
    this.letterContainer.style.overflow = 'visible';

    const cRect = this.letterContainer.getBoundingClientRect();
    const mRect = this.menus.getBoundingClientRect();
    const fRect = this.footer.getBoundingClientRect();
    const menuTop = mRect.top - cRect.top;
    const footBot = fRect.bottom - cRect.top;
    const leftEdge = -cRect.left;
    const rightEdge = window.innerWidth - cRect.left;
    const totalW = rightEdge - leftEdge;

    const walls = [];
    if (window.matchMedia('(max-width: 800px)').matches) {
      walls.push(Bodies.rectangle(leftEdge + totalW / 2, menuTop, totalW + 100, 20, { isStatic: true, friction: 0.05, restitution: 0.9 }));
      this.floorY = menuTop;
    } else {
      const splitX = leftEdge + totalW * 0.35;
      walls.push(
        Bodies.rectangle((leftEdge + splitX) / 2, menuTop, splitX - leftEdge + 50, 20, { isStatic: true, friction: 0.05, restitution: 0.9 }),
        Bodies.rectangle((splitX + rightEdge) / 2, footBot, rightEdge - splitX + 50, 20, { isStatic: true, friction: 0.05, restitution: 0.9 }),
        Bodies.rectangle(splitX, (menuTop + footBot) / 2, 20, footBot - menuTop, { isStatic: true, friction: 0.05, restitution: 0.5 })
      );
      this.floorY = footBot;
    }

    const tops = this.spans.filter((s) => s.dataset.type !== 'separator').map((s) => s._vpTop - cRect.top);
    const ceilY = (tops.length ? Math.min(...tops) : 0) - 40;
    walls.push(Bodies.rectangle(leftEdge + totalW / 2, ceilY - 10, totalW + 100, 20, { isStatic: true, friction: 0.05, restitution: 0.5 }));
    walls.push(Bodies.rectangle(leftEdge - 25, this.floorY / 2, 50, this.floorY * 3, { isStatic: true, restitution: 0.5 }));
    walls.push(Bodies.rectangle(rightEdge + 25, this.floorY / 2, 50, this.floorY * 3, { isStatic: true, restitution: 0.5 }));
    Composite.add(this.engine.world, walls);

    this.spans.forEach((el) => {
      if (el.dataset.type === 'separator') return;
      const ink = el._ink;
      const x = ink.left - cRect.left + ink.width / 2;
      const y = ink.top - cRect.top + ink.height / 2;
      const body = Bodies.rectangle(x, y, ink.width, ink.height, {
        restitution: this.config.restitution,
        friction: this.config.friction,
        frictionAir: this.config.frictionAir,
        label: el.dataset.index
      });
      el._initialX = x;
      el._initialY = y;
      this.letterBodies.set(el, body);
      Composite.add(this.engine.world, body);
    });
  }

  prepareForPhysics() {
    const cRect = this.letterContainer.getBoundingClientRect();
    this.letterContainer.style.position = 'relative';
    this.letterContainer.style.overflow = 'visible';
    this.letterContainer.style.userSelect = 'none';
    this.letterBodies.forEach((_body, el) => {
      el._startLeft = el._vpLeft - cRect.left;
      el._startTop = el._vpTop - cRect.top;
      el.style.position = 'absolute';
      el.style.left = '0';
      el.style.top = '0';
      el.style.willChange = 'transform';
      el.style.transformOrigin = `${el._ink.left + el._ink.width / 2 - el._vpLeft}px ${el._ink.top + el._ink.height / 2 - el._vpTop}px`;
    });
  }

  startFalling() {
    const { Body } = Matter;
    const center = window.innerWidth / 2 - this.letterContainer.getBoundingClientRect().left;
    this.letterBodies.forEach((body) => {
      Body.setVelocity(body, { x: (center - body.position.x) * 0.02 + (Math.random() - 0.5) * 4, y: (Math.random() - 0.5) * 3 });
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.3);
    });
  }

  initMouse() {
    const reset = () => {
      this.mouseClientX = -9999;
      this.mouseClientY = -9999;
    };
    document.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') {
        this.mouseClientX = e.clientX;
        this.mouseClientY = e.clientY;
      }
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset, { passive: true });
    window.addEventListener('blur', reset);
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.tick(t));
  }

  pushLetters(x, y) {
    const { Body, Query } = Matter;
    const active = this.mouseClientX !== -9999;
    const prev = this.previousPointer;
    this.previousPointer = active ? { x, y } : null;
    if (!active || !prev) return;
    const dx = x - prev.x;
    const dy = y - prev.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.5) return;
    const nx = dx / dist;
    const ny = dy / dist;
    Query.ray(Array.from(this.letterBodies.values()), prev, { x, y }, this.config.pushWidth).forEach(({ body }) => {
      const vn = body.velocity.x * nx + body.velocity.y * ny;
      const imp = (dist - vn) * this.config.pushTransfer;
      if (imp <= 0) return;
      let vx = body.velocity.x + nx * imp;
      let vy = body.velocity.y + ny * imp;
      const spd = Math.hypot(vx, vy);
      if (spd > this.config.maxSpeed) {
        vx = (vx / spd) * this.config.maxSpeed;
        vy = (vy / spd) * this.config.maxSpeed;
      }
      Body.setVelocity(body, { x: vx, y: vy });
      const r = Math.hypot(body.bounds.max.x - body.bounds.min.x, body.bounds.max.y - body.bounds.min.y) / 2;
      const ang = (((x - body.position.x) * ny - (y - body.position.y) * nx) / (r * r)) * imp * this.config.pushSpin;
      Body.setAngularVelocity(body, body.angularVelocity + ang);
    });
  }

  tick(now) {
    const dt = now - this.lastTime;
    this.lastTime = now;
    const cRect = this.letterContainer.getBoundingClientRect();
    this.pushLetters(this.mouseClientX - cRect.left, this.mouseClientY - cRect.top);
    Matter.Engine.update(this.engine, Math.min(dt, 16));
    this.letterBodies.forEach((body, el) => {
      const spd = Math.hypot(body.velocity.x, body.velocity.y);
      if (spd > this.config.maxSpeed) {
        Matter.Body.setVelocity(body, { x: (body.velocity.x / spd) * this.config.maxSpeed, y: (body.velocity.y / spd) * this.config.maxSpeed });
      }
      const tx = el._startLeft + (body.position.x - el._initialX);
      const ty = el._startTop + (body.position.y - el._initialY);
      el.style.transform = `translate(${tx}px, ${ty}px) rotate(${body.angle}rad)`;
    });
    requestAnimationFrame((t) => this.tick(t));
  }
}

class OnScroll {
  init() {
    const sel = '.js-on-scroll-title, .js-on-scroll-subtitle, .js-on-scroll-item, .js-on-scroll-line-horizontal, .js-on-scroll-line-vertical';
    const els = document.querySelectorAll(sel);
    if (!els.length) return;
    els.forEach((el) => {
      if (el.matches('.js-on-scroll-title')) {
        const sp = new SplitText(el, { type: 'words, chars' });
        el._splitChars = sp.chars;
        gsap.set(sp.chars, { yPercent: 100 });
      } else if (el.matches('.js-on-scroll-subtitle')) {
        const sp = new SplitText(el, { type: 'lines', mask: 'lines' });
        applyLineMaskPadding(sp, el);
        el._splitLines = sp.lines;
        gsap.set(sp.lines, { yPercent: 120 });
      } else if (el.matches('.js-on-scroll-line-horizontal')) {
        gsap.set(el, { scaleX: 0, transformOrigin: '0 50%' });
      } else if (el.matches('.js-on-scroll-line-vertical')) {
        gsap.set(el, { scaleY: 0, transformOrigin: '50% 0' });
      } else {
        gsap.set(el, { y: 30, autoAlpha: 0 });
      }
    });

    const bind = () => {
      ScrollTrigger.batch(els, {
        start: 'top 85%',
        once: true,
        batchMax: 50,
        interval: 0.05,
        onEnter: (batch) => {
          batch.forEach((el, idx) => {
            const delay = idx * 0.066;
            if (el.matches('.js-on-scroll-title')) {
              gsap.set(el, { opacity: 1 });
              gsap.to(el._splitChars, { yPercent: 0, duration: 0.667, stagger: 0.033, delay, ease: 'customEase' });
            } else if (el.matches('.js-on-scroll-subtitle')) {
              gsap.set(el, { opacity: 1 });
              gsap.to(el._splitLines, { yPercent: 0, duration: 0.667, stagger: 0.066, delay, ease: 'customEase' });
            } else {
              gsap.to(el, { y: 0, scaleX: 1, scaleY: 1, autoAlpha: 1, duration: 0.667, delay, ease: 'customEase' });
            }
          });
        }
      });
    };

    if (document.documentElement.classList.contains('has-intro')) {
      document.addEventListener('fa:intro:done', bind, { once: true });
    } else {
      bind();
    }
  }
}

class CustomCursor {
  constructor() {
    this.wrapper = document.querySelector('.js-custom-cursor-wrapper');
    this.cursor = document.querySelector('.js-custom-cursor');
    this.x = -200;
    this.y = -200;
  }

  init() {
    if (!this.wrapper || !this.cursor) return;
    this.wrapper.addEventListener('pointermove', (e) => {
      this.x = e.clientX;
      this.y = e.clientY;
      if (!this.cursor.classList.contains('is-visible')) {
        setTimeout(() => this.cursor.classList.add('is-visible'), 150);
      }
    });
    document.body.classList.add('has-custom-cursor');
    const tick = () => {
      gsap.to(this.cursor, { left: this.x, top: this.y, duration: 0.1 });
      requestAnimationFrame(tick);
    };
    tick();
  }
}

new IntroOverlay().init();
new LogoCanvas().init();
new Navigation().init();
new MobileNavigation().init();
new AnchorScroll().init();
new HomeHeader().init();
new FeaturedWork().init();
new WhatWeDo().init();
new Stats().init();
new JournalFeatured().init();
new Partners().init();
new WheelsOfWork().init();
new NewsletterModule().init();
new FooterMarquee().init();
new OnScroll().init();
new CustomCursor().init();
