const YJ1_ORBIT_KEY = 'yuanjian-orbit-seen';

function yj1SlipTexture(THREE, spec) {
  const canvas = document.createElement('canvas');
  canvas.width = 180;
  canvas.height = 420;
  const g = canvas.getContext('2d');
  const mine = spec.kind === 'mine';
  const reply = spec.kind === 'reply';
  const write = spec.kind === 'write';
  const red = mine || spec.kind === 'note';
  g.clearRect(0, 0, 180, 420);
  g.fillStyle = red ? '#C44738' : '#FBF6EE';
  g.beginPath();
  g.rect(8, 8, 164, 392);
  g.fill();
  if (red) {
    g.fillStyle = '#A83B2C';
    g.beginPath();
    g.moveTo(8, 400);
    g.lineTo(90, 372);
    g.lineTo(172, 400);
    g.closePath();
    g.fill();
  } else {
    g.strokeStyle = write ? '#C44738' : '#DCC8B4';
    g.lineWidth = 6;
    g.strokeRect(11, 11, 158, 386);
  }
  const ink = red ? '#FBF6EE' : '#A83B2C';
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (mine && spec.anon) {
    g.font = '28px "Noto Serif SC", serif';
    g.fillText('匿名', 90, 48);
  }
  const title = spec.title || '';
  const chars = yj1Chars(title).slice(0, 4);
  g.font = '72px "Ma Shan Zheng", "Noto Serif SC", serif';
  const top = (mine && spec.anon) ? 110 : 78;
  const step = 72;
  chars.forEach((ch, i) => {
    g.fillText(ch, 90, top + i * step);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function yj1OakFrames(THREE, renderer) {
  const loader = new THREE.TextureLoader();
  const maxA = renderer.capabilities.getMaxAnisotropy();
  return [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
    const tex = loader.load('art/oak-orbit-' + String(deg).padStart(3, '0') + '.jpg');
    tex.anisotropy = maxA;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
}

function Yj1OakStage({ slips, interactive, onOpen, onWrite, onDrag }) {
  const host = React.useRef(null);
  const openRef = React.useRef(onOpen);
  const writeRef = React.useRef(onWrite);
  const dragRef = React.useRef(onDrag);
  openRef.current = onOpen;
  writeRef.current = onWrite;
  dragRef.current = onDrag;
  const slipKey = (slips || []).map((s) => s.id + '|' + s.kind + '|' + s.title + '|' + (s.anon ? '1' : '0')).join(';');

  React.useEffect(() => {
    const el = host.current;
    const THREE = window.THREE;
    if (!el || !THREE) return undefined;
    let alive = true;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0, 2.15, 8.4);
    camera.lookAt(0, 2.15, 0);
    const frames = yj1OakFrames(THREE, renderer);
    const treeGeo = new THREE.PlaneGeometry(1, 1);
    const treeMatA = new THREE.MeshBasicMaterial({ map: frames[0], transparent: true, depthTest: false, depthWrite: false });
    const treeMatB = new THREE.MeshBasicMaterial({ map: frames[1], transparent: true, depthTest: false, depthWrite: false, opacity: 0 });
    treeMatA.toneMapped = false;
    treeMatB.toneMapped = false;
    const treeA = new THREE.Mesh(treeGeo, treeMatA);
    const treeB = new THREE.Mesh(treeGeo, treeMatB);
    treeA.position.set(0, 2.15, 0);
    treeB.position.set(0, 2.15, 0.02);
    treeA.renderOrder = 0;
    treeB.renderOrder = 1;
    scene.add(treeA);
    scene.add(treeB);
    const moonTex = new THREE.TextureLoader().load('art/moon.png');
    if (THREE.SRGBColorSpace) moonTex.colorSpace = THREE.SRGBColorSpace;
    const moonMat = new THREE.SpriteMaterial({ map: moonTex, transparent: true, depthTest: false, depthWrite: false });
    moonMat.toneMapped = false;
    const moonSprite = new THREE.Sprite(moonMat);
    moonSprite.renderOrder = 2;
    scene.add(moonSprite);
    const sprites = [];
    const list = slips || [];
    list.forEach((spec, i) => {
      const n = Math.max(list.length, 1);
      const map = yj1SlipTexture(THREE, spec);
      const mat = new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false });
      mat.toneMapped = false;
      const sprite = new THREE.Sprite(mat);
      sprite.renderOrder = 3;
      sprite.userData = spec;
      sprite.userData.angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      scene.add(sprite);
      sprites.push(sprite);
    });
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const state = { yaw: 0, vel: 0, drag: false, tap: false, moved: false, lx: 0, ly: 0, hover: null };

    const resize = () => {
      const w = el.clientWidth || 390;
      const h = el.clientHeight || 500;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const fitTree = () => {
      const dist = 8.4;
      const visH = 2 * dist * Math.tan((camera.fov * Math.PI / 180) / 2);
      const visW = visH * camera.aspect;
      const ai = 720 / 1280;
      const av = visW / visH;
      const ph = av > ai ? visW / ai : visH;
      const pw = av > ai ? visW : visH * ai;
      treeA.scale.set(pw, ph, 1);
      treeB.scale.set(pw, ph, 1);
    };
    const showFrame = () => {
      let deg = state.yaw * 180 / Math.PI;
      deg = ((deg % 360) + 360) % 360;
      const unit = deg / 45;
      const i0 = Math.floor(unit) % 8;
      const i1 = (i0 + 1) % 8;
      const blend = unit - Math.floor(unit);
      if (treeMatA.map !== frames[i0]) treeMatA.map = frames[i0];
      if (treeMatB.map !== frames[i1]) treeMatB.map = frames[i1];
      treeMatB.opacity = blend;
    };
    const right = new THREE.Vector3();
    const axisUp = new THREE.Vector3();
    const forward = new THREE.Vector3();
    const layoutSlips = () => {
      const rect = renderer.domElement.getBoundingClientRect();
      const w = rect.width || 390;
      const h = rect.height || 756;
      const sw = 36;
      const sh = 104;
      const cx = w / 2;
      const cy = Math.min(h * 0.52, h - 108);
      const Rx = Math.max(48, Math.min(148, w / 2 - 16 - sw / 2));
      const Ry = Math.max(48, Math.min(186, cy - 180, h - 24 - cy - sh / 2));
      const tanv = Math.tan((camera.fov * Math.PI / 180) / 2);
      const tanh = tanv * camera.aspect;
      right.set(1, 0, 0).applyQuaternion(camera.quaternion);
      axisUp.set(0, 1, 0).applyQuaternion(camera.quaternion);
      camera.getWorldDirection(forward);
      sprites.forEach((sprite) => {
        const rel = sprite.userData.angle - state.yaw;
        const front = Math.cos(rel) > 0;
        const s = front ? 1 : 0.86;
        const lift = state.hover === sprite ? 8 : 0;
        const px = cx + Math.cos(rel) * Rx;
        const py = cy + Math.sin(rel) * Ry - lift;
        const pw = sw * s;
        const ph = sh * s;
        const dist = front ? 6.4 : 7.6;
        const ndcX = (px / w) * 2 - 1;
        const ndcY = 1 - (py / h) * 2;
        sprite.position.copy(camera.position);
        sprite.position.addScaledVector(forward, dist);
        sprite.position.addScaledVector(right, ndcX * dist * tanh);
        sprite.position.addScaledVector(axisUp, ndcY * dist * tanv);
        sprite.scale.set((pw / w) * 2 * dist * tanh, (ph / h) * 2 * dist * tanv, 1);
        sprite.material.color.setHex(state.hover === sprite ? 0xfff4e4 : 0xffffff);
      });
      const moonPx = 88 * (w / 390);
      const moonPy = h < 680 ? 118 : 72 * (h / 756);
      const moonSize = 76 * (193 / 135);
      const distM = 7.2;
      moonSprite.position.copy(camera.position);
      moonSprite.position.addScaledVector(forward, distM);
      moonSprite.position.addScaledVector(right, ((moonPx / w) * 2 - 1) * distM * tanh);
      moonSprite.position.addScaledVector(axisUp, (1 - (moonPy / h) * 2) * distM * tanv);
      moonSprite.scale.set((moonSize / w) * 2 * distM * tanh, (moonSize / h) * 2 * distM * tanv, 1);
    };

    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      if (!state.drag) {
        state.yaw += state.vel;
        state.vel *= 0.9;
        if (Math.abs(state.vel) < 0.0004) state.vel = 0;
      }
      fitTree();
      showFrame();
      layoutSlips();
      renderer.render(scene, camera);
    };
    loop();

    const pick = (ev) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(pointer, camera);
      const hits = ray.intersectObjects(sprites, false);
      return hits[0] ? hits[0].object : null;
    };
    const setHover = (obj) => {
      if (state.hover === obj) return;
      state.hover = obj;
      renderer.domElement.style.cursor = obj ? 'pointer' : '';
    };
    const down = (ev) => {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (ev.cancelable) ev.preventDefault();
      state.moved = false;
      state.lx = ev.clientX;
      state.ly = ev.clientY;
      if (!interactive) {
        state.tap = true;
        return;
      }
      state.drag = true;
      state.vel = 0;
    };
    const move = (ev) => {
      if (state.tap && !interactive) {
        if (Math.abs(ev.clientX - state.lx) > 3 || Math.abs(ev.clientY - state.ly) > 3) state.moved = true;
      }
      if (interactive && state.drag) {
        const dx = ev.clientX - state.lx;
        if (Math.abs(dx) > 2) state.moved = true;
        const step = dx * 0.008;
        state.yaw += step;
        state.vel = step;
        state.lx = ev.clientX;
        if (state.moved && dragRef.current) dragRef.current();
        return;
      }
      setHover(pick(ev));
    };
    const up = (ev) => {
      const tapping = state.tap || state.drag;
      if (!tapping) return;
      state.drag = false;
      state.tap = false;
      if (!state.moved) {
        const obj = pick(ev);
        if (obj && obj.userData) {
          if (obj.userData.kind === 'write') { if (writeRef.current) writeRef.current(); }
          else if (openRef.current) openRef.current(obj.userData.id);
        }
      }
    };
    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    const refresh = () => {
      sprites.forEach((sprite) => {
        const next = yj1SlipTexture(THREE, sprite.userData);
        sprite.material.map.dispose();
        sprite.material.map = next;
        sprite.material.needsUpdate = true;
      });
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (alive) refresh(); });

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      ro.disconnect();
      dom.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      sprites.forEach((sprite) => {
        sprite.material.map.dispose();
        sprite.material.dispose();
      });
      frames.forEach((tex) => tex.dispose());
      moonTex.dispose();
      treeGeo.dispose();
      treeMatA.dispose();
      treeMatB.dispose();
      moonMat.dispose();
      renderer.dispose();
      if (dom.parentNode) dom.parentNode.removeChild(dom);
    };
  }, [interactive, slipKey]);

  return (
    <div className="yj1-oak" ref={host}>
      <span className="yj1-orbit-ring" />
    </div>
  );
}

function yj1FullSlips(state, mode, domain, round) {
  if (mode === 'mine') {
    const me = state.session;
    if (!me) return [];
    const posts = publicPosts(state);
    const own = posts.filter((p) => p.author === me).map((p) => ({
      id: p.id, title: p.title, kind: 'mine', anon: !!p.anonymous,
    }));
    const seen = {};
    posts.forEach((p) => {
      if (p.author === me || seen[p.id]) return;
      if ((p.replies || []).some((r) => r.author === me)) {
        seen[p.id] = true;
        own.push({ id: p.id, title: p.title, kind: 'reply', anon: false });
      }
    });
    return own;
  }
  const posts = mode === 'adventure' ? (round || []) : publicPosts(state).filter((p) => p.domain === domain);
  const slips = posts.slice(0, 8).map((p) => ({ id: p.id, title: p.title, kind: 'note', anon: false }));
  if (mode === 'domain') slips.push({ id: 'write', title: '写一帖', kind: 'write', anon: false });
  return slips;
}

function Yj1FullTree({ state, mode, domain, round, onBack, onOpen, onWrite }) {
  const slips = yj1FullSlips(state, mode, domain, round);
  const [tip, setTip] = React.useState(() => {
    try { return localStorage.getItem(YJ1_ORBIT_KEY) !== '1'; } catch (e) { return true; }
  });
  const title = mode === 'mine' ? '我的树' : (mode === 'adventure' ? '奇遇树' : treeTitle(domain));
  const hideTip = () => {
    setTip(false);
    try { localStorage.setItem(YJ1_ORBIT_KEY, '1'); } catch (e) {}
  };
  React.useEffect(() => {
    if (!tip) return undefined;
    const t = setTimeout(hideTip, 4200);
    return () => clearTimeout(t);
  }, [tip]);
  return (
    <div className="yj1-full yj1-sky-plain" onPointerDown={tip ? hideTip : undefined}>
      <button type="button" className="yj1-full-back" onClick={onBack}>返回</button>
      <p className="yj1-full-title">{title}</p>
      {domain === '情绪' && <p className="yj1-full-crisis">{YJ1_CRISIS}</p>}
      <Yj1OakStage slips={slips} interactive onOpen={onOpen} onWrite={mode === 'domain' ? onWrite : null} onDrag={hideTip} />
      {mode === 'mine' && slips.length === 0 && (
        <div className="yj1-mine-empty is-plain">
          <p>这棵树上还没有笺。</p>
          <p>去写一帖，或逛逛奇遇树。</p>
        </div>
      )}
      {tip && <p className="yj1-orbit-tip">拖动可绕树转动一整圈</p>}
    </div>
  );
}
