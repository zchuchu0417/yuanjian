const CATEGORIES = ['生活', '情绪', '学习', '技术', '办事'];
const CAT_HINT = {
  生活: '起居、邻里、日常琐事',
  情绪: '倾听、安慰、陪伴说话',
  学习: '功课、考试、陈述与方法',
  技术: '电脑、手机、网站与工具',
  办事: '流程、材料、窗口经验',
};
const DEMO_PASS = 'yuanjian';

function nowLabel() { return '刚刚'; }

function makeSeed() {
  const users = {
    jiangcheng: { id: 'jiangcheng', name: '江澄', email: 'jiangcheng@mail.com', pass: DEMO_PASS, skills: ['技术', '生活'], inspiration: 7, glow: 2, echo: 4, streak: 6, lastLoginDay: -1 },
    linxiaoman: { id: 'linxiaoman', name: '林小满', skills: ['生活', '办事'], inspiration: 6, glow: 0, echo: 12, streak: 0, lastLoginDay: null },
    abei: { id: 'abei', name: '阿北', skills: ['技术'], inspiration: 5, glow: 1, echo: 8, streak: 0, lastLoginDay: null },
    chenan: { id: 'chenan', name: '陈予安', skills: ['学习', '情绪'], inspiration: 9, glow: 1, echo: 21, streak: 0, lastLoginDay: null },
    zhouwan: { id: 'zhouwan', name: '周晚晚', skills: ['情绪', '生活'], inspiration: 4, glow: 1, echo: 5, streak: 0, lastLoginDay: null },
    heqiming: { id: 'heqiming', name: '何启明', skills: ['办事', '生活'], inspiration: 8, glow: 2, echo: 16, streak: 0, lastLoginDay: null },
    suqinghe: { id: 'suqinghe', name: '苏青禾', skills: ['技术', '学习'], inspiration: 6, glow: 1, echo: 9, streak: 0, lastLoginDay: null },
  };
  const posts = [
    { id: 'p1', type: '求助', paid: '无偿', cat: '生活', author: 'linxiaoman', title: '搬家那天，有人能在新家陪一下猫吗', body: '这周六上午要从旧出租屋搬到两个地铁站外的新家。猫很认生，搬家公司进门它就会躲。希望有人能在新家先待两小时，让它有个熟面孔。我会准备好猫粮和饮用水。', time: '今天 09:14', replies: [
      { id: 'r1', author: 'heqiming', text: '我周末上午有空，可以过去陪。你把新家小区名发给我，我十点前到。', time: '今天 09:40' },
      { id: 'r2', author: 'chenan', text: '如果临时找不到人，也可以先把它放在习惯的小房间，少开门，会比一直抱着稳一些。', time: '今天 10:02' },
    ], recognized: [] },
    { id: 'p2', type: '求助', paid: '有偿', cat: '技术', author: 'abei', title: '个人站点卡在 GitHub Actions 部署', body: '静态页已经能在本地预览，推上去之后 Action 一直停在 Deploy to Pages。日志看不太懂。如果你走过同样的坑，愿意远程看一眼，我请一杯咖啡，或按你的时间给 200 元。', budget: '预算约 200 元，或请咖啡', time: '今天 11:02', replies: [
      { id: 'r3', author: 'suqinghe', text: '我上周刚踩过，多半是 Pages 的 branch 没选对。你先看设置里是不是还停在 main，而工作流在发 gh-pages。', time: '今天 11:31' },
    ], recognized: [] },
    { id: 'p3', type: '心声', paid: null, cat: '情绪', author: 'zhouwan', anonymous: true, title: '不太想让熟人看见的一句', body: '最近帮不上别人，自己的事也堆着，又觉得把这些发出来很矫情。写在这里，是因为这里的人不必认识我。', time: '昨天 22:41', replies: [
      { id: 'r4', author: 'chenan', text: '能写下来就已经不是矫情。你要是想说得更细，我可以只听，不给建议。', time: '昨天 23:06' },
    ], recognized: [] },
    { id: 'p4', type: '吐槽', paid: null, cat: '生活', author: 'heqiming', title: '物业群又在转发水果团购', body: '一周三次，群消息把停水通知都顶没了。不是反对团购，是想请物业把通知和广告分开。', time: '昨天 16:20', replies: [], recognized: [] },
    { id: 'p5', type: '求助', paid: '无偿', cat: '办事', author: 'suqinghe', title: '第一次去派出所办临时身份证，要带什么', body: '身份证丢了，下周要坐高铁。户籍不在这个城市。有人刚办过的话，想知道要带户口本还是只要报案回执。', time: '昨天 14:05', replies: [
      { id: 'r5', author: 'heqiming', text: '我去年在本地办过。带身份证遗失报警回执和户口本复印件就够，现场再填表。建议早一点取号。', time: '昨天 14:44' },
    ], recognized: [] },
    { id: 'p6', type: '求助', paid: '无偿', cat: '学习', author: 'chenan', title: '论文答辩的十分钟，怎么开头比较稳', body: '文科硕士，答辩委员里有两位不太熟我的方向。想把研究问题在两分钟内讲清楚，后面再展开方法。求走过这条路的人分享开场结构。', time: '11月27日', replies: [
      { id: 'r6', author: 'zhouwan', text: '我是先用一句「我要回答的问题是……」开场，委员会往往就会安静下来。然后才说材料和方法。', time: '11月27日' },
    ], recognized: [] },
    { id: 'p7', type: '心声', paid: null, cat: '情绪', author: 'zhouwan', anonymous: false, title: '今天终于把拖了三个月的电话打完了', body: '没有戏剧性，就是打完了。想记一下，免得明天又觉得自己什么都没做成。', time: '11月27日', replies: [], recognized: [] },
    { id: 'p8', type: '求助', paid: '有偿', cat: '生活', author: 'linxiaoman', title: '求推荐能上门的膝关节护理', body: '家里老人膝关节不适，希望找过上门护理或可靠康复建议的人指一条路。可以付咨询费，也先听无偿的经验。', budget: '可付咨询费', time: '11月26日', replies: [], recognized: [] },
    { id: 'p9', type: '求助', paid: '无偿', cat: '技术', author: 'jiangcheng', title: '家里打印机连不上这台新电脑', body: '换了笔记本之后，同一台打印机怎么也搜不到。系统是 macOS。如果有人愿意远程看一眼，我很感谢。', time: '11月26日', replies: [
      { id: 'r7', author: 'abei', text: '先确认两者在同一个 Wi-Fi，然后到系统设置的打印机里删掉旧设备再添一次。若是 USB，换一个口再试。', time: '11月26日' },
    ], recognized: [] },
  ];
  const friendRequests = [
    { id: 'fr1', from: 'chenan', to: 'jiangcheng', text: '看到你标了技术，想请教一个很小的问题，不着急。', status: 'pending' },
  ];
  const friends = [
    { a: 'jiangcheng', b: 'linxiaoman' },
  ];
  const chats = [
    {
      id: 'c-heqiming',
      members: ['jiangcheng', 'heqiming'],
      initiator: 'jiangcheng',
      gate: 'waiting',
      messages: [
        { from: 'jiangcheng', text: '何启明你好，看到你办过临时身份证。我想问户籍不在这个城市，只有报警回执，能不能直接取号？', time: '今天 15:08' },
      ],
    },
    {
      id: 'c-linxiaoman',
      members: ['jiangcheng', 'linxiaoman'],
      initiator: 'jiangcheng',
      gate: 'open',
      messages: [
        { from: 'jiangcheng', text: '小满你好，我周六上午可以来陪猫。大概几点比较好？', time: '今天 10:20' },
        { from: 'linxiaoman', text: '真的吗，太好了。搬家公司约的是九点，你十点到新家就正好。我把地址和门禁发你。', time: '今天 10:28' },
        { from: 'jiangcheng', text: '好，我十点到。有忌口吗，我顺路带点午饭。', time: '今天 10:31' },
        { from: 'linxiaoman', text: '不用特意带。猫怕大声，到了先轻敲一下就行。谢谢你。', time: '今天 10:36' },
      ],
    },
  ];
  return { users, posts, friendRequests, friends, chats, session: null, didOnboard: false, clockDay: 0 };
}

function applyFirstLogin(user, day) {
  const prev = user.lastLoginDay;
  if (prev === day) return { added: 0, streak: user.streak || 0, day7: false, already: true };
  let streak;
  if (prev == null || day !== prev + 1) streak = 1;
  else streak = (user.streak || 0) >= 7 ? 1 : (user.streak || 0) + 1;
  let added = 1;
  const day7 = streak === 7;
  if (day7) added += 5;
  user.inspiration = (user.inspiration || 0) + added;
  user.streak = streak;
  user.lastLoginDay = day;
  return { added, streak, day7, already: false };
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
  return state.posts.filter((p) => p.type === '求助' && skills && skills.indexOf(p.cat) >= 0);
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
      s.users[id] = { id, name: action.name, email: action.email, pass: action.pass, skills: [], inspiration: 5, glow: 0, echo: 0, streak: 1, lastLoginDay: today };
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
      if (action.postType === '求助') {
        if ((u.inspiration || 0) < 1) return { state, error: '灵感值不足。公开求助会用去 1 个灵感值。' };
        if (action.paid !== '无偿' && action.paid !== '有偿') return { state, error: '求助请标明无偿或有偿' };
        u.inspiration -= 1;
      }
      const id = 'p' + Date.now();
      s.posts.unshift({
        id,
        type: action.postType,
        paid: action.postType === '求助' ? action.paid : null,
        cat: action.cat,
        author: me,
        title: action.title,
        body: action.body,
        budget: action.paid === '有偿' ? (action.budget || '') : '',
        anonymous: !!action.anonymous && action.postType !== '求助',
        time: nowLabel(),
        replies: [],
        recognized: [],
      });
      return { state: s, postId: id };
    }
    case 'ADD_REPLY': {
      if (!me) return { state, error: '请先登录' };
      const p = s.posts.find((x) => x.id === action.postId);
      if (!p) return { state, error: '帖子不在了' };
      p.replies.push({ id: 'r' + Date.now(), author: me, text: action.text, time: nowLabel() });
      let glowAdded = 0;
      if (p.type === '求助' && p.author !== me) {
        const u = s.users[me];
        if (u) { u.glow = (u.glow || 0) + 1; glowAdded = 1; }
      }
      return { state: s, glowAdded };
    }
    case 'RECOGNIZE': {
      if (!me) return { state, error: '请先登录' };
      const p = s.posts.find((x) => x.id === action.postId);
      if (!p || p.author !== me) return { state, error: '只有发帖人可以认可' };
      if (p.recognized.indexOf(action.replyId) >= 0) return { state, error: '已经认可过这条' };
      if (p.recognized.length >= 3) return { state, error: '每帖最多认可 3 人' };
      const reply = p.replies.find((r) => r.id === action.replyId);
      if (!reply) return { state, error: '找不到这条建议' };
      if (reply.author === me) return { state, error: '不能认可自己' };
      p.recognized.push(action.replyId);
      const helper = s.users[reply.author];
      if (helper) {
        helper.echo = (helper.echo || 0) + 1;
        helper.inspiration = (helper.inspiration || 0) + 1;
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
          messages: fr.text ? [{ from: fr.from, text: fr.text, time: nowLabel() }] : [],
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
        chat = { id: 'c' + Date.now(), members: [me, action.peerId], initiator: me, gate: 'waiting', messages: [] };
        s.chats.unshift(chat);
      }
      if (chat.gate === 'waiting') {
        const last = chat.messages[chat.messages.length - 1];
        if (last && last.from === me) return { state, error: '等待对方回复后才能继续' };
        chat.messages.push({ from: me, text, time: nowLabel() });
        if (last && last.from !== me) chat.gate = 'open';
        else if (!last) chat.gate = 'waiting';
        return { state: s };
      }
      chat.messages.push({ from: me, text, time: nowLabel() });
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
  delete u.voice;
  delete u.kindness;
  delete u.weeklyInDays;
  return u;
}

function loadState(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return makeSeed();
    const s = JSON.parse(raw);
    const base = makeSeed();
    if (!s.users || !s.posts) return base;
    Object.keys(s.users).forEach((id) => migrateUser(s.users[id]));
    if (s.clockDay == null) s.clockDay = 0;
    return s;
  } catch (e) { return makeSeed(); }
}

function otherOf(chat, me) {
  return chat.members.find((x) => x !== me);
}

function incomingRequests(state, me) {
  return state.friendRequests.filter((r) => r.to === me && r.status === 'pending');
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
