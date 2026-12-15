'use client';

import { useEffect, useRef } from 'react';
import type { CliffContent } from '@/lib/cliff-content';
import { img } from '@/lib/cliff-content';
import { canDecodeFrames, createBuildFrames, FPS, type BuildFrames } from './build-frames';
import SiteFooter from './SiteFooter';
import SiteNav from './SiteNav';

const LENIS = 'https://unpkg.com/lenis@1.1.13/dist/lenis.min.js';
const CELL = 0.494;
const PITCH = 0.506;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeIO = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const smoothstep = (x: number) => x * x * (3 - 2 * x);
const euro = (n: number) => '€' + Math.round(n).toLocaleString('en-US');

export default function CliffExperience({ content }: { content: CliffContent }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLImageElement>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const cellsRef = useRef<HTMLCanvasElement>(null);
  const scrimLRef = useRef<HTMLDivElement>(null);
  const copyARef = useRef<HTMLDivElement>(null);
  const copyBRef = useRef<HTMLDivElement>(null);
  const bandImgRef = useRef<HTMLDivElement>(null);
  const washRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmall = () => window.innerWidth <= 820 || window.innerHeight > window.innerWidth;
    const timers: number[] = [];
    const rafs: number[] = [];
    let disposed = false;

    const on = <K extends keyof WindowEventMap>(
      target: Window | HTMLElement | Document,
      type: string,
      fn: EventListenerOrEventListenerObject,
    ) => {
      target.addEventListener(type, fn);
    };

    /* ---------- scroll restoration ---------- */

    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    const resetScroll = () => window.scrollTo(0, 0);
    on(window, 'beforeunload', resetScroll);

    /* ---------- character splitting ---------- */

    const charTimers = new WeakMap<Element, number[]>();
    const splitBlocks = Array.from(root.querySelectorAll<HTMLElement>('.split'));

    const charsIn = (block: HTMLElement, show: boolean) => {
      const previous = charTimers.get(block) || [];
      previous.forEach((t) => clearTimeout(t));
      const next: number[] = [];
      block.querySelectorAll<HTMLElement>('.l1, .l2').forEach((line, li) => {
        Array.from(line.children).forEach((ch, i) => {
          if (!show) {
            ch.classList.remove('in');
            return;
          }
          next.push(
            window.setTimeout(() => ch.classList.add('in'), li * 30 + i * 8),
          );
        });
      });
      block.querySelectorAll<HTMLElement>('.fadeup').forEach((el, k) => {
        if (!show) {
          el.classList.remove('in');
          return;
        }
        next.push(window.setTimeout(() => el.classList.add('in'), 120 + k * 120));
      });
      charTimers.set(block, next);
      timers.push(...next);
    };

    for (const block of splitBlocks) {
      block.querySelectorAll<HTMLElement>('.l1, .l2').forEach((line) => {
        const text = line.textContent ?? '';
        line.textContent = '';
        for (const ch of text) {
          const span = document.createElement('span');
          span.className = 'ch';
          span.textContent = ch;
          line.appendChild(span);
        }
      });
    }

    /* ---------- load reveal bars ---------- */

    const cells = cellsRef.current;
    const cctx = cells?.getContext('2d') ?? null;
    const barCount = () => (isSmall() ? 5 : 10);
    const barStagger = () => (isSmall() ? 90 : 52);
    const BAR = 280;
    const revealDuration = () => (barCount() - 1) * barStagger() + BAR;
    let introDone = false;
    let revealStarted = false;

    const drawCells = (ms: number) => {
      if (!cells || !cctx) return;
      const W = cells.width;
      const H = cells.height;
      cctx.clearRect(0, 0, W, H);
      cctx.fillStyle = '#F4EDE4';
      const gc = barCount();
      const stag = barStagger();
      for (let c = 0; c < gc; c++) {
        const p = easeIO(clamp((ms - c * stag) / BAR));
        if (p >= 1) continue;
        const x0 = Math.round((c * W) / gc);
        const x1 = Math.round(((c + 1) * W) / gc);
        const y0 = Math.round(p * H);
        cctx.fillRect(x0, y0, x1 - x0, H - y0);
      }
    };

    const sizeCells = () => {
      if (!cells) return;
      cells.width = window.innerWidth;
      cells.height = window.innerHeight;
      drawCells(revealStarted ? revealDuration() : 0);
    };

    const startReveal = () => {
      if (revealStarted || disposed) return;
      revealStarted = true;
      const t0 = performance.now() + 150;
      const step = (now: number) => {
        if (disposed) return;
        const ms = now - t0;
        drawCells(Math.max(0, ms));
        if (ms < revealDuration()) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      timers.push(
        window.setTimeout(() => {
          introDone = true;
          if (copyARef.current) charsIn(copyARef.current, true);
        }, 150 + revealDuration() - 250),
        window.setTimeout(() => {
          if (cells) cells.style.display = 'none';
        }, 150 + revealDuration() + 100),
      );
    };

    sizeCells();
    on(window, 'resize', sizeCells);

    if (reduced) {
      introDone = true;
      if (cells) cells.style.display = 'none';
      splitBlocks.forEach((b) => charsIn(b, true));
    }

    const plate = plateRef.current;
    if (plate && !reduced) {
      if (plate.complete && plate.naturalWidth) startReveal();
      else {
        on(plate, 'load', startReveal);
        on(plate, 'error', startReveal);
        timers.push(window.setTimeout(startReveal, 2500));
      }
    }

    /* ---------- hero ---------- */

    const hero = root.querySelector<HTMLElement>('#hero');
    const cv = cvRef.current;
    const ctx = cv?.getContext('2d') ?? null;
    const scrimL = scrimLRef.current;
    const copyA = copyARef.current;
    const copyB = copyBRef.current;
    const blockA = copyA?.querySelector<HTMLElement>('.split') ?? null;
    const blockB = copyB?.querySelector<HTMLElement>('.split') ?? null;

    let frames: BuildFrames | null = null;
    if (cv && ctx && canDecodeFrames()) frames = createBuildFrames(content.media.video);

    let fallback: HTMLVideoElement | null = null;
    if (cv && ctx && !canDecodeFrames()) {
      fallback = document.createElement('video');
      fallback.src = content.media.video;
      fallback.crossOrigin = 'anonymous';
      fallback.muted = true;
      fallback.playsInline = true;
      fallback.preload = 'auto';
      fallback.style.display = 'none';
      document.body.appendChild(fallback);
    }

    const sizeCanvas = () => {
      if (!cv) return;
      const w = Math.round(window.innerWidth);
      const h = Math.round(window.innerHeight);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
    };
    sizeCanvas();
    on(window, 'resize', sizeCanvas);

    const cover = (
      target: CanvasRenderingContext2D,
      source: CanvasImageSource & { width: number; height: number },
      w: number,
      h: number,
      ax: number,
    ) => {
      const scale = Math.max(w / source.width, h / source.height);
      const dw = source.width * scale;
      const dh = source.height * scale;
      target.drawImage(source, (w - dw) * ax, (h - dh) * 0.5, dw, dh);
    };

    let tShow = 0;
    let lastKey = '';
    let hasDrawn = false;
    let lastNow = 0;
    let aOn = false;
    let bOn = false;

    const heroFrame = (now: number) => {
      if (!hero || !cv || !ctx) return;
      const dt = lastNow ? clamp((now - lastNow) / 1000, 0, 0.05) : 0.016;
      lastNow = now;

      const rect = hero.getBoundingClientRect();
      const span = Math.max(1, hero.offsetHeight - window.innerHeight);
      const raw = clamp(-rect.top / span);
      const heroP = clamp(raw / 0.82);

      const tTarget = heroP < 0.42 ? (6 * heroP) / 0.42 : 6 + (2.6 * (heroP - 0.42)) / 0.58;
      const tAvail = frames && !frames.done && !frames.ready ? 0 : frames && !frames.done ? (frames.avail - 2) / FPS : 99;
      const tGoal = Math.min(tTarget, Math.max(0, tAvail));
      const step = (tGoal - tShow) * (1 - Math.exp(-9 * dt));
      tShow += clamp(step, -4 * dt, 4 * dt);
      if (Math.abs(tGoal - tShow) < 0.002) tShow = tGoal;

      const travel = smoothstep(clamp((tShow - 6) / (8.6 - 6 - 0.6)));
      const ax = isSmall() ? 0.76 - 0.5 * travel : 0.72;
      const W = cv.width;
      const H = cv.height;
      const f = tShow * FPS;
      const i0 = Math.floor(f);
      const frac = f - i0;
      const bucket = Math.round(frac * 8);
      const key = `${i0}|${bucket}|${ax.toFixed(2)}`;

      if (frames) frames.want(i0, tTarget * FPS);

      if (key !== lastKey) {
        lastKey = key;
        const w = cv.width;
        const h = cv.height;
        const b0 = frames ? frames.get(i0) : null;
        if (b0) {
          ctx.clearRect(0, 0, w, h);
          cover(ctx, b0, w, h, ax);
          const b1 = frames ? frames.get(i0 + 1) : null;
          if (b1 && frac > 0.01) {
            ctx.globalAlpha = frac;
            cover(ctx, b1, w, h, ax);
            ctx.globalAlpha = 1;
          }
          hasDrawn = true;
        } else if (fallback && fallback.readyState >= 2) {
          if (Math.abs(fallback.currentTime - tShow) > 0.06) fallback.currentTime = tShow;
          cover(ctx, fallback as unknown as CanvasImageSource & { width: number; height: number }, w, h, ax);
          hasDrawn = true;
        }
      }

      const visible = hasDrawn && tShow > 0.02;
      cv.style.opacity = visible ? '1' : '0';
      if (plate) plate.style.visibility = visible ? 'hidden' : 'visible';
      if (scrimL) {
        const o = 1 - clamp((tShow - 1.2) / 2);
        scrimL.style.opacity = o.toFixed(3);
        scrimL.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
      }

      if (copyA) {
        const a = 1 - clamp((heroP - 0.47) / 0.09);
        copyA.style.opacity = a.toFixed(3);
        copyA.style.filter = a < 0.999 ? `blur(${((1 - a) * 6).toFixed(2)}px)` : 'none';
        if (introDone && heroP < 0.44 && !aOn) {
          aOn = true;
          charsIn(copyA, true);
        } else if (heroP > 0.56 && aOn) {
          aOn = false;
          charsIn(copyA, false);
        }
      }

      if (copyB) {
        if (heroP > 0.58 && !bOn) {
          bOn = true;
          copyB.classList.add('on');
          charsIn(copyB, true);
        } else if (heroP <= 0.58 && bOn) {
          bOn = false;
          copyB.classList.remove('on');
          charsIn(copyB, false);
        }
      }
    };

    /* ---------- gallery ---------- */

    const gallery = root.querySelector<HTMLElement>('#gallery');
    const track = gallery?.querySelector<HTMLElement>('.track') ?? null;
    const slides = Array.from(gallery?.querySelectorAll<HTMLElement>('.slide') ?? []);
    const progFill = gallery?.querySelector<HTMLElement>('.prog i') ?? null;
    let gP = 0;
    let gActive = -1;

    const glyphs = '!<>-_\\/[]{}=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    const scramble = (el: HTMLElement, text: string) => {
      const start = performance.now();
      const total = Math.max(1, text.length);
      const tick = (now: number) => {
        if (disposed) return;
        const k = clamp((now - start) / 340);
        let out = '';
        for (let n = 0; n < total; n++) {
          out += n / total < k * 1.15 - 0.1 ? text[n] : glyphs[Math.floor(Math.random() * glyphs.length)];
        }
        el.textContent = out;
        if (k < 1) requestAnimationFrame(tick);
        else el.textContent = text;
      };
      requestAnimationFrame(tick);
    };

    const countValue = (el: HTMLElement, value: number) => {
      const full = euro(value);
      const start = performance.now();
      const tick = (now: number) => {
        if (disposed) return;
        const k = clamp((now - start) / 1000);
        let out = '';
        for (let i = 0; i < full.length; i++) {
          const ch = full[i];
          if (ch < '0' || ch > '9') out += ch;
          else out += i / 12 < k ? ch : String(Math.floor(Math.random() * 10));
        }
        el.textContent = out;
        if (k < 1) requestAnimationFrame(tick);
        else el.textContent = full;
      };
      requestAnimationFrame(tick);
    };

    const galleryFrame = () => {
      if (!gallery || !track) return;
      const rect = gallery.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.top > vh || rect.bottom < 0) return;

      const sm = isSmall();
      const pitch = sm ? window.innerWidth : window.innerWidth * 0.8;
      const travel = pitch * 3;

      gP = clamp(-rect.top / Math.max(1, gallery.offsetHeight - vh));
      const x = -gP * travel;
      const cardLeft = sm ? window.innerWidth * 0.07 + window.innerWidth * 0.43 : window.innerWidth * 0.41 + window.innerWidth * 0.22;
      const rest = sm ? window.innerWidth / 2 : window.innerWidth * 0.63;

      slides.forEach((slide, i) => {
        const slideX = i * pitch + x;
        slide.style.transform = `translate3d(${slideX}px, 0, 0)`;

        const txt = slide.querySelector<HTMLElement>('.txt');
        if (txt) txt.style.opacity = String(clamp(1 - Math.abs(slideX / pitch) * 1.1, 0.12, 1));

        const card = slide.querySelector<HTMLElement>('.card');
        if (card) {
          const cl = slideX + cardLeft;
          const d = (cl - rest) / window.innerWidth;
          const rot = clamp(d < 0 ? d * 120 : d * 70, -62, 32);
          card.style.transformOrigin = d < 0 ? '100% 50%' : '0% 50%';
          card.style.transform = `perspective(${window.innerWidth * 0.9}px) rotateY(${rot}deg)`;
        }
      });

      if (progFill) progFill.style.width = `${(gP * 100).toFixed(2)}%`;

      if (rect.top <= vh / 2 && rect.bottom >= vh / 2) {
        const active = Math.round(gP * (slides.length - 1));
        const slide = slides[active];
        if (slide && active !== gActive) {
          const isFirst = gActive === -1;
          gActive = active;
          if (!isFirst) {
            const title = slide.querySelector<HTMLElement>('h3 .t1');
            const title2 = slide.querySelector<HTMLElement>('h3 .t2');
            const project = content.projects[active];
            if (title && title2 && project) {
              scramble(title, project.t1);
              scramble(title2, project.t2);
            }
            const val = slide.querySelector<HTMLElement>('.val');
            if (val && project) countValue(val, project.value);
          }
        }
      }
    };

    const cropTo = (el: HTMLElement, url: string, col: number, row: number) => {
      const w = el.offsetWidth || 1;
      const h = el.offsetHeight || 1;
      const S = Math.max(w, h) / CELL;
      const x = -(col * PITCH * S) - (S * CELL - w) / 2;
      const y = -(row * PITCH * S) - (S * CELL - h) / 2;
      el.style.backgroundImage = `url("${url}")`;
      el.style.backgroundSize = `${S}px ${S}px`;
      el.style.backgroundPosition = `${x}px ${y}px`;
    };

    const cropAll = () => {
      slides.forEach((slide, i) => {
        const card = slide.querySelector<HTMLElement>('.card');
        const col = i % 2;
        const row = Math.floor(i / 2);
        if (card) cropTo(card, img(content.media.gallery, 1600), col, row);
      });
    };
    cropAll();
    on(window, 'resize', cropAll);

    /* ---------- process ---------- */

    const process = root.querySelector<HTMLElement>('#process');
    const proc = root.querySelector<HTMLElement>('.proc');
    const pcard = root.querySelector<HTMLElement>('.pcard');
    const cap = root.querySelector<HTMLElement>('.cap');
    const stageEls = Array.from(root.querySelectorAll<HTMLElement>('.stage'));
    let pActive = -1;

    const initialCell = content.stages[0]?.cell ?? [0, 0];
    const initialCaption = content.stages[2]?.caption ?? content.stages[0]?.caption ?? '';

    const makeLayer = () => {
      const layer = document.createElement('div');
      layer.className = 'lay';
      if (pcard) pcard.insertBefore(layer, pcard.firstChild);
      return layer;
    };

    const paintLayer = (layer: HTMLElement) => {
      if (!pcard) return;
      layer.style.position = 'absolute';
      layer.style.inset = '0';
      cropTo(layer, img(content.media.process, 1600), 0, 0);
    };

    const paintCell = (el: HTMLElement, col: number, row: number) => {
      el.dataset.cell = `${col},${row}`;
      cropTo(el, img(content.media.process, 1600), col, row);
    };

    const setupCard = () => {
      if (!pcard || !cap) return;
      pcard.querySelectorAll('.lay').forEach((l) => l.remove());
      const base = makeLayer();
      paintLayer(base);
      paintCell(base, initialCell[0], initialCell[1]);
      cap.textContent = initialCaption;
      pActive = 0;
    };

    setupCard();

    let latestLayer: HTMLElement | null = null;

    const wipeTo = (index: number) => {
      if (!pcard || !cap) return;
      const stage = content.stages[index];
      if (!stage) return;
      const current = pcard.querySelector<HTMLElement>('.lay');
      if (current && current.dataset.cell === `${stage.cell[0]},${stage.cell[1]}`) {
        cap.textContent = stage.caption;
        return;
      }
      const layer = makeLayer();
      latestLayer = layer;
      paintCell(layer, stage.cell[0], stage.cell[1]);
      layer.classList.add('wipe');
      cap.textContent = stage.caption;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          layer.classList.add('go');
        }),
      );
      timers.push(
        window.setTimeout(() => {
          if (!pcard) return;
          pcard.querySelectorAll('.lay').forEach((el) => {
            if (el !== latestLayer) el.remove();
          });
        }, 420),
      );
    };

    const processFrame = () => {
      if (!process || !proc || !stageEls.length) return;
      const rect = process.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.top > vh || rect.bottom < 0) return;
      const sm = isSmall();
      const ref = vh / 2;
      let nearest = 0;
      let best = Infinity;
      stageEls.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const point = sm ? r.top + 0.7 * vh : r.top + r.height / 2;
        const d = Math.abs(point - ref);
        if (d < best) {
          best = d;
          nearest = i;
        }
      });
      if (nearest !== pActive) {
        pActive = nearest;
        wipeTo(nearest);
      }
    };

    on(window, 'resize', () => {
      if (!pcard) return;
      pcard.querySelectorAll<HTMLElement>('.lay').forEach((layer) => {
        const [col, row] = (layer.dataset.cell || '0,0').split(',').map(Number);
        cropTo(layer, img(content.media.process, 1600), col || 0, row || 0);
      });
    });

    /* ---------- band ---------- */

    const band = root.querySelector<HTMLElement>('#band');
    const bandImg = bandImgRef.current;
    const wash = washRef.current;

    const bandFrame = () => {
      if (!band || !bandImg) return;
      const rect = band.getBoundingClientRect();
      if (rect.top > window.innerHeight || rect.bottom < 0) return;
      bandImg.style.transform = `translate3d(0, ${(rect.top * 0.05).toFixed(2)}px, 0)`;
      if (wash) {
        const k = (window.innerHeight - rect.top) / (window.innerHeight * 0.75);
        wash.style.opacity = (0.55 * (1 - clamp(k))).toFixed(3);
      }
    };

    /* ---------- reveals ---------- */

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.25 },
    );
    root
      .querySelectorAll('.rv, #proof .fadeup, #proof .stat, #process .fadeup, #band .fadeup')
      .forEach((el) => io.observe(el));

    /* ---------- smooth scroll ---------- */

    type LenisLike = { raf(time: number): void; scrollTo(target: number, opts?: unknown): void };
    let lenis: LenisLike | null = null;

    if (!reduced) {
      const script = document.createElement('script');
      script.src = LENIS;
      script.async = true;
      script.onload = () => {
        const L = (window as unknown as { Lenis?: new (opts: unknown) => LenisLike }).Lenis;
        if (!L || disposed) return;
        lenis = new L({ lerp: 0.09, wheelMultiplier: 1 });
      };
      document.head.appendChild(script);
    }

    const goToSlide = (target: number) => {
      if (!gallery) return;
      const idx = clamp(target, 0, slides.length - 1);
      const top =
        window.scrollY +
        gallery.getBoundingClientRect().top +
        (idx / (slides.length - 1)) * (gallery.offsetHeight - window.innerHeight);
      if (lenis) lenis.scrollTo(top, { duration: 1.1 });
      else window.scrollTo({ top, behavior: 'smooth' });
    };

    const prev = gallery?.querySelector<HTMLElement>('.arw.prev');
    const next = gallery?.querySelector<HTMLElement>('.arw.next');
    if (prev) on(prev, 'click', () => goToSlide(Math.round(gP * 3) - 1));
    if (next) on(next, 'click', () => goToSlide(Math.round(gP * 3) + 1));

    /* ---------- the one loop ---------- */

    const loop = (now: number) => {
      if (disposed) return;
      try {
        lenis?.raf(now);
        heroFrame(now);
        galleryFrame();
        processFrame();
        bandFrame();
      } catch {
        /* one broken section must never stop the loop */
      }
      rafs.push(requestAnimationFrame(loop));
    };
    rafs.push(requestAnimationFrame(loop));

    return () => {
      disposed = true;
      rafs.forEach((r) => cancelAnimationFrame(r));
      timers.forEach((t) => clearTimeout(t));
      io.disconnect();
      frames?.destroy();
      if (fallback) {
        fallback.removeAttribute('src');
        fallback.load();
        fallback.remove();
      }
      window.removeEventListener('beforeunload', resetScroll);
      window.removeEventListener('resize', sizeCells);
      window.removeEventListener('resize', sizeCanvas);
      window.removeEventListener('resize', cropAll);
    };
  }, [content]);

  const c = content;

  return (
    <div className="cliff" ref={rootRef} id="top">
      <SiteNav quote={c.nav.quote} />

      <section id="hero">
        <div className="stick">
          <div className="media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img id="heroPlate" ref={plateRef} src={img(c.media.plate, 2560)} alt="" fetchPriority="high" />
            <canvas id="heroCv" ref={cvRef} />
          </div>
          <div className="scrimL" ref={scrimLRef} />
          <div className="scrim" />
          <div className="copy copyA" ref={copyARef}>
            <p className="fadeup">{c.hero.pA}</p>
            <h1 className="split">
              <span className="l1">{c.hero.lA1}</span>
              <span className="l2">{c.hero.lA2}</span>
            </h1>
          </div>
          <div className="copy copyB" ref={copyBRef}>
            <p className="fadeup">{c.hero.pB}</p>
            <h2 className="split">
              <span className="l1">{c.hero.lB1}</span>
              <span className="l2">{c.hero.lB2}</span>
            </h2>
            <div className="cta fadeup">
              <a className="btn" href="#band">{c.hero.cta}</a>
              <a className="alt" href="#gallery">{c.hero.ctaAlt}</a>
            </div>
          </div>
          <canvas className="cells" id="cells" ref={cellsRef} />
        </div>
      </section>

      <section id="proof" className="dark-sec">
        <div className="top">
          <h2 className="h2 rv">
            <span className="ln"><span>{c.proof.l1}</span></span>
            <span className="ln dim">
              <span>
                {c.proof.l2a}
                <em className="acc" style={{ fontStyle: 'normal' }}>{c.proof.l2b}</em>
              </span>
            </span>
          </h2>
          <p className="fadeup lead">{c.proof.para}</p>
        </div>
        <div className="stats">
          {c.proof.stats.map((s, i) => (
            <div className="stat fadeup" key={s.label} style={{ transitionDelay: `${i * 0.08 + 0.15}s` }}>
              <b>{s.value}</b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="gallery" className="dark-sec">
        <div className="stick">
          <div className="track">
            {c.projects.map((p, i) => (
              <article className="slide" key={p.t1 + i}>
                <div className="txt">
                  <div className="eyebrow">Project 0{i + 1} / 04</div>
                  <h3>
                    <span className="t1">{p.t1}</span>
                    <br />
                    <span className="t2">{p.t2}</span>
                  </h3>
                  <hr />
                  <div className="eyebrow">Project value</div>
                  <div className="val">{euro(p.value)}</div>
                  <p>{p.text}</p>
                  <a className="more eyebrow" href="#band">View project →</a>
                </div>
                <div className="cardWrap">
                  <div className="card" />
                </div>
              </article>
            ))}
          </div>
          <div className="prog"><i /></div>
          <button className="arw prev" type="button" aria-label="Previous project">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12.5 4 6.5 10l6 6" />
            </svg>
          </button>
          <button className="arw next" type="button" aria-label="Next project">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7.5 4l6 6-6 6" />
            </svg>
          </button>
        </div>
      </section>

      <section id="process" className="dark-sec">
        <div className="pintro">
          <h2 className="h2 rv">
            <span className="ln"><span>A skeleton becomes a home,</span></span>
            <span className="ln dim">
              <span>
                one careful <em className="acc" style={{ fontStyle: 'normal' }}>stage at a time.</em>
              </span>
            </span>
          </h2>
          <p className="fadeup">
            We plan, build and finish in-house, so every stage is handed to the next by the same people who will hand you the keys.
          </p>
        </div>
        <div className="proc">
          <div className="stages">
            {c.stages.map((s, i) => (
              <div className="stage rv" key={s.label}>
                <div className="badge-row">
                  <b className="badge">0{i + 1}</b>
                  <span className="eyebrow">{s.label}</span>
                </div>
                <h3>
                  <span className="ln"><span>{s.h1}</span></span>
                  <span className="ln"><span>{s.h2}</span></span>
                </h3>
                <p className="fadeup">{s.para}</p>
                <ul className="fadeup">
                  {s.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="pcol">
            <div className="pcard">
              <div className="cap" />
            </div>
          </div>
        </div>
      </section>

      <div className="strip" />

      <section id="band" className="dark-sec">
        <div className="bandImg" ref={bandImgRef} style={{ backgroundImage: `url("${img(c.media.band, 2560)}")` }} />
        <div className="shade" />
        <div className="wash" ref={washRef} />
        <h2 className="h2 bandH rv">
          <span className="ln"><span>{c.band.l1}</span></span>
          <span className="ln"><span>{c.band.l2}</span></span>
        </h2>
        <div className="bandStat fadeup">
          <b>{c.band.stat}</b>
          <span>{c.band.statLabel}</span>
        </div>
      </section>

      <SiteFooter f={c.footer} />
    </div>
  );
}
