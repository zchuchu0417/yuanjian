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

function yj1LoadTex(THREE, url, onLoad, onError) {
  const tex = new THREE.Texture();
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    tex.image = img;
    tex.needsUpdate = true;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    if (onLoad) onLoad(tex);
  };
  img.onerror = () => { if (onError) onError(); };
  img.src = url;
  return tex;
}

function yj1FallbackLeaf(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, 128, 128);
  g.fillStyle = '#5c6a3a';
  g.beginPath();
  g.ellipse(64, 70, 48, 36, -0.4, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#8a7a48';
  g.beginPath();
  g.ellipse(46, 48, 28, 20, 0.5, 0, Math.PI * 2);
  g.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function yj1BoleGeometry(THREE) {
  const rings = 32;
  const segs = 16;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let i = 0; i <= rings; i += 1) {
    const t = i / rings;
    const y = t * 200;
    let radius = 34 + Math.pow(1 - t, 1.05) * 12;
    if (t < 0.28) {
      const f = 1 - t / 0.28;
      radius = 46 + f * f * 58;
    }
    const cx = 0;
    const cz = Math.sin(t * 2.2) * 4;
    for (let j = 0; j <= segs; j += 1) {
      const a = (j / segs) * Math.PI * 2;
      const wobble = 1 + 0.12 * Math.sin(a * 3 + t * 5) + 0.07 * Math.sin(a * 5 - t * 3) + 0.04 * Math.cos(a * 2 + t * 9);
      const ridge = t < 0.24 ? 1 + 0.42 * Math.pow(Math.max(0, Math.cos(a * 3.0)), 2) * (1 - t / 0.24) : 1;
      const r = radius * wobble * ridge;
      positions.push(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r * 0.82);
      uvs.push(j / segs * 2, t * 3);
    }
  }
  const row = segs + 1;
  for (let i = 0; i < rings; i += 1) {
    for (let j = 0; j < segs; j += 1) {
      const a = i * row + j;
      indices.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function yj1Branch(THREE, mat, from, to, r0, r1) {
  const dir = new THREE.Vector3().subVectors(to, from);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(r1, r0, len, 10, 4);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return mesh;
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
  for (let i = 0; i < n; i += 1) out.push(372 + (i % 3) * 16);
  return out;
}

function yj1EnsureThree() {
  if (window.THREE) return Promise.resolve();
  if (yj1EnsureThree.pending) return yj1EnsureThree.pending;
  yj1EnsureThree.pending = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'vendor/three.min.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('three'));
    document.head.appendChild(script);
  });
  return yj1EnsureThree.pending;
}

function Yj1OakStage({ slips, interactive, onOpen }) {
  const host = React.useRef(null);
  const openRef = React.useRef(onOpen);
  openRef.current = onOpen;
  const slipKey = (slips || []).map((s) => s.id + '|' + s.kind + '|' + s.title + '|' + (s.anon ? '1' : '0') + '|' + (s.ask || '')).join(';');
  const [threeReady, setThreeReady] = React.useState(typeof window !== 'undefined' && !!window.THREE);
  React.useEffect(() => {
    if (window.THREE) { setThreeReady(true); return undefined; }
    let alive = true;
    yj1EnsureThree().then(() => { if (alive) setThreeReady(true); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  React.useEffect(() => {
    if (!threeReady) return undefined;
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

    scene.add(new THREE.AmbientLight(0xc5d0e4, 0.95));
    scene.add(new THREE.HemisphereLight(0xd7e2f4, 0x3a3328, 0.45));
    const moonLight = new THREE.DirectionalLight(0xffe7c2, 2.4);
    moonLight.position.set(-240, 340, 180);
    scene.add(moonLight);
    const fill = new THREE.DirectionalLight(0x8ea0c0, 0.55);
    fill.position.set(160, 40, 80);
    scene.add(fill);

    const barkMat = new THREE.MeshStandardMaterial({
      color: 0x8a6844,
      roughness: 0.78,
      metalness: 0,
      side: THREE.DoubleSide,
    });
    yj1LoadTex(THREE, 'art/oak-bark-lit.jpg', (tex) => {
      if (!alive) { tex.dispose(); return; }
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 3);
      tex.anisotropy = 8;
      barkMat.map = tex;
      barkMat.color.set(0xffffff);
      barkMat.needsUpdate = true;
    });
    const tree = new THREE.Group();
    scene.add(tree);
    const bole = new THREE.Mesh(yj1BoleGeometry(THREE), barkMat);
    bole.position.set(0, -222, 0);
    bole.renderOrder = 0;
    tree.add(bole);
    const limbN = 5;
    for (let i = 0; i < limbN; i += 1) {
      const a = (i / limbN) * Math.PI * 2;
      const from = new THREE.Vector3(Math.cos(a) * 18, -16, Math.sin(a) * 18);
      const to = new THREE.Vector3(Math.cos(a) * 62, 78, Math.sin(a) * 62);
      const mid = from.clone().lerp(to, 0.5);
      mid.y += 18;
      mid.x += Math.cos(a) * 10;
      mid.z += Math.sin(a) * 10;
      tree.add(yj1Branch(THREE, barkMat, from, mid, 15, 10));
      tree.add(yj1Branch(THREE, barkMat, mid, to, 10, 6));
    }

    const leafSprites = [];
    const leafReady = Array.from({ length: YJ1_LEAF_FILES.length }, () => null);
    const placeLeaves = () => {
      if (!alive || leafSprites.length) return;
      const rnd = yj1Rand(4817);
      const crown = { x: 0, y: 118, z: 0, rx: 158, ry: 128, rz: 158 };
      const addLeaf = (px, py, pz, pool, sc) => {
        const map = leafReady[pool[Math.floor(rnd() * pool.length)]];
        if (!map || !map.image || !map.image.width) return;
        const mat = new THREE.SpriteMaterial({
          map,
          transparent: true,
          depthTest: true,
          depthWrite: true,
          alphaTest: 0.45,
        });
        mat.rotation = (rnd() - 0.5) * 1.2;
        const sp = new THREE.Sprite(mat);
        const sy = sc * (0.78 + rnd() * 0.28);
        const top = 248;
        let y = py;
        if (y + sy / 2 > top) y = top - sy / 2;
        sp.position.set(px, y, pz);
        sp.scale.set(sc * (0.82 + rnd() * 0.36), sy, 1);
        sp.renderOrder = 1;
        tree.add(sp);
        leafSprites.push(sp);
      };
      const golden = Math.PI * (3 - Math.sqrt(5));
      const shells = [
        { n: 42, rad: 0.92, lit: true },
        { n: 28, rad: 0.62, lit: false },
      ];
      shells.forEach((shell) => {
        for (let i = 0; i < shell.n; i += 1) {
          const t = shell.n === 1 ? 0.5 : i / (shell.n - 1);
          const ny = 1 - t * 1.2;
          const ring = Math.sqrt(Math.max(0, 1 - ny * ny));
          const theta = i * golden;
          const lift = ny < 0.15 ? 0 : 1;
          const pool = (shell.lit && lift && ring > 0.35) ? YJ1_LEAF_LIT : YJ1_LEAF_DARK;
          addLeaf(
            crown.x + Math.cos(theta) * ring * crown.rx * shell.rad,
            crown.y + ny * crown.ry * shell.rad,
            crown.z + Math.sin(theta) * ring * crown.rz * shell.rad,
            pool,
            (shell.lit ? 132 : 118) + rnd() * 36
          );
        }
      });
    };
    YJ1_LEAF_FILES.forEach((name, index) => {
      yj1LoadTex(THREE, 'art/oak-leaf-clusters-alpha/' + name, (tex) => {
        if (!alive) { tex.dispose(); return; }
        leafReady[index] = tex;
        if (leafReady.every(Boolean)) placeLeaves();
      }, () => {
        if (!alive) return;
        leafReady[index] = yj1FallbackLeaf(THREE);
        if (leafReady.every(Boolean)) placeLeaves();
      });
    });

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

    const moonTex = yj1LoadTex(THREE, 'art/moon.png');
    if (THREE.SRGBColorSpace) moonTex.colorSpace = THREE.SRGBColorSpace;
    const moonMat = new THREE.SpriteMaterial({ map: moonTex, transparent: true, depthTest: false, depthWrite: false });
    moonMat.toneMapped = false;
    const moonSprite = new THREE.Sprite(moonMat);
    moonSprite.renderOrder = 20;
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
      const mat = new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false });
      mat.toneMapped = false;
      const sprite = new THREE.Sprite(mat);
      sprite.renderOrder = 8;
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
      shadow.renderOrder = 7;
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
        dot.renderOrder = 9;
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
      line.renderOrder = 7;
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
        const R = 148 * k;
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
      leafReady.forEach((tex) => { if (tex) tex.dispose(); });
      leafSprites.forEach((sp) => sp.material.dispose());
      if (barkMat.map) barkMat.map.dispose();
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
  }, [interactive, slipKey, threeReady]);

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
    : sortLatest(publicPosts(state).filter((p) => yj1SceneOf(p) === domain)).slice(0, 12);
  return posts.map((p) => yj1SlipFromPost(p, 'note'));
}

function yj1FullList(state, mode, scene) {
  const posts = publicPosts(state);
  if (mode === 'mine') {
    const me = state.session;
    if (!me) return [];
    return sortLatest(posts.filter((p) => p.author === me || (p.replies || []).some((r) => r.author === me)));
  }
  if (mode === 'adventure') return sortLatest(posts);
  return sortLatest(posts.filter((p) => yj1SceneOf(p) === scene));
}

function Yj1FullTree({ state, mode, domain, onBack, onOpen }) {
  const posts = yj1FullList(state, mode, domain);
  const title = mode === 'mine' ? '我的' : (mode === 'adventure' ? '奇遇树' : treeTitle(domain));
  return (
    <div className="yj1-col yj1-night-page">
      <header className="yj1-top">
        <button type="button" className="yj1-back" onClick={onBack}>返回</button>
        <p className="yj1-brand">{title}</p>
        <span />
      </header>
      {domain === '情绪陪伴' && <p className="yj1-crisis">{YJ1_CRISIS}</p>}
      <div className="yj1-scroll yj1-slip-rows">
        {posts.length === 0 && <p className="yj1-night-empty">这棵树还没有笺</p>}
        {posts.map((p) => (
          <button type="button" key={p.id} className="yj1-slip-row" onClick={() => onOpen(p.id)}>
            <span className="yj1-slip-row-title">{p.title}</span>
            <span className="yj1-slip-row-tags">
              <span className="yj1-label">{yj1KindOf(p)}</span>
              <span className="yj1-label">{p.domain}</span>
              {yj1Caught(p) && <span className="yj1-label">已接住</span>}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
