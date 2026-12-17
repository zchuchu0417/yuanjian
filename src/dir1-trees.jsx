const YJ1_CRISIS = '若你正处于危险，或想伤害自己，请立即联系当地紧急救助。';
const YJ1_ISLANDS = [
  { id: '奇遇', label: '奇遇树', sub: '懒得选？逛逛奇遇树', x: 531 / 2, y: 764 / 2 },
  { id: '经验求助', label: '经验求助', x: 173 / 2, y: 1035 / 2 },
  { id: '职业求职', label: '职业求职', x: 542 / 2, y: 1230 / 2 },
  { id: '本地小忙', label: '本地小忙', x: 206 / 2, y: 1490 / 2 },
  { id: '情绪陪伴', label: '情绪陪伴', x: 509 / 2, y: 2020 / 2 },
  { id: '技能交换', label: '技能交换', x: 228 / 2, y: 2340 / 2 },
  { id: '找搭子', label: '找搭子', x: 509 / 2, y: 2670 / 2 },
];
const YJ1_DOMAIN_HOOKS = [
  { x: 64, y: 248, len: 20, rot: -11, depth: 'near' },
  { x: 248, y: 176, len: 28, rot: -9, depth: 'far' },
  { x: 148, y: 252, len: 18, rot: 6, depth: 'mid' },
  { x: 208, y: 300, len: 16, rot: -12, depth: 'near' },
  { x: 300, y: 168, len: 18, rot: -6, depth: 'far' },
  { x: 186, y: 196, len: 12, rot: 5, depth: 'mid' },
];
const YJ1_WRITE_HOOK = { x: 318, y: 258, len: 24, rot: -4, depth: 'mid' };
const YJ1_ADVENTURE_WRITE = { x: 36, y: 348, len: 16, rot: 8, depth: 'near' };
const YJ1_ADVENTURE_HOOKS = [
  { x: 64, y: 248, len: 20, rot: -11, depth: 'near' },
  { x: 248, y: 176, len: 28, rot: -9, depth: 'far' },
  { x: 148, y: 252, len: 18, rot: 6, depth: 'mid' },
  { x: 208, y: 250, len: 16, rot: -12, depth: 'near' },
  { x: 122, y: 208, len: 18, rot: 8, depth: 'mid' },
  { x: 338, y: 258, len: 22, rot: -4, depth: 'mid' },
  { x: 188, y: 168, len: 26, rot: -8, depth: 'far' },
  { x: 158, y: 152, len: 24, rot: 5, depth: 'far' },
  { x: 296, y: 222, len: 18, rot: 7, depth: 'mid' },
];
const YJ1_DEPTH = { near: [14, 28], mid: [9, 18], far: [5, 8] };
const YJ1_SEEN_KEY = 'yuanjian-adventure-seen';
const YJ1_ROUND = 6;

function yj1SeenMap() {
  try {
    const raw = JSON.parse(localStorage.getItem(YJ1_SEEN_KEY) || '{}');
    return raw && typeof raw === 'object' ? raw : {};
  } catch (e) {
    return {};
  }
}

function yj1WriteSeen(seen) {
  try { localStorage.setItem(YJ1_SEEN_KEY, JSON.stringify(seen)); } catch (e) {}
}

function yj1AdventureRound(posts, tag) {
  const pool = publicPosts({ posts: posts }).filter((p) => !tag || p.domain === tag);
  if (!pool.length) return [];
  const seen = yj1SeenMap();
  let fresh = pool.filter((p) => !seen[p.id]);
  if (!fresh.length) {
    pool.forEach((p) => { delete seen[p.id]; });
    fresh = pool.slice();
  }
  let picked = scatterNotes(interleaveAdventure(fresh)).slice(0, YJ1_ROUND);
  if (picked.length < YJ1_ROUND) {
    const have = {};
    picked.forEach((p) => { have[p.id] = 1; });
    const more = scatterNotes(pool.filter((p) => !have[p.id]));
    picked = picked.concat(more).slice(0, YJ1_ROUND);
  }
  const now = Date.now();
  picked.forEach((p) => { seen[p.id] = now; });
  yj1WriteSeen(seen);
  return picked;
}

function yj1Summary(text) {
  const s = text || '';
  return s.length > 42 ? s.slice(0, 42) + '…' : s;
}

function Yj1Crisis() {
  return <p className="yj1-crisis">{YJ1_CRISIS}</p>;
}

function yj1AskState(post) {
  if (!post || NOTE_TYPES.indexOf(yj1KindOf(post)) < 0) return '';
  if ((post.recognized || []).length > 0) return 'done';
  if ((post.replies || []).length > 0) return 'half';
  return 'empty';
}

function Yj1AskDot({ state, card }) {
  if (!state) return null;
  const fill = state === 'done' ? '#6E1F18' : '#FBF6EE';
  return (
    <svg className={'yj1-ask-dot' + (card ? ' is-card' : '') + ' is-' + state} viewBox="0 0 8 8" aria-hidden="true">
      {state === 'half'
        ? <path d="M4 0.7 A3.3 3.3 0 0 0 4 7.3 Z" fill="#FBF6EE" />
        : <circle cx="4" cy="4" r="3.2" fill={fill} />}
      <circle cx="4" cy="4" r="3.45" fill="none" stroke="#5C1812" strokeWidth="0.7" />
      <circle cx="4" cy="4" r="2.65" fill="none" stroke="#FBF6EE" strokeWidth="0.45" />
      {state === 'half' ? <line x1="4" y1="0.75" x2="4" y2="7.25" stroke="#5C1812" strokeWidth="0.45" /> : null}
    </svg>
  );
}

function Yj1Slip({ hook, title, write, shift, lift, onClick, ask }) {
  const motion = 'translate(-50%, 0) rotate(' + hook.rot + 'deg) translate(' + shift + 'px, ' + (-lift) + 'px)';
  return (
    <button type="button" className={'yj1-slip' + (write ? ' is-write' : '') + ' is-' + hook.depth} style={{ left: hook.x, top: hook.y, transform: motion }} onClick={onClick}>
      <span className="yj1-slip-string" style={{ height: hook.len }} />
      <span className="yj1-slip-paper">
        <Yj1AskDot state={ask} />
        {title}
      </span>
    </button>
  );
}

function Yj1MoonTree({ adventure, posts, onOpen, onWrite }) {
  const hooks = adventure ? YJ1_ADVENTURE_HOOKS : YJ1_DOMAIN_HOOKS;
  const [drag, setDrag] = React.useState(0);
  const [live, setLive] = React.useState(false);
  const origin = React.useRef(0);
  const dragging = React.useRef(false);
  const shown = (posts || []).slice(0, hooks.length);
  const progress = Math.max(-1, Math.min(1, drag));
  const abs = Math.abs(progress);
  const sign = progress < 0 ? -1 : 1;
  const begin = (x) => { dragging.current = true; origin.current = x; setLive(true); };
  const move = (x) => {
    if (!dragging.current) return;
    setDrag(Math.max(-1, Math.min(1, (x - origin.current) / 140)));
  };
  const end = () => { dragging.current = false; setLive(false); setDrag(0); };
  return (
    <div
      className={'yj1-moon-stage' + (live ? ' is-live' : '')}
      onMouseDown={(e) => begin(e.clientX)}
      onMouseMove={(e) => move(e.clientX)}
      onMouseUp={end}
      onMouseLeave={end}
      onTouchStart={(e) => begin(e.touches[0].clientX)}
      onTouchMove={(e) => move(e.touches[0].clientX)}
      onTouchEnd={end}
    >
      <img className="yj1-moon-bg" alt="" src={adventure ? 'art/tree-adventure-art.png' : 'art/tree-domain-art.png'} style={{ opacity: 1 - abs * 0.85 }} />
      <img className="yj1-moon-bg is-yaw" alt="" src={adventure ? 'art/tree-adventure-art.png' : 'art/tree-domain-yaw-art.png'} style={{ opacity: abs, transform: sign < 0 ? 'scaleX(-1)' : 'none' }} />
      {shown.map((p, i) => {
        const hook = hooks[i];
        const pair = YJ1_DEPTH[hook.depth];
        return (
          <Yj1Slip
            key={p.id}
            hook={hook}
            title={p.title}
            ask={yj1AskState(p)}
            shift={sign * pair[0] * abs}
            lift={pair[1] * abs}
            onClick={() => onOpen && onOpen(p.id)}
          />
        );
      })}
      {onWrite && (
        <Yj1Slip
          hook={adventure ? YJ1_ADVENTURE_WRITE : YJ1_WRITE_HOOK}
          title="写一帖"
          write
          shift={sign * YJ1_DEPTH.mid[0] * abs}
          lift={YJ1_DEPTH.mid[1] * abs}
          onClick={onWrite}
        />
      )}
    </div>
  );
}

function Yj1NoteCard({ state, post, onOpen, fromLabel, onFrom }) {
  const u = post.anonymous ? null : state.users[post.author];
  return (
    <article className={'yj1-note-card is-' + yj1Tone(post)} onClick={() => onOpen(post.id)}>
      <Yj1AskDot state={yj1AskState(post)} card />
      <header className="yj1-post-hd">
        <span className="yj1-label">{yj1KindOf(post)}</span>
        {yj1Caught(post) && <span className="yj1-label">已接住</span>}
        <span className="yj1-type">{post.domain}</span>
        <span className="yj1-time">{(post.replies || []).length} 回复 · {(post.recognized || []).length} 帮到我了</span>
      </header>
      <h2 className="yj1-title">{post.title}</h2>
      <p className="yj1-note-sum">{yj1Summary(post.body)}</p>
      <div className="yj1-by">
        <span className="yj1-by-name">{post.anonymous ? '匿名' : (u ? u.name : '')}</span>
        {fromLabel && (
          <button type="button" className="yj1-from" onClick={(e) => { e.stopPropagation(); onFrom && onFrom(yj1SceneOf(post)); }}>{fromLabel}</button>
        )}
      </div>
    </article>
  );
}

function Yj1Home({ onAdventure, onDomain }) {
  return (
    <div className="yj1-col yj1-night-page">
      <div className="yj1-scroll yj1-island-scroll">
        <div className="yj1-island-world">
          <img src="art/tree-home-islands-c-art.png" alt="" />
          <div className="yj1-island-copy">
            <p>刚好你求助，<br />刚好我能帮</p>
            <h1><span>让每份求助都有回响</span></h1>
          </div>
          {YJ1_ISLANDS.map((isle) => (
            <button
              type="button"
              key={isle.id}
              className={'yj1-isle' + (isle.id === '奇遇' ? ' is-quest' : '')}
              style={{ left: isle.x, top: isle.y }}
              onClick={() => (isle.id === '奇遇' ? onAdventure() : onDomain(isle.id))}
            >
              <b>{isle.label}</b>
              {isle.sub && <span>{isle.sub}</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Yj1TreePage({ state, title, posts, onOpen, onFrom, showFrom, crisis, onPublish, onRefresh, onBack, onLook, filterType, onFilter, treeHasPosts }) {
  const [localTag, setLocalTag] = React.useState('');
  const tag = onFilter ? (filterType || '') : localTag;
  const setTag = (val) => { if (onFilter) onFilter(val); else setLocalTag(val); };
  const [sort, setSort] = React.useState(showFrom ? 'round' : 'latest');
  const [pull, setPull] = React.useState(0);
  const startY = React.useRef(0);
  const pullRef = React.useRef(0);
  const filtered = posts.filter((p) => !tag || p.domain === tag);
  const ordered = sort === 'hot' ? sortHottest(filtered) : sort === 'round' ? filtered : sortLatest(filtered);
  const endPull = (dy, scrollTop) => {
    if (onRefresh && scrollTop <= 0 && dy > 56) onRefresh();
    setPull(0);
  };
  return (
    <div className="yj1-col yj1-night-page">
      <div
        className="yj1-scroll yj1-slip-list"
        onMouseDown={(e) => { startY.current = e.clientY; }}
        onMouseUp={(e) => { endPull(e.clientY - startY.current, e.currentTarget.scrollTop); }}
        onTouchStart={(e) => { startY.current = e.touches[0].clientY; }}
        onTouchMove={(e) => {
          if (e.currentTarget.scrollTop <= 0) {
            const dy = Math.max(0, e.touches[0].clientY - startY.current);
            pullRef.current = dy;
            setPull(dy);
          }
        }}
        onTouchEnd={(e) => { endPull(pullRef.current, e.currentTarget.scrollTop); }}
      >
        {showFrom && pull > 24 && <p className="yj1-pull">松开换一批</p>}
        <div className="yj1-moon-block">
          <button type="button" className="yj1-moon-back" onClick={onBack}>返回</button>
          <div className="yj1-moon-title">
            <p>{title}</p>
          </div>
          {onLook && <button type="button" className="yj1-lookall yj1-lookall-tree" onClick={onLook}>看看全树</button>}
          {crisis && <p className="yj1-moon-crisis">{YJ1_CRISIS}</p>}
          <Yj1MoonTree adventure={!!showFrom} posts={ordered} onOpen={onOpen} onWrite={onPublish} />
          <div className="yj1-moon-filters">
          <div className="yj1-row is-tags">
            {[['全部', '']].concat(DOMAINS.map((d) => [d, d])).map(([lab, val]) => (
              <Yj1Tag key={lab} active={tag === val} onClick={() => setTag(val)}>{lab}</Yj1Tag>
            ))}
          </div>
          <div className="yj1-row">
            {showFrom && <Yj1Tag active={sort === 'round'} onClick={() => setSort('round')}>本轮</Yj1Tag>}
            <Yj1Tag active={sort === 'latest'} onClick={() => setSort('latest')}>最新</Yj1Tag>
            <Yj1Tag active={sort === 'hot'} onClick={() => setSort('hot')}>最热</Yj1Tag>
          </div>
          </div>
        </div>
        {ordered.length === 0 && (
          <p className="yj1-night-empty">
            {(onFilter ? treeHasPosts === false : posts.length === 0) ? '这棵树还没有笺' : ('这里还没有' + tag)}
          </p>
        )}
        {ordered.map((p) => (
          <Yj1NoteCard
            key={p.id}
            state={state}
            post={p}
            onOpen={onOpen}
            fromLabel={showFrom ? ('来自' + treeTitle(yj1SceneOf(p))) : ''}
            onFrom={onFrom}
          />
        ))}
      </div>
    </div>
  );
}

function Yj1Domain({ state, domain, onOpen, onPublish, onBack, onLook }) {
  const posts = publicPosts(state).filter((p) => yj1SceneOf(p) === domain);
  return (
    <Yj1TreePage
      state={state}
      title={treeTitle(domain)}
      posts={posts}
      onOpen={onOpen}
      crisis={domain === '情绪陪伴'}
      onPublish={onPublish}
      onBack={onBack}
      onLook={onLook}
    />
  );
}

function Yj1Adventure({ state, round, filterType, onFilter, onRefresh, onOpen, onFrom, onBack, onLook, onPublish }) {
  return (
    <Yj1TreePage
      state={state}
      title="奇遇树"
      posts={round}
      onOpen={onOpen}
      onFrom={onFrom}
      showFrom
      onRefresh={onRefresh}
      onPublish={onPublish}
      onBack={onBack}
      onLook={onLook}
      filterType={filterType}
      onFilter={onFilter}
      treeHasPosts={publicPosts(state).length > 0}
    />
  );
}

function Yj1Publish({ state, presetScene, error, onClose, onSubmit, onDone }) {
  const [step, setStep] = React.useState(presetScene ? 'kind' : 'scene');
  const [scene, setScene] = React.useState(presetScene || '');
  const [postType, setPostType] = React.useState('求助');
  const [domain, setDomain] = React.useState('');
  const [title, setTitle] = React.useState('');
  const [body, setBody] = React.useState('');
  const [anonymous, setAnonymous] = React.useState(false);
  const [titleNote, setTitleNote] = React.useState('');
  const me = state.users[state.session];
  const activeScene = presetScene || scene;
  const showCrisis = activeScene === '情绪陪伴';
  const showLocal = activeScene === '本地小忙';
  const titleEmpty = yj1Chars(title.trim()).length === 0;
  const pastedOver = React.useRef(false);
  const onTitleBeforeInput = (e) => {
    if (!e.data || (e.inputType !== 'insertText' && e.inputType !== 'insertCompositionText')) return;
    if (yj1Chars(e.data).length !== 1) return;
    const el = e.target;
    const start = el.selectionStart || 0;
    const end = el.selectionEnd || 0;
    const selected = yj1Chars(title.slice(start, end)).length;
    if (yj1Chars(title).length - selected >= 4) e.preventDefault();
  };
  const onTitleChange = (next) => {
    const chars = yj1Chars(next);
    setTitle(chars.slice(0, 4).join(''));
    if (pastedOver.current) {
      pastedOver.current = false;
      return;
    }
    if (chars.length <= 4) setTitleNote('');
  };
  const onTitlePaste = (e) => {
    const pasted = (e.clipboardData && e.clipboardData.getData('text')) || '';
    if (!pasted) return;
    e.preventDefault();
    const el = e.target;
    const start = el.selectionStart || 0;
    const end = el.selectionEnd || 0;
    const next = title.slice(0, start) + pasted + title.slice(end);
    const chars = yj1Chars(next);
    pastedOver.current = chars.length > 4;
    setTitle(chars.slice(0, 4).join(''));
    setTitleNote(chars.length > 4 ? '标题最多 4 个字，详细内容写在正文里' : '');
  };
  return (
    <div className="yj1-col">
      <header className="yj1-top">
        <button type="button" className="yj1-back" onClick={onClose}>返回</button>
        <p className="yj1-brand">发布</p>
        <span />
      </header>
      {showCrisis && <Yj1Crisis />}
      {showLocal && <p className="yj1-crisis">{YJ1_LOCAL_NOTE}</p>}
      <div className="yj1-scroll yj1-pad">
        {step === 'scene' && (
          <div>
            <h1 className="yj1-h">先选场景</h1>
            <p className="yj1-lede">这帖会挂到你选的场景树上。奇遇树只负责遇见。</p>
            <div className="yj1-skill-grid">
              {SCENES.map((s) => (
                <button type="button" key={s} className="yj1-skill" onClick={() => { setScene(s); setStep('kind'); }}><b>{s}</b></button>
              ))}
            </div>
          </div>
        )}
        {step === 'kind' && (
          <div>
            <h1 className="yj1-h">求助还是分享</h1>
            <p className="yj1-lede">求助花 1 个灵感值。分享不花。</p>
            <div className="yj1-skill-grid">
              {NOTE_TYPES.map((t) => (
                <button type="button" key={t} className="yj1-skill" onClick={() => { setPostType(t); setStep('tag'); }}><b>{t}</b></button>
              ))}
            </div>
          </div>
        )}
        {step === 'tag' && (
          <div>
            <h1 className="yj1-h">选一个领域标签</h1>
            <p className="yj1-lede">{treeTitle(activeScene)} · {postType}</p>
            <div className="yj1-leaf-grid">
              {DOMAINS.map((d) => (
                <button type="button" key={d} className={'yj1-leaf' + (domain === d ? ' is-on' : '')} onClick={() => { setDomain(d); setStep('write'); }}>
                  <b>{d}</b>
                </button>
              ))}
            </div>
          </div>
        )}
        {step === 'write' && (
          <form className="yj1-form" onSubmit={(e) => {
            e.preventDefault();
            const result = onSubmit({ postType, scene: activeScene, domain, title, body, anonymous });
            if (result && !result.error) onDone(activeScene);
          }}>
            <p className="yj1-lede">{treeTitle(activeScene)} · {postType} · {domain}</p>
            {yj1IsAskType(postType) && me && <p className="yj1-lede">这条求助会扣 1 个灵感值。你现在有 {me.inspiration} 个。</p>}
            <label className="yj1-title-field">
              <span className="yj1-title-field-hd"><span>标题</span><span className="yj1-title-count">{yj1Chars(title).length}/4</span></span>
              <input value={title} maxLength={4} onBeforeInput={onTitleBeforeInput} onChange={(e) => onTitleChange(e.target.value)} onPaste={onTitlePaste} required placeholder="四个字以内" />
            </label>
            {titleNote && <p className="yj1-err" role="status">{titleNote}</p>}
            <label>正文<textarea value={body} onChange={(e) => setBody(e.target.value)} required rows={7} placeholder="把你希望对方看见的写在这里。" /></label>
            {error && <p className="yj1-err">{error}</p>}
            <div className="yj1-publish-bar">
              <button type="submit" className="yj1-btn" disabled={titleEmpty || (yj1IsAskType(postType) && me && me.inspiration < 1)}>{yj1IsAskType(postType) && me && me.inspiration < 1 ? '灵感值不足' : '挂上这棵树'}</button>
              <div className="yj1-anon">
                <span>匿名发布？</span>
                <button type="button" className={anonymous ? 'is-on' : ''} aria-pressed={anonymous} onClick={() => setAnonymous(true)}>是</button>
                <span>/</span>
                <button type="button" className={!anonymous ? 'is-on' : ''} aria-pressed={!anonymous} onClick={() => setAnonymous(false)}>否</button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
