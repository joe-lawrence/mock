/**
 * Session-report skill rosette — Petals ↔ Wave Ripple morph from demo.html.
 * Load: aggregate petals converge. Click: explode petals → session-delta bars.
 * Click: retract bars → converge aggregate petals.
 */

const SKILLS = [
  { label: 'Sort', color: '#2f6fed' },
  { label: 'Meaning · Read', color: '#c47a22' },
  { label: 'Meaning · Type', color: '#b45309' },
  { label: 'Plural · Read', color: '#a6436d' },
  { label: 'Plural · Type', color: '#0e7468' },
];

const TEMPO = { inDur: 920, outDur: 620, stagger: 56, barDur: 680 };
const ROSETTE_SIZE = 92;

function reduceMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function normalizeMode(mode, fallbackScores, fallbackGray, fallbackLegend) {
  return {
    scores: (mode?.scores || fallbackScores || [0, 0, 0, 0, 0]).map((n) =>
      Math.min(8, Math.max(0, Number(n) || 0)),
    ),
    gray: (mode?.gray || fallbackGray || [false, false, false, false, false]).map(Boolean),
    legendDetails: mode
      ? (Array.isArray(mode.legendDetails) ? mode.legendDetails.slice() : null)
      : Array.isArray(fallbackLegend)
        ? fallbackLegend.slice()
        : null,
    caption: mode?.caption || '',
    ariaLabel: mode?.ariaLabel || '',
  };
}

function normalizeModes(opts) {
  if (Array.isArray(opts.modes) && opts.modes.length) {
    return opts.modes.map((mode) =>
      normalizeMode(mode, opts.scores, opts.gray, opts.legendDetails),
    );
  }
  return [normalizeMode(null, opts.scores, opts.gray, opts.legendDetails)];
}

function getPetalMetrics(score, closed) {
  const shown = Math.min(8, Math.max(0, Number(score) || 0));
  const len = 5 + (shown / 8) * (ROSETTE_SIZE * 0.38);
  const rx = Math.max(2.2, len * 0.28) * 2.35;
  const ry = len * 0.48 * 2.35;
  const cy = -(len * 0.55) * 2.35;
  const opacity = closed ? 0.92 : 0.36 + (shown / 8) * 0.64;
  return { shown, len, rx, ry, cy, opacity };
}

function buildPlantSproutKeyframes(targetRatio, targetOpacity) {
  const over1 = Math.min(1.16, targetRatio * 1.28 + 0.04);
  const under1 = Math.max(0.03, targetRatio * 0.86);
  const over2 = Math.min(1.08, targetRatio * 1.07 + 0.015);
  const under2 = Math.max(0.04, targetRatio * 0.97);
  return [
    { transform: 'scaleY(0) scaleX(1.22)', opacity: 0 },
    { transform: `scaleY(${over1}) scaleX(0.88)`, opacity: targetOpacity, offset: 0.38 },
    { transform: `scaleY(${under1}) scaleX(1.07)`, opacity: targetOpacity, offset: 0.62 },
    { transform: `scaleY(${over2}) scaleX(0.96)`, opacity: targetOpacity, offset: 0.8 },
    { transform: `scaleY(${under2}) scaleX(1.02)`, opacity: targetOpacity, offset: 0.92 },
    { transform: `scaleY(${targetRatio}) scaleX(1)`, opacity: targetOpacity },
  ];
}

function buildPlantRetractKeyframes(curRatio, curOpacity) {
  return [
    { transform: `scaleY(${curRatio}) scaleX(1)`, opacity: curOpacity },
    {
      transform: `scaleY(${(curRatio * 0.42).toFixed(3)}) scaleX(1.06)`,
      opacity: curOpacity * 0.85,
      offset: 0.45,
    },
    { transform: 'scaleY(0) scaleX(1.14)', opacity: 0 },
  ];
}

/**
 * @param {object} opts
 */
export function createSessionRosette(opts) {
  const {
    stageEl,
    svgEl,
    petalsLayer,
    stemDot,
    stemRing,
    particleCanvas,
    barsEl,
    barTracksEl,
    barBaselineEl,
    legendEl,
  } = opts;

  const particleCtx = particleCanvas?.getContext?.('2d') || null;
  const modes = normalizeModes(opts);
  let modeIndex = 0;
  let scores = (modes[0].scores || [0, 0, 0, 0, 0]).map((n) => Math.min(8, Math.max(0, Number(n) || 0)));
  let gray = (modes[0].gray || [false, false, false, false, false]).map(Boolean);
  let legendDetails = Array.isArray(modes[0].legendDetails) ? modes[0].legendDetails.slice() : null;
  let phase = 'idle'; // converging | resting | morphing | bars-resting
  let animGeneration = 0;
  let activeAnimations = [];
  let pendingTimers = [];
  let particles = [];
  let particleRaf = null;
  let lastFrameTs = 0;
  let destroyed = false;

  function cancelAll() {
    animGeneration += 1;
    activeAnimations.forEach((anim) => {
      try {
        anim.cancel();
      } catch (_) {}
    });
    activeAnimations = [];
    pendingTimers.forEach((id) => clearTimeout(id));
    pendingTimers = [];
    clearParticles();
  }

  function trackAnim(anim) {
    activeAnimations.push(anim);
    return anim;
  }

  function later(fn, ms) {
    const gen = animGeneration;
    const id = setTimeout(() => {
      if (gen !== animGeneration || destroyed) return;
      fn();
    }, ms);
    pendingTimers.push(id);
  }

  function renderLegend() {
    if (!legendEl) return;
    legendEl.innerHTML = SKILLS.map((skill, i) => {
      const closed = !!gray[i];
      const val = scores[i];
      const custom = legendDetails?.[i];
      const detail = closed
        ? 'n/a'
        : custom != null && custom !== ''
          ? String(custom)
          : `${Number(val).toFixed(1).replace(/\.0$/, '')}/8`;
      return `<span class="session-rosette-legend-item${closed ? ' is-muted' : ''}">
        <span class="session-rosette-swatch" style="background:${closed ? 'color-mix(in srgb, var(--muted) 55%, transparent)' : skill.color}"></span>
        <span class="session-rosette-legend-label">${skill.label}</span>
        <span class="session-rosette-legend-val">${detail}</span>
      </span>`;
    }).join('');
  }

  function buildStageElements() {
    petalsLayer.innerHTML = '';
    if (barTracksEl) barTracksEl.innerHTML = '';

    SKILLS.forEach((skill, i) => {
      const score = scores[i];
      const closed = !!gray[i];
      const rot = (360 * i) / SKILLS.length;
      const m = getPetalMetrics(score, closed);
      const fillColor = closed
        ? 'color-mix(in srgb, var(--muted) 72%, transparent)'
        : skill.color;

      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'session-petal-orbit');
      g.dataset.index = String(i);
      g.dataset.baseRot = String(rot);
      g.style.transform = `rotate(${rot}deg)`;

      const ellipse = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
      ellipse.setAttribute('class', 'session-petal-shape');
      ellipse.setAttribute('cx', '0');
      ellipse.setAttribute('cy', m.cy.toFixed(1));
      ellipse.setAttribute('rx', m.rx.toFixed(1));
      ellipse.setAttribute('ry', m.ry.toFixed(1));
      ellipse.setAttribute('fill', fillColor);
      ellipse.style.opacity = m.opacity.toFixed(2);

      g.appendChild(ellipse);
      petalsLayer.appendChild(g);

      if (!barTracksEl) return;
      const col = document.createElement('div');
      col.className = 'session-bar-col';
      col.dataset.index = String(i);

      const track = document.createElement('div');
      track.className = 'session-bar-track';

      const fill = document.createElement('div');
      fill.className = 'session-bar-fill';
      fill.style.backgroundColor = fillColor;
      fill.style.transform = 'scaleY(0)';
      fill.style.opacity = '0';

      track.appendChild(fill);
      col.appendChild(track);
      barTracksEl.appendChild(col);
    });
  }

  function showPetalsLayer() {
    svgEl?.classList.remove('is-hidden');
    barsEl?.classList.remove('is-active');
    barsEl?.setAttribute('aria-hidden', 'true');
    stageEl?.classList.remove('is-bars');
  }

  function showBarsLayer() {
    svgEl?.classList.add('is-hidden');
    barsEl?.classList.add('is-active');
    barsEl?.setAttribute('aria-hidden', 'false');
    stageEl?.classList.add('is-bars');
  }

  // ---- Particles (subtle, explode only) ----
  function resizeParticleCanvas() {
    if (!particleCanvas || !stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (particleCanvas.width !== w || particleCanvas.height !== h) {
      particleCanvas.width = w;
      particleCanvas.height = h;
    }
  }

  function clearParticles() {
    particles = [];
    if (particleRaf) {
      cancelAnimationFrame(particleRaf);
      particleRaf = null;
    }
    if (particleCtx && particleCanvas) {
      particleCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    }
  }

  function spawnRadialExplosionParticles() {
    if (!particleCtx || reduceMotion()) return;
    resizeParticleCanvas();
    const rect = stageEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = Math.max(rect.width, rect.height) / 200;
    const maxR = Math.hypot(rect.width * 0.5, rect.height * 0.5);
    const grays =
      document.documentElement.getAttribute('data-theme') === 'dark'
        ? ['#e8ecf1', '#9aa3b2', '#6f7886']
        : ['#1c2430', '#5f6b7a', '#8b95a3'];
    const gen = animGeneration;

    scores.forEach((raw, i) => {
      const score = Math.min(8, Math.max(0, raw));
      const baseRad = (((360 * i) / SKILLS.length - 90) * Math.PI) / 180;
      const count = Math.round(2 + score * 0.4);
      for (let k = 0; k < count; k++) {
        particles.push({
          kind: k % 3 === 0 ? 'streak' : 'mote',
          color: grays[k % grays.length],
          angle: baseRad + (Math.random() - 0.5) * 0.4,
          innerR: (8 + Math.random() * 12) * scale,
          outerR: maxR * (0.88 + Math.random() * 0.35) + i * 14 * scale,
          size: (1.1 + Math.random() * 1.5) * scale,
          streakLen: (9 + Math.random() * 12) * scale,
          maxAlpha: 0.2 + Math.random() * 0.16,
          age: -((i * TEMPO.stagger * 0.45) / 1000),
          life: (TEMPO.outDur * 0.9 * (0.85 + Math.random() * 0.25)) / 1000,
          gen,
        });
      }
    });
    if (!particleRaf) {
      lastFrameTs = performance.now();
      particleRaf = requestAnimationFrame(renderParticleFrame);
    }
  }

  function renderParticleFrame(now) {
    if (destroyed || !particleCtx || !particleCanvas) {
      particleRaf = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTs) / 1000));
    lastFrameTs = now;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = stageEl.getBoundingClientRect();
    const cx = rect.width * 0.5;
    const cy = rect.height * 0.5;
    particleCtx.save();
    particleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particleCtx.clearRect(0, 0, particleCanvas.width / dpr, particleCanvas.height / dpr);
    const alive = [];
    for (const p of particles) {
      if (p.gen !== animGeneration) continue;
      p.age += dt;
      if (p.age < 0) {
        alive.push(p);
        continue;
      }
      const t = p.age / p.life;
      if (t >= 1) continue;
      const ease = Math.pow(t, 2.15);
      const alphaEnv = t < 0.14 ? t / 0.14 : Math.pow(1 - (t - 0.14) / 0.86, 1.35);
      const r = p.innerR + (p.outerR - p.innerR) * ease;
      const x = cx + Math.cos(p.angle) * r;
      const y = cy + Math.sin(p.angle) * r;
      particleCtx.globalAlpha = Math.max(0, Math.min(1, p.maxAlpha * alphaEnv));
      if (p.kind === 'streak') {
        particleCtx.strokeStyle = p.color;
        particleCtx.lineWidth = p.size;
        particleCtx.lineCap = 'round';
        particleCtx.beginPath();
        particleCtx.moveTo(x, y);
        particleCtx.lineTo(
          x - Math.cos(p.angle) * p.streakLen * (0.4 + ease * 0.6),
          y - Math.sin(p.angle) * p.streakLen * (0.4 + ease * 0.6),
        );
        particleCtx.stroke();
      } else {
        particleCtx.fillStyle = p.color;
        particleCtx.beginPath();
        particleCtx.arc(x, y, p.size, 0, Math.PI * 2);
        particleCtx.fill();
      }
      alive.push(p);
    }
    particleCtx.restore();
    particles = alive;
    particleRaf = particles.length ? requestAnimationFrame(renderParticleFrame) : null;
  }

  // ---- Morph animations (demo vortex-wave) ----
  function playConvergePetals() {
    cancelAll();
    const gen = animGeneration;
    buildStageElements();
    renderLegend();
    phase = 'converging';

    const rm = reduceMotion();
    const inDur = rm ? 280 : TEMPO.inDur;
    const stagger = rm ? 16 : TEMPO.stagger;
    const orbits = [...petalsLayer.querySelectorAll('.session-petal-orbit')];

    if (stemDot) {
      stemDot.style.opacity = '0.2';
      trackAnim(
        stemDot.animate(
          [
            { transform: 'scale(0.4)', opacity: 0.2 },
            { transform: 'scale(1)', opacity: 1 },
          ],
          { duration: inDur * 0.7, easing: 'ease-out', fill: 'both' },
        ),
      );
    }

    let completed = 0;
    orbits.forEach((orbit, i) => {
      const baseRot = Number(orbit.dataset.baseRot) || 0;
      const startRot = baseRot - (rm ? 50 : 260 + i * 16);
      const shape = orbit.querySelector('.session-petal-shape');
      const m = getPetalMetrics(scores[i], gray[i]);
      const delay = i * stagger;

      const orbitAnim = trackAnim(
        orbit.animate(
          [
            { transform: `rotate(${startRot}deg)` },
            { transform: `rotate(${baseRot + 6}deg)`, offset: 0.86 },
            { transform: `rotate(${baseRot}deg)` },
          ],
          {
            duration: inDur,
            delay,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'both',
          },
        ),
      );

      if (shape) {
        trackAnim(
          shape.animate(
            [
              { transform: 'translateY(-120px) rotate(-180deg) scale(0.32)', opacity: 0 },
              {
                transform: 'translateY(-28px) rotate(-25deg) scale(0.88)',
                opacity: m.opacity,
                offset: 0.72,
              },
              { transform: 'translateY(0px) rotate(0deg) scale(1)', opacity: m.opacity },
            ],
            {
              duration: inDur,
              delay,
              easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
              fill: 'both',
            },
          ),
        );
      }

      orbitAnim.onfinish = () => {
        if (gen !== animGeneration || destroyed) return;
        completed += 1;
        if (completed === orbits.length) {
          if (stemDot) {
            trackAnim(
              stemDot.animate(
                [
                  { transform: 'scale(1)' },
                  { transform: 'scale(1.35)' },
                  { transform: 'scale(1)' },
                ],
                { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
              ),
            );
          }
          if (stemRing) {
            trackAnim(
              stemRing.animate(
                [
                  { transform: 'scale(0.85)', opacity: 0.5 },
                  { transform: 'scale(2.8)', opacity: 0 },
                ],
                { duration: 440, easing: 'ease-out', fill: 'forwards' },
              ),
            );
          }
          phase = 'resting';
        }
      };
    });

    showPetalsLayer();
  }

  function playVortexToWave() {
    if (phase === 'morphing' || phase === 'bars-resting') return;
    cancelAll();
    const gen = animGeneration;
    phase = 'morphing';

    const rm = reduceMotion();
    const outDur = rm ? 240 : TEMPO.outDur;
    const barDur = rm ? 280 : TEMPO.barDur;
    const stagger = rm ? 12 : TEMPO.stagger;
    const orbits = [...petalsLayer.querySelectorAll('.session-petal-orbit')];
    const fills = [...(barTracksEl?.querySelectorAll('.session-bar-fill') || [])];

    fills.forEach((fill, i) => {
      const closed = !!gray[i];
      fill.style.backgroundColor = closed
        ? 'color-mix(in srgb, var(--muted) 55%, transparent)'
        : SKILLS[i].color;
      fill.style.transform = 'scaleY(0)';
      fill.style.opacity = '0';
    });
    if (barBaselineEl) {
      barBaselineEl.style.transform = 'scaleX(0.3)';
      barBaselineEl.style.opacity = '0';
    }

    orbits.forEach((orbit, i) => {
      const baseRot = Number(orbit.dataset.baseRot) || 0;
      const endRot = baseRot + (rm ? 40 : 185 + i * 12);
      const shape = orbit.querySelector('.session-petal-shape');
      const m = getPetalMetrics(scores[i], gray[i]);
      const delay = i * (stagger * 0.45);

      trackAnim(
        orbit.animate(
          [
            { transform: `rotate(${baseRot}deg)` },
            { transform: `rotate(${baseRot - 14}deg)`, offset: 0.14 },
            { transform: `rotate(${endRot}deg)` },
          ],
          {
            duration: outDur,
            delay,
            easing: 'cubic-bezier(0.32, 0, 0.67, 0)',
            fill: 'forwards',
          },
        ),
      );

      if (shape) {
        trackAnim(
          shape.animate(
            [
              { transform: 'translateY(0px) rotate(0deg) scale(1)', opacity: m.opacity },
              {
                transform: 'translateY(6px) rotate(-18deg) scale(0.92)',
                opacity: m.opacity,
                offset: 0.14,
              },
              {
                transform: 'translateY(-70px) rotate(110deg) scale(1.06)',
                opacity: m.opacity * 0.85,
                offset: 0.52,
              },
              { transform: 'translateY(-150px) rotate(240deg) scale(0.45)', opacity: 0 },
            ],
            {
              duration: outDur,
              delay,
              easing: 'cubic-bezier(0.32, 0, 0.67, 0)',
              fill: 'forwards',
            },
          ),
        );
      }
    });

    if (stemDot) {
      trackAnim(
        stemDot.animate(
          [
            { transform: 'scale(1)', opacity: 1 },
            { transform: 'scale(0.1)', opacity: 0 },
          ],
          { duration: outDur * 0.6, easing: 'ease-in', fill: 'forwards' },
        ),
      );
    }

    spawnRadialExplosionParticles();

    later(() => {
      if (modes.length > 1) applyMode(1);
      fills.forEach((fill, i) => {
        const closed = !!gray[i];
        fill.style.backgroundColor = closed
          ? 'color-mix(in srgb, var(--muted) 55%, transparent)'
          : SKILLS[i].color;
      });
      showBarsLayer();
      if (barBaselineEl) {
        trackAnim(
          barBaselineEl.animate(
            [
              { transform: 'scaleX(0.3)', opacity: 0 },
              { transform: 'scaleX(1)', opacity: 1 },
            ],
            {
              duration: barDur * 0.6,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'forwards',
            },
          ),
        );
      }

      let waveDone = 0;
      fills.forEach((fill, i) => {
        const score = scores[i];
        const targetRatio = Math.max(0.06, score / 8);
        const targetOpacity = gray[i] ? 0.45 : 0.38 + (score / 8) * 0.62;
        const barDelay = i * (stagger * 1.15);
        const fillAnim = trackAnim(
          fill.animate(buildPlantSproutKeyframes(targetRatio, targetOpacity), {
            duration: Math.round(barDur * 1.25),
            delay: barDelay,
            easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
            fill: 'forwards',
          }),
        );
        fillAnim.onfinish = () => {
          if (gen !== animGeneration || destroyed) return;
          waveDone += 1;
          if (waveDone === fills.length) {
            phase = 'bars-resting';
          }
        };
      });
      if (!fills.length) {
        phase = 'bars-resting';
      }
    }, Math.round(outDur * 0.42));
  }

  function playWaveToVortex() {
    if (phase === 'morphing' || phase === 'resting' || phase === 'converging') return;
    cancelAll();
    const gen = animGeneration;
    phase = 'morphing';

    const rm = reduceMotion();
    const barDur = rm ? 240 : TEMPO.barDur;
    const stagger = rm ? 12 : TEMPO.stagger;
    const fills = [...(barTracksEl?.querySelectorAll('.session-bar-fill') || [])];

    const retractAnims = [];

    fills.forEach((fill, i) => {
      const score = scores[i];
      const curRatio = Math.max(0.06, score / 8);
      const curOpacity = gray[i] ? 0.45 : 0.38 + (score / 8) * 0.62;
      const revDelay = (fills.length - 1 - i) * (stagger * 0.85);
      retractAnims.push(
        trackAnim(
          fill.animate(buildPlantRetractKeyframes(curRatio, curOpacity), {
            duration: Math.round(barDur * 0.85),
            delay: revDelay,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            fill: 'both',
          }),
        ),
      );
    });

    if (barBaselineEl) {
      retractAnims.push(
        trackAnim(
          barBaselineEl.animate(
            [
              { transform: 'scaleX(1)', opacity: 1 },
              { transform: 'scaleX(0.3)', opacity: 0 },
            ],
            { duration: barDur * 0.65, delay: 120, easing: 'ease-in', fill: 'both' },
          ),
        ),
      );
    }

    if (!retractAnims.length) {
      if (modes.length > 1) applyMode(0);
      playConvergePetals();
      return;
    }

    let retracted = 0;
    const onRetractDone = () => {
      if (gen !== animGeneration || destroyed) return;
      retracted += 1;
      if (retracted === retractAnims.length) {
        if (modes.length > 1) applyMode(0);
        playConvergePetals();
      }
    };
    retractAnims.forEach((anim) => {
      anim.onfinish = onRetractDone;
    });
  }

  function applyMode(index, { notify = true } = {}) {
    const mode = modes[index] || modes[0];
    modeIndex = modes[index] ? index : 0;
    setScores(mode.scores, mode.gray, mode.legendDetails);
    if (notify) opts.onModeChange?.(mode, modeIndex);
  }

  function playPetalExplode(onDone) {
    cancelAll();
    const gen = animGeneration;
    phase = 'morphing';
    showPetalsLayer();

    const rm = reduceMotion();
    const outDur = rm ? 240 : TEMPO.outDur;
    const stagger = rm ? 12 : TEMPO.stagger;
    const orbits = [...petalsLayer.querySelectorAll('.session-petal-orbit')];

    orbits.forEach((orbit, i) => {
      const baseRot = Number(orbit.dataset.baseRot) || 0;
      const endRot = baseRot + (rm ? 40 : 185 + i * 12);
      const shape = orbit.querySelector('.session-petal-shape');
      const m = getPetalMetrics(scores[i], gray[i]);
      const delay = i * (stagger * 0.45);

      trackAnim(
        orbit.animate(
          [
            { transform: `rotate(${baseRot}deg)` },
            { transform: `rotate(${baseRot - 14}deg)`, offset: 0.14 },
            { transform: `rotate(${endRot}deg)` },
          ],
          {
            duration: outDur,
            delay,
            easing: 'cubic-bezier(0.32, 0, 0.67, 0)',
            fill: 'forwards',
          },
        ),
      );

      if (shape) {
        trackAnim(
          shape.animate(
            [
              { transform: 'translateY(0px) rotate(0deg) scale(1)', opacity: m.opacity },
              {
                transform: 'translateY(6px) rotate(-18deg) scale(0.92)',
                opacity: m.opacity,
                offset: 0.14,
              },
              {
                transform: 'translateY(-70px) rotate(110deg) scale(1.06)',
                opacity: m.opacity * 0.85,
                offset: 0.52,
              },
              { transform: 'translateY(-150px) rotate(240deg) scale(0.45)', opacity: 0 },
            ],
            {
              duration: outDur,
              delay,
              easing: 'cubic-bezier(0.32, 0, 0.67, 0)',
              fill: 'forwards',
            },
          ),
        );
      }
    });

    if (stemDot) {
      trackAnim(
        stemDot.animate(
          [
            { transform: 'scale(1)', opacity: 1 },
            { transform: 'scale(0.1)', opacity: 0 },
          ],
          { duration: outDur * 0.6, easing: 'ease-in', fill: 'forwards' },
        ),
      );
    }

    spawnRadialExplosionParticles();
    later(() => {
      if (gen !== animGeneration || destroyed) return;
      onDone?.();
    }, Math.round(outDur * 0.72));
  }

  function playFlowerModeSwitch() {
    if (modes.length < 2) return;
    if (phase === 'morphing') return;
    const nextIndex = (modeIndex + 1) % modes.length;
    playPetalExplode(() => {
      applyMode(nextIndex);
      playConvergePetals();
    });
  }

  function onStageClick(ev) {
    ev.preventDefault();
    if (phase === 'resting' || phase === 'converging') playVortexToWave();
    else if (phase === 'bars-resting') playWaveToVortex();
  }

  function setScores(nextScores, nextGray, nextLegendDetails) {
    scores = (nextScores || scores).map((n) => Math.min(8, Math.max(0, Number(n) || 0)));
    gray = (nextGray || gray).map(Boolean);
    if (nextLegendDetails !== undefined) {
      legendDetails = Array.isArray(nextLegendDetails) ? nextLegendDetails.slice() : null;
    }
    renderLegend();
  }

  function start(nextScores, nextGray, nextLegendDetails) {
    destroyed = false;
    if (nextScores || nextGray || nextLegendDetails !== undefined) {
      modes[0] = normalizeMode(
        {
          scores: nextScores,
          gray: nextGray,
          legendDetails: nextLegendDetails,
          caption: modes[0].caption,
          ariaLabel: modes[0].ariaLabel,
        },
        modes[0].scores,
        modes[0].gray,
        modes[0].legendDetails,
      );
    }
    applyMode(0);
    playConvergePetals();
  }

  function destroy() {
    destroyed = true;
    cancelAll();
    stageEl?.removeEventListener('click', onStageClick);
  }

  stageEl?.addEventListener('click', onStageClick);
  renderLegend();

  return { start, setScores, destroy };
}

export { SKILLS as SESSION_ROSETTE_SKILLS };
