const YJ1_ORBIT_KEY = 'yuanjian-orbit-seen';
const YJ1_LEAF_FILES = [
  'cluster-01-lit-large.png',
  'cluster-02-lit-upper.png',
  'cluster-03-crown.png',
  'cluster-04-right-upper.png',
  'cluster-05-shadow-under.png',
  'cluster-06-lower-lit.png',
  'cluster-07-mid-mass.png',
  'cluster-08-edge-frond.png',
  'cluster-09-side-090.png',
  'cluster-10-back-180.png',
  'cluster-11-left-270.png',
  'cluster-12-crown-right.png',
];
const YJ1_LEAF_LIT = [0, 1, 5, 2, 3, 11];
const YJ1_LEAF_DARK = [4, 8, 10, 9];

function yj1KeyLeaf(img) {
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const g = canvas.getContext('2d');
  g.drawImage(img, 0, 0);
  const image = g.getImageData(0, 0, canvas.width, canvas.height);
  const d = image.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const gg = d[i + 1];
    const b = d[i + 2];
    const max = Math.max(r, gg, b);
    const leaf = gg > 42 || r > 78 || (gg > b + 10 && gg > 32);
    const x = (i / 4) % canvas.width;
    const y = Math.floor((i / 4) / canvas.width);
    const edge = Math.max(Math.abs(x / canvas.width - 0.5), Math.abs(y / canvas.height - 0.5));
    let alpha = d[i + 3];
    if (alpha < 12 || (!leaf && max < 58)) alpha = 0;
    else if (!leaf && max < 78) alpha = Math.round(alpha * ((max - 58) / 20));
    if (edge > 0.28) alpha = Math.round(alpha * Math.max(0, 1 - (edge - 0.28) / 0.22));
    d[i + 3] = alpha;
  }
  g.putImageData(image, 0, 0);
  return canvas;
}

function yj1LoadLeaf(THREE, url) {
  const tex = new THREE.CanvasTexture(document.createElement('canvas'));
  tex.needsUpdate = true;
  const img = new Image();
  img.onload = () => {
    tex.image = yj1KeyLeaf(img);
    tex.needsUpdate = true;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  };
  img.src = url;
  return tex;
}

function yj1Rand(seed) {
  let s = seed;
  return function rnd() {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function yj1SlipTexture(THREE, spec) {
  const canvas = document.createElement('canvas');
  canvas.width = 76;
  canvas.height = 236;
  const g = canvas.getContext('2d');
  const red = spec.kind === 'mine' || spec.kind === 'note';
  g.clearRect(0, 0, 76, 236);
  g.fillStyle = red ? '#C44738' : '#FBF6EE';
  g.fillRect(2, 2, 72, 232);
  if (red) {
    g.fillStyle = '#A83B2C';
    g.beginPath();
    g.moveTo(2, 234);
    g.lineTo(38, 214);
    g.lineTo(74, 234);
    g.closePath();
    g.fill();
  } else {
    g.strokeStyle = '#DCC8B4';
    g.lineWidth = 3;
    g.strokeRect(3, 3, 70, 230);
  }
  const ink = red ? '#FBF6EE' : '#A83B2C';
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (spec.kind === 'mine' && spec.anon) {
    g.font = '16px "Noto Serif SC", serif';
    g.fillText('匿名', 38, 22);
  }
  const chars = yj1Chars(spec.title || '').slice(0, 4);
  g.font = '28px "Ma Shan Zheng", "Noto Serif SC", serif';
  const top = (spec.kind === 'mine' && spec.anon) ? 58 : 46;
  const step = 44;
  chars.forEach((ch, i) => g.fillText(ch, 38, top + i * step));
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function yj1DotTexture(THREE, ask) {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const g = canvas.getContext('2d');
  const fill = ask === 'done' ? '#6E1F18' : '#FBF6EE';
  g.translate(16, 16);
  if (ask === 'half') {
    g.fillStyle = '#FBF6EE';
    g.beginPath();
    g.arc(0, 0, 10, Math.PI / 2, -Math.PI / 2, true);
    g.closePath();
    g.fill();
    g.strokeStyle = '#5C1812';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(0, -10);
    g.lineTo(0, 10);
    g.stroke();
  } else {
    g.fillStyle = fill;
    g.beginPath();
    g.arc(0, 0, 10, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = '#5C1812';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(0, 0, 12, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = '#FBF6EE';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(0, 0, 9, 0, Math.PI * 2);
  g.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function yj1SlipHeights(n) {
  const out = [];
  let y = 290;
  let dir = 1;
  for (let i = 0; i < n; i += 1) {
    out.push(y);
    const next = y + dir * 50;
    if (next > 350 || next < 230) dir *= -1;
    y += dir * 50;
    if (y > 350) y = 350;
    if (y < 230) y = 230;
  }
  return out;
}

function Yj1OakStage({ slips, interactive, onOpen }) {
  const host = React.useRef(null);
  const openRef = React.useRef(onOpen);
  openRef.current = onOpen;
  const slipKey = (slips || []).map((s) => s.id + '|' + s.kind + '|' + s.title + '|' + (s.anon ? '1' : '0') + '|' + (s.ask || '')).join(';');

  React.useEffect(() => {
    const el = host.current;
    const THREE = window.THREE;
    if (!el || !THREE) return undefined;
    let alive = true;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.sortObjects = true;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 4000);
    camera.position.set(0, 0, 1200);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0x6a7ea0, 0.55));
    const moonLight = new THREE.DirectionalLight(0xffe2b0, 1.35);
    moonLight.position.set(-180, 260, 80);
    scene.add(moonLight);
    const fill = new THREE.DirectionalLight(0x31425e, 0.35);
    fill.position.set(120, -40, 40);
    scene.add(fill);

    const loader = new THREE.TextureLoader();
    const barkMap = loader.load('art/oak-bark.jpg');
    barkMap.wrapS = THREE.RepeatWrapping;
    barkMap.wrapT = THREE.RepeatWrapping;
    barkMap.repeat.set(1, 2.5);
    if (THREE.SRGBColorSpace) barkMap.colorSpace = THREE.SRGBColorSpace;
    const barkMat = new THREE.MeshBasicMaterial({ map: barkMap, side: THREE.DoubleSide });
    const tree = new THREE.Group();
    scene.add(tree);
    const bole = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(48, 0),
      new THREE.Vector2(42, 30),
      new THREE.Vector2(34, 80),
      new THREE.Vector2(28, 150),
      new THREE.Vector2(22, 220),
      new THREE.Vector2(16, 290),
      new THREE.Vector2(11, 340),
    ], 9), barkMat);
    bole.position.set(62, -222, 10);
    tree.add(bole);
    const branches = [
      { x: -20, y: 20, z: 8, len: 180, rz: 1.05, rx: 0.15, r0: 5, r1: 11 },
      { x: -50, y: 90, z: -10, len: 150, rz: 0.7, rx: -0.25, r0: 4, r1: 8 },
      { x: 10, y: 70, z: 24, len: 120, rz: -0.45, rx: 0.35, r0: 4, r1: 8 },
      { x: 70, y: -10, z: -16, len: 110, rz: -0.85, rx: -0.2, r0: 4, r1: 9 },
      { x: -90, y: 150, z: 4, len: 100, rz: 1.2, rx: 0.05, r0: 3, r1: 6 },
    ];
    branches.forEach((b) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(b.r0, b.r1, b.len, 6), barkMat);
      mesh.position.set(b.x, b.y, b.z);
      mesh.rotation.z = b.rz;
      mesh.rotation.x = b.rx;
      tree.add(mesh);
    });
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      const root = new THREE.Mesh(new THREE.CylinderGeometry(5, 13, 110, 5), barkMat);
      root.position.set(62 + Math.cos(a) * 52, -248, Math.sin(a) * 30);
      root.rotation.z = Math.cos(a) * 1.05;
      root.rotation.x = -Math.sin(a) * 0.7;
      tree.add(root);
    }

    const leafMaps = YJ1_LEAF_FILES.map((name) => yj1LoadLeaf(THREE, 'art/oak-leaf-clusters/' + name));
    const rnd = yj1Rand(4817);
    const leafSprites = [];
    for (let i = 0; i < 58; i += 1) {
      const u = rnd();
      const v = rnd();
      const w = Math.pow(rnd(), 0.55);
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const px = Math.sin(phi) * Math.cos(theta) * 165 * w - 48;
      const py = Math.cos(phi) * 200 * w + 68;
      const pz = Math.sin(phi) * Math.sin(theta) * 120 * w;
      const lit = px < -10 && py > 68;
      const dark = px > 20 && py < 90;
      const pool = lit ? YJ1_LEAF_LIT : (dark ? YJ1_LEAF_DARK : [0, 1, 2, 3, 5, 6, 7, 11]);
      const map = leafMaps[pool[Math.floor(rnd() * pool.length)]];
      const mat = new THREE.SpriteMaterial({
        map,
        transparent: true,
        depthTest: true,
        depthWrite: true,
        alphaTest: 0.12,
      });
      mat.rotation = (rnd() - 0.5) * 0.5;
      const sp = new THREE.Sprite(mat);
      sp.position.set(px, py, pz);
      const sc = 110 + rnd() * 80;
      sp.scale.set(sc * (0.75 + rnd() * 0.5), sc * (0.7 + rnd() * 0.45), 1);
      sp.renderOrder = 1;
      tree.add(sp);
      leafSprites.push(sp);
    }

    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(70 * 3);
    const starRnd = yj1Rand(19);
    for (let i = 0; i < 70; i += 1) {
      starPos[i * 3] = (starRnd() - 0.5) * 390;
      starPos[i * 3 + 1] = 40 + starRnd() * 280;
      starPos[i * 3 + 2] = -40;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xf4efe4, size: 1.4, sizeAttenuation: false }));
    scene.add(stars);

    const ringPts = [];
    for (let i = 0; i <= 96; i += 1) {
      const a = (i / 96) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a) * 150, -222 + Math.sin(a) * 22, 30));
    }
    const ring = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(ringPts),
      new THREE.LineBasicMaterial({ color: 0xF0D58A, transparent: true, opacity: 0.35, depthTest: false })
    );
    ring.renderOrder = 2;
    scene.add(ring);

    const moonTex = loader.load('art/moon.png');
    if (THREE.SRGBColorSpace) moonTex.colorSpace = THREE.SRGBColorSpace;
    const moonMat = new THREE.SpriteMaterial({ map: moonTex, transparent: true, depthTest: false, depthWrite: false });
    moonMat.toneMapped = false;
    const moonSprite = new THREE.Sprite(moonMat);
    moonSprite.renderOrder = 5;
    scene.add(moonSprite);

    const dotTex = {
      empty: yj1DotTexture(THREE, 'empty'),
      half: yj1DotTexture(THREE, 'half'),
      done: yj1DotTexture(THREE, 'done'),
    };
    const list = slips || [];
    const n = Math.max(list.length, 1);
    const heights = yj1SlipHeights(list.length);
    const sprites = [];
    list.forEach((spec, i) => {
      const map = yj1SlipTexture(THREE, spec);
      const mat = new THREE.SpriteMaterial({ map, transparent: true, depthTest: true, depthWrite: false });
      mat.toneMapped = false;
      const sprite = new THREE.Sprite(mat);
      sprite.renderOrder = 4;
      sprite.userData = spec;
      sprite.userData.angle = (i / n) * Math.PI * 2;
      sprite.userData.screenY = heights[i];
      const shadow = new THREE.Sprite(new THREE.SpriteMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 0.28,
        depthTest: false,
        depthWrite: false,
      }));
      shadow.renderOrder = 3;
      scene.add(shadow);
      scene.add(sprite);
      let dot = null;
      if (spec.dot && spec.ask && dotTex[spec.ask]) {
        dot = new THREE.Sprite(new THREE.SpriteMaterial({
          map: dotTex[spec.ask],
          transparent: true,
          depthTest: false,
          depthWrite: false,
        }));
        dot.renderOrder = 6;
        scene.add(dot);
      }
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
      const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({
        color: 0xC8B48C,
        transparent: true,
        opacity: 0.6,
        depthTest: false,
      }));
      line.renderOrder = 3;
      scene.add(line);
      sprites.push({ sprite, shadow, dot, line, spec });
    });

    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const state = { yaw: 0, vel: 0, drag: false, tap: false, moved: false, lx: 0, hot: null };
    const DEG = Math.PI / 180;

    const resize = () => {
      const w = el.clientWidth || 390;
      const h = el.clientHeight || 756;
      renderer.setSize(w, h, false);
      camera.left = -w / 2;
      camera.right = w / 2;
      camera.top = h / 2;
      camera.bottom = -h / 2;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const layout = () => {
      const rect = renderer.domElement.getBoundingClientRect();
      const w = rect.width || 390;
      const h = rect.height || 756;
      const k = h / 756;
      tree.rotation.y = state.yaw;
      tree.scale.set(k, k, k);
      const rootY = h / 2 - 600 * k;
      ring.scale.set(k, k, 1);
      ring.position.set(0, rootY - (-222 * k), 0);
      moonSprite.position.set(40 * (w / 390) + 48 * k - w / 2, h / 2 - (66 * k + 48 * k), 80);
      moonSprite.scale.set(96 * k, 96 * k, 1);
      sprites.forEach((item) => {
        const ang = item.sprite.userData.angle + state.yaw;
        const facing = Math.cos(ang);
        const R = 125 * k;
        const sy = item.sprite.userData.screenY * k;
        let x = Math.sin(ang) * R;
        const z = Math.cos(ang) * R + 80;
        const yHang = h / 2 - sy;
        let fw = 38 * k;
        let fh = 118 * k;
        let opacity = 1;
        let clickable = false;
        let showDot = false;
        if (facing < 0) {
          item.sprite.visible = false;
          item.shadow.visible = false;
          item.line.visible = false;
          if (item.dot) item.dot.visible = false;
          item.sprite.userData.clickable = false;
          return;
        }
        if (facing > 0.45) {
          clickable = true;
          showDot = !!item.spec.dot;
        } else {
          const t = facing / 0.45;
          fw = (28 + (34 - 28) * t) * k;
          fh = (90 + (106 - 90) * t) * k;
          opacity = 0.55;
        }
        const half = fw / 2;
        const screenX = w / 2 + x;
        if (screenX - half < 16) x += 16 + half - screenX;
        if (screenX + half > w - 16) x -= screenX + half - (w - 16);
        const pressed = state.hot === item.sprite && clickable;
        const grow = pressed ? 1.04 : 1;
        item.sprite.visible = true;
        item.sprite.position.set(x, yHang - 18 * k - fh / 2, z);
        item.sprite.scale.set(fw * grow, fh * grow, 1);
        item.sprite.material.opacity = opacity;
        item.sprite.userData.clickable = clickable;
        item.shadow.visible = true;
        item.shadow.position.set(x, yHang - 18 * k - fh + 6 * k, z - 2);
        item.shadow.scale.set(fw * 0.8, 10 * k, 1);
        item.shadow.material.opacity = (pressed ? 0.55 : 0.28) * opacity;
        item.line.visible = opacity > 0.5 || facing > 0.2;
        const attr = item.line.geometry.attributes.position;
        attr.setXYZ(0, Math.sin(ang) * R, yHang, z);
        attr.setXYZ(1, x, yHang - 18 * k, z);
        attr.needsUpdate = true;
        if (item.dot) {
          item.dot.visible = showDot;
          item.dot.position.set(x + fw * grow / 2 - 6 * k, item.sprite.position.y + fh * grow / 2 - 8 * k, z + 4);
          item.dot.scale.set(8 * k, 8 * k, 1);
        }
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
      layout();
      renderer.render(scene, camera);
    };
    loop();

    const pick = (ev) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(pointer, camera);
      const hits = ray.intersectObjects(sprites.map((item) => item.sprite), false);
      const hit = hits.find((h) => h.object.visible && h.object.userData.clickable);
      return hit ? hit.object : null;
    };
    const down = (ev) => {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      if (ev.cancelable) ev.preventDefault();
      state.moved = false;
      state.lx = ev.clientX;
      state.hot = pick(ev);
      if (!interactive) {
        state.tap = true;
        return;
      }
      state.drag = true;
      state.vel = 0;
    };
    const move = (ev) => {
      if (state.tap && !interactive) {
        if (Math.abs(ev.clientX - state.lx) > 3) state.moved = true;
      }
      if (interactive && state.drag) {
        const dx = ev.clientX - state.lx;
        if (Math.abs(dx) > 2) {
          state.moved = true;
          state.hot = null;
        }
        const step = dx * 0.5 * DEG;
        state.yaw += step;
        state.vel = step;
        state.lx = ev.clientX;
        return;
      }
      renderer.domElement.style.cursor = pick(ev) ? 'pointer' : '';
    };
    const up = (ev) => {
      const tapping = state.tap || state.drag;
      if (!tapping) return;
      state.drag = false;
      state.tap = false;
      const maxExtra = 90 * DEG;
      const total = Math.abs(state.vel) / 0.1;
      if (total > maxExtra) state.vel = Math.sign(state.vel) * maxExtra * 0.1;
      if (!state.moved) {
        const obj = pick(ev);
        if (obj && obj.userData.clickable && openRef.current) openRef.current(obj.userData.id);
      }
      state.hot = null;
    };
    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!alive) return;
        sprites.forEach((item) => {
          const next = yj1SlipTexture(THREE, item.spec);
          item.sprite.material.map.dispose();
          item.sprite.material.map = next;
          item.sprite.material.needsUpdate = true;
        });
      });
    }

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      ro.disconnect();
      dom.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      sprites.forEach((item) => {
        item.sprite.material.map.dispose();
        item.sprite.material.dispose();
        item.shadow.material.dispose();
        item.line.geometry.dispose();
        item.line.material.dispose();
        if (item.dot) item.dot.material.dispose();
      });
      Object.keys(dotTex).forEach((key) => dotTex[key].dispose());
      leafMaps.forEach((tex) => tex.dispose());
      leafSprites.forEach((sp) => sp.material.dispose());
      barkMap.dispose();
      barkMat.dispose();
      tree.traverse((obj) => { if (obj.geometry) obj.geometry.dispose(); });
      starGeo.dispose();
      stars.material.dispose();
      ring.geometry.dispose();
      ring.material.dispose();
      moonTex.dispose();
      moonMat.dispose();
      renderer.dispose();
      if (dom.parentNode) dom.parentNode.removeChild(dom);
    };
  }, [interactive, slipKey]);

  return <div className="yj1-oak" ref={host} />;
}

function yj1SlipFromPost(p, kind) {
  return {
    id: p.id,
    title: p.title,
    kind,
    anon: !!p.anonymous,
    ask: yj1AskState(p),
    dot: kind !== 'reply',
  };
}

function yj1FullSlips(state, mode, domain, round) {
  if (mode === 'mine') {
    const me = state.session;
    if (!me) return [];
    const posts = sortLatest(publicPosts(state));
    const own = posts.filter((p) => p.author === me).map((p) => yj1SlipFromPost(p, 'mine'));
    const seen = {};
    posts.forEach((p) => {
      if (p.author === me || seen[p.id]) return;
      if ((p.replies || []).some((r) => r.author === me)) {
        seen[p.id] = true;
        own.push(yj1SlipFromPost(p, 'reply'));
      }
    });
    return own.slice(0, 12);
  }
  const posts = mode === 'adventure'
    ? (round || []).slice(0, 12)
    : sortLatest(publicPosts(state).filter((p) => p.domain === domain)).slice(0, 12);
  return posts.map((p) => yj1SlipFromPost(p, 'note'));
}

function Yj1FullTree({ state, mode, domain, round, onBack, onOpen, onWrite }) {
  const slips = yj1FullSlips(state, mode, domain, round);
  const [tip, setTip] = React.useState(() => {
    try { return localStorage.getItem(YJ1_ORBIT_KEY) !== '1'; } catch (e) { return true; }
  });
  const [fade, setFade] = React.useState(false);
  const title = mode === 'mine' ? '我的树' : (mode === 'adventure' ? '奇遇树' : treeTitle(domain));
  React.useEffect(() => {
    if (!tip) return undefined;
    const t = setTimeout(() => setFade(true), 2000);
    const t2 = setTimeout(() => {
      setTip(false);
      try { localStorage.setItem(YJ1_ORBIT_KEY, '1'); } catch (e) {}
    }, 2600);
    return () => { clearTimeout(t); clearTimeout(t2); };
  }, [tip]);
  return (
    <div className="yj1-full yj1-sky-plain">
      <button type="button" className="yj1-full-back" onClick={onBack}>返回</button>
      <p className="yj1-full-title">{title}</p>
      {domain === '情绪' && <p className="yj1-full-crisis">{YJ1_CRISIS}</p>}
      {slips.length > 0 && <Yj1OakStage slips={slips} interactive onOpen={onOpen} />}
      {slips.length === 0 && (
        <div className="yj1-mine-empty">
          <p>这棵树还没有笺</p>
          {mode === 'domain' && <p><button type="button" onClick={onWrite}>写一帖</button></p>}
          {mode === 'mine' && <p>去写一帖，或逛逛奇遇树。</p>}
        </div>
      )}
      {tip && slips.length > 0 && <p className={'yj1-orbit-tip' + (fade ? ' is-fade' : '')}>拖动可绕树转动一整圈</p>}
    </div>
  );
}
