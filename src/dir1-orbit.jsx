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

function yj1LeafMap(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const g = canvas.getContext('2d');
  const wash = g.createRadialGradient(58, 54, 6, 64, 64, 62);
  wash.addColorStop(0, 'rgba(214, 176, 96, 0.95)');
  wash.addColorStop(0.42, 'rgba(92, 112, 58, 0.92)');
  wash.addColorStop(1, 'rgba(28, 40, 22, 0)');
  g.fillStyle = wash;
  g.beginPath();
  g.ellipse(64, 66, 54, 40, -0.5, 0, Math.PI * 2);
  g.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function yj1BarkMap(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const g = canvas.getContext('2d');
  g.fillStyle = '#4e3b2c';
  g.fillRect(0, 0, 64, 256);
  for (let y = 0; y < 256; y += 7) {
    g.strokeStyle = y % 14 === 0 ? '#2c2118' : '#6a5340';
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(16, y + 4, 40, y - 3, 64, y + 2);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function yj1MakeOak(THREE) {
  const group = new THREE.Group();
  const bark = new THREE.MeshStandardMaterial({ map: yj1BarkMap(THREE), color: 0x8a7058, roughness: 0.92 });
  const barkDark = new THREE.MeshStandardMaterial({ color: 0x3a2c22, roughness: 0.96 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.55, 2.3, 20), bark);
  trunk.position.y = 1.15;
  group.add(trunk);
  for (let i = 0; i < 6; i++) {
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.8, 6), barkDark);
    const a = (i / 6) * Math.PI * 2;
    root.position.set(Math.cos(a) * 0.36, 0.2, Math.sin(a) * 0.36);
    root.rotation.z = Math.cos(a) * 0.7;
    root.rotation.x = -Math.sin(a) * 0.55;
    group.add(root);
  }
  const leafMap = yj1LeafMap(THREE);
  const leafMat = new THREE.SpriteMaterial({ map: leafMap, transparent: true, depthWrite: false, color: 0x9aaa62 });
  const goldMat = new THREE.SpriteMaterial({ map: leafMap, transparent: true, depthWrite: false, color: 0xe0c080 });
  let seed = 11;
  const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 110; i++) {
    const a = rnd() * Math.PI * 2;
    const rad = Math.pow(rnd(), 0.65) * 1.25;
    const y = 2.15 + rnd() * 1.45;
    const sp = new THREE.Sprite(rnd() > 0.78 ? goldMat : leafMat);
    sp.renderOrder = 0;
    sp.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad * 0.82);
    const s = 0.42 + rnd() * 0.55;
    sp.scale.set(s * 1.15, s * 0.85, 1);
    group.add(sp);
  }
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(5.2, 40),
    new THREE.MeshStandardMaterial({ color: 0x1c2418, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  group.add(ground);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.85, 1.98, 72),
    new THREE.MeshBasicMaterial({ color: 0xF0D58A, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  group.add(ring);
  return group;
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
    scene.add(new THREE.AmbientLight(0x8ea0c0, 0.55));
    scene.add(new THREE.HemisphereLight(0xc5d2ee, 0x1a1810, 0.45));
    const moon = new THREE.DirectionalLight(0xffe1b0, 1.55);
    moon.position.set(-6, 8, 3);
    scene.add(moon);
    const fill = new THREE.DirectionalLight(0x6a7ea8, 0.35);
    fill.position.set(4, 3, -2);
    scene.add(fill);
    const oak = yj1MakeOak(THREE);
    scene.add(oak);
    const sprites = [];
    const list = slips || [];
    list.forEach((spec, i) => {
      const n = Math.max(list.length, 1);
      const map = yj1SlipTexture(THREE, spec);
      const mat = new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false });
      mat.toneMapped = false;
      const sprite = new THREE.Sprite(mat);
      sprite.renderOrder = 2;
      sprite.userData = spec;
      sprite.userData.angle = (i / n) * Math.PI * 2 - Math.PI / 2;
      scene.add(sprite);
      sprites.push(sprite);
    });
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const state = { yaw: 0.55, vel: 0, drag: false, tap: false, moved: false, lx: 0, ly: 0, hover: null };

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

    const placeCamera = () => {
      const r = 8.4;
      camera.position.set(Math.sin(state.yaw) * r, 2.15, Math.cos(state.yaw) * r);
      camera.lookAt(0, 2.15, 0);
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
      const cy = h * 0.4;
      const Rx = Math.max(48, Math.min(148, w / 2 - 16 - sw / 2));
      const Ry = Math.max(48, Math.min(186, cy - 56 - sh / 2, h - 16 - cy - sh / 2));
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
    };

    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      if (!state.drag) {
        state.yaw += state.vel;
        state.vel *= 0.9;
        if (Math.abs(state.vel) < 0.0004) state.vel = 0;
      }
      placeCamera();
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
      oak.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
      renderer.dispose();
      if (dom.parentNode) dom.parentNode.removeChild(dom);
    };
  }, [interactive, slipKey]);

  return <div className="yj1-oak" ref={host} />;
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
    <div className="yj1-full yj1-sky" onPointerDown={tip ? hideTip : undefined}>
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
