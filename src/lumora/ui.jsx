import { createElement } from 'react';
import { useInView } from './hooks';
import { useApp } from './ctx';

const I = (children, props = {}) => (p) => (
  <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props} {...p}>{children}</svg>
);
export const ArrowRight = I(<path d="M5 12h14M13 6l6 6-6 6" />);
export const ArrowUpRight = I(<path d="M7 17 17 7M8 7h9v9" />);
export const Globe = I(<><circle cx="12" cy="12" r="9.25" /><path d="M12 2.75c2.6 2.3 4 5.8 4 9.25s-1.4 6.95-4 9.25c-2.6-2.3-4-5.8-4-9.25s1.4-6.95 4-9.25zM2.75 12h18.5" /></>, { strokeWidth: 1.4 });
export const XIcon = I(<path d="M4 4l16 16M20 4 4 20" />);
export const CircleDot = I(<><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3.2" fill="currentColor" /></>, { strokeWidth: 1.6 });
export const MenuIcon = I(<path d="M4 6h16M4 12h16M4 18h16" />);

/** Fade/slide reveal. Plays once when in view (and the intro loader is done). */
export function Reveal({ as = 'div', y = 16, s = 1, delay = 0, className = '', style, children, ...rest }) {
  const { ready } = useApp();
  const [ref, inn] = useInView(ready);
  return createElement(as, {
    ref, className: `rv ${inn ? 'in' : ''} ${className}`,
    style: { '--y': `${y}px`, '--s': s, '--d': `${delay}ms`, ...style }, ...rest,
  }, children);
}

/** Line-clip reveal. Pass `lines` for explicit lines, or `text` to reveal word by word. */
export function Lines({ as = 'h2', lines, text, delay = 0, stagger = 0, className = '', style }) {
  const { ready } = useApp();
  const [ref, inn] = useInView(ready);
  const items = lines || text.split(' ');
  const gap = lines ? stagger : 40;
  return createElement(as, { ref, className: `${inn ? 'in' : ''} ${className}`, style }, lines
    ? items.map((l, i) => <span className="ln" key={i}><span style={{ '--d': `${delay + i * gap}ms` }}>{l}</span></span>)
    : items.map((w, i) => (<span key={i}><span className="wd"><span style={{ '--d': `${delay + i * gap}ms` }}>{w}</span></span>{i < items.length - 1 ? ' ' : ''}</span>)));
}

/** Per-word fade-up (About statement). `parts` = [{t, muted}] */
export function Words({ parts, className = '' }) {
  const { ready } = useApp();
  const [ref, inn] = useInView(ready);
  let n = 0;
  return (
    <h2 ref={ref} className={`${inn ? 'in' : ''} ${className}`}>
      {parts.map((p, pi) => (
        <span key={pi} className={p.muted ? 'm' : undefined}>
          {p.t.trim().split(' ').map((w) => (
            <span key={n} className="ww" style={{ '--d': `${n++ * 35}ms` }}>{w}&nbsp;</span>
          ))}
        </span>
      ))}
    </h2>
  );
}

export function Eyebrow({ children, tone = 'dark', box }) {
  return <span className={`eyebrow ${tone === 'light' ? 'light' : ''} ${box ? 'box' : ''}`}>{children}</span>;
}

export function PillButton({ children, variant = 'dark', arrow, onClick, href, ...rest }) {
  const Icon = arrow === 'up-right' ? ArrowUpRight : ArrowRight;
  const cls = `pill ${variant} ${arrow === 'up-right' ? 'ur' : 'right'}`;
  const inner = (
    <span className={`pill-in ${arrow ? 'arrow' : ''}`}>
      {children}
      {arrow && <span className="bdg"><Icon /></span>}
    </span>
  );
  return href
    ? <a className={cls} href={href} onClick={onClick} {...rest}>{inner}</a>
    : <button type={rest.type || 'button'} className={cls} onClick={onClick} {...rest}>{inner}</button>;
}

export const AnimLink = ({ href, children, onClick, ...r }) => (
  <a className="al" href={href} onClick={onClick} {...r}><span>{children}</span></a>
);
