import { useEffect, useRef, useState } from 'react';
import { portfolioData as D } from '../data/portfolioData';
import { EmailError, sendContactEmail, validate } from '../services/emailService';
import { useApp } from './ctx';
import { useClock, useMount } from './hooks';
import { PillButton, XIcon } from './ui';
import { NAV } from './Sections';

const P = D.profile;

const PILLS = [
  ['#1F1C1C', '#E8E4E0', 1, 'Manirathinam'], ['#22304a', '#E8E4E0', -1, 'Flutter development'], ['#4a3540', '#E8E4E0', 1, 'Python development'],
  ['#7a8670', '#F3EEEC', -1, 'REST APIs'], ['#a4552c', '#F3EEEC', 1, 'UI/UX design'], ['#C4B0B0', '#1A1818', -1, 'Projects'],
];
const lease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Colours stack up as the page loads, then slide apart to open the site. */
export function Loader({ onDone }) {
  const root = useRef(null);
  const num = useRef(null);
  const [out, setOut] = useState(false);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const el = root.current;
    const pills = [...el.querySelectorAll('.ld__pill')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timers = [];
    let raf = 0, ready = 0.55, t0 = null, shown = 0, dead = false, finished = false;
    document.fonts?.ready.then(() => { ready = Math.max(ready, 0.85); });
    const loaded = () => { ready = 1; };
    if (document.readyState === 'complete') loaded(); else window.addEventListener('load', loaded, { once: true });
    timers.push(setTimeout(loaded, 5000));
    const paint = (p) => {
      el.style.setProperty('--p', p.toFixed(3));
      pills.forEach((n, k) => n.classList.toggle('on', p >= k / 6 + 0.02 || p >= 1));
      if (!num.current) return;
      num.current.textContent = String(Math.round(p * 100)).padStart(3, '0');
    };
    const finish = () => {
      if (finished) return; finished = true;
      setOut(true);
      timers.push(setTimeout(onDone, 260));
      timers.push(setTimeout(() => setGone(true), 1250));
    };
    const tick = (now) => {
      if (dead) return;
      if (t0 === null) t0 = now;
      const want = Math.min(lease(Math.min(1, (now - t0) / 1600)), ready);
      shown += (want - shown) * 0.18; if (want - shown < 0.002) shown = want;
      paint(shown);
      if (shown < 1) raf = requestAnimationFrame(tick); else timers.push(setTimeout(finish, 520));
    };
    if (reduced) { paint(1); timers.push(setTimeout(finish, 500)); } else raf = requestAnimationFrame(tick);
    timers.push(setTimeout(() => { if (!dead) { paint(1); finish(); } }, 9000));
    return () => { dead = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
  }, [onDone]);
  if (gone) return null;
  return (
    <div ref={root} className={`loader ${out ? 'out' : ''}`} role="status" aria-label="Loading">
      <div className="ld__bg" />
      <div className="ld__stack">
        {PILLS.map(([c, t, d, label], k) => (
          <div key={label} className="ld__pill" style={{ '--k': k, '--c': c, '--t': t, '--dir': d }}><span>{label}</span></div>
        ))}
      </div>
      <div className="ld__hud">
        <div className="ld__top"><span><b>{P.name}</b> · Portfolio</span><span>Flutter · Python · APIs · UI/UX</span></div>
        <div className="ld__bot">
          <p className="ld__num"><small>Opening up the work</small><span ref={num}>000</span></p>
          <div className="ld__bar"><i /></div>
        </div>
      </div>
    </div>
  );
}

export function NavMenu() {
  const { menuOpen, closeMenu, go, navigate, openModal } = useApp();
  const { time, live } = useClock();
  const [mounted, on] = useMount(menuOpen, 320);
  useEffect(() => {
    if (!menuOpen) return;
    const k = (e) => e.key === 'Escape' && closeMenu();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [menuOpen, closeMenu]);
  if (!mounted) return null;
  return (
    <div className={`navm ${on ? 'on' : ''}`} role="dialog" aria-modal="true" aria-label="Menu">
      <div className="shell top">
        <span className="logo">{P.shortName}</span>
        <button className="close" onClick={closeMenu}><XIcon /> Close</button>
      </div>
      <nav className="shell"><ul>
        {NAV.map(([n, id], i) => (
          <li key={n}><button style={{ transitionDelay: on ? `${i * 45 + 80}ms` : '0ms' }}
            onClick={() => { closeMenu(); if (id === 'contact') openModal(); else if (id.startsWith('#/')) navigate(id.slice(2)); else go(id); }}>
            <i>0{i + 1}</i><span>{n}</span></button></li>
        ))}
      </ul></nav>
      <div className="shell bot">
        <span>Local time{live ? ` — ${time}` : ''}</span>
        <button onClick={() => { closeMenu(); openModal(); }}>Get in touch →</button>
      </div>
    </div>
  );
}

const EMPTY = { name: '', email: '', phone: '', company: '', message: '' };
const JOB_TYPES = ['Job opportunity', 'Internship / Interview'];
const TYPES = ['Mobile Application', 'Web Application', 'Python Project', 'API / Backend Development', ...JOB_TYPES, 'Other'];
const ROLES = ['Full-time', 'Internship', 'Contract / freelance', 'Not sure yet'];
const WHEN = ['This week', 'Next week', 'Within a month', 'Flexible'];
const BUDGETS = {
  USD: ['Under $1k', '$1k – $3k', '$3k – $7k', '$7k+', 'Not sure yet'],
  GBP: ['Under £800', '£800 – £2.4k', '£2.4k – £5.6k', '£5.6k+', 'Not sure yet'],
  INR: ['Under ₹50k', '₹50k – ₹2L', '₹2L – ₹5L', '₹5L+', 'Not sure yet'],
};
const STARTS = ['As soon as possible', 'Within a month', 'In 1–3 months', 'Just exploring'];

export function RequestModal() {
  const { modalOpen, closeModal } = useApp();
  const [mounted, on] = useMount(modalOpen, 320);
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState({});
  const [cur, setCur] = useState('USD');
  const [f, setF] = useState(EMPTY);
  const [errs, setErrs] = useState({});
  const [hp, setHp] = useState('');
  const [state, setState] = useState('idle'); // idle | sending | done
  const [fail, setFail] = useState('');
  useEffect(() => {
    if (!modalOpen) { const t = setTimeout(() => { setF(EMPTY); setErrs({}); setState('idle'); setFail(''); setStep(0); setPick({}); }, 400); return () => clearTimeout(t); }
    const k = (e) => e.key === 'Escape' && closeModal();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [modalOpen, closeModal]);
  if (!mounted) return null;

  const job = JOB_TYPES.includes(pick.type);
  const L = job ? { b: 'Role type', t: 'Preferred time to talk', d: 'Role / company details' } : { b: 'Budget', t: 'Timeline', d: 'Project description' };
  const steps = [
    { k: 'type', q: 'How can I help?', opts: TYPES },
    job ? { k: 'budget', q: 'What kind of role is it?', opts: ROLES } : { k: 'budget', q: "What's the budget?", opts: BUDGETS[cur], currency: true },
    job ? { k: 'start', q: 'When would you like to talk?', opts: WHEN } : { k: 'start', q: 'What is your expected timeline?', opts: STARTS },
  ];
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); if (errs[k]) setErrs({ ...errs, [k]: undefined }); };
  const submit = async (e) => {
    e.preventDefault();
    const found = validate(f);
    setErrs(found);
    if (Object.keys(found).length) return;
    const message = `Enquiry: ${pick.type || '-'}\n${L.b}: ${pick.budget || '-'}\n${L.t}: ${pick.start || '-'}\nCompany: ${f.company || '-'}\n\n${f.message}`;
    setState('sending'); setFail('');
    try {
      await sendContactEmail({ name: f.name, email: f.email, message, subject: '', company: hp,
        details: { description: f.message, type: pick.type, budget: pick.budget, timeline: pick.start, company: f.company,
          budgetLabel: L.b, timelineLabel: L.t, descLabel: L.d, job } });
      setState('done');
    } catch (err) {
      if (err instanceof EmailError && err.code === 'not-configured') {
        window.location.href = `mailto:${P.email}?subject=${encodeURIComponent(`Portfolio enquiry from ${f.name}`)}&body=${encodeURIComponent(`Name: ${f.name}\nEmail: ${f.email}\n${message}`)}`;
        setState('idle');
      } else { setState('idle'); setFail(err.message || 'Something went wrong. Please try again.'); }
    }
  };
  const field = (k, label, props, Tag = 'input') => (
    <label>{label}<Tag name={k} value={f[k]} onChange={set(k)} {...props} />{errs[k] && <div className="err">{errs[k]}</div>}</label>
  );
  const cs = steps[step];
  return (
    <div className={`modal ${on ? 'on' : ''}`} role="dialog" aria-modal="true" onClick={closeModal}>
      <div className="panel" onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={closeModal} aria-label="Close"><XIcon /></button>
        {state === 'done' ? (
          <div className="ok">
            <h2>Almost there — thanks for asking</h2>
            <p>Your message is in. I'll get back to you soon.</p>
            <PillButton onClick={closeModal}>Close</PillButton>
          </div>
        ) : (
          <>
            <div className="hd"><span className="eyebrow">Get in touch</span><h2>Project, role or interview — let's talk.</h2></div>
            <div className="wz-bar">{[0, 1, 2, 3, 4].map((i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
            <div className="wz-step">{step + 1} of 5</div>
            {step < 3 ? (
              <div>
                <div className="wz-q">{cs.q}</div>
                {cs.currency && <div className="cur">{Object.keys(BUDGETS).map((c) => <button key={c} className={c === cur ? 'on' : ''} onClick={() => { setCur(c); setPick({ ...pick, budget: undefined }); }}>{c}</button>)}</div>}
                <div className="wz-opts">
                  {cs.opts.map((o) => (
                    <button key={o} className={pick[cs.k] === o ? 'on' : ''} onClick={() => { setPick(cs.k === 'type' ? { type: o } : { ...pick, [cs.k]: o }); setTimeout(() => setStep((n) => n + 1), 180); }}>{o}</button>
                  ))}
                </div>
                <div className="wz-nav">
                  {step > 0 ? <button className="wz-back" onClick={() => setStep(step - 1)}>← Back</button> : <span />}
                  <button className="wz-back" onClick={() => setStep(step + 1)}>Skip →</button>
                </div>
              </div>
            ) : step === 3 ? (
              <div>
                <div className="wz-q">{job ? 'Tell me about the role.' : 'Tell me about the project.'}</div>
                <label>{L.d}<textarea name="message" rows={5} value={f.message} onChange={set('message')} placeholder={job ? 'Company, role, and what you would like to discuss or schedule.' : 'What are you building, and what should it do?'} />{errs.message && <div className="err">{errs.message}</div>}</label>
                <div className="wz-nav">
                  <button type="button" className="wz-back" onClick={() => setStep(2)}>← Back</button>
                  <PillButton arrow="right" onClick={() => { if (f.message.trim().length < 10) setErrs({ ...errs, message: 'Please describe the project in at least 10 characters.' }); else { setErrs({}); setStep(4); } }}>Next</PillButton>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <div className="wz-q">How can I reach you?</div>
                <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} />
                {field('name', 'Name', { type: 'text', placeholder: 'Your name', autoComplete: 'name' })}
                {field('email', 'Email', { type: 'email', placeholder: 'you@company.com', autoComplete: 'email' })}
                {field('company', 'Company or website (optional)', { type: 'text', placeholder: 'Acme / acme.com' })}
                {fail && <div className="err">{fail}</div>}
                <div className="wz-nav">
                  <button type="button" className="wz-back" onClick={() => setStep(3)}>← Back</button>
                  <PillButton arrow="up-right" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send request'}</PillButton>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
