const YJ1_CRISIS = '如果你正处于危险之中，或有伤害自己的想法，请立刻联系当地紧急求助渠道。';
const YJ1_SEEN_KEY = 'yuanjian-adventure-seen';
const YJ1_ROUND = 6;

function yj1SeenMap() {
  try {
    const raw = JSON.parse(localStorage.getItem(YJ1_SEEN_KEY) || '{}');
    const now = Date.now();
    const keep = {};
    Object.keys(raw || {}).forEach((id) => {
      if (now - raw[id] < 24 * 60 * 60 * 1000) keep[id] = raw[id];
    });
    return keep;
  } catch (e) {
    return {};
  }
}

function yj1MarkSeen(ids) {
  const seen = yj1SeenMap();
  const now = Date.now();
  ids.forEach((id) => { seen[id] = now; });
  try { localStorage.setItem(YJ1_SEEN_KEY, JSON.stringify(seen)); } catch (e) {}
}

function yj1AdventureRound(posts) {
  const seen = yj1SeenMap();
  const pool = publicPosts({ posts: posts }).filter((p) => !seen[p.id]);
  const mixed = scatterNotes(interleaveAdventure(pool)).slice(0, YJ1_ROUND);
  yj1MarkSeen(mixed.map((p) => p.id));
  return mixed;
}

function yj1Ritual(type) {
  if (type === '许愿') return '你的许愿已被种下。';
  if (type === '求助') return '你的求助已被挂出。';
  return '纸条已挂上树。';
}

function yj1Summary(text) {
  const s = text || '';
  return s.length > 42 ? s.slice(0, 42) + '…' : s;
}

function Yj1Crisis() {
  return <p className="yj1-crisis">{YJ1_CRISIS}</p>;
}

function Yj1NoteTree({ posts, onOpen }) {
  const shown = (posts || []).slice(0, 4);
  return (
    <div className="yj1-tree yj1-tree-sway">
      <Yj1InkTreeSvg />
      {shown.map((p, i) => (
        <Yj1HangSlip
          key={p.id}
          hook={YJ1_HOOKS[i]}
          kind={p.type === '求助' ? 'ask' : p.type === '许愿' ? 'wish' : p.type === '吐槽' ? 'rant' : 'share'}
          text={p.title.slice(0, 4)}
          sub={p.type}
          onClick={() => onOpen && onOpen(p.id)}
        />
      ))}
    </div>
  );
}

function Yj1NoteCard({ state, post, onOpen, fromLabel, onFrom }) {
  const u = post.anonymous ? null : state.users[post.author];
  return (
    <article className={'yj1-note-card is-' + (post.type === '求助' ? 'ask' : post.type === '许愿' ? 'wish' : post.type === '吐槽' ? 'rant' : 'share')} onClick={() => onOpen(post.id)}>
      <header className="yj1-post-hd">
        <span className="yj1-label">{post.type}</span>
        <span className="yj1-type">{post.domain}</span>
        <span className="yj1-time">{(post.replies || []).length} 回复 · {(post.recognized || []).length} 认可</span>
      </header>
      <h2 className="yj1-title">{post.title}</h2>
      <p className="yj1-note-sum">{yj1Summary(post.body)}</p>
      <div className="yj1-by">
        <span className="yj1-by-name">{post.anonymous ? '匿名' : (u ? u.name : '')}</span>
        {fromLabel && (
          <button type="button" className="yj1-from" onClick={(e) => { e.stopPropagation(); onFrom && onFrom(post.domain); }}>{fromLabel}</button>
        )}
      </div>
    </article>
  );
}

function Yj1Home({ onAdventure, onDomain }) {
  return (
    <div className="yj1-col">
      <header className="yj1-hero">
        <div className="yj1-hero-bar">
          <div>
            <p className="yj1-brand">愿笺</p>
            <h1 className="yj1-def">人类互助聚集地：你的提问、回复、被认可，都会被看见。</h1>
          </div>
        </div>
      </header>
      <div className="yj1-scroll yj1-home-scroll">
        <div className="yj1-home-tree" aria-hidden="true">
          <Yj1InkTreeSvg />
        </div>
        <button type="button" className="yj1-adventure" onClick={onAdventure}>
          <b>奇遇树</b>
          <span>懒得选？逛逛奇遇树</span>
        </button>
        <div className="yj1-leaf-grid">
          {DOMAINS.map((d) => (
            <button type="button" key={d} className="yj1-leaf" onClick={() => onDomain(d)}>
              <i />
              <b>{d}</b>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Yj1TreePage({ state, title, posts, onOpen, onFrom, showFrom, crisis, onPublish, onRefresh }) {
  const [type, setType] = React.useState('');
  const [sort, setSort] = React.useState(showFrom ? 'round' : 'latest');
  const [pull, setPull] = React.useState(0);
  const startY = React.useRef(0);
  const pullRef = React.useRef(0);
  const filtered = posts.filter((p) => !type || p.type === type);
  const ordered = sort === 'hot' ? sortHottest(filtered) : sort === 'round' ? filtered : sortLatest(filtered);
  const endPull = (dy, scrollTop) => {
    if (onRefresh && scrollTop <= 0 && dy > 56) onRefresh();
    setPull(0);
  };
  return (
    <div className="yj1-col">
      <header className="yj1-top">
        <div>
          <p className="yj1-brand">{title}</p>
          {onPublish && <button type="button" className="yj1-link" onClick={onPublish}>在这棵树上写</button>}
        </div>
      </header>
      {crisis && <Yj1Crisis />}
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
        <Yj1NoteTree posts={ordered} onOpen={onOpen} />
        <div className="yj1-filters">
          <div className="yj1-row">
            {[['全部', ''], ['求助', '求助'], ['许愿', '许愿'], ['吐槽', '吐槽'], ['分享', '分享']].map(([lab, val]) => (
              <Yj1Tag key={lab} active={type === val} onClick={() => setType(val)}>{lab}</Yj1Tag>
            ))}
          </div>
          <div className="yj1-row">
            {showFrom && <Yj1Tag active={sort === 'round'} onClick={() => setSort('round')}>本轮</Yj1Tag>}
            <Yj1Tag active={sort === 'latest'} onClick={() => setSort('latest')}>最新</Yj1Tag>
            <Yj1Tag active={sort === 'hot'} onClick={() => setSort('hot')}>最热</Yj1Tag>
          </div>
        </div>
        {ordered.length === 0 && <Yj1EmptyTree text={showFrom ? '这一轮已经看完了，过一会再来，或下拉换一批。' : '这棵树上还没有这样的纸条。'} />}
        {ordered.map((p) => (
          <Yj1NoteCard
            key={p.id}
            state={state}
            post={p}
            onOpen={onOpen}
            fromLabel={showFrom ? ('来自' + treeTitle(p.domain)) : ''}
            onFrom={onFrom}
          />
        ))}
      </div>
    </div>
  );
}

function Yj1Domain({ state, domain, onOpen, onPublish }) {
  const posts = publicPosts(state).filter((p) => p.domain === domain);
  return (
    <Yj1TreePage
      state={state}
      title={treeTitle(domain)}
      posts={posts}
      onOpen={onOpen}
      crisis={domain === '情绪心理'}
      onPublish={onPublish}
    />
  );
}

function Yj1Adventure({ state, round, onRefresh, onOpen, onFrom }) {
  return (
    <Yj1TreePage
      state={state}
      title="奇遇树"
      posts={round}
      onOpen={onOpen}
      onFrom={onFrom}
      showFrom
      onRefresh={onRefresh}
    />
  );
}

function Yj1Publish({ state, presetDomain, error, onClose, onSubmit, onDone }) {
  const [step, setStep] = React.useState('type');
  const [postType, setPostType] = React.useState('求助');
  const [domain, setDomain] = React.useState(presetDomain || '');
  const [title, setTitle] = React.useState('');
  const [body, setBody] = React.useState('');
  const [anonymous, setAnonymous] = React.useState(false);
  const [ritual, setRitual] = React.useState('');
  const me = state.users[state.session];
  const lockedDomain = !!presetDomain;
  const showCrisis = domain === '情绪心理' || presetDomain === '情绪心理';
  const goWrite = (nextType) => {
    setPostType(nextType);
    setStep(lockedDomain ? 'write' : 'domain');
  };
  return (
    <div className="yj1-col">
      <header className="yj1-top">
        <button type="button" className="yj1-back" onClick={onClose}>返回</button>
        <p className="yj1-brand">发布</p>
        <span />
      </header>
      {showCrisis && <Yj1Crisis />}
      <div className="yj1-scroll yj1-pad">
        {step === 'type' && (
          <div>
            <h1 className="yj1-h">先选纸条</h1>
            <p className="yj1-lede">求助会扣 1 个灵感值。许愿、吐槽和分享不扣。</p>
            <div className="yj1-skill-grid">
              {NOTE_TYPES.map((t) => (
                <button type="button" key={t} className="yj1-skill" onClick={() => goWrite(t)}><b>{t}</b></button>
              ))}
            </div>
          </div>
        )}
        {step === 'domain' && (
          <div>
            <h1 className="yj1-h">挂到哪棵树</h1>
            <p className="yj1-lede">选一棵具体的树。奇遇树只负责遇见，不能往上挂。</p>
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
            const result = onSubmit({ postType, domain: presetDomain || domain, title, body, anonymous });
            if (result && !result.error) {
              setRitual(yj1Ritual(postType));
              setTimeout(() => onDone(presetDomain || domain), 1100);
            }
          }}>
            <p className="yj1-lede">{treeTitle(presetDomain || domain)} · {postType}</p>
            {postType === '求助' && me && <p className="yj1-lede">这条求助会扣 1 个灵感值。你现在有 {me.inspiration} 个。</p>}
            <label>标题<input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={40} placeholder="一句话把事情说清" /></label>
            <label>正文<textarea value={body} onChange={(e) => setBody(e.target.value)} required rows={7} placeholder="把你希望对方看见的写在这里。" /></label>
            {postType !== '求助' && (
              <label className="yj1-check"><input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} /> 匿名发表</label>
            )}
            {error && <p className="yj1-err">{error}</p>}
            <button type="submit" className="yj1-btn" disabled={postType === '求助' && me && me.inspiration < 1}>{postType === '求助' && me && me.inspiration < 1 ? '灵感值不足' : '挂上这棵树'}</button>
          </form>
        )}
      </div>
      {ritual && (
        <div className="yj1-ritual">
          <p>{ritual}</p>
        </div>
      )}
    </div>
  );
}
