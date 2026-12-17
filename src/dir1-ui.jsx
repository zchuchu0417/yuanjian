const YJ1_DEFINITION = '人类互助聚集地：你的提问、回复、被标帮到我了，都会被看见。';
const YJ1_INSPIRATION_NOTE = '灵感值：求助每帖扣 1 个，分享不扣；注册送 5 个，每日首次登录 +1，连续第 7 天再额外 +5，求助被标帮到我了后恢复 1 个。';
const YJ1_GLOW_NOTE = '微光值：回复后得到 1 个，只增不减。';
const YJ1_ECHO_NOTE = '回响值：回答被标帮到我了后得到 1 个，只增不减。';

function Yj1ProductDefinition() {
  return <h1 className="yj1-def">{YJ1_DEFINITION}</h1>;
}

function yj1NeedLogin(session, onGate, actionLabel) {
  if (session) return false;
  onGate(actionLabel || '继续');
  return true;
}

function Yj1Stamp({ n, label }) {
  return (
    <span className="yj1-stamp" title={label || '回响值'}>
      <b>响</b>
      <i>{n}</i>
    </span>
  );
}

function Yj1Tag({ children, active, onClick }) {
  return (
    <button type="button" className={'yj1-tag' + (active ? ' is-on' : '')} onClick={onClick}>{children}</button>
  );
}

function Yj1Banner({ gate, onLogin, onClose }) {
  if (!gate) return null;
  return (
    <div className="yj1-gate">
      <div className="yj1-gate-card">
        <p className="yj1-gate-k">需要先进入</p>
        <p className="yj1-gate-t">登录之后，才能{gate}。</p>
        <p className="yj1-gate-d">游客可以读帖。开口、应一声、加好友或写信，都要有一个账号。</p>
        <button type="button" className="yj1-btn" onClick={onLogin}>去登录</button>
        <button type="button" className="yj1-btn-ghost" onClick={onClose}>先继续读</button>
      </div>
    </div>
  );
}

function Yj1Toast({ text, onClose }) {
  React.useEffect(() => {
    if (!text) return undefined;
    const t = setTimeout(() => onClose(), 2200);
    return () => clearTimeout(t);
  }, [text]);
  if (!text) return null;
  return (
    <button type="button" className="yj1-toast" onClick={onClose}>{text}</button>
  );
}

function Yj1Tab({ tab, onTab, session, onNeed }) {
  const items = [['home', '首页'], ['publish', '发布'], ['inbox', '消息'], ['me', '我的']];
  return (
    <nav className="yj1-tab">
      {items.map(([id, label]) => (
        <button
          key={id}
          type="button"
          className={tab === id ? 'is-on' : ''}
          onClick={() => {
            if (!session && id !== 'home') onNeed(id === 'publish' ? '发布' : id === 'inbox' ? '看消息' : '打开我的');
            else onTab(id);
          }}
        >
          <svg className="yj1-tab-ico" viewBox="0 0 18 18" aria-hidden="true">
            {id === 'home' && <path d="M9 2 L16 8 H13 V16 H5 V8 H2 Z" fill="currentColor" />}
            {id === 'publish' && <path d="M8 2 H10 V8 H16 V10 H10 V16 H8 V10 H2 V8 H8 Z" fill="currentColor" />}
            {id === 'inbox' && <rect x="2" y="3" width="14" height="11" rx="1" fill="none" stroke="currentColor" strokeWidth="1.4" />}
            {id === 'me' && <circle cx="9" cy="6" r="3" fill="currentColor" />}
            {id === 'me' && <path d="M3 16 C3 12 6 11 9 11 C12 11 15 12 15 16 Z" fill="currentColor" />}
          </svg>
          {label}
        </button>
      ))}
    </nav>
  );
}

function Yj1AuthorLine({ state, post }) {
  const u = post.anonymous ? null : state.users[post.author];
  return (
    <div className="yj1-by">
      <span className="yj1-by-name">{post.anonymous ? '匿名' : (u ? u.name : '')}</span>
      {u && <Yj1Stamp n={u.echo || 0} />}
      {u && u.skills && u.skills.length > 0 && (
        <span className="yj1-by-sk">{u.skills.join('  ')}</span>
      )}
    </div>
  );
}

function Yj1PostBlock({ state, post, onOpen }) {
  return (
    <article className={'yj1-post' + (yj1IsAsk(post) ? ' is-help' : ' is-voice')} onClick={() => onOpen(post.id)} role="button">
      <header className="yj1-post-hd">
        <span className="yj1-label">{post.domain || post.cat}</span>
        <span className="yj1-type">{yj1KindOf(post)}</span>
        {yj1Caught(post) && <span className="yj1-label">已接住</span>}
        <span className="yj1-time">{post.time}</span>
      </header>
      <h2 className="yj1-title">{post.title}</h2>
      <p className="yj1-body">{post.body}</p>
      <Yj1AuthorLine state={state} post={post} />
    </article>
  );
}

function Yj1Login({ mode, onToggle, onSubmit, error }) {
  const [name, setName] = React.useState('');
  const [pass, setPass] = React.useState('');
  const [email, setEmail] = React.useState('');
  const isReg = mode === 'register';
  return (
    <div className="yj1-col yj1-pad yj1-auth">
      <Yj1WishTree compact posts={[]} />
      <p className="yj1-brand yj1-brand-lg">刚好</p>
      <Yj1ProductDefinition />
      <p className="yj1-lede">{isReg ? '账号、密码，再留一个邮箱，方便以后找回。' : '用账号和密码进入。第一版没有短信，也没有微信。'}</p>
      <form className="yj1-form" onSubmit={(e) => { e.preventDefault(); onSubmit({ name, pass, email }); }}>
        <label>账号<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" /></label>
        <label>密码<input type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete={isReg ? 'new-password' : 'current-password'} /></label>
        {isReg && <label>邮箱<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>}
        {error && <p className="yj1-err">{error}</p>}
        <button type="submit" className="yj1-btn">{isReg ? '注册并选择技能' : '进入'}</button>
      </form>
      <button type="button" className="yj1-btn-ghost" onClick={onToggle}>{isReg ? '已有账号，改为进入' : '没有账号，去注册'}</button>
      {!isReg && (
        <p className="yj1-hint">演示账号：江澄，密码 yuanjian。进入后可以读帖、标帮到我了、应帖和写信。</p>
      )}
    </div>
  );
}

function Yj1Skills({ state, onSave, error }) {
  const me = state.users[state.session] || { skills: [] };
  const [skills, setSkills] = React.useState(me.skills || []);
  const toggle = (c) => setSkills((xs) => xs.indexOf(c) >= 0 ? xs.filter((x) => x !== c) : xs.concat(c));
  const first = !(me.skills && me.skills.length);
  return (
    <div className="yj1-col yj1-pad">
      <p className="yj1-brand">刚好</p>
      <h1 className="yj1-h">{first ? '先选你会的事' : '修订技能'}</h1>
      <p className="yj1-lede">「可应」会按这些技能为你收帖。</p>
      <div className="yj1-skill-grid">
        {CATEGORIES.map((c) => (
          <button type="button" key={c} className={'yj1-skill' + (skills.indexOf(c) >= 0 ? ' is-on' : '')} onClick={() => toggle(c)}>
            <b>{c}</b>
            <span>{CAT_HINT[c]}</span>
          </button>
        ))}
      </div>
      {error && <p className="yj1-err">{error}</p>}
      <button type="button" className="yj1-btn" onClick={() => onSave(skills)}>保存</button>
    </div>
  );
}

function Yj1Detail({ state, postId, onBack, onReply, onRecognize, onFriend, onChat, dispatchToast }) {
  const post = state.posts.find((p) => p.id === postId);
  const me = state.session;
  const [text, setText] = React.useState('');
  const [openFriend, setOpenFriend] = React.useState(false);
  const [hello, setHello] = React.useState('');
  if (!post || yj1IsRetired(post)) return <div className="yj1-pad"><p>这帖已经不在了。</p><button className="yj1-back" onClick={onBack}>返回</button></div>;
  const author = state.users[post.author];
  const isMine = me && post.author === me;
  const canAdd = me && !isMine && !post.anonymous && author && !isFriend(state, me, author.id);
  return (
    <div className="yj1-col">
      <header className="yj1-top">
        <button type="button" className="yj1-back" onClick={onBack}>返回</button>
        <p className="yj1-brand">读帖</p>
        <span />
      </header>
      <div className="yj1-scroll">
        {yj1SceneOf(post) === '情绪陪伴' && <Yj1Crisis />}
        {yj1SceneOf(post) === '本地小忙' && <p className="yj1-crisis">{YJ1_LOCAL_NOTE}</p>}
        <article className={'yj1-post yj1-post-full is-' + yj1Tone(post)}>
          <header className="yj1-post-hd">
            <span className="yj1-label">{yj1KindOf(post)}</span>
            {yj1Caught(post) && <span className="yj1-label">已接住</span>}
            <span className="yj1-type">{post.domain || post.cat}</span>
            <span className="yj1-time">{post.time}</span>
          </header>
          <h1 className="yj1-title yj1-title-lg">{post.title}</h1>
          <p className="yj1-body">{post.body}</p>
          <Yj1AuthorLine state={state} post={post} />
          <div className="yj1-actions">
            {canAdd && <button type="button" className="yj1-btn-ghost" onClick={() => setOpenFriend(true)}>加为好友</button>}
            {me && !isMine && !post.anonymous && author && isFriend(state, me, author.id) && (
              <button type="button" className="yj1-btn-ghost" onClick={() => onChat(author.id)}>写信</button>
            )}
          </div>
        </article>
        <section className="yj1-replies">
          <h2 className="yj1-sec">回复 {post.replies.length ? post.replies.length : '尚无'}　帮到我了 {post.recognized.length}/3</h2>
          {post.replies.map((r) => {
            const ru = state.users[r.author];
            const ok = post.recognized.indexOf(r.id) >= 0;
            return (
              <div key={r.id} className={'yj1-reply' + (ok ? ' is-ok' : '')}>
                <div className="yj1-by">
                  <span className="yj1-by-name">{ru ? ru.name : ''}</span>
                  {ru && <Yj1Stamp n={ru.echo || 0} />}
                  <span className="yj1-time">{r.time}</span>
                </div>
                <p className="yj1-body">{r.text}</p>
                {ok && <p className="yj1-ok">{yj1IsAsk(post) ? '已标帮到我了。对方得到 1 个回响值，并恢复 1 个灵感值。' : '已标帮到我了。对方得到 1 个回响值。'}</p>}
                {canRecognize(state, post, r) && (
                  <button type="button" className="yj1-btn-sm" onClick={() => onRecognize(r.id)}>帮到我了</button>
                )}
              </div>
            );
          })}
        </section>
      </div>
      <form className="yj1-composer yj1-reply-dock" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; onReply(text.trim()); setText(''); }}>
        <label>写一条建议或安慰<textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder={me ? '把你能做的、或想说的写下。' : '登录后才能回复。'} /></label>
        <button type="submit">送出回复</button>
      </form>
      {openFriend && (
        <div className="yj1-gate">
          <div className="yj1-gate-card">
            <p className="yj1-gate-t">向{author.name}发出好友请求</p>
            <p className="yj1-gate-d">可以附一句开场白。对方同意后，这句会成为你先送出的第一条私信，需等对方回复才能继续写。</p>
            <textarea className="yj1-inline" value={hello} onChange={(e) => setHello(e.target.value)} rows={3} placeholder="可选，一句就好" />
            <button type="button" className="yj1-btn" onClick={() => { onFriend(author.id, hello); setOpenFriend(false); }}>发出请求</button>
            <button type="button" className="yj1-btn-ghost" onClick={() => setOpenFriend(false)}>取消</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Yj1Help({ state, onOpen }) {
  const me = state.users[state.session];
  const list = me ? helpPostsFor(state, me.skills) : [];
  return (
    <div className="yj1-col">
      <header className="yj1-top">
        <div>
          <p className="yj1-brand">可应之帖</p>
          <p className="yj1-lede">按你的技能收来，像从树上取下你能应的那几帖。你现在会：{me ? me.skills.join('、') : '尚未选择'}。</p>
        </div>
      </header>
      <div className="yj1-scroll yj1-slip-list">
        {list.length === 0 && <Yj1EmptyTree text="暂时没有与你技能相符的求助。这根枝是空的，可以先去读帖，或修订技能。" />}
        {list.map((p) => <Yj1PostBlock key={p.id} state={state} post={p} onOpen={onOpen} />)}
      </div>
    </div>
  );
}

function yj1GreetSummary(text) {
  const s = text || '';
  const chars = yj1Chars(s);
  return chars.length > 18 ? chars.slice(0, 18).join('') + '…' : s;
}

function Yj1Inbox({ state, onChat, onAccept, onDecline }) {
  const me = state.session;
  const incoming = incomingRequests(state, me);
  const outgoing = outgoingRequests(state, me);
  const chats = state.chats.filter((c) => c.members.indexOf(me) >= 0).slice().sort((a, b) => chatLastAt(b) - chatLastAt(a));
  const empty = incoming.length + outgoing.length + chats.length === 0;
  return (
    <div className="yj1-col yj1-inbox">
      <header className="yj1-top">
        <div>
          <p className="yj1-brand">消息</p>
          <p className="yj1-lede">先回一笺，路才打开。</p>
        </div>
      </header>
      <div className="yj1-scroll">
        {empty && <p className="yj1-empty">还没有消息。</p>}
        {!empty && (
          <div>
            <h2 className="yj1-sec">好友请求</h2>
            {incoming.length + outgoing.length === 0 && <p className="yj1-empty">没有待处理的好友请求。</p>}
            {incoming.map((r) => {
              const u = state.users[r.from];
              return (
                <div key={r.id} className="yj1-letter">
                  <div className="yj1-letter-hd">
                    <span className="yj1-by-name">{u ? u.name : ''}</span>
                    <span className="yj1-time">{r.time || ''}</span>
                  </div>
                  {r.text && <p className="yj1-greet">{r.text}</p>}
                  <div className="yj1-letter-flags">
                    {r.unread && <span className="yj1-status">未读</span>}
                  </div>
                  <div className="yj1-actions">
                    <button type="button" className="yj1-btn-sm" onClick={() => onAccept(r.id)}>接受</button>
                    <button type="button" className="yj1-btn-sm yj1-btn-quiet" onClick={() => onDecline(r.id)}>拒绝</button>
                  </div>
                </div>
              );
            })}
            {outgoing.map((r) => {
              const u = state.users[r.to];
              return (
                <div key={r.id} className="yj1-letter">
                  <div className="yj1-letter-hd">
                    <span className="yj1-by-name">{u ? u.name : ''}</span>
                    <span className="yj1-time">{r.time || ''}</span>
                  </div>
                  {r.text && <p className="yj1-greet yj1-greet-sum">{yj1GreetSummary(r.text)}</p>}
                  <div className="yj1-letter-flags">
                    <span className="yj1-status">等待对方接受</span>
                  </div>
                </div>
              );
            })}
            <h2 className="yj1-sec">消息</h2>
            {chats.length === 0 && <p className="yj1-empty">还没有私信。</p>}
            {chats.map((c) => {
              const peer = state.users[otherOf(c, me)];
              const last = c.messages[c.messages.length - 1];
              const waitThem = chatLockedFor(c, me);
              const waitMe = !!(last && last.from !== me && !waitThem);
              const unread = (c.unreadFor || []).indexOf(me) >= 0;
              return (
                <button type="button" key={c.id} className="yj1-letter yj1-letter-btn" onClick={() => onChat(peer.id)}>
                  <div className="yj1-letter-hd">
                    <span className="yj1-by-name">{peer ? peer.name : ''}</span>
                    <span className="yj1-time">{last ? last.time : ''}</span>
                  </div>
                  {(waitThem || waitMe || unread) && (
                    <div className="yj1-letter-flags">
                      {waitThem && <span className="yj1-status">等对方回复</span>}
                      {waitMe && <span className="yj1-status">待你回复</span>}
                      {unread && <span className="yj1-status">未读</span>}
                    </div>
                  )}
                  <p className="yj1-body">{last ? last.text : '还没有句子'}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function Yj1Chat({ state, peerId, onBack, onSend, error }) {
  const me = state.session;
  const peer = state.users[peerId];
  const chat = findChat(state, me, peerId);
  const [text, setText] = React.useState('');
  const locked = chat ? chatLockedFor(chat, me) : false;
  const msgs = chat ? chat.messages : [];
  return (
    <div className="yj1-col">
      <header className="yj1-top">
        <button type="button" className="yj1-back" onClick={onBack}>返回</button>
        <p className="yj1-brand">{peer ? peer.name : '私信'}</p>
        <span />
      </header>
      <div className="yj1-scroll yj1-chat">
        {msgs.length === 0 && <p className="yj1-empty">还没有句子。你可以先写一条，然后等待回复。</p>}
        {msgs.map((m, i) => (
          <div key={i} className={'yj1-msg' + (m.from === me ? ' is-mine' : '')}>
            <p className="yj1-msg-meta">{m.from === me ? '去信' : '来信'}　{m.time}</p>
            <p className="yj1-body">{m.text}</p>
          </div>
        ))}
      </div>
      <form className="yj1-composer" onSubmit={(e) => { e.preventDefault(); if (locked || !text.trim()) return; onSend(text.trim()); setText(''); }}>
        {locked && <p className="yj1-lock">你已先系上一笺。等{peer ? peer.name : '对方'}回笔之前，不能再写。</p>}
        {error && <p className="yj1-err">{error}</p>}
        <div className="yj1-composer-row">
          <input value={text} disabled={locked} onChange={(e) => setText(e.target.value)} placeholder={locked ? '输入已锁定' : '写一句，送给对方'} />
          <button type="submit" disabled={locked}>送出</button>
        </div>
      </form>
    </div>
  );
}

function Yj1Guide({ onBack }) {
  return (
    <div className="yj1-col yj1-sheet">
      <button type="button" className="yj1-back" onClick={onBack}>返回</button>
      <h1 className="yj1-h">指南</h1>
      <h2>灵感</h2>
      <p>发求助花 1 灵感，分享不花。注册送 5，每天登录送 1，连续 7 天再送 5。不设上限。</p>
      <h2>微光</h2>
      <p>回复任何帖子得 1 微光。</p>
      <h2>回响</h2>
      <p>回复被标帮到我了，回复的人得 1 回响。若是求助下的回复，再加 1 灵感。</p>
      <h2>场景</h2>
      <p>经验求助、职业求职、本地小忙、情绪陪伴、技能交换、找搭子。奇遇树负责遇见。发帖再选领域标签：情绪、生活、人际、友情、亲情、婚姻、爱情、事业、学业。帖子是求助或分享。</p>
      <h2>圆点</h2>
      <p><Yj1AskDot state="empty" /> 白色实心：还没人回复</p>
      <p><Yj1AskDot state="half" /> 白半圆：有回复，还没标帮到我了</p>
      <p><Yj1AskDot state="done" /> 深红实心：已经标了帮到我了</p>
    </div>
  );
}

function Yj1Ledger({ state, metric, onBack, onOpen }) {
  const me = state.users[state.session];
  const title = { inspiration: '灵感', glow: '微光', echo: '回响' }[metric] || '';
  const rows = ((me && me.ledger) || []).filter((row) => row.metric === metric).slice().sort((a, b) => (b.at || 0) - (a.at || 0));
  const total = rows.reduce((n, row) => n + row.delta, 0);
  return (
    <div className="yj1-col yj1-sheet">
      <button type="button" className="yj1-back" onClick={onBack}>返回</button>
      <h1 className="yj1-h">{title}</h1>
      <p className="yj1-lede">合计 {total}</p>
      <div className="yj1-scroll yj1-ledger">
        {rows.map((row, i) => {
          const sign = row.delta > 0 ? '+' : '−';
          const amount = sign + Math.abs(row.delta);
          const line = amount + '，' + row.text;
          if (row.postId) {
            return <button type="button" key={row.at + '-' + i} onClick={() => onOpen(row.postId)}><span>{row.time}</span><b>{line}</b></button>;
          }
          return <p key={row.at + '-' + i}><span>{row.time}</span><b>{line}</b></p>;
        })}
      </div>
    </div>
  );
}

function Yj1Profile({ state, onOpen, onLogout, onReset, onPublish, onAdventure, onLook, onGuide, onMetric }) {
  const me = state.users[state.session];
  if (!me) return null;
  const slips = yj1FullSlips(state, 'mine');
  return (
    <div className="yj1-col yj1-me yj1-mine-page">
      <div className="yj1-mine-top">
        <button type="button" className="yj1-lookall" onClick={onGuide}>指南</button>
        <p>我的</p>
        <button type="button" className="yj1-lookall" onClick={onLook}>看看全树</button>
      </div>
      <div className="yj1-mine-metrics">
        <button type="button" onClick={() => onMetric('inspiration')}><b>{me.inspiration || 0}</b><span>灵感</span></button>
        <button type="button" onClick={() => onMetric('glow')}><b>{me.glow || 0}</b><span>微光</span></button>
        <button type="button" onClick={() => onMetric('echo')}><b>{me.echo || 0}</b><span>回响</span></button>
      </div>
      <div className="yj1-mine-stage yj1-sky-plain">
        {slips.length > 0 && <Yj1OakStage slips={slips} interactive onOpen={onOpen} />}
        {slips.length === 0 && (
          <div className="yj1-mine-empty">
            <p>这棵树上还没有笺。</p>
            <p>去<button type="button" onClick={onPublish}>写一帖</button>，或逛逛<button type="button" onClick={onAdventure}>奇遇树</button>。</p>
          </div>
        )}
      </div>
      {slips.length > 0 && <p className="yj1-mine-cap">红底白字是我写的，白底红字是我回复过的</p>}
      <div className="yj1-mine-actions">
        <button type="button" onClick={onLogout}>退出登录</button>
        <button type="button" onClick={onReset}>重置演示数据</button>
      </div>
    </div>
  );
}

function Yj1Phone({ initial, persistKey, preset, screenBg }) {
  const [state, setState] = React.useState(() => {
    if (preset && preset.state) return deep(preset.state);
    if (persistKey) return loadState(persistKey);
    const s = makeSeed();
    if (preset && preset.session) {
      s.session = preset.session;
      if (s.users[preset.session]) applyFirstLogin(s.users[preset.session], s.clockDay || 0);
    }
    return s;
  });
  React.useEffect(() => { if (persistKey) persistState(persistKey, state); }, [state, persistKey]);

  const [nav, setNav] = React.useState(initial || { name: 'home' });
  const [round, setRound] = React.useState([]);
  const [advType, setAdvType] = React.useState('');
  React.useEffect(() => {
    if (nav.name === 'adventure' && round.length === 0 && !advType) setRound(yj1AdventureRound(state.posts, ''));
  }, []);
  const [type, setType] = React.useState(preset && preset.type || '');
  const [cat, setCat] = React.useState(preset && preset.cat || '');
  const [gate, setGate] = React.useState(null);
  const [toast, setToast] = React.useState('');
  const [formErr, setFormErr] = React.useState('');
  const [authMode, setAuthMode] = React.useState('login');

  const go = (next) => { setFormErr(''); setNav(next); };
  const dispatch = (action) => {
    const r = applyAction(state, action);
    if (r.error) { setFormErr(r.error); setToast(r.error); return r; }
    setState(r.state);
    setFormErr('');
    setToast('');
    return r;
  };
  const need = (label) => yj1NeedLogin(state.session, setGate, label);
  React.useEffect(() => {
    if (nav.name !== 'chat' || !nav.peerId || !state.session) return undefined;
    const chat = findChat(state, state.session, nav.peerId);
    if (chat && (chat.unreadFor || []).indexOf(state.session) >= 0) {
      dispatch({ type: 'MARK_READ', peerId: nav.peerId });
    }
    return undefined;
  }, [nav.name, nav.peerId, state.session, state.chats]);

  const tab = nav.name === 'publish' || nav.name === 'compose' ? 'publish'
    : nav.name === 'inbox' || nav.name === 'chat' ? 'inbox'
    : nav.name === 'me' || nav.name === 'skills' || nav.name === 'help' ? 'me'
    : 'home';
  const openAdventure = () => { setAdvType(''); setRound(yj1AdventureRound(state.posts, '')); go({ name: 'adventure' }); };

  let body = null;
  if (nav.name === 'login' || nav.name === 'register') {
    body = (
      <Yj1Login
        mode={nav.name}
        error={formErr}
        onToggle={() => go({ name: nav.name === 'login' ? 'register' : 'login' })}
        onSubmit={(f) => {
          const r = dispatch(nav.name === 'register'
            ? { type: 'REGISTER', name: f.name, pass: f.pass, email: f.email }
            : { type: 'LOGIN', name: f.name, pass: f.pass });
          if (r.error) return;
          if (r.needSkills) go({ name: 'skills' });
          else go({ name: 'home' });
        }}
      />
    );
  } else if (nav.name === 'skills') {
    body = <Yj1Skills state={state} error={formErr} onSave={(skills) => { const r = dispatch({ type: 'SET_SKILLS', skills }); if (!r.error) go({ name: 'home' }); }} />;
  } else if (nav.name === 'publish' || nav.name === 'compose') {
    body = (
      <Yj1Publish
        state={state}
        presetScene={nav.domain}
        error={formErr}
        onClose={() => go(nav.back || (nav.domain ? { name: 'domain', domain: nav.domain } : { name: 'home' }))}
        onSubmit={(f) => dispatch({ type: 'ADD_POST', postType: f.postType, scene: f.scene, domain: f.domain, title: f.title, body: f.body, anonymous: f.anonymous })}
        onDone={(scene) => go({ name: 'domain', domain: scene })}
      />
    );
  } else if (nav.name === 'domain') {
    body = (
      <Yj1Domain
        state={state}
        domain={nav.domain}
        onOpen={(postId) => go({ name: 'detail', postId, back: { name: 'domain', domain: nav.domain } })}
        onPublish={() => { if (need('发布')) return; go({ name: 'publish', domain: nav.domain }); }}
        onBack={() => go({ name: 'home' })}
        onLook={() => go({ name: 'fulltree', mode: 'domain', domain: nav.domain, back: { name: 'domain', domain: nav.domain } })}
      />
    );
  } else if (nav.name === 'adventure') {
    body = (
      <Yj1Adventure
        state={state}
        round={round}
        filterType={advType}
        onFilter={(type) => { setAdvType(type); setRound(yj1AdventureRound(state.posts, type)); }}
        onRefresh={() => setRound(yj1AdventureRound(state.posts, advType))}
        onOpen={(postId) => go({ name: 'detail', postId, back: { name: 'adventure' } })}
        onFrom={(scene) => go({ name: 'domain', domain: scene })}
        onBack={() => go({ name: 'home' })}
        onPublish={() => { if (need('发布')) return; go({ name: 'publish', back: { name: 'adventure' } }); }}
        onLook={() => go({ name: 'fulltree', mode: 'adventure', back: { name: 'adventure' } })}
      />
    );
  } else if (nav.name === 'detail') {
    body = (
      <Yj1Detail
        state={state}
        postId={nav.postId}
        onBack={() => go(nav.back || { name: 'home' })}
        onReply={(text) => { if (need('回复')) return; const r = dispatch({ type: 'ADD_REPLY', postId: nav.postId, text }); if (r && r.glowAdded) setToast('微光值 +1'); }}
        onRecognize={(replyId) => dispatch({ type: 'RECOGNIZE', postId: nav.postId, replyId })}
        onFriend={(to, text) => { const r = dispatch({ type: 'REQUEST_FRIEND', to, text }); if (!r.error) setToast('请求已送出'); }}
        onChat={(peerId) => go({ name: 'chat', peerId })}
      />
    );
  } else if (nav.name === 'fulltree') {
    body = (
      <Yj1FullTree
        state={state}
        mode={nav.mode}
        domain={nav.domain}
        round={round}
        onBack={() => go(nav.back || { name: 'home' })}
        onOpen={(postId) => go({ name: 'detail', postId, back: nav })}
        onWrite={() => { if (need('发布')) return; go({ name: 'publish', domain: nav.domain }); }}
      />
    );
  } else if (nav.name === 'help') {
    body = <Yj1Help state={state} onOpen={(postId) => go({ name: 'detail', postId })} />;
  } else if (nav.name === 'inbox') {
    body = (
      <Yj1Inbox
        state={state}
        onChat={(peerId) => go({ name: 'chat', peerId })}
        onAccept={(id) => { const r = dispatch({ type: 'ACCEPT_FRIEND', id }); if (r.peerId) go({ name: 'chat', peerId: r.peerId }); }}
        onDecline={(id) => dispatch({ type: 'DECLINE_FRIEND', id })}
      />
    );
  } else if (nav.name === 'chat') {
    body = (
      <Yj1Chat
        state={state}
        peerId={nav.peerId}
        error={formErr}
        onBack={() => go({ name: 'inbox' })}
        onSend={(text) => dispatch({ type: 'SEND_MESSAGE', peerId: nav.peerId, text })}
      />
    );
  } else if (nav.name === 'guide') {
    body = <Yj1Guide onBack={() => go({ name: 'me' })} />;
  } else if (nav.name === 'ledger') {
    body = (
      <Yj1Ledger
        state={state}
        metric={nav.metric}
        onBack={() => go({ name: 'me' })}
        onOpen={(postId) => go({ name: 'detail', postId, back: { name: 'ledger', metric: nav.metric } })}
      />
    );
  } else if (nav.name === 'me') {
    body = (
      <Yj1Profile
        state={state}
        onGuide={() => go({ name: 'guide' })}
        onMetric={(metric) => go({ name: 'ledger', metric })}
        onOpen={(postId) => go({ name: 'detail', postId, back: { name: 'me' } })}
        onPublish={() => { if (need('发布')) return; go({ name: 'publish' }); }}
        onAdventure={openAdventure}
        onLook={() => go({ name: 'fulltree', mode: 'mine', back: { name: 'me' } })}
        onAdvance={() => {
          const r = dispatch({ type: 'ADVANCE_DAY' });
          if (!r || r.error) return;
          if (r.day7) setToast('连续第 7 天：灵感值 +1，并额外 +5');
          else if (r.added) setToast('首次登录：灵感值 +' + r.added);
          else setToast('今天的登录已经领取');
        }}
        onLogout={() => { dispatch({ type: 'LOGOUT' }); go({ name: 'home' }); }}
        onReset={() => {
          try { localStorage.removeItem(YJ1_SEEN_KEY); } catch (e) {}
          dispatch({ type: 'RESET' });
          setState(makeSeed());
          setRound([]);
          setAdvType('');
          go({ name: 'home' });
          setToast('演示数据已重置');
        }}
      />
    );
  } else {
    body = (
      <Yj1Home
        onAdventure={openAdventure}
        onDomain={(domain) => go({ name: 'domain', domain })}
      />
    );
  }

  const showTab = ['home', 'feed', 'publish', 'inbox', 'me', 'domain', 'adventure', 'help'].indexOf(nav.name) >= 0;

  return (
    <IosFrame width={390} height={844} time="9:41" battery={84} darkMode screenBg={screenBg || '#0E1218'}>
      <div className="yj1-app yj1-night">
        {body}
        {showTab && (
          <Yj1Tab
            tab={tab}
            session={state.session}
            onNeed={(label) => setGate(label)}
            onTab={(id) => {
              if (id === 'publish') { if (need('发布')) return; go({ name: 'publish' }); return; }
              if (id === 'adventure') { openAdventure(); return; }
              go({ name: id });
            }}
          />
        )}
        <Yj1Banner gate={gate} onLogin={() => { setGate(null); go({ name: 'login' }); }} onClose={() => setGate(null)} />
        <Yj1Toast text={toast} onClose={() => setToast('')} />
      </div>
    </IosFrame>
  );
}

function Yj1Board() {
  const theme = {
    bg: '#E8E0D0',
    fg: '#1C1A16',
    muted: '#5C564C',
    accent: '#A83B2C',
    font: '"Noto Serif SC", "Newsreader", serif',
  };
  const logged = { session: 'jiangcheng' };
  const screens = [
    { id: 'feed', label: '游客读帖', note: '先读，不登录也能把字看完', main: true, node: <Yj1Phone preset={{}} initial={{ name: 'feed' }} /> },
    { id: 'detail', label: '一帖详情', note: '标了帮到我了后回响值加 1，并恢复 1 个灵感值', node: <Yj1Phone preset={logged} initial={{ name: 'detail', postId: 'n1' }} /> },
    { id: 'help', label: '可应之帖', note: '按技能收下与你有关的求助', node: <Yj1Phone preset={logged} initial={{ name: 'help' }} /> },
    { id: 'me', label: '三个数值', note: '问题、回答，以及每日登录', node: <Yj1Phone preset={logged} initial={{ name: 'me' }} /> },
    { id: 'chat', label: '等待回笔', note: '先送出一条，输入框被锁住', node: <Yj1Phone preset={logged} initial={{ name: 'chat', peerId: 'heqiming' }} /> },
    { id: 'inbox', label: '好友请求', note: '陈予安的开场白等你接受', node: <Yj1Phone preset={logged} initial={{ name: 'inbox' }} /> },
  ];
  return (
    <div>
      <Showboard
        layout="hero"
        theme={theme}
        title="刚好"
        kicker="刚好 · 一帖一书"
        lede={(
          <span style={{ display: 'block', maxWidth: 420 }}>
            <span style={{ display: 'block', fontWeight: 700 }}>{YJ1_DEFINITION}</span>
            <span style={{ display: 'block', marginTop: 8 }}>{YJ1_INSPIRATION_NOTE}</span>
            <span style={{ display: 'block', marginTop: 6 }}>{YJ1_GLOW_NOTE}</span>
            <span style={{ display: 'block', marginTop: 6 }}>{YJ1_ECHO_NOTE}</span>
          </span>
        )}
        heroY={440}
        screens={screens}
        phoneW={414}
        phoneH={868}
        footnote="每台手机都可以点。若要走完登录、写帖和私信的全程，打开上方「单机完整体验」。演示账号 江澄 / yuanjian"
      />
    </div>
  );
}

function Yj1Root() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  const solo = params.get('app') === '1' || !!shot || window.innerWidth <= 500;
  const map = {
    guest: { name: 'feed' },
    feed: { name: 'feed' },
    login: { name: 'login' },
    register: { name: 'register' },
    skills: { name: 'skills' },
    compose: { name: 'compose' },
    detail: { name: 'detail', postId: params.get('id') || 'n1' },
    help: { name: 'help' },
    profile: { name: 'me' },
    me: { name: 'me' },
    friends: { name: 'inbox' },
    inbox: { name: 'inbox' },
    chat: { name: 'chat', peerId: params.get('peer') || 'heqiming' },
    chatopen: { name: 'chat', peerId: 'linxiaoman' },
  };
  if (solo) {
    const initial = map[shot] || { name: 'feed' };
    const preset = (shot === 'guest' || shot === 'login' || shot === 'register' || !shot)
      ? (shot === 'login' || shot === 'register' || shot === 'guest' ? {} : { session: 'jiangcheng' })
      : { session: shot === 'skills' && params.get('fresh') ? null : 'jiangcheng' };
    // For app=1 full experience, use persist and start as guest unless already logged in
    const persist = shot ? null : 'yuanjian-dir1-ink';
    const presetForSolo = shot ? (
      shot === 'guest' || shot === 'login' || shot === 'register' ? {} : { session: 'jiangcheng' }
    ) : undefined;
    return (
      <div className={'yj1-solo' + (shot ? ' is-shot' : '')}>
        <Yj1Phone initial={initial} persistKey={persist} preset={presetForSolo} />
        {!shot && (
          <div className="yj1-solo-note">
            <p>刚好 · 单机完整体验。演示账号 江澄，密码 yuanjian。</p>
            <p><a href="index.html">返回展示板</a></p>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="yj1-boardpage">
      <div className="yj1-boardbar">
        <div>
          <strong>刚好</strong>
          <span>方向一 · 一帖一书</span>
        </div>
        <a className="yj1-bar-link" href="index.html?app=1">单机完整体验</a>
      </div>
      <Yj1Board />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Yj1Root />);
