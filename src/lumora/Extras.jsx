import { useEffect, useRef, useState } from 'react';
import { FileCode, FolderOpen, PenTool, Smartphone } from 'lucide-react';
import { portfolioData as D } from '../data/portfolioData';
import { useApp } from './ctx';
import { Eyebrow, Reveal, XIcon } from './ui';
import { useMount } from './hooks';

const P = D.profile;

/** Ability bars come from `abilities` in portfolioData.js (editable 0–100 values). */
const ABILITIES = D.abilities;

export function AbilityCard() {
  const { abilityOpen, closeAbility } = useApp();
  const [mounted, on] = useMount(abilityOpen, 320);
  const [t, setT] = useState({ x: 0, y: 0, mx: 50, my: 50, live: false });
  const [flip, setFlip] = useState(false);
  useEffect(() => {
    if (!abilityOpen) return undefined;
    setFlip(false); // eslint-disable-line react-hooks/set-state-in-effect
    const k = (e) => e.key === 'Escape' && closeAbility();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [abilityOpen, closeAbility]);
  const moved = useRef(false);
  const down = useRef(null);
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    if (down.current && Math.hypot(e.clientX - down.current.x, e.clientY - down.current.y) > 6) moved.current = true;
    setT({ x: -py * 16, y: px * 20, mx: (px + 0.5) * 100, my: (py + 0.5) * 100, live: true });
  };
  const rot = `rotateX(${t.x}deg) rotateY(${t.y + (flip ? 180 : 0)}deg)`;
  const avg = Math.round(ABILITIES.reduce((n, a) => n + a.value, 0) / ABILITIES.length);
  const top = [...ABILITIES].sort((a, b) => b.value - a.value)[0];
  const tier = (v) => (v >= 85 ? 'Expert' : v >= 75 ? 'Strong' : v >= 60 ? 'Solid' : 'Learning');
  if (!mounted) return null;
  return (
    <div className={`modal acm ${on ? 'on' : ''}`} role="dialog" aria-modal="true" aria-label="Ability card" onClick={closeAbility}>
      <button className="x acx" onClick={closeAbility} aria-label="Close"><XIcon /></button>
      <div className="acw" onClick={(e) => e.stopPropagation()}>
        <div>
          <div className="ac-scene" onPointerMove={onMove} onPointerLeave={() => { setT({ x: 0, y: 0, mx: 50, my: 50, live: false }); down.current = null; }}
            onPointerDown={(e) => { down.current = { x: e.clientX, y: e.clientY }; moved.current = false; }}
            onPointerUp={() => { if (!moved.current) setFlip((f) => !f); down.current = null; }}
            role="button" tabIndex={0} aria-label="Ability card, activate to flip"
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setFlip((f) => !f))}>
            <div className="ac-card" style={{ '--mx': `${t.mx}%`, '--my': `${t.my}%`, transform: rot, transition: t.live ? 'transform .12s ease-out' : 'transform .7s cubic-bezier(.16,1,.3,1)' }}>
              <div className="ac-face ac-front">
                <span className="ac-grid" aria-hidden="true" /><span className="ac-sheen" aria-hidden="true" />
                <div className="ac-top"><span></span><small>Ability card · No. 01</small></div>
                <img src="/manirathinam-transparent.png" alt={P.name} />
                <div className="ac-bot"><b>{P.name}</b><span>{P.primaryRole}</span>
                  <div className="ac-chips">{ABILITIES.slice(0, 3).map((a) => <em key={a.label}>{a.label}</em>)}</div></div>
              </div>
              <div className="ac-face ac-back">
                <span className="ac-sheen" aria-hidden="true" />
                <div className="ac-top"><span></span><small>Abilities</small></div>
                <div className="ac-score"><strong>{avg}</strong><span>Overall<br />rating</span><em>Top: {top.label}</em></div>
                <ul>
                  {ABILITIES.map((a, n) => (
                    <li key={a.label}>
                      <div><span>{a.label}</span><small>{tier(a.value)}</small><b>{a.value}</b></div>
                      <i><u style={{ width: flip ? `${a.value}%` : 0, transitionDelay: flip ? `${350 + n * 90}ms` : '0ms' }} /></i>
                    </li>
                  ))}
                </ul>
                <small className="ac-note">Self-assessed · always learning</small>
              </div>
            </div>
          </div>
        </div>
        <p className="ac-hint">Tilt or drag · tap to flip · Esc to close</p>
      </div>
    </div>
  );
}

const grp = (name) => D.skills.find((g) => g.category === name).skills.length;
const DOORS = [
  { c: '#22304a', t: 'Flutter Developer', to: 'flutter', Icon: Smartphone, n: () => grp('Mobile Development') + grp('API & Backend Integration'), u: 'skills',
    sub: 'Cross-platform apps, API-ready', pts: ['Flutter & Dart', 'Reusable widgets, responsive layouts', 'REST APIs & JSON handling', 'Firebase & Postman testing', 'Login, OTP & form validation'] },
  { c: '#4a3540', t: 'Python Developer', to: 'python', Icon: FileCode, n: () => grp('Python Development'), u: 'skills',
    sub: 'Apps and tools in Python', pts: ['Python applications', 'Streamlit interfaces', 'SQLite storage', 'Tesseract OCR', 'Multi-agent architecture'] },
  { c: '#a4552c', t: 'UI/UX Designer', to: 'ui', Icon: PenTool, n: () => 3, u: 'focus areas',
    sub: 'From Figma to clean screens', pts: ['Figma designs to responsive screens', 'Reusable UI components', 'Consistent, mobile-friendly layouts', 'Clear loading & error states'] },
  { c: '#262523', t: 'Projects', to: 'projects', Icon: FolderOpen, n: () => D.projects.length + D.extraProjects.length, u: 'projects',
    sub: 'Selected apps & experiments', pts: [...D.projects, ...D.extraProjects].map((p) => p.title) },
];
const DOOR_DK = { '#22304a': '#1c2840', '#4a3540': '#3f2d37', '#7a8670': '#66705d', '#a4552c': '#8c4826', '#262523': '#1c1b1a' };
export function Doors() {
  const { navigate, lastDoor, setLastDoor } = useApp();
  const [going, setGoing] = useState(() => lastDoor());
  const [hov, setHov] = useState(-1);
  useEffect(() => {
    // coming back out of a door: it starts open, then swings shut
    if (lastDoor() < 0) return undefined;
    const t = setTimeout(() => { setGoing(-1); setLastDoor(-1); }, 1000);
    return () => clearTimeout(t);
  }, [lastDoor, setLastDoor]);
  const wall = useRef(null);
  const drag = useRef({ on: false, x: 0, left: 0, moved: false });
  const down = (e) => { if (e.pointerType === 'touch') return; drag.current = { on: true, x: e.clientX, left: wall.current.scrollLeft, moved: false }; };
  const move = (e) => {
    const d = drag.current; if (!d.on) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 6) d.moved = true;
    wall.current.scrollLeft = d.left - dx;
  };
  const up = () => { drag.current.on = false; };
  const open = (n, to) => {
    if (drag.current.moved) { drag.current.moved = false; return; }
    setGoing(n); setLastDoor(n);
    setTimeout(() => { navigate(to); setTimeout(() => setGoing(-1), 700); }, 600);
  };
  return (
    <section id="doors" className="dsec">
      <div className="dwall">
        <Reveal><Eyebrow>My work</Eyebrow></Reveal>
        <h2 className="dpaint">My work, one door per skill</h2>
        <Reveal as="p" className="dsub" y={12} delay={150}>Magic happens behind the doors.</Reveal>
        <ul className={`drow ${hov >= 0 ? 'focus' : ''}`} ref={wall} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up}>
          {DOORS.map((d, n) => (
            <li key={d.t} className={`unit ${going === n ? 'go' : ''} ${hov === n ? 'hov' : ''}`} style={{ '--door': d.c, '--door-dk': DOOR_DK[d.c] }}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHov(n)} onPointerLeave={() => setHov(-1)} onFocus={() => setHov(n)} onBlur={() => setHov(-1)}>
              <button className="doorway" aria-label={`Open the ${d.t} door`} onClick={() => open(n, d.to)}>
                <span className="casing" />
                <span className="opening">
                  <span className="room"><d.Icon /><b>{d.t}</b><small>{d.n()} {d.u}</small></span>
                  <span className="door">
                    <span className="door__flute" />
                    <span className="plate">{d.t}</span>
                    <span className="handle"><span className="handle__lever" /><span className="handle__lock" /></span>
                    <span className="door__shade" />
                  </span>
                  <span className="sill" />
                </span>
              </button>
            </li>
          ))}
          {DOORS.map((d, n) => (
            <li key={`i${n}`} className={`dinfo ${hov === n ? 'on' : ''}`} style={{ '--k': n < 2 ? n + 1 : n - 1 }} aria-hidden="true">
              <h3>{d.t}</h3><p>{d.sub}</p>
              <ul>{d.pts.map((t) => <li key={t}>{t}</li>)}</ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
