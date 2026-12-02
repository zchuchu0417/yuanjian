function Yj1InkTreeSvg() {
  return (
    <svg className="yj1-tree-ink" viewBox="0 0 390 210" width="390" height="210" aria-hidden="true">
      <ellipse cx="70" cy="90" rx="110" ry="58" fill="#2A2722" opacity="0.08" />
      <ellipse cx="310" cy="46" rx="96" ry="48" fill="#2A2722" opacity="0.07" />
      <ellipse cx="200" cy="28" rx="80" ry="36" fill="#2A2722" opacity="0.05" />
      <path d="M208 210
        C200 168 218 146 204 114
        C194 88 210 70 198 40
        C188 22 196 10 190 4
        C216 18 228 70 230 120
        C232 158 222 188 214 210 Z" fill="#1C1A16" />
      <path d="M204 142 C150 140 96 132 58 118" fill="none" stroke="#1C1A16" strokeWidth="4.4" strokeLinecap="round" />
      <path d="M200 112 C148 96 112 70 72 52" fill="none" stroke="#1C1A16" strokeWidth="3.3" strokeLinecap="round" />
      <path d="M198 78 C186 48 174 24 166 6" fill="none" stroke="#1C1A16" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M202 98 C248 76 286 46 320 28" fill="none" stroke="#1C1A16" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M206 128 C258 118 310 108 356 96" fill="none" stroke="#1C1A16" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M202 88 C230 80 258 66 284 50" fill="none" stroke="#1C1A16" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M114 86 C96 80 80 84 66 98" fill="none" stroke="#1C1A16" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M268 58 C286 50 304 54 322 66" fill="none" stroke="#1C1A16" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M198 54 C188 40 196 24 214 14" fill="none" stroke="#1C1A16" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M86 64 C74 60 62 64 52 76" fill="none" stroke="#1C1A16" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="58" cy="118" r="1.8" fill="#1C1A16" />
      <circle cx="72" cy="52" r="1.6" fill="#1C1A16" />
      <circle cx="320" cy="28" r="1.6" fill="#1C1A16" />
      <circle cx="356" cy="96" r="1.8" fill="#1C1A16" />
    </svg>
  );
}

const YJ1_HOOKS = [
  { left: 42, top: 112, rotate: -11 },
  { left: 78, top: 46, rotate: 7 },
  { left: 162, top: 14, rotate: -4 },
  { left: 250, top: 34, rotate: 10 },
  { left: 318, top: 88, rotate: -7 },
];

function Yj1HangSlip({ hook, text, sub, onClick, kind, empty, decorative }) {
  const cls = 'yj1-hang' + (kind ? ' is-' + kind : '') + (empty ? ' is-empty' : '');
  const style = { left: hook.left, top: hook.top, transform: 'rotate(' + hook.rotate + 'deg)' };
  const inner = (
    <>
      <span className="yj1-hang-string" />
      <span className="yj1-hang-paper">
        <b>{text}</b>
        {sub ? <i>{sub}</i> : null}
      </span>
    </>
  );
  if (decorative) return <span className={cls} style={style} aria-hidden="true">{inner}</span>;
  return (
    <button type="button" className={cls} style={style} onClick={onClick}>
      {inner}
    </button>
  );
}

const YJ1_ORNAMENTS = [
  { hook: YJ1_HOOKS[1], kind: 'help', text: '愿' },
  { hook: YJ1_HOOKS[2], kind: 'voice', text: '言' },
  { hook: YJ1_HOOKS[3], kind: 'help', text: '安' },
  { hook: YJ1_HOOKS[4], kind: 'voice', text: '心' },
];

function Yj1WishTree({ posts, onOpen, onWrite, compact }) {
  const shown = (posts || []).slice(0, 4);
  const showOrnaments = compact && shown.length === 0 && !onWrite;
  return (
    <div className={'yj1-tree' + (compact ? ' is-compact' : '')}>
      <Yj1InkTreeSvg />
      {shown.map((p, i) => (
        <Yj1HangSlip
          key={p.id}
          hook={YJ1_HOOKS[i]}
          kind={p.type === '求助' ? 'help' : 'voice'}
          text={p.title.slice(0, 4)}
          sub={p.type}
          onClick={() => onOpen && onOpen(p.id)}
        />
      ))}
      {onWrite && (
        <Yj1HangSlip
          hook={YJ1_HOOKS[YJ1_HOOKS.length - 1]}
          kind="write"
          text="写一帖"
          onClick={onWrite}
        />
      )}
      {showOrnaments && YJ1_ORNAMENTS.map((o, i) => (
        <Yj1HangSlip key={'orn-' + i} hook={o.hook} kind={o.kind} text={o.text} decorative />
      ))}
    </div>
  );
}

function Yj1VoiceQuota({ n, cap }) {
  const c = cap || 10;
  const left = typeof n === 'number' ? n : 0;
  return (
    <div className="yj1-quota" aria-label={'发声额 ' + left + ' / ' + c}>
      <div className="yj1-quota-row">
        {Array.from({ length: c }).map((_, i) => (
          <span key={i} className={'yj1-quota-slip' + (i < left ? ' is-left' : ' is-used')} />
        ))}
      </div>
      <p className="yj1-quota-lab">公开求助还剩 {left} 次</p>
    </div>
  );
}

function Yj1EmptyTree({ text }) {
  return (
    <div className="yj1-empty-tree">
      <svg viewBox="0 0 220 120" width="180" height="98" aria-hidden="true">
        <path d="M112 118 C108 88 118 66 110 40 C106 24 114 16 108 6" fill="none" stroke="#1C1A16" strokeWidth="4" strokeLinecap="round" />
        <path d="M110 52 C80 48 54 44 28 40" fill="none" stroke="#1C1A16" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M111 36 C140 30 168 22 196 18" fill="none" stroke="#1C1A16" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="50" y1="42" x2="50" y2="58" stroke="#1C1A16" strokeWidth="0.8" />
        <rect x="44" y="58" width="12" height="22" fill="#C44738" />
        <line x1="168" y1="24" x2="168" y2="42" stroke="#1C1A16" strokeWidth="0.8" />
        <rect x="162" y="42" width="12" height="22" fill="#C44738" />
      </svg>
      <p>{text}</p>
    </div>
  );
}
