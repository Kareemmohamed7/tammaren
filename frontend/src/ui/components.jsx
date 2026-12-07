import { useEffect, useRef, useState } from 'react';
import { I } from './icons.jsx';
import { navigate } from '../core/router.js';

export const Btn = ({ children, kind = 'soft', size, onClick, disabled, type = 'button', icon }) => (
  <button type={type} disabled={disabled} onClick={onClick}
    className={'btn ' + kind + (size ? ' ' + size : '')}>
    {icon ? icon : null}{children}
  </button>
);

export const Card = ({ children, className = '', ...rest }) => (
  <div className={'card ' + className} {...rest}>{children}</div>
);

export const CardHead = ({ title, more, onMore, children }) => (
  <div className="card-h">
    <h3>{title}</h3>
    {children}
    {more ? <a className="more" onClick={onMore} style={{ cursor: 'pointer' }}>{more}</a> : null}
  </div>
);

export const Stat = ({ k, v, sub, tone }) => (
  <div className="card tight stat">
    <span className="k">{k}</span>
    <span className={'v' + (tone ? ' tag ' + tone : '')} style={tone ? { fontSize: 14, alignSelf: 'flex-start', marginTop: 4 } : null}>{v}</span>
    {sub ? <span className="small muted">{sub}</span> : null}
  </div>
);

export const Chip = ({ children, on, onClick, small }) => (
  <button className={'chip' + (on ? ' on' : '') + (small ? ' sm' : '')} onClick={onClick} type="button">{children}</button>
);

export const Tag = ({ children, tone }) => <span className={'tag' + (tone ? ' ' + tone : '')}>{children}</span>;

export const Field = ({ label, hint, children }) => (
  <label className="field">
    {label ? <span>{label}</span> : null}
    {children}
    {hint ? <span className="small muted">{hint}</span> : null}
  </label>
);

export const Toast = ({ text }) => (text ? <div className="toast">{text}</div> : null);

export const useToast = () => {
  const [text, setText] = useState('');
  const timer = useRef(null);
  const show = (t) => {
    setText(t);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setText(''), 2600);
  };
  return { text, show };
};

export function VideoPlayer({ src, poster, title, embed }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [err, setErr] = useState('');
  const [ready, setReady] = useState(false);

  if (embed) {
    return (
      <div className="vplayer">
        <iframe
          src={embed + '?rel=0&modestbranding=1'}
          title={title || 'فيديو توضيحي'}
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
        />
        <span className="badge-live">فيديو توضيحي</span>
      </div>
    );
  }

  const play = async () => {
    const v = ref.current;
    if (!v) return;
    try {
      await v.play();
      setPlaying(true);
    } catch (e) {
      setErr('المتصفح منع التشغيل التلقائي — دوس على زر التشغيل في الفيديو.');
    }
  };

  return (
    <div className="vplayer">
      <video
        ref={ref}
        src={src}
        poster={poster}
        playsInline
        controls={playing}
        preload="metadata"
        onCanPlay={() => setReady(true)}
        onError={() => setErr('الفيديو مش راضي يتحمل — جرّب تحديث الصفحة.')}
        onEnded={() => setPlaying(false)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />
      {!playing ? (
        <button className="play" onClick={play} aria-label={'تشغيل فيديو ' + (title || '')}>
          <span><I.play size={26} /></span>
        </button>
      ) : null}
      <span className="badge-live">{ready ? 'فيديو توضيحي' : 'جاري التحميل...'}</span>
      {err ? <span className="err-video">{err}</span> : null}
    </div>
  );
}

export function Modal({ title, children, onClose, footer }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose && onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-bg" onClick={(e) => { if (e.target === e.currentTarget) onClose && onClose(); }}>
      <div className="modal">
        <div className="row between" style={{ marginBottom: 14 }}>
          <h3 style={{ fontSize: 17 }}>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="إغلاق">✕</button>
        </div>
        {children}
        {footer ? <div className="row mt" style={{ justifyContent: 'flex-end' }}>{footer}</div> : null}
      </div>
    </div>
  );
}

export function Bar({ value, tone }) {
  return <div className={'bar' + (tone ? ' ' + tone : '')}><i style={{ width: Math.min(100, Math.max(0, value)) + '%' }} /></div>;
}

export function Chart({ data, format = (n) => n }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="chart">
      {data.map((d) => (
        <div className="col" key={d.label} title={format(d.value)}>
          <b style={{ color: 'var(--text)', fontSize: 11 }}>{format(d.value)}</b>
          <i style={{ height: Math.max(4, (d.value / max) * 120) + 'px' }} />
          <b>{d.label}</b>
        </div>
      ))}
    </div>
  );
}

export function Empty({ text, action }) {
  return (
    <div className="card" style={{ textAlign: 'center', padding: 34 }}>
      <div style={{ color: 'var(--muted)', marginBottom: 12 }}>{text}</div>
      {action}
    </div>
  );
}

export function Loader({ lines = 3 }) {
  return (
    <div className="stack">
      {Array.from({ length: lines }).map((_, i) => <div className="skeleton" key={i} style={{ width: 60 + (i * 12) + '%' }} />)}
    </div>
  );
}

export const Link = ({ to, params, children, className }) => (
  <a className={className} onClick={(e) => { e.preventDefault(); navigate(to, params); }} href={'#/' + to}>{children}</a>
);
