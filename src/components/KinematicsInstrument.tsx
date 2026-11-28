import { useCallback, useEffect, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import {
  damp,
  solvePlanar2DofIK,
  type ElbowConfiguration,
  type KinematicsSolution,
  type Point2D,
} from '../utils/kinematics';

const DEFAULT_L1 = 150;
const DEFAULT_L2 = 120;
const INITIAL_TARGET: Point2D = { x: 165, y: 95 };

/**
 * Whisper-quiet 2-DOF Inverse Kinematics drafting instrument.
 * Features Retina-sharp Canvas rendering, delta-time damped inertia,
 * IntersectionObserver viewport pausing, and reduced-motion support.
 */
export function KinematicsInstrument() {
  const [link1, setLink1] = useState(DEFAULT_L1);
  const [link2, setLink2] = useState(DEFAULT_L2);
  const [elbow, setElbow] = useState<ElbowConfiguration>('elbow-up');
  const [showParams, setShowParams] = useState(false);

  const [telemetry, setTelemetry] = useState<KinematicsSolution>(() =>
    solvePlanar2DofIK({
      targetX: INITIAL_TARGET.x,
      targetY: INITIAL_TARGET.y,
      link1Length: DEFAULT_L1,
      link2Length: DEFAULT_L2,
      elbow: 'elbow-up',
    }),
  );

  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const desiredTargetRef = useRef<Point2D>({ ...INITIAL_TARGET });
  const currentTargetRef = useRef<Point2D>({ ...INITIAL_TARGET });
  const paramsRef = useRef({ link1, link2, elbow });
  const isVisibleRef = useRef(true);
  const rafIdRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const lastTelemetrySyncRef = useRef<number>(0);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    paramsRef.current = { link1, link2, elbow };
  }, [elbow, link1, link2]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const getScale = (width: number, height: number, l1: number, l2: number) => {
    const maxExtent = Math.max(l1 + l2 + 40, 320);
    return Math.min(width, height) / (maxExtent * 2.2);
  };

  const renderCanvas = useCallback((sol: KinematicsSolution) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const styles = getComputedStyle(document.documentElement);
    const bg = styles.getPropertyValue('--canvas-bg').trim() || '#0B0B0E';
    const hairline = styles.getPropertyValue('--canvas-hairline').trim() || 'rgba(255,255,255,0.08)';
    const axis = styles.getPropertyValue('--canvas-axis').trim() || 'rgba(255,255,255,0.14)';
    const primaryLink = styles.getPropertyValue('--canvas-link-primary').trim() || '#F4F4F5';
    const secondaryLink = styles.getPropertyValue('--canvas-link-secondary').trim() || '#A1A1AA';
    const signal = styles.getPropertyValue('--accent-signal').trim() || '#E54D2E';

    const { link1: l1, link2: l2 } = paramsRef.current;
    const w = rect.width;
    const h = rect.height;
    const originX = w / 2;
    const originY = h / 2;
    const scale = getScale(w, h, l1, l2);

    const toPx = (pt: Point2D) => ({
      x: originX + pt.x * scale,
      y: originY - pt.y * scale,
    });

    ctx.save();
    ctx.scale(dpr, dpr);

    // Matte instrument surface
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle drafting crosshair axes
    ctx.strokeStyle = axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(w, originY);
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, h);
    ctx.stroke();

    // Fine 50mm tick marks along principal axes
    const tickStep = 50 * scale;
    ctx.strokeStyle = hairline;
    for (let d = tickStep; d < Math.max(w, h) / 2; d += tickStep) {
      ctx.beginPath();
      ctx.moveTo(originX + d, originY - 3);
      ctx.lineTo(originX + d, originY + 3);
      ctx.moveTo(originX - d, originY - 3);
      ctx.lineTo(originX - d, originY + 3);
      ctx.moveTo(originX - 3, originY + d);
      ctx.lineTo(originX + 3, originY + d);
      ctx.moveTo(originX - 3, originY - d);
      ctx.lineTo(originX + 3, originY - d);
      ctx.stroke();
    }

    // Dashed reachable workspace annulus (|L1 - L2| to L1 + L2)
    ctx.save();
    ctx.strokeStyle = hairline;
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(originX, originY, sol.maxReach * scale, 0, Math.PI * 2);
    ctx.stroke();

    if (sol.minReach > 2) {
      ctx.beginPath();
      ctx.arc(originX, originY, sol.minReach * scale, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    const pBase = toPx(sol.base);
    const pElbow = toPx(sol.elbowPoint);
    const pEnd = toPx(sol.endEffector);
    const pReq = toPx(sol.requestedTarget);

    // Faint tether when requested target exceeds workspace annulus
    if (sol.state === 'CLAMPED') {
      ctx.save();
      ctx.strokeStyle = hairline;
      ctx.setLineDash([2, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pEnd.x, pEnd.y);
      ctx.lineTo(pReq.x, pReq.y);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(pReq.x, pReq.y, 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Clean geometric manipulator links (razor-sharp hairlines)
    ctx.lineCap = 'round';
    ctx.strokeStyle = primaryLink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pBase.x, pBase.y);
    ctx.lineTo(pElbow.x, pElbow.y);
    ctx.stroke();

    ctx.strokeStyle = secondaryLink;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    ctx.moveTo(pElbow.x, pElbow.y);
    ctx.lineTo(pEnd.x, pEnd.y);
    ctx.stroke();

    // Subtle pivot rings at Base (0,0) and Elbow (x1, y1)
    for (const pivot of [pBase, pElbow]) {
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(pivot.x, pivot.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = primaryLink;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Single #E54D2E Signal Orange reticle at End-Effector (x, y)
    ctx.strokeStyle = signal;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(pEnd.x, pEnd.y, 9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = signal;
    ctx.beginPath();
    ctx.arc(pEnd.x, pEnd.y, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }, []);

  const stopLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafIdRef.current !== null || !isVisibleRef.current) return;
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      if (!isVisibleRef.current) {
        rafIdRef.current = null;
        return;
      }

      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      const cur = currentTargetRef.current;
      const des = desiredTargetRef.current;

      if (reducedMotionRef.current) {
        cur.x = des.x;
        cur.y = des.y;
      } else {
        // Critically-damped physical inertia
        cur.x = damp(cur.x, des.x, 14, dt);
        cur.y = damp(cur.y, des.y, 14, dt);
      }

      const { link1: l1, link2: l2, elbow: elb } = paramsRef.current;
      const sol = solvePlanar2DofIK({
        targetX: cur.x,
        targetY: cur.y,
        link1Length: l1,
        link2Length: l2,
        elbow: elb,
      });

      renderCanvas(sol);

      const remaining = Math.hypot(des.x - cur.x, des.y - cur.y);
      if (now - lastTelemetrySyncRef.current > 45 || remaining < 0.05) {
        lastTelemetrySyncRef.current = now;
        setTelemetry(sol);
      }

      if (remaining < 0.05) {
        cur.x = des.x;
        cur.y = des.y;
        rafIdRef.current = null;
        return;
      }

      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  }, [renderCanvas]);

  // Pause rAF when off-screen via IntersectionObserver
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        isVisibleRef.current = visible;
        if (!visible) {
          stopLoop();
        } else {
          const { link1: l1, link2: l2, elbow: elb } = paramsRef.current;
          const sol = solvePlanar2DofIK({
            targetX: currentTargetRef.current.x,
            targetY: currentTargetRef.current.y,
            link1Length: l1,
            link2Length: l2,
            elbow: elb,
          });
          renderCanvas(sol);
          startLoop();
        }
      },
      { threshold: 0.08 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      stopLoop();
    };
  }, [renderCanvas, startLoop, stopLoop]);

  // Redraw immediately when sliders, elbow mode, viewport size, or theme change
  useEffect(() => {
    const sol = solvePlanar2DofIK({
      targetX: currentTargetRef.current.x,
      targetY: currentTargetRef.current.y,
      link1Length: link1,
      link2Length: link2,
      elbow,
    });
    setTelemetry(sol);
    renderCanvas(sol);

    const onResize = () => renderCanvas(sol);
    window.addEventListener('resize', onResize);

    const themeObserver = new MutationObserver(() => renderCanvas(sol));
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => {
      window.removeEventListener('resize', onResize);
      themeObserver.disconnect();
    };
  }, [elbow, link1, link2, renderCanvas]);

  const updateTargetFromPointer = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scale = getScale(rect.width, rect.height, link1, link2);
    const worldX = (clientX - rect.left - rect.width / 2) / scale;
    const worldY = -(clientY - rect.top - rect.height / 2) / scale;
    desiredTargetRef.current = { x: worldX, y: worldY };

    if (reducedMotionRef.current) {
      currentTargetRef.current = { x: worldX, y: worldY };
      const sol = solvePlanar2DofIK({
        targetX: worldX,
        targetY: worldY,
        link1Length: link1,
        link2Length: link2,
        elbow,
      });
      setTelemetry(sol);
      renderCanvas(sol);
    } else {
      startLoop();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (reducedMotionRef.current && e.buttons === 0) return;
    updateTargetFromPointer(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    updateTargetFromPointer(e.clientX, e.clientY);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    const step = e.shiftKey ? 20 : 8;
    const next = { ...desiredTargetRef.current };
    if (e.key === 'ArrowRight') next.x += step;
    else if (e.key === 'ArrowLeft') next.x -= step;
    else if (e.key === 'ArrowUp') next.y += step;
    else if (e.key === 'ArrowDown') next.y -= step;
    else return;

    e.preventDefault();
    desiredTargetRef.current = next;
    startLoop();
  };

  return (
    <section id="kinematics" ref={sectionRef} className="border-b border-line">
      <div className="mx-auto max-w-[880px] px-6 py-24">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              00 / INSTRUMENT
            </div>
            <h2 className="mt-2 text-2xl font-medium tracking-[-0.025em] text-ink sm:text-[28px]">
              2-DOF Planar Inverse Kinematics
            </h2>
          </div>
          <p className="font-mono text-[11px] text-muted">
            CLOSED-FORM SOLVER · MOVE POINTER OR CLICK TO POSITION
          </p>
        </div>

        {/* Minimal 1px framed instrument viewport */}
        <div className="border border-line bg-[var(--canvas-bg)]">
          <div className="relative h-[320px] w-full sm:h-[380px]">
            <canvas
              ref={canvasRef}
              tabIndex={0}
              onPointerMove={handlePointerMove}
              onPointerDown={handlePointerDown}
              onKeyDown={handleKeyDown}
              aria-label="Interactive 2-DOF planar inverse kinematics drafting canvas. Move pointer, click, or use arrow keys to position the end-effector."
              className="block h-full w-full cursor-crosshair touch-none"
            />
          </div>

          {/* Single 1px-bordered instrument footer bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line bg-surface px-4 py-3 font-mono text-[11px] tabular-nums">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-secondary">
              <span>
                TARGET{' '}
                <span className="text-ink">
                  ({telemetry.requestedTarget.x.toFixed(0)}, {telemetry.requestedTarget.y.toFixed(0)})
                </span>
              </span>
              <span>
                θ₁ <span className="text-ink">{telemetry.theta1Deg.toFixed(1)}°</span>
              </span>
              <span>
                θ₂ <span className="text-ink">{telemetry.theta2Deg.toFixed(1)}°</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                STATE{' '}
                <span
                  className={
                    telemetry.state === 'CLAMPED' ? 'text-signal' : 'text-ink'
                  }
                >
                  {telemetry.state}
                </span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowParams((prev) => !prev)}
              aria-expanded={showParams}
              className="inline-flex items-center gap-1.5 rounded border border-line px-2.5 py-1 text-[11px] text-secondary transition-colors hover:border-line-hover hover:text-ink"
            >
              <SlidersHorizontal className="h-3 w-3" strokeWidth={1.5} />
              <span>Parameters</span>
            </button>
          </div>

          {/* Expandable precision parameter strip */}
          {showParams && (
            <div className="grid gap-5 border-t border-line bg-canvas px-4 py-4 font-mono text-[11px] sm:grid-cols-3 sm:items-center">
              <div>
                <div className="mb-2 flex justify-between text-muted">
                  <label htmlFor="param-l1">L1 LENGTH</label>
                  <span className="tabular-nums text-ink">{link1} mm</span>
                </div>
                <input
                  id="param-l1"
                  type="range"
                  min={80}
                  max={200}
                  step={5}
                  value={link1}
                  onChange={(e) => setLink1(Number(e.target.value))}
                  className="precision-slider w-full"
                />
              </div>

              <div>
                <div className="mb-2 flex justify-between text-muted">
                  <label htmlFor="param-l2">L2 LENGTH</label>
                  <span className="tabular-nums text-ink">{link2} mm</span>
                </div>
                <input
                  id="param-l2"
                  type="range"
                  min={60}
                  max={180}
                  step={5}
                  value={link2}
                  onChange={(e) => setLink2(Number(e.target.value))}
                  className="precision-slider w-full"
                />
              </div>

              <div className="flex items-center justify-between sm:justify-end sm:gap-3">
                <span className="text-muted">BRANCH</span>
                <div className="inline-flex rounded border border-line p-0.5">
                  {(['elbow-up', 'elbow-down'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setElbow(mode)}
                      className={`rounded px-2.5 py-1 transition-colors ${
                        elbow === mode
                          ? 'bg-ink text-canvas'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {mode === 'elbow-up' ? 'Up' : 'Down'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
