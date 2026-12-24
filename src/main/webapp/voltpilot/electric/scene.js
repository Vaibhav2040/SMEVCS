import * as T from "./three.module.min.js";
const canvas = document.querySelector("canvas"),
  poster = document.querySelector("img"),
  footer = document.querySelector("footer");
const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
if (gl) init();
function init() {
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(26, 1.65, 0.1, 60);
  const rig = new T.Group();
  scene.add(rig);
  const V = (...p) => new T.Vector3(...p);
  function mesh(geo, mat, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, mat);
    rig.add(m);
    m.position.set(x, y, z);
    return m;
  }
  const paint = (color, metalness = 0.6, roughness = 0.26) =>
    new T.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      side: T.DoubleSide,
    });
  const lit = (color) => new T.MeshBasicMaterial({ color });
  const silver = paint(0xa4b2b2, 0.83, 0.21),
    glass = paint(0x071516, 0.55, 0.12),
    black = paint(0x090e10, 0.1, 0.58),
    trim = paint(0x1a2527),
    chrome = paint(0xd1dbdc, 0.84),
    green = lit(0x42ff92),
    red = lit(0xff2233);
  const env = document.createElement("canvas");
  env.width = 1024;
  env.height = 512;
  const ctx = env.getContext("2d"),
    gradient = ctx.createLinearGradient(0, 0, 0, 512);
  for (const [offset, color] of [
    [0, "#82b7ab"],
    [0.28, "#faffff"],
    [0.36, "#203335"],
    [0.48, "#031414"],
    [0.55, "#54756f"],
    [0.8, "#0c1917"],
    [1, "#010203"],
  ])
    gradient.addColorStop(offset, color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = "white";
  for (const x of [40, 280, 600, 880]) ctx.fillRect(x, 80, 24, 180);
  scene.environment = new T.CanvasTexture(env);
  scene.environment.mapping = T.EquirectangularReflectionMapping;
  scene.environment.colorSpace = T.SRGBColorSpace;
  scene.add(new T.HemisphereLight(0xeaffff, 0x538579, 1));
  const key = new T.DirectionalLight(0xfff9ec, 2.3);
  key.position.set(-4, 6, 2);
  scene.add(key);
  function tube(points, r, mat) {
    const curve = new T.CatmullRomCurve3(points.map((p) => V(...p)));
    mesh(new T.TubeGeometry(curve, 64, r, 10), mat);
    return curve;
  }
  function box(x, y, z, w, h, d, mat) {
    return mesh(new T.BoxGeometry(w, h, d), mat, x, y, z);
  }
  function disc(x, y, z, r, d, mat) {
    const m = mesh(new T.CylinderGeometry(r, r, d, 48), mat, x, y, z);
    m.rotation.x = Math.PI / 2;
    return m;
  }
  // Loft transverse sections along the wheelbase. Each row gives x, half-width, base and crown.
  function shell(rows, profile, mat) {
    const pos = [],
      indices = [],
      n = profile.length;
    rows.forEach(([x, w, b, h], i) => {
      profile.forEach(([u, v], j) => {
        pos.push(x, b + (h - b) * v, w * u);
        if (i) {
          const a = (i - 1) * n + j,
            c = (i - 1) * n + ((j + 1) % n);
          indices.push(a, c, c + n, a, c + n, a + n);
        }
      });
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    mesh(geo, mat);
  }
  const symmetric = (half) => [
    ...half,
    ...half
      .slice(1, -1)
      .reverse()
      .map(([u, v]) => [-u, v]),
  ];
  shell(
    [
      [-2.4, 0.001, 0.75, 0.76],
      [-2.38, 0.81, 0.35, 0.99],
      [-2.32, 0.94, 0.24, 1.06],
      [-2.12, 1, 0.19, 1.09],
      [-1.6, 1.03, 0.17, 1.1],
      [-1.11, 0.99, 0.16, 1.064],
      [-0.3, 0.976, 0.16, 1.01],
      [0.95, 0.98, 0.16, 1.01],
      [1.59, 1.01, 0.16, 0.99],
      [2.07, 0.97, 0.19, 0.88],
      [2.36, 0.83, 0.22, 0.73],
      [2.41, 0.01, 0.45, 0.48],
    ],
    symmetric([
      [0, 1],
      [0.74, 0.99],
      [0.92, 0.94],
      [0.99, 0.85],
      [1, 0.78],
      [0.984, 0.6],
      [0.95, 0.31],
      [0.97, 0.14],
      [0.91, 0],
      [0, 0],
    ]),
    silver,
  );
  const roof = [
    [-2.15, 0.79, 1, 1.12],
    [-1.68, 0.835, 1, 1.2],
    [-1.05, 0.855, 0.99, 1.43],
    [-0.63, 0.865, 0.97, 1.52],
    [0, 0.87, 0.97, 1.525],
    [0.42, 0.875, 0.96, 1.45],
    [1.25, 0.87, 0.95, 1.02],
    [1.35, 0.84, 0.94, 0.97],
  ];
  shell(
    roof,
    symmetric([
      [0, 1],
      [0.58, 0.993],
      [0.79, 0.94],
      [0.86, 0.81],
      [1, 0.08],
      [1, 0],
      [0, 0],
    ]),
    glass,
  );
  for (const s of [-1, 1]) {
    tube(
      roof.map(([x, w, b, h]) => [x, b + (h - b) * 0.92, s * w * 0.8]),
      0.032,
      silver,
    );
    tube(
      roof.map(([x, w, b]) => [x, b + 0.036, s * w]),
      0.018,
      chrome,
    );
    tube(
      [
        [-0.23, 1, s * 0.87],
        [-0.32, 1.45, s * 0.74],
      ],
      0.043,
      trim,
    );
    tube(
      [
        [-1.9, 1.05, s * 0.8],
        [-1.16, 1.34, s * 0.72],
      ],
      0.055,
      silver,
    );
    tube(
      [
        [-1.15, 0.22, s * 0.95],
        [0, 0.18, s * 0.97],
        [1.2, 0.22, s * 0.96],
      ],
      0.044,
      trim,
    );
    for (const x of [-0.98, 0.14])
      box(x, 0.85, s * 0.997, 0.18, 0.024, 0.018, trim);
    for (const x of [-1.54, 1.54]) {
      disc(x, 0.43, s * 0.97, 0.478, 0.126, black);
      disc(x, 0.43, s * 1.02, 0.423, 0.21, black);
      disc(x, 0.43, s * 1.134, 0.328, 0.022, chrome);
      disc(x, 0.43, s * 1.15, 0.305, 0.02, trim);
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        const spoke = box(
          x + 0.17 * Math.sin(a),
          0.43 + 0.17 * Math.cos(a),
          s * 1.166,
          0.042,
          0.28,
          0.021,
          chrome,
        );
        spoke.rotation.z = -a + 0.22;
      }
      disc(x, 0.43, s * 1.18, 0.078, 0.03, trim);
    }
    tube(
      [
        [1.93, 0.78, s * 0.98],
        [2.2, 0.72, s * 0.93],
        [2.35, 0.67, s * 0.84],
      ],
      0.017,
      lit(0xeaffff),
    );
  }
  const lights = [
    [-2.07, 0.9, -1],
    [-2.35, 0.86, -0.94],
    [-2.41, 0.83, -0.78],
    [-2.42, 0.83, 0],
    [-2.41, 0.83, 0.78],
    [-2.35, 0.86, 0.94],
    [-2.07, 0.9, 1],
  ];
  tube(lights, 0.057, trim);
  tube(
    lights.map(([x, y, z]) => [x - 0.05, y, z * 1.018]),
    0.026,
    red,
  );
  tube(
    [
      [-2.3, 0.32, -0.9],
      [-2.41, 0.28, 0],
      [-2.3, 0.32, 0.9],
    ],
    0.09,
    trim,
  );
  box(-2.411, 0.54, 0, 0.02, 0.13, 0.48, trim);
  disc(-1.56, 1, 1.044, 0.136, 0.11, trim);
  disc(-1.56, 1, 1.106, 0.105, 0.023, green);
  disc(-1.56, 1, 1.15, 0.078, 0.12, black);
  // Thin illuminated edge along the charging pedestal.
  const post = 2.68;
  box(post, 0.05, 1.69, 0.54, 0.1, 0.72, trim);
  box(post, 1.14, 1.69, 0.31, 2.2, 0.53, silver);
  box(post - 0.16, 1.14, 1.69, 0.026, 2.13, 0.49, glass);
  box(post, 1.14, 1.97, 0.28, 2.12, 0.016, trim);
  box(post - 0.18, 1.38, 1.84, 0.02, 1.35, 0.034, green);
  box(post - 0.18, 1.77, 1.615, 0.025, 0.24, 0.24, black);
  box(post - 0.2, 1.77, 1.615, 0.02, 0.025, 0.14, green);
  const control = [
    [2.46, 1.27, 1.85],
    [2.29, 1.11, 2.14],
    [1.9, 0.29, 2.38],
    [1.25, 0.065, 2.48],
    [0.22, 0.054, 2.49],
    [-0.76, 0.11, 2.36],
    [-1.35, 0.54, 2.02],
    [-1.56, 0.96, 1.56],
    [-1.56, 1, 1.21],
  ];
  tube(control, 0.046, black);
  const cable = tube(
    control.map(([x, y, z]) => [x - 0.025, y + 0.006, z + 0.03]),
    0.022,
    green,
  );
  const pulse = mesh(new T.SphereGeometry(0.042, 16, 12), lit(0xffffff));
  const glow = new T.PointLight(0x00ff75, 1, 1.6);
  rig.add(glow);
  const socketLight = new T.PointLight(0x00ff77, 0.45, 1);
  socketLight.position.set(-1.55, 1.06, 1.34);
  rig.add(socketLight);
  const shadow = document.createElement("canvas");
  shadow.width = shadow.height = 128;
  const sc = shadow.getContext("2d"),
    g = sc.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "white");
  g.addColorStop(0.66, "#ffffffba");
  g.addColorStop(1, "#fff0");
  sc.fillStyle = g;
  sc.fillRect(0, 0, 128, 128);
  function pool(x, z, w, d, color, opacity) {
    const plane = mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({
        map: new T.CanvasTexture(shadow),
        transparent: true,
        color,
        opacity,
        depthWrite: false,
      }),
      x,
      0.003,
      z,
    );
    plane.rotation.x = -Math.PI / 2;
  }
  pool(0, 0, 6.5, 3.7, 0x000000, 0.95);
  pool(0.6, 2.45, 3.3, 1.4, 0x00f873, 0.27);
  pool(-2.45, 0, 1, 2.4, 0xff2424, 0.21);
  const views = [-0.69, -0.42, -0.09],
    buttons = [...document.querySelectorAll("div button")];
  let angle = views[0],
    target = angle,
    drag,
    last,
    time = 0,
    frame;
  const motion = document.querySelector("#motion"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let playing = !reduce.matches;
  function render(now) {
    frame = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    if (playing && !drag) time += dt;
    angle += (target - angle) * (playing ? 0.12 : 1);
    const a = angle + 0.036 * Math.sin(time * 0.48);
    camera.position.set(10.6 * Math.sin(a), 3.04, 10.6 * Math.cos(a) + 0.55);
    camera.lookAt(0, 0.79, 0.55);
    cable.getPointAt((time * 0.34) % 1, pulse.position);
    glow.position.copy(pulse.position);
    renderer.render(scene, camera);
    if (playing && !drag) request();
  }
  function request() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function resize() {
    renderer.setSize(
      Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.6)),
      Math.round(canvas.clientHeight * Math.min(devicePixelRatio, 1.6)),
      false,
    );
    request();
  }
  function toggle(on) {
    playing = on;
    motion.textContent = on ? "Ⅱ" : "";
    motion.setAttribute("aria-label", on ? "Pause motion" : "Play motion");
    request();
  }
  motion.onclick = () => toggle(!playing);
  reduce.onchange = () => toggle(!reduce.matches);
  function select(value) {
    target = value;
    buttons.forEach((b, i) =>
      b.setAttribute("aria-pressed", String(views[i] === target)),
    );
    request();
  }
  buttons.forEach((b, i) => (b.onclick = () => select(views[i])));
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, angle };
  };
  canvas.onpointermove = (e) => {
    if (drag)
      select(
        (angle = T.MathUtils.clamp(
          drag.angle + (e.clientX - drag.x) * 0.004,
          -1.08,
          0.22,
        )),
      );
  };
  canvas.onlostpointercapture = () => {
    drag = null;
    request();
  };
  canvas.onwebglcontextlost = () => {
    cancelAnimationFrame(frame);
    canvas.hidden = footer.hidden = true;
    poster.hidden = false;
  };
  canvas.hidden = false;
  resize();
  toggle(playing);
  new ResizeObserver(resize).observe(canvas);
  requestAnimationFrame(() => {
    poster.hidden = true;
    footer.hidden = false;
  });
}
