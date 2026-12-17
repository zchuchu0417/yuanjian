const CATEGORIES = ['生活', '情绪', '学习', '技术', '办事'];
const CAT_HINT = {
  生活: '起居、邻里、日常琐事',
  情绪: '倾听、安慰、陪伴说话',
  学习: '功课、考试、陈述与方法',
  技术: '电脑、手机、网站与工具',
  办事: '流程、材料、窗口经验',
};
const DEMO_PASS = 'yuanjian';
const DOMAINS = ['情绪', '生活', '人际', '友情', '亲情', '婚姻', '爱情', '事业', '学业'];
const SCENES = ['经验求助', '职业求职', '本地小忙', '情绪陪伴', '技能交换', '找搭子'];
const NOTE_TYPES = ['求助', '分享'];
const YJ1_DATA_VERSION = 3;
const YJ1_LOCAL_NOTE = '只约公共场所、不交钱、不给住址';

function yj1SceneForDomain(domain) {
  if (domain === '事业') return '职业求职';
  if (domain === '情绪') return '情绪陪伴';
  return '经验求助';
}

function yj1NormalizeKind(type) {
  if (type === '分享' || type === '许愿' || type === '吐槽' || type === '求助') return type;
  return '求助';
}

function yj1IsAskType(type) {
  return type === '求助' || type === '经验求助' || type === '职业求职';
}

function yj1KindOf(post) {
  if (!post) return '';
  return yj1NormalizeKind(post.kind || post.type);
}

function yj1SceneOf(post) {
  if (!post) return '';
  if (SCENES.indexOf(post.scene) >= 0) return post.scene;
  return yj1SceneForDomain(post.domain);
}

function yj1IsAsk(post) {
  return yj1IsAskType(yj1KindOf(post));
}

function yj1IsRetired(post) {
  const kind = yj1KindOf(post);
  return kind === '许愿' || kind === '吐槽';
}

function yj1Caught(post) {
  return !!(post && yj1IsAsk(post) && (post.recognized || []).length > 0);
}

function yj1Tone(post) {
  if (yj1IsAsk(post)) return 'ask';
  const kind = yj1KindOf(post);
  if (kind === '许愿') return 'wish';
  if (kind === '吐槽') return 'rant';
  return 'share';
}

function yj1Chars(text) {
  return Array.from(text || '');
}

function yj1ClipTitle(text) {
  return yj1Chars(text).slice(0, 4).join('');
}
const DOMAIN_SKILL = {
  情绪: '情绪',
  生活: '生活',
  人际: '办事',
  友情: '情绪',
  亲情: '生活',
  婚姻: '情绪',
  爱情: '情绪',
  事业: '技术',
  学业: '学习',
};

function treeTitle(domain) {
  if (!domain || domain === '奇遇') return '奇遇树';
  return domain + '树';
}

function nowLabel() { return '刚刚'; }

function timeLabel(at) {
  if (at >= 90) return '今天';
  if (at >= 50) return '昨天';
  return '更早';
}

function note(id, domain, type, author, title, body, at, anonymous, replies, recognized, removed) {
  const kind = yj1NormalizeKind(type);
  return {
    id: id,
    domain: domain,
    scene: yj1SceneForDomain(domain),
    type: kind,
    author: author,
    title: title,
    body: body,
    at: at,
    anonymous: !!anonymous,
    cat: DOMAIN_SKILL[domain] || '生活',
    time: timeLabel(at),
    replies: replies || [],
    recognized: recognized || [],
    removed: !!removed,
    kind: kind,
  };
}

function makeSeed() {
  const users = {
    jiangcheng: { id: 'jiangcheng', name: '江澄', email: 'jiangcheng@mail.com', pass: DEMO_PASS, skills: ['技术', '生活'], inspiration: 7, glow: 2, echo: 4, streak: 6, lastLoginDay: -1 },
    linxiaoman: { id: 'linxiaoman', name: '林小满', skills: ['生活', '办事'], inspiration: 6, glow: 0, echo: 12, streak: 0, lastLoginDay: null },
    abei: { id: 'abei', name: '阿北', skills: ['技术'], inspiration: 5, glow: 1, echo: 8, streak: 0, lastLoginDay: null },
    chenan: { id: 'chenan', name: '陈予安', skills: ['学习', '情绪'], inspiration: 9, glow: 1, echo: 21, streak: 0, lastLoginDay: null },
    zhouwan: { id: 'zhouwan', name: '周晚晚', pass: DEMO_PASS, skills: ['情绪', '生活'], inspiration: 4, glow: 1, echo: 5, streak: 0, lastLoginDay: null },
    heqiming: { id: 'heqiming', name: '何启明', skills: ['办事', '生活'], inspiration: 8, glow: 2, echo: 16, streak: 0, lastLoginDay: null },
    suqinghe: { id: 'suqinghe', name: '苏青禾', skills: ['技术', '学习'], inspiration: 6, glow: 1, echo: 9, streak: 0, lastLoginDay: null },
  };
  const posts = [
    note('n1', '生活', '经验求助', 'linxiaoman', '搬家那天', '搬家那天，有人能在新家陪一下猫吗。这周六上午要从旧出租屋搬到两个地铁站外的新家。猫很认生，搬家公司进门它就会躲。希望有人能在新家先待两小时，让它有个熟面孔。我会准备好猫粮和饮用水。', 118, false, [
      { id: 'r1', author: 'heqiming', text: '我周末上午有空，可以过去陪。你把新家小区名发给我，我十点前到。', time: '今天' },
      { id: 'r2', author: 'chenan', text: '如果临时找不到人，也可以先把它放在习惯的小房间，少开门，会比一直抱着稳一些。', time: '今天' },
    ], ['r1']),
    note('n2', '生活', '吐槽', 'heqiming', '物业群又', '物业群又在转发水果团购。一周三次，群消息把停水通知都顶没了。不是反对团购，是想请物业把通知和广告分开。', 96, false, [
      { id: 'r12', author: 'jiangcheng', text: '通知和团购分成两个群，会好找很多。', time: '昨天' },
    ]),
    note('n3', '生活', '经验求助', 'linxiaoman', '求推荐能', '求推荐能上门的膝关节护理。家里老人膝关节不适，希望找过上门护理或可靠康复建议的人指一条路。', 80, false),
    note('n4', '学业', '经验求助', 'chenan', '论文答辩', '论文答辩的十分钟，怎么开头比较稳。想把研究问题在两分钟内讲清楚，后面再展开方法。求走过这条路的人分享开场结构。', 100, false, [
      { id: 'r6', author: 'zhouwan', text: '我是先用一句「我要回答的问题是……」开场，委员会往往就会安静下来。', time: '昨天' },
    ], ['r6']),
    note('n5', '学业', '许愿', 'suqinghe', '愿这学期', '愿这学期的阅读不再只是打卡。想真的读进去一本，而不是收藏夹里又多一个标题。', 60, false),
    note('n6', '学业', '吐槽', 'zhouwan', '小组作业', '小组作业里永远有人最后一晚才出现。不是不能帮忙，是希望一开始就把分工写下来。', 40, false),
    note('n7', '事业', '经验求助', 'abei', '个人站点', '个人站点卡在 GitHub Actions 部署。静态页已经能在本地预览，推上去之后 Action 一直停在 Deploy to Pages。日志看不太懂。如果你走过同样的坑，愿意远程看一眼。', 105, false, [
      { id: 'r3', author: 'suqinghe', text: '多半是 Pages 的 branch 没选对。先看设置是不是还停在 main，而工作流在发 gh-pages。', time: '今天' },
    ]),
    note('n8', '事业', '吐槽', 'jiangcheng', '周报写得', '周报写得越长，越像什么都没做成。真正推进的那一件，往往只有两行。', 55, false),
    note('n9', '婚姻', '许愿', 'linxiaoman', '愿我们还', '愿我们还能把小事说完。不是要解决所有分歧，只是晚饭后留十分钟，不看屏幕。', 66, false),
    note('n10', '婚姻', '分享', 'heqiming', '把家务写', '把家务写成一张两人都能改的清单。谁做了就划掉，不再靠记性互相猜。我们用了两个月，争吵少了一截。', 36, false),
    note('n11', '爱情', '经验求助', 'zhouwan', '不知道该', '不知道该不该把在意说得更明白。对方很忙，我又怕一句太重。想听别人怎么判断「现在说」和「再等等」。', 30, false, [
      { id: 'r8', author: 'linxiaoman', text: '我后来只问了一句：你这周有没有二十分钟。比写长信更容易得到回应。', time: '更早' },
      { id: 'r9', author: 'abei', text: '如果连一个具体的时间都约不出来，答案往往已经在那里了。', time: '更早' },
    ], ['r8', 'r9']),
    note('n12', '爱情', '吐槽', 'chenan', '已读不回', '已读不回被解释成「我在忙」已经第三次。忙可以理解，消失一整周再回来若无其事，让人不知道这段关系停在哪。', 28, false),
    note('n13', '爱情', '分享', 'linxiaoman', '把期待写', '把期待写成彼此听得懂的句子。「多陪陪我」改成「周六下午留两小时走路」。对方终于知道要做什么。', 88, false),
    note('n14', '亲情', '经验求助', 'suqinghe', '孩子一写', '孩子一写作业就崩溃，家长该先停在哪。不是要人来家里盯着。想知道别人怎么把「催」换成一个能执行的小步骤。', 48, false, [
      { id: 'r10', author: 'heqiming', text: '我们改成只约定开始的十分钟，做完就停。崩溃少在「永远写不完」。', time: '昨天' },
    ]),
    note('n15', '亲情', '分享', 'zhouwan', '晚饭时每', '晚饭时每人只讲一件今天的小事。不评价，不比较。家里人后来会自己开头。', 44, false),
    note('n16', '生活', '分享', 'zhouwan', '今天终于', '今天终于把拖了三个月的电话打完了。没有戏剧性，就是打完了。想记一下，免得明天又觉得自己什么都没做成。', 90, false),
    note('n17', '人际', '许愿', 'abei', '愿同事之', '愿同事之间的帮忙可以直说谢谢。不必变成欠情，也不必假装没关系。', 33, false),
    note('n18', '情绪', '分享', 'zhouwan', '不太想让', '不太想让熟人看见的一句。最近帮不上别人，自己的事也堆着，又觉得把这些发出来很矫情。写在这里，是因为这里的人不必认识我。', 95, true, [
      { id: 'r4', author: 'chenan', text: '能写下来就已经不是矫情。你要是想说得更细，我可以只在文字里听。', time: '昨天' },
    ]),
    note('n19', '情绪', '经验求助', 'chenan', '连续几天', '连续几天睡不着，怎么跟自己说才不会更慌。不是找人见面。想要一个能在夜里用的、很短的说法，提醒自己这不是永久的。', 52, false, [
      { id: 'r11', author: 'zhouwan', text: '我对自己说：现在只负责躺好，天亮再决定。把任务缩到这一夜。', time: '昨天' },
    ], ['r11']),
    note('n20', '生活', '经验求助', 'suqinghe', '第一次去', '第一次去派出所办临时身份证，要带什么。身份证丢了，下周要坐高铁。户籍不在这个城市。有人刚办过的话，想知道要带户口本还是只要报案回执。', 64, false, [
      { id: 'r5', author: 'heqiming', text: '我去年在本地办过。带身份证遗失报警回执和户口本复印件就够，现场再填表。建议早一点取号。', time: '昨天' },
    ]),
    note('n21', '生活', '经验求助', 'jiangcheng', '家里打印', '家里打印机连不上这台新电脑。换了笔记本之后，同一台打印机怎么也搜不到。系统是 macOS。如果有人愿意远程看一眼，我很感谢。', 58, false, [
      { id: 'r7', author: 'abei', text: '先确认两者在同一个 Wi-Fi，然后到系统设置的打印机里删掉旧设备再添一次。若是 USB，换一个口再试。', time: '更早' },
    ]),
    note('n22', '人际', '吐槽', 'abei', '说明书喜', '说明书喜欢把最关键的一步放在最后。翻到附录才看见「请先关机」。', 22, false),
    note('n23', '亲情', '许愿', 'heqiming', '愿家里的', '愿家里的晚饭还能慢慢吃完。不是要解决所有话，只是把碗放下的时候，还有一句今天的事。', 18, false),
    note('n-removed', '生活', '吐槽', 'abei', '这条已下', '这条已下架的违规示例。这里写了不该公开传播的内容，仅用于确认奇遇树不会把它捞出来。', 200, false, [], [], true),
  ];
  const friendRequests = [
    { id: 'fr1', from: 'chenan', to: 'jiangcheng', text: '看到你标了技术，想请教一个很小的问题，不着急。', status: 'pending', time: '今天 16:50', unread: true },
    { id: 'fr2', from: 'jiangcheng', to: 'suqinghe', text: '青禾你好，想请教一个站点部署的小问题，你方便时回我就好。', status: 'pending', time: '昨天 21:04', unread: false },
  ];
  const friends = [
    { a: 'jiangcheng', b: 'linxiaoman' },
  ];
  const chats = [
    {
      id: 'c-zhouwan',
      members: ['jiangcheng', 'zhouwan'],
      initiator: 'zhouwan',
      gate: 'waiting',
      unreadFor: ['jiangcheng'],
      messages: [
        { from: 'zhouwan', text: '江澄你好，看到你在事业树下写过部署的事。我想问一个很小的问题，不着急回。', time: '今天 16:40', at: 1640 },
      ],
    },
    {
      id: 'c-heqiming',
      members: ['jiangcheng', 'heqiming'],
      initiator: 'jiangcheng',
      gate: 'waiting',
      unreadFor: [],
      messages: [
        { from: 'jiangcheng', text: '何启明你好，看到你办过临时身份证。我想问户籍不在这个城市，只有报警回执，能不能直接取号？', time: '今天 15:08', at: 1508 },
      ],
    },
    {
      id: 'c-linxiaoman',
      members: ['jiangcheng', 'linxiaoman'],
      initiator: 'jiangcheng',
      gate: 'open',
      unreadFor: [],
      messages: [
        { from: 'jiangcheng', text: '小满你好，我周六上午可以来陪猫。大概几点比较好？', time: '今天 10:20', at: 1020 },
        { from: 'linxiaoman', text: '真的吗，太好了。搬家公司约的是九点，你十点到新家就正好。我把地址和门禁发你。', time: '今天 10:28', at: 1028 },
        { from: 'jiangcheng', text: '好，我十点到。有忌口吗，我顺路带点午饭。', time: '今天 10:31', at: 1031 },
        { from: 'linxiaoman', text: '不用特意带。猫怕大声，到了先轻敲一下就行。谢谢你。', time: '今天 10:36', at: 1036 },
        { from: 'jiangcheng', text: '好，我轻敲。到了再跟你说。', time: '今天 11:05', at: 1105 },
      ],
    },
  ];
  yj1SeedLedgers(users, posts);
  return { users, posts, friendRequests, friends, chats, session: null, didOnboard: false, clockDay: 0, version: YJ1_DATA_VERSION };
}

function yj1SyncMetrics(user) {
  const sum = (metric) => (user.ledger || []).reduce((n, row) => (row.metric === metric ? n + row.delta : n), 0);
  user.inspiration = sum('inspiration');
  user.glow = sum('glow');
  user.echo = sum('echo');
}

function yj1Book(user, metric, delta, text, extra) {
  if (!user.ledger) user.ledger = [];
  const row = { metric, delta, text, at: Date.now(), time: nowLabel() };
  if (extra) {
    if (extra.postId) row.postId = extra.postId;
    if (extra.replyId) row.replyId = extra.replyId;
    if (extra.at != null) row.at = extra.at;
    if (extra.time) row.time = extra.time;
  }
  user.ledger.push(row);
  yj1SyncMetrics(user);
  return row;
}

function yj1SeedLedgers(users, posts) {
  let at = 100;
  const stamp = (time) => { at += 10; return { at, time }; };
  Object.keys(users).forEach((id) => {
    const user = users[id];
    const lines = [];
    const helps = posts.filter((p) => p.author === id && yj1IsAsk(p) && !p.removed);
    const loginN = (user.inspiration || 0) - 5 + helps.length;
    if (loginN >= 0) {
      lines.push(Object.assign({ metric: 'inspiration', delta: 5, text: '注册赠送' }, stamp('更早')));
      helps.forEach((p) => {
        lines.push(Object.assign({ metric: 'inspiration', delta: -1, text: '发布求助《' + p.title + '》', postId: p.id }, stamp('昨天')));
      });
      for (let i = 0; i < loginN; i += 1) {
        lines.push(Object.assign({ metric: 'inspiration', delta: 1, text: '每日登录' }, stamp(i === loginN - 1 ? '昨天' : '更早')));
      }
    } else if (user.inspiration) {
      lines.push(Object.assign({ metric: 'inspiration', delta: user.inspiration, text: '此前累计' }, stamp('更早')));
    }
    const replies = [];
    posts.forEach((p) => (p.replies || []).forEach((r) => {
      if (r.author === id && p.author !== id) replies.push({ p, r });
    }));
    let glow = user.glow || 0;
    replies.forEach(({ p, r }) => {
      if (glow <= 0) return;
      lines.push(Object.assign({ metric: 'glow', delta: 1, text: '回复了《' + p.title + '》', postId: p.id, replyId: r.id }, stamp(r.time || '更早')));
      glow -= 1;
    });
    if (glow > 0) lines.push(Object.assign({ metric: 'glow', delta: glow, text: '更早的回复' }, stamp('更早')));
    let echo = user.echo || 0;
    posts.forEach((p) => (p.replies || []).forEach((r) => {
      if (echo <= 0 || r.author !== id || (p.recognized || []).indexOf(r.id) < 0) return;
      lines.push(Object.assign({ metric: 'echo', delta: 1, text: '帮到我了《' + p.title + '》', postId: p.id, replyId: r.id }, stamp('更早')));
      echo -= 1;
    }));
    if (echo > 0) lines.push(Object.assign({ metric: 'echo', delta: echo, text: '此前的帮到我了' }, stamp('更早')));
    user.ledger = lines;
    yj1SyncMetrics(user);
  });
}

function applyFirstLogin(user, day) {
  const prev = user.lastLoginDay;
  if (prev === day) return { added: 0, streak: user.streak || 0, day7: false, already: true };
  let streak;
  if (prev == null || day !== prev + 1) streak = 1;
  else streak = (user.streak || 0) >= 7 ? 1 : (user.streak || 0) + 1;
  const day7 = streak === 7;
  const base = Date.now();
  yj1Book(user, 'inspiration', 1, '每日登录', { at: base });
  if (day7) yj1Book(user, 'inspiration', 5, '连续第 7 天', { at: base + 1 });
  user.streak = streak;
  user.lastLoginDay = day;
  return { added: day7 ? 6 : 1, streak, day7, already: false };
}

function deep(o) { return JSON.parse(JSON.stringify(o)); }

function displayName(state, userId, opts) {
  opts = opts || {};
  if (opts.anonymous) return '匿名';
  const u = state.users[userId];
  return u ? u.name : '未知';
}

function isFriend(state, a, b) {
  return state.friends.some((f) => (f.a === a && f.b === b) || (f.a === b && f.b === a));
}

function findChat(state, a, b) {
  return state.chats.find((c) => c.members.includes(a) && c.members.includes(b));
}

function helpPostsFor(state, skills) {
  return state.posts.filter((p) => !p.removed && !yj1IsRetired(p) && yj1IsAsk(p) && skills && skills.indexOf(p.cat) >= 0);
}

function publicPosts(state) {
  return state.posts.filter((p) => p && !p.removed && !yj1IsRetired(p));
}

function sortLatest(list) {
  return list.slice().sort((a, b) => (b.at || 0) - (a.at || 0));
}

function sortHottest(list) {
  return list.slice().sort((a, b) => {
    const rc = (b.recognized || []).length - (a.recognized || []).length;
    if (rc) return rc;
    const rp = (b.replies || []).length - (a.replies || []).length;
    if (rp) return rp;
    return (b.at || 0) - (a.at || 0);
  });
}

function interleaveAdventure(list) {
  const latest = sortLatest(list);
  const hottest = sortHottest(list);
  const used = {};
  const out = [];
  let i = 0;
  let j = 0;
  while (i < latest.length || j < hottest.length) {
    while (i < latest.length && used[latest[i].id]) i += 1;
    if (i < latest.length) { used[latest[i].id] = 1; out.push(latest[i]); i += 1; }
    while (j < hottest.length && used[hottest[j].id]) j += 1;
    if (j < hottest.length) { used[hottest[j].id] = 1; out.push(hottest[j]); j += 1; }
  }
  return out;
}

function scatterNotes(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

function applyAction(state, action) {
  const s = deep(state);
  const me = s.session;
  switch (action.type) {
    case 'LOGIN': {
      const u = Object.values(s.users).find((x) => x.name === action.name && x.pass === action.pass);
      if (!u) return { state, error: '账号或密码不对' };
      s.session = u.id;
      const bonus = applyFirstLogin(u, s.clockDay || 0);
      return { state: s, needSkills: !(u.skills && u.skills.length), added: bonus.added, day7: bonus.day7, streak: bonus.streak };
    }
    case 'REGISTER': {
      if (!action.name || !action.pass || !action.email) return { state, error: '请填写账号、密码和邮箱' };
      if (Object.values(s.users).some((x) => x.name === action.name)) return { state, error: '这个账号已被使用' };
      const id = 'u' + Date.now();
      const today = s.clockDay || 0;
      const user = { id, name: action.name, email: action.email, pass: action.pass, skills: [], ledger: [], inspiration: 0, glow: 0, echo: 0, streak: 1, lastLoginDay: today };
      s.users[id] = user;
      yj1Book(user, 'inspiration', 5, '注册赠送');
      s.session = id;
      return { state: s, needSkills: true };
    }
    case 'SET_SKILLS': {
      if (!me) return { state, error: '请先登录' };
      const skills = action.skills || [];
      if (!skills.length) return { state, error: '至少选择一项技能' };
      s.users[me].skills = skills;
      return { state: s };
    }
    case 'LOGOUT':
      s.session = null;
      return { state: s };
    case 'RESET':
      return { state: makeSeed() };
    case 'ADD_POST': {
      if (!me) return { state, error: '请先登录' };
      const u = s.users[me];
      if (NOTE_TYPES.indexOf(action.postType) < 0) return { state, error: '请先选择求助或分享' };
      if (SCENES.indexOf(action.scene) < 0) return { state, error: '请选择场景' };
      if (!action.domain || DOMAINS.indexOf(action.domain) < 0) return { state, error: '请选择领域标签' };
      const title = (action.title || '').trim();
      if (!title) return { state, error: '标题不能为空' };
      if (yj1Chars(title).length > 4) return { state, error: '标题最多 4 个字，详细内容写在正文里' };
      const ask = yj1IsAskType(action.postType);
      if (ask && (u.inspiration || 0) < 1) return { state, error: '灵感值不足。公开求助会用去 1 个灵感值。' };
      const id = 'p' + Date.now();
      s.posts.unshift({
        id,
        type: action.postType,
        kind: action.postType,
        scene: action.scene,
        domain: action.domain,
        cat: DOMAIN_SKILL[action.domain] || '生活',
        author: me,
        title: title,
        body: action.body,
        anonymous: !!action.anonymous,
        time: nowLabel(),
        at: 1000 + (s.posts.reduce((m, p) => Math.max(m, p.at || 0), 0)),
        replies: [],
        recognized: [],
        removed: false,
      });
      if (ask) yj1Book(u, 'inspiration', -1, '发布求助《' + title + '》', { postId: id });
      return { state: s, postId: id };
    }
    case 'ADD_REPLY': {
      if (!me) return { state, error: '请先登录' };
      const p = s.posts.find((x) => x.id === action.postId);
      if (!p) return { state, error: '帖子不在了' };
      const reply = { id: 'r' + Date.now(), author: me, text: action.text, time: nowLabel() };
      p.replies.push(reply);
      let glowAdded = 0;
      if (p.author !== me && !p.removed) {
        const u = s.users[me];
        if (u) { yj1Book(u, 'glow', 1, '回复了《' + p.title + '》', { postId: p.id, replyId: reply.id }); glowAdded = 1; }
      }
      return { state: s, glowAdded };
    }
    case 'RECOGNIZE': {
      if (!me) return { state, error: '请先登录' };
      const p = s.posts.find((x) => x.id === action.postId);
      if (!p || p.author !== me) return { state, error: '只有发帖人可以标帮到我了' };
      if (p.recognized.indexOf(action.replyId) >= 0) return { state, error: '已经标过帮到我了' };
      if (p.recognized.length >= 3) return { state, error: '每帖最多 3 条帮到我了' };
      const reply = p.replies.find((r) => r.id === action.replyId);
      if (!reply) return { state, error: '找不到这条建议' };
      if (reply.author === me) return { state, error: '不能标自己的回复' };
      p.recognized.push(action.replyId);
      const helper = s.users[reply.author];
      if (helper) {
        const mark = { postId: p.id, replyId: reply.id };
        yj1Book(helper, 'echo', 1, '帮到我了《' + p.title + '》', mark);
        if (yj1IsAsk(p)) yj1Book(helper, 'inspiration', 1, '求助下帮到我了《' + p.title + '》', Object.assign({ at: Date.now() + 1 }, mark));
      }
      return { state: s };
    }
    case 'REQUEST_FRIEND': {
      if (!me) return { state, error: '请先登录' };
      if (me === action.to) return { state, error: '不能加自己' };
      if (isFriend(s, me, action.to)) return { state, error: '已经是好友' };
      if (s.friendRequests.some((r) => r.status === 'pending' && r.from === me && r.to === action.to)) return { state, error: '已经发过请求' };
      s.friendRequests.unshift({ id: 'fr' + Date.now(), from: me, to: action.to, text: action.text || '', status: 'pending' });
      return { state: s };
    }
    case 'ACCEPT_FRIEND': {
      if (!me) return { state, error: '请先登录' };
      const fr = s.friendRequests.find((r) => r.id === action.id && r.to === me && r.status === 'pending');
      if (!fr) return { state, error: '找不到这条请求' };
      fr.status = 'accepted';
      s.friends.push({ a: fr.from, b: fr.to });
      if (!findChat(s, fr.from, fr.to)) {
        s.chats.unshift({
          id: 'c' + Date.now(),
          members: [fr.from, fr.to],
          initiator: fr.from,
          gate: fr.text ? 'waiting' : 'open',
          unreadFor: [fr.to],
          messages: fr.text ? [{ from: fr.from, text: fr.text, time: nowLabel(), at: Date.now() }] : [],
        });
      }
      return { state: s, peerId: fr.from };
    }
    case 'DECLINE_FRIEND': {
      if (!me) return { state, error: '请先登录' };
      const fr = s.friendRequests.find((r) => r.id === action.id && r.to === me);
      if (fr) fr.status = 'declined';
      return { state: s };
    }
    case 'SEND_MESSAGE': {
      if (!me) return { state, error: '请先登录' };
      const text = (action.text || '').trim();
      if (!text) return { state, error: '请先写一句' };
      let chat = findChat(s, me, action.peerId);
      if (!chat) {
        chat = { id: 'c' + Date.now(), members: [me, action.peerId], initiator: me, gate: 'waiting', unreadFor: [], messages: [] };
        s.chats.unshift(chat);
      }
      const note = { from: me, text, time: nowLabel(), at: Date.now() };
      if (chat.gate === 'waiting') {
        const last = chat.messages[chat.messages.length - 1];
        if (last && last.from === me) return { state, error: '等待对方回复后才能继续' };
        chat.messages.push(note);
        if (last && last.from !== me) chat.gate = 'open';
        else if (!last) chat.gate = 'waiting';
        chat.unreadFor = (chat.unreadFor || []).filter((id) => id !== me);
        return { state: s };
      }
      chat.messages.push(note);
      chat.unreadFor = (chat.unreadFor || []).filter((id) => id !== me);
      return { state: s };
    }
    case 'MARK_READ': {
      if (!me) return { state, error: '请先登录' };
      const chat = findChat(s, me, action.peerId);
      if (!chat || (chat.unreadFor || []).indexOf(me) < 0) return { state };
      chat.unreadFor = chat.unreadFor.filter((id) => id !== me);
      return { state: s };
    }
    case 'ADVANCE_DAY': {
      if (!me) return { state, error: '请先登录' };
      const u = s.users[me];
      const next = u.lastLoginDay == null ? (s.clockDay || 0) : u.lastLoginDay + 1;
      s.clockDay = Math.max(s.clockDay || 0, next);
      const bonus = applyFirstLogin(u, next);
      return { state: s, added: bonus.added, day7: bonus.day7, streak: bonus.streak };
    }
    default:
      return { state };
  }
}

function persistState(key, state) {
  try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) {}
}
function migrateUser(u) {
  if (!u) return u;
  if (u.inspiration == null && typeof u.voice === 'number') u.inspiration = u.voice;
  if (u.echo == null && typeof u.kindness === 'number') u.echo = u.kindness;
  if (u.glow == null) u.glow = 0;
  if (u.inspiration == null) u.inspiration = 0;
  if (u.echo == null) u.echo = 0;
  if (u.streak == null) u.streak = 0;
  if (!u.ledger) {
    u.ledger = [];
    if (u.inspiration) u.ledger.push({ metric: 'inspiration', delta: u.inspiration, text: '此前累计', at: 1, time: '更早' });
    if (u.glow) u.ledger.push({ metric: 'glow', delta: u.glow, text: '此前累计', at: 1, time: '更早' });
    if (u.echo) u.ledger.push({ metric: 'echo', delta: u.echo, text: '此前累计', at: 1, time: '更早' });
  }
  yj1SyncMetrics(u);
  delete u.voice;
  delete u.kindness;
  delete u.weeklyInDays;
  return u;
}

function migratePost(p) {
  if (!p) return p;
  const kind = yj1NormalizeKind(p.kind || p.type);
  p.kind = kind;
  p.type = kind;
  if (SCENES.indexOf(p.scene) < 0) p.scene = yj1SceneForDomain(p.domain);
  if (!p.replies) p.replies = [];
  if (!p.recognized) p.recognized = [];
  return p;
}

function yj1RenameMark(text) {
  return String(text || '')
    .replace(/求助回复被认可/g, '求助下帮到我了')
    .replace(/回复被认可/g, '帮到我了')
    .replace(/此前的认可/g, '此前的帮到我了')
    .replace(/认可/g, '帮到我了');
}

function migrateState(s) {
  (s.posts || []).forEach(migratePost);
  Object.keys(s.users || {}).forEach((id) => {
    migrateUser(s.users[id]);
    ((s.users[id] && s.users[id].ledger) || []).forEach((row) => {
      if (row && row.text && row.text.indexOf('认可') >= 0) row.text = yj1RenameMark(row.text);
    });
  });
  if (s.clockDay == null) s.clockDay = 0;
  s.version = YJ1_DATA_VERSION;
  return s;
}

function loadState(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return makeSeed();
    const s = JSON.parse(raw);
    const base = makeSeed();
    if (!s.users || !s.posts) return base;
    if (!s.posts.length || s.posts.some((p) => !p.domain || DOMAINS.indexOf(p.domain) < 0)) return base;
    if (s.posts.some((p) => yj1Chars(p.title).length > 4)) return base;
    return migrateState(s);
  } catch (e) { return makeSeed(); }
}

function otherOf(chat, me) {
  return chat.members.find((x) => x !== me);
}

function incomingRequests(state, me) {
  return (state.friendRequests || []).filter((r) => r.to === me && r.status === 'pending');
}

function outgoingRequests(state, me) {
  return (state.friendRequests || []).filter((r) => r.from === me && r.status === 'pending');
}

function chatLastAt(chat) {
  const msgs = (chat && chat.messages) || [];
  const last = msgs[msgs.length - 1];
  return last && typeof last.at === 'number' ? last.at : 0;
}

function canRecognize(state, post, reply) {
  const me = state.session;
  if (!me || !post || !reply) return false;
  if (post.author !== me) return false;
  if (reply.author === me) return false;
  if (post.recognized.indexOf(reply.id) >= 0) return false;
  if (post.recognized.length >= 3) return false;
  return true;
}

function chatLockedFor(chat, me) {
  if (!chat) return false;
  if (chat.gate !== 'waiting') return false;
  const last = chat.messages[chat.messages.length - 1];
  return !!(last && last.from === me);
}
