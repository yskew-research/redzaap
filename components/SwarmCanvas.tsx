'use client';

import { useEffect, useRef } from 'react';

/**
 * RedZaap agent swarm — a small real-time steering simulation on <canvas>.
 *
 * Each particle is an agent with a role (recon, exploit, chain, verify).
 * The `mode` prop moves the whole swarm through the phases of an engagement:
 *   idle    → agents orbit the target
 *   recon   → recon agents fan out and reveal the attack surface
 *   exploit → exploit agents swarm the weak nodes
 *   chain   → chain agents run the attack path into the core
 *   verify  → verifiers confirm real findings, false positives are discarded
 *   report  → the swarm collapses into the shape of the report
 *
 * No dependencies. Pauses when off-screen or the tab is hidden, caps DPR at 2,
 * and renders a single settled frame for prefers-reduced-motion.
 */

export type SwarmMode = 'idle' | 'recon' | 'exploit' | 'chain' | 'verify' | 'report';

const BONE = [236, 232, 223];
const ROLE_RGB: number[][] = [
  [236, 232, 223], // recon — bone
  [255, 61, 31], // exploit — signal red
  [255, 176, 32], // chain — amber
  [61, 220, 151], // verify — mint
];
const ROLE_SHARE = [0.34, 0.3, 0.14, 0.22];

type Agent = {
  x: number; y: number; vx: number; vy: number;
  role: number; phase: number; orbit: number; dir: number; speed: number;
  node: number; hopAt: number; slot: number; size: number;
};

type Node = {
  label: string;
  a: number; r: number; // polar layout, r relative to stage radius
  x: number; y: number;
  vuln: 0 | 1 | 2; // 0 clean, 1 real finding, 2 false positive
  sev?: string;
  reveal: number;
  heat: number;
};

const NODE_DEFS: [string, number, number, 0 | 1 | 2, string?][] = [
  ['api.', -100, 0.9, 0],
  ['staging.', -62, 0.95, 1, 'MED'],
  ['admin.', -25, 0.9, 0],
  ['cdn.', 10, 0.96, 0],
  ['old.', 42, 0.92, 1, 'HIGH'],
  ['mail.', 78, 0.95, 0],
  ['vpn.', 115, 0.9, 0],
  ['dev.', 150, 0.95, 0],
  ['grafana.', 185, 0.9, 0],
  ['s3:assets', 222, 0.94, 0],
  ['/graphql', -80, 0.52, 0],
  ['/v2/invoices', -20, 0.5, 1, 'CRIT'],
  ['/auth/reset', 50, 0.55, 1, 'CRIT'],
  ['/upload', 110, 0.5, 2],
  ['/api/preview', 170, 0.55, 2],
  ['/login', 230, 0.5, 0],
];
const CHAIN = [11, 12]; // /v2/invoices → /auth/reset → core

export default function SwarmCanvas({ mode, target }: { mode: SwarmMode; target: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<SwarmMode>(mode);
  const modeAt = useRef(0);
  const targetRef = useRef(target);
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    if (modeRef.current !== mode) {
      modeRef.current = mode;
      modeAt.current = performance.now();
      kick.current();
    }
  }, [mode]);

  useEffect(() => {
    targetRef.current = target;
    kick.current();
  }, [target]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, cx = 0, cy = 0, R = 0, dpr = 1, compact = false;
    let agents: Agent[] = [];
    let slots: { x: number; y: number; c: number[] }[] = [];
    const nodes: Node[] = NODE_DEFS.map(([label, a, r, vuln, sev]) => ({ label, a: (a * Math.PI) / 180, r, x: 0, y: 0, vuln, sev, reveal: 0, heat: 0 }));
    const sparks: { x: number; y: number; t: number; c: number[] }[] = [];
    let raf = 0, running = false, visible = true, last = performance.now();
    const mouse = { x: -1e4, y: -1e4 };
    const mono = getComputedStyle(document.documentElement).getPropertyValue('--mono') || 'monospace';

    // Deterministic pseudo-random so the swarm looks the same on every load.
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

    function layout() {
      const rect = canvas!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width; h = rect.height;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = w / 2; cy = h / 2;
      compact = w < 560;
      R = compact ? Math.min(w * 0.4, h * 0.36) : Math.max(60, Math.min((w - 220) / 2.16, h * 0.42));
      for (const n of nodes) {
        n.x = cx + Math.cos(n.a) * n.r * R * 1.08;
        n.y = cy + Math.sin(n.a) * n.r * R * 0.86;
      }
      buildSlots();
      const want = Math.round(Math.max(170, Math.min(460, (w * h) / 1900)));
      if (agents.length !== want) spawn(want);
      agents.forEach((a, i) => (a.slot = Math.floor((i / agents.length) * slots.length)));
    }

    function spawn(n: number) {
      seed = 7;
      agents = [];
      for (let i = 0; i < n; i++) {
        const p = rnd();
        let role = 0, acc = 0;
        for (let k = 0; k < 4; k++) { acc += ROLE_SHARE[k]; if (p <= acc) { role = k; break; } }
        const ang = rnd() * Math.PI * 2, rr = (0.3 + rnd() * 0.8) * R;
        agents.push({
          x: cx + Math.cos(ang) * rr, y: cy + Math.sin(ang) * rr, vx: 0, vy: 0,
          role, phase: rnd() * Math.PI * 2, orbit: 0.28 + rnd() * 0.78, dir: rnd() > 0.18 ? 1 : -1,
          speed: 0.6 + rnd() * 0.8, node: Math.floor(rnd() * nodes.length), hopAt: 0, slot: 0,
          size: role === 1 ? 2.4 : role === 3 ? 2.1 : 1.8,
        });
      }
    }

    // The report: a page silhouette made of dots — header, summary, finding rows.
    function buildSlots() {
      slots = [];
      const pw = Math.min(w * 0.58, 360), ph = Math.min(h * 0.74, pw * 1.32);
      const x0 = cx - pw / 2, y0 = cy - ph / 2, gap = 6;
      const red = ROLE_RGB[1], amb = ROLE_RGB[2], mint = ROLE_RGB[3];
      const row = (y: number, from: number, to: number, c: number[], step = gap) => {
        for (let x = x0 + from * pw; x <= x0 + to * pw; x += step) slots.push({ x, y, c });
      };
      // frame
      for (let x = x0; x <= x0 + pw; x += gap * 1.6) { slots.push({ x, y: y0, c: BONE }); slots.push({ x, y: y0 + ph, c: BONE }); }
      for (let y = y0; y <= y0 + ph; y += gap * 1.6) { slots.push({ x: x0, y, c: BONE }); slots.push({ x: x0 + pw, y, c: BONE }); }
      let y = y0 + ph * 0.08;
      row(y, 0.08, 0.2, red); y += 14;
      row(y, 0.08, 0.72, BONE); y += 8; row(y, 0.08, 0.6, BONE); y += 20;
      const sev = [red, red, amb, amb];
      for (let f = 0; f < 4 && y < y0 + ph * 0.86; f++) {
        row(y, 0.08, 0.14, sev[f]);
        row(y, 0.2, 0.86 - f * 0.08, BONE, gap * 1.3); y += 9;
        row(y, 0.2, 0.62, BONE, gap * 1.6); y += 18;
      }
      row(y0 + ph * 0.92, 0.62, 0.9, mint);
    }

    function goal(a: Agent, t: number, m: SwarmMode, since: number): [number, number, number] {
      // returns gx, gy, stiffness
      const orbitAt = (scale: number, spd: number) => {
        const ang = a.phase + t * 0.00018 * spd * a.dir * a.speed;
        const rr = a.orbit * R * scale;
        return [cx + Math.cos(ang) * rr * 1.05, cy + Math.sin(ang) * rr * 0.82, 0.02] as [number, number, number];
      };
      const around = (n: Node, rad: number, spd: number) => {
        const ang = a.phase + t * 0.002 * spd * a.dir;
        return [n.x + Math.cos(ang) * rad, n.y + Math.sin(ang) * rad, 0.06] as [number, number, number];
      };
      const hop = () => {
        if (t > a.hopAt) { a.node = Math.floor(rnd() * nodes.length); a.hopAt = t + 1400 + rnd() * 2600; }
        return around(nodes[a.node], 8 + (a.orbit * 22), 1.2);
      };

      if (m === 'idle') return orbitAt(1, 1);
      if (m === 'report') {
        const s = slots[a.slot];
        return s ? [s.x, s.y, 0.08] : orbitAt(1, 1);
      }
      if (m === 'recon') return a.role === 0 || a.role === 2 ? hop() : orbitAt(0.55, 1.4);
      const real = nodes.map((n, i) => (n.vuln ? i : -1)).filter((i) => i >= 0);
      const truth = nodes.map((n, i) => (n.vuln === 1 ? i : -1)).filter((i) => i >= 0);
      if (m === 'exploit') {
        if (a.role === 1) return around(nodes[real[Math.floor(a.phase * 10) % real.length]], 6 + a.orbit * 26, 2.2);
        if (a.role === 0) return hop();
        return orbitAt(0.45, 1.6);
      }
      if (m === 'chain') {
        if (a.role === 2) {
          const u = (a.phase / (Math.PI * 2) + t * 0.00012 * a.speed) % 1;
          const pts = [nodes[CHAIN[0]], nodes[CHAIN[1]], { x: cx, y: cy }];
          const seg = u < 0.5 ? 0 : 1, k = (u % 0.5) * 2;
          const A = pts[seg], B = pts[seg + 1];
          return [A.x + (B.x - A.x) * k, A.y + (B.y - A.y) * k, 0.12];
        }
        if (a.role === 1) return around(nodes[CHAIN[Math.floor(a.phase * 10) % 2]], 10 + a.orbit * 20, 1.5);
        if (a.role === 0) return hop();
        return orbitAt(0.4, 1.2);
      }
      // verify
      if (a.role === 3) {
        const list = since < 2600 ? real : truth;
        return around(nodes[list[Math.floor(a.phase * 10) % list.length]], 16 + a.orbit * 14, 1.6);
      }
      return orbitAt(a.role === 1 ? 0.95 : 1.1, 0.8);
    }

    function step(t: number, dt: number) {
      const m = modeRef.current;
      const since = t - modeAt.current;
      const k = Math.min(dt / 16.67, 3);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const target = m === 'idle' ? 0.12 : m === 'report' ? 0 : m === 'recon' ? (since > i * 160 ? 1 : 0.12) : 1;
        n.reveal += (target - n.reveal) * 0.06 * k;
        const hot = (m === 'exploit' && n.vuln) || (m === 'chain' && CHAIN.includes(i)) || (m === 'verify' && n.vuln === 1);
        n.heat += ((hot ? 1 : 0) - n.heat) * 0.05 * k;
        if (m === 'exploit' && n.vuln && rnd() < 0.05 * k) sparks.push({ x: n.x, y: n.y, t: 0, c: ROLE_RGB[1] });
      }

      for (const a of agents) {
        const [gx, gy, stiff] = goal(a, t, m, since);
        let dx = gx - a.x, dy = gy - a.y;
        const d = Math.hypot(dx, dy) || 1;
        const maxV = (m === 'report' ? 4.2 : 2.6) * a.speed;
        const want = Math.min(maxV, d * stiff * 4);
        dx = (dx / d) * want; dy = (dy / d) * want;
        // wander
        dx += Math.sin(t * 0.0013 + a.phase * 3) * 0.25;
        dy += Math.cos(t * 0.0011 + a.phase * 5) * 0.25;
        // cursor repulsion
        const mx = a.x - mouse.x, my = a.y - mouse.y, md = mx * mx + my * my;
        if (md < 9000) { const f = (1 - md / 9000) * 3; dx += (mx / Math.sqrt(md + 1)) * f; dy += (my / Math.sqrt(md + 1)) * f; }
        a.vx += (dx - a.vx) * 0.1 * k;
        a.vy += (dy - a.vy) * 0.1 * k;
        a.x += a.vx * k; a.y += a.vy * k;
      }
      for (let i = sparks.length - 1; i >= 0; i--) { sparks[i].t += 0.04 * k; if (sparks[i].t > 1) sparks.splice(i, 1); }
    }

    const rgba = (c: number[], al: number) => `rgba(${c[0]},${c[1]},${c[2]},${al})`;

    function draw(t: number, trails: boolean) {
      const m = modeRef.current;
      const since = t - modeAt.current;
      // fade previous frame (transparent trails)
      ctx!.globalCompositeOperation = 'destination-out';
      ctx!.fillStyle = trails ? 'rgba(0,0,0,0.32)' : 'rgba(0,0,0,1)';
      ctx!.fillRect(0, 0, w, h);
      ctx!.globalCompositeOperation = 'source-over';

      // discovery edges
      for (const n of nodes) {
        if (n.reveal < 0.02) continue;
        ctx!.strokeStyle = rgba(BONE, 0.07 * n.reveal + n.heat * 0.12);
        ctx!.lineWidth = 1;
        ctx!.beginPath(); ctx!.moveTo(cx, cy); ctx!.lineTo(n.x, n.y); ctx!.stroke();
      }

      // chain path
      if (m === 'chain' || m === 'verify') {
        const pts = [nodes[CHAIN[0]], nodes[CHAIN[1]], { x: cx, y: cy }];
        ctx!.save();
        ctx!.strokeStyle = rgba(ROLE_RGB[2], m === 'chain' ? 0.95 : 0.35);
        ctx!.lineWidth = 1.6;
        ctx!.setLineDash([6, 6]);
        ctx!.lineDashOffset = -t * 0.03;
        ctx!.beginPath(); ctx!.moveTo(pts[0].x, pts[0].y); ctx!.lineTo(pts[1].x, pts[1].y); ctx!.lineTo(pts[2].x, pts[2].y); ctx!.stroke();
        ctx!.restore();
      }

      // agents
      ctx!.globalCompositeOperation = 'lighter';
      for (const a of agents) {
        let c = ROLE_RGB[a.role];
        if (m === 'report') { const s = slots[a.slot]; if (s) c = s.c; }
        const dim = m === 'idle' ? 0.75 : m === 'report' ? 0.95 : (m === 'recon' && a.role !== 0 && a.role !== 2) || (m === 'exploit' && a.role > 1) ? 0.35 : 0.9;
        ctx!.fillStyle = rgba(c, dim);
        const s = a.size;
        ctx!.fillRect(a.x - s / 2, a.y - s / 2, s, s);
      }
      // beams from a few exploit agents
      if (m === 'exploit') {
        ctx!.strokeStyle = rgba(ROLE_RGB[1], 0.18);
        ctx!.lineWidth = 0.6;
        ctx!.beginPath();
        for (let i = 0; i < agents.length; i += 9) {
          const a = agents[i];
          if (a.role !== 1) continue;
          ctx!.moveTo(a.x, a.y); ctx!.lineTo(a.x - a.vx * 6, a.y - a.vy * 6);
        }
        ctx!.stroke();
      }
      for (const s of sparks) {
        ctx!.strokeStyle = rgba(s.c, (1 - s.t) * 0.7);
        const r = 4 + s.t * 22;
        ctx!.strokeRect(s.x - r, s.y - r, r * 2, r * 2);
      }
      ctx!.globalCompositeOperation = 'source-over';

      // nodes + labels
      ctx!.font = `500 ${compact ? 9.5 : 10.5}px ${mono}`;
      ctx!.textBaseline = 'middle';
      for (const n of nodes) {
        if (n.reveal < 0.04) continue;
        const al = n.reveal;
        const decided = m === 'verify' && since > 2600;
        let col = BONE;
        if (n.vuln && (m === 'exploit' || m === 'chain' || m === 'verify')) col = ROLE_RGB[1];
        if (n.vuln === 2 && decided) col = [110, 106, 98];
        if (n.vuln === 1 && decided) col = ROLE_RGB[3];
        const s = 5 + n.heat * 3;
        ctx!.fillStyle = rgba([10, 10, 9], 1);
        ctx!.fillRect(n.x - s, n.y - s, s * 2, s * 2);
        ctx!.strokeStyle = rgba(col, 0.85 * al);
        ctx!.lineWidth = 1.2;
        ctx!.strokeRect(n.x - s, n.y - s, s * 2, s * 2);
        if (n.heat > 0.3 && col !== BONE) { ctx!.fillStyle = rgba(col, 0.9 * n.heat); ctx!.fillRect(n.x - 2.5, n.y - 2.5, 5, 5); }
        const right = Math.cos(n.a) >= -0.1;
        ctx!.textAlign = right ? 'left' : 'right';
        const lx = n.x + (right ? s + 7 : -s - 7);
        ctx!.fillStyle = rgba(col === BONE ? [170, 165, 155] : col, al * 0.95);
        let label = n.label;
        if (n.vuln && (m === 'verify') && decided) label += n.vuln === 1 ? `  ✓ ${n.sev}` : '  ✕ discarded';
        else if (n.vuln && (m === 'exploit' || m === 'chain')) label += '  !';
        if (compact && !n.vuln) continue;
        ctx!.fillText(label, lx, n.y);
        if (n.vuln === 2 && decided) {
          const tw = ctx!.measureText(n.label).width;
          ctx!.strokeStyle = rgba([110, 106, 98], al);
          ctx!.beginPath(); ctx!.moveTo(right ? lx : lx - tw, n.y); ctx!.lineTo(right ? lx + tw : lx, n.y); ctx!.stroke();
        }
      }

      // core
      if (m !== 'report') {
        const label = targetRef.current;
        ctx!.font = `600 ${compact ? 10.5 : 12}px ${mono}`;
        const tw = ctx!.measureText(label).width;
        const bw = Math.max(compact ? 100 : 120, tw + (compact ? 22 : 36)), bh = compact ? 38 : 44;
        const hot = m === 'chain' ? 1 : 0;
        ctx!.fillStyle = 'rgba(10,10,9,0.92)';
        ctx!.fillRect(cx - bw / 2, cy - bh / 2, bw, bh);
        ctx!.strokeStyle = rgba(hot ? ROLE_RGB[2] : ROLE_RGB[1], 0.95);
        ctx!.lineWidth = 1.2;
        // bracket corners
        const c = 9, x0 = cx - bw / 2, y0 = cy - bh / 2, x1 = cx + bw / 2, y1 = cy + bh / 2;
        ctx!.beginPath();
        ctx!.moveTo(x0, y0 + c); ctx!.lineTo(x0, y0); ctx!.lineTo(x0 + c, y0);
        ctx!.moveTo(x1 - c, y0); ctx!.lineTo(x1, y0); ctx!.lineTo(x1, y0 + c);
        ctx!.moveTo(x1, y1 - c); ctx!.lineTo(x1, y1); ctx!.lineTo(x1 - c, y1);
        ctx!.moveTo(x0 + c, y1); ctx!.lineTo(x0, y1); ctx!.lineTo(x0, y1 - c);
        ctx!.stroke();
        ctx!.textAlign = 'center';
        ctx!.fillStyle = rgba(BONE, 1);
        ctx!.fillText(label, cx, cy - 5);
        ctx!.font = `500 9px ${mono}`;
        ctx!.fillStyle = rgba(hot ? ROLE_RGB[2] : ROLE_RGB[1], 0.9);
        ctx!.fillText(m === 'chain' ? 'ADMIN SESSION REACHED' : 'TARGET', cx, cy + 11);
      }
    }

    function frame(now: number) {
      const dt = Math.min(now - last, 50);
      last = now;
      step(now, dt);
      draw(now, true);
      if (running) raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduced || !visible || document.hidden) return;
      running = true; last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() { running = false; cancelAnimationFrame(raf); }

    function settle() {
      // reduced motion: simulate quietly, then draw one finished frame
      const t0 = performance.now();
      modeAt.current = t0 - 4000;
      for (let i = 0; i < 260; i++) step(t0 + i * 16, 16);
      draw(t0 + 260 * 16, false);
    }

    kick.current = () => { if (reduced) settle(); };

    layout();
    modeAt.current = performance.now();
    if (reduced) settle(); else start();

    const ro = new ResizeObserver(() => { layout(); if (reduced) settle(); });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    const onMove = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const onLeave = () => { mouse.x = -1e4; mouse.y = -1e4; };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);

    return () => {
      stop(); ro.disconnect(); io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="swarm-canvas" aria-hidden="true" />;
}
