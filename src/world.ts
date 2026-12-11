import * as THREE from "three";

type District = "ai" | "cloud" | "dev" | "cyber" | "knowledge" | "career";
type XYZ = [number, number, number];
type Surface = "structure" | "light";
type Theme = "dusk" | "night";

/** The island is built in metres of miniature-world space, with its civic plaza at the origin. */
export function makeWorld(scene: THREE.Scene) {
  const root = new THREE.Group();
  root.name = "Saigo City";
  scene.add(root);
  const targets: THREE.Object3D[] = [];
  const landmarks: Record<string, THREE.Vector3> = {};
  const assets = new Set<
    THREE.BufferGeometry | THREE.Material | THREE.Texture
  >();
  const built = new Map<string, THREE.Group>();
  const shapes = new Map<string, THREE.BufferGeometry>();
  let seed = 57492;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const geometry = (key: string, build: () => THREE.BufferGeometry) => {
    let result = shapes.get(key);
    if (!result) {
      result = build();
      shapes.set(key, result);
      assets.add(result);
    }
    return result;
  };
  const boxGeometry = geometry("box", () => new THREE.BoxGeometry(1, 1, 1));
  const octahedron = geometry(
    "crystal",
    () => new THREE.OctahedronGeometry(0.5),
  );
  const cylinder = (sides: number, top = 1) =>
    geometry(
      "c" + sides + ":" + top,
      () => new THREE.CylinderGeometry(0.5 * top, 0.5, 1, sides),
    );
  const dome = geometry(
    "dome",
    () =>
      new THREE.SphereGeometry(0.5, 16, 7, 0, Math.PI * 2, 0, Math.PI * 0.5),
  );
  const surfaceMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.78,
    metalness: 0.13,
    flatShading: true,
  });
  const lightMaterial = new THREE.MeshBasicMaterial({
    vertexColors: true,
    toneMapped: false,
  });
  assets.add(surfaceMaterial);
  assets.add(lightMaterial);
  const paint = new THREE.Color();
  const orientation = new THREE.Quaternion();
  const angles = new THREE.Euler();
  const scale = new THREE.Vector3();
  const position = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const normalMatrix = new THREE.Matrix3();
  const vertex = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  let current = root;
  type Batch = {
    group: THREE.Group;
    surface: Surface;
    positions: number[];
    normals: number[];
    colors: number[];
    indices: number[];
  };
  const batches = new Map<string, Batch>();

  // Static parts share two indexed batches per district. The whole façade remains pickable.
  function stamp(
    shape: THREE.BufferGeometry,
    at: XYZ,
    size: XYZ,
    color: string,
    glow = false,
    rotate: XYZ | THREE.Quaternion = [0, 0, 0],
  ) {
    const surface: Surface = glow ? "light" : "structure";
    const key = current.uuid + surface;
    let batch = batches.get(key);
    if (!batch) {
      batch = {
        group: current,
        surface,
        positions: [],
        normals: [],
        colors: [],
        indices: [],
      };
      batches.set(key, batch);
    }
    if (rotate instanceof THREE.Quaternion) orientation.copy(rotate);
    else orientation.setFromEuler(angles.set(...rotate));
    matrix.compose(position.set(...at), orientation, scale.set(...size));
    normalMatrix.getNormalMatrix(matrix);
    paint.set(color);
    const pos = shape.getAttribute("position");
    const norm = shape.getAttribute("normal");
    const base = batch.positions.length / 3;
    for (let i = 0; i < pos.count; i++) {
      vertex.fromBufferAttribute(pos, i).applyMatrix4(matrix);
      normal.fromBufferAttribute(norm, i).applyNormalMatrix(normalMatrix);
      batch.positions.push(vertex.x, vertex.y, vertex.z);
      batch.normals.push(normal.x, normal.y, normal.z);
      batch.colors.push(paint.r, paint.g, paint.b);
    }
    const index = shape.getIndex();
    if (index)
      for (let i = 0; i < index.count; i++)
        batch.indices.push(base + index.getX(i));
    else for (let i = 0; i < pos.count; i++) batch.indices.push(base + i);
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    glow = false,
    ry = 0,
  ) {
    stamp(boxGeometry, [x, y, z], [w, h, d], color, glow, [0, ry, 0]);
  }
  function drum(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    n: number,
    color: string,
    top = 1,
    glow = false,
    ry = 0,
  ) {
    stamp(cylinder(n, top), [x, y, z], [w, h, d], color, glow, [0, ry, 0]);
  }
  function beam(a: XYZ, b: XYZ, width: number, color: string, glow = false) {
    direction.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const length = direction.length();
    const q = new THREE.Quaternion().setFromUnitVectors(
      up,
      direction.normalize(),
    );
    stamp(
      boxGeometry,
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      [width, length, width],
      color,
      glow,
      q,
    );
  }
  function ring(
    x: number,
    y: number,
    z: number,
    r: number,
    width: number,
    color: string,
    glow = false,
    tilt: XYZ = [0, 0, 0],
    n = 24,
  ) {
    const shape = geometry(
      "ring" + n + ":" + (width / r).toFixed(3),
      () => new THREE.TorusGeometry(1, width / r, 4, n),
    );
    stamp(shape, [x, y, z], [r, r, r], color, glow, tilt);
  }
  const slabOutline: [number, number][] = [
    [-9.9, -5.8],
    [-8.25, -7.55],
    [-4.65, -7.78],
    [1.9, -7.68],
    [7.9, -7.4],
    [9.95, -5.55],
    [10.12, -1.5],
    [10.0, 5.25],
    [8.35, 7.35],
    [4.35, 7.67],
    [-0.6, 7.62],
    [-7.85, 7.5],
    [-10.05, 5.38],
    [-10.21, 1.9],
  ];
  // Triangulated rock strata below the clean ceramic city deck.
  function stratum(
    y0: number,
    y1: number,
    top: number,
    bottom: number,
    colors: string[],
    jagged = false,
  ) {
    const pos: number[] = [];
    const cols: number[] = [];
    const levels = slabOutline.map(
      ([x, z], i) =>
        [
          x * bottom,
          y1 + (jagged ? 0.2 * Math.sin(i * 4.3) : 0),
          z * bottom,
        ] as XYZ,
    );
    function tri(a: XYZ, b: XYZ, c: XYZ, color: string) {
      paint.set(color);
      pos.push(...a, ...b, ...c);
      for (let i = 0; i < 3; i++) cols.push(paint.r, paint.g, paint.b);
    }
    for (let i = 0; i < slabOutline.length; i++) {
      const j = (i + 1) % slabOutline.length;
      const a: XYZ = [slabOutline[i][0] * top, y0, slabOutline[i][1] * top];
      const b: XYZ = [slabOutline[j][0] * top, y0, slabOutline[j][1] * top];
      const c = levels[j],
        d = levels[i];
      tri(a, b, c, colors[(i * 7) % colors.length]);
      tri(a, c, d, colors[(i * 7 + 1) % colors.length]);
      if (y1 === -0.1) tri([0, y0, 0], b, a, "#647185");
      if (y1 < -2.8) tri([0, y1, 0], d, c, colors[0]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
    g.computeVertexNormals();
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    assets.add(g);
    assets.add(material);
    root.add(new THREE.Mesh(g, material));
  }
  stratum(0.02, -0.1, 0.992, 1, ["#99a4b2", "#abb1bd", "#7f89a3"]);
  stratum(-0.1, -0.29, 1, 1.004, ["#594b71", "#4e5876", "#77758c"]);
  stratum(-0.29, -0.41, 1.004, 1.002, ["#a3a0ae", "#a6a0ab"]);
  stratum(-0.41, -0.87, 1.002, 0.988, ["#403e60", "#525267", "#4c566c"]);
  stratum(-0.87, -1.0, 0.988, 0.972, ["#77718e", "#708095"]);
  stratum(
    -1.0,
    -2.06,
    0.972,
    0.85,
    ["#3a435c", "#564e68", "#433c5b", "#51495c", "#445368"],
    true,
  );
  stratum(
    -2.06,
    -3.03,
    0.85,
    0.53,
    ["#33384b", "#3c354b", "#48405a", "#30374e", "#4b435b"],
    true,
  );
  for (const [x, z] of [
    [-6, 5.8],
    [-3, 6.2],
    [4.4, 5.8],
    [7.7, 2],
    [-6, -5],
    [6.4, -4],
  ]) {
    stamp(
      cylinder(5, 0.52),
      [x, -1.7, z],
      [1.12, 1.8 + random() * 0.8, 1.18],
      "#44405b",
      false,
      [0, random(), Math.PI],
    );
  }

  const road = "#343c51",
    roadEdge = "#9eaabc",
    marking = "#e2d6ab",
    cyan = "#70f8ed";
  function roadX(z: number, length: number) {
    box(0, 0.064, z, length, 0.07, 1.27, road);
    for (const side of [-1, 1])
      box(0, 0.106, z + side * 0.585, length - 0.1, 0.012, 0.035, roadEdge);
    for (let x = -length / 2 + 0.3; x < length / 2 - 0.2; x += 0.72) {
      if (Math.abs(Math.abs(x) - 2.78) < 0.8) continue;
      box(x, 0.107, z, 0.31, 0.012, 0.035, marking);
    }
  }
  function roadZ(x: number, length: number) {
    box(x, 0.075, 0, 1.18, 0.07, length, road);
    for (const side of [-1, 1])
      box(x + side * 0.54, 0.115, 0, 0.03, 0.013, length - 0.1, roadEdge);
    for (let z = -length / 2 + 0.4; z < length / 2 - 0.2; z += 0.71) {
      if (Math.abs(z) < 0.85) continue;
      box(x, 0.118, z, 0.035, 0.013, 0.28, marking);
    }
  }
  roadX(0, 18.5);
  roadX(6.09, 16.6);
  roadX(-6.07, 16.6);
  for (const x of [-8.45, -2.78, 2.78, 8.45]) roadZ(x, 12.25);
  for (const x of [-2.78, 2.78, -8.45, 8.45]) {
    box(x, 0.122, 0, 1.17, 0.012, 1.28, road);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        box(x - 0.4 + i * 0.2, 0.137, s * 0.86, 0.1, 0.009, 0.29, "#e2dcce");
        box(
          x + s * 0.86,
          0.138,
          -0.42 + i * 0.2,
          0.29,
          0.009,
          0.105,
          "#e2dcce",
        );
      }
    }
  }
  function tree(x: number, z: number, h = 0.85, y = 0.19) {
    drum(x, y + 0.035, z, 0.47, 0.06, 0.47, 8, "#4c7169");
    drum(x, y + h * 0.28, z, 0.12, h * 0.56, 0.12, 6, "#97745d");
    const leaves = ["#44897a", "#529a81", "#38776c", "#6fa98d"];
    const shade = leaves[Math.floor(random() * leaves.length)];
    stamp(
      octahedron,
      [x, y + h * 0.71, z],
      [h * 0.66, h * 0.82, h * 0.59],
      shade,
      false,
      [0, random() * 3, 0],
    );
    stamp(
      octahedron,
      [x + 0.1, y + h * 0.62, z - 0.065],
      [h * 0.46, h * 0.48, h * 0.4],
      "#77b098",
      false,
      [0, random() * 2, 0],
    );
  }
  function lamp(x: number, z: number, side = 1) {
    drum(x, 0.22, z, 0.14, 0.18, 0.14, 6, "#596377");
    box(x, 0.65, z, 0.055, 0.88, 0.055, "#6a7989");
    box(x + side * 0.1, 1.06, z, 0.25, 0.055, 0.07, "#708497");
    box(x + side * 0.19, 1.025, z, 0.14, 0.045, 0.09, "#ffe0a0", true);
  }
  function bench(x: number, z: number) {
    box(x, 0.3, z, 0.66, 0.1, 0.24, "#d59b74");
    for (const e of [-1, 1])
      box(x + e * 0.22, 0.21, z, 0.065, 0.15, 0.16, "#50556a");
  }
  for (const x of [-7.8, -5, -3.59, -1.7, 1.6, 3.64, 5.95, 7.7]) {
    if (Math.abs(x) !== 5) {
      lamp(x, 0.81);
      lamp(x, -0.81, -1);
    }
  }
  for (const x of [-7.5, -4.45, -1.8, 1.58, 4.05, 7.45]) {
    tree(x, 5.1, 0.74);
    tree(x, -5.11, 0.82);
  }
  for (const x of [-9.28, 9.25])
    for (const z of [-4.4, -2.4, 2.05, 4.45]) tree(x, z, 0.82, 0.09);

  function district(key: District, x: number, z: number, height: number) {
    current = new THREE.Group();
    current.position.set(x, 0.135, z);
    current.name = key + " district";
    current.userData.district = key;
    root.add(current);
    built.set(key, current);
    landmarks[key] = new THREE.Vector3(x, height + 0.135, z);
    box(0, 0.025, 0, 4.37, 0.12, 4.33, "#687385");
    box(0, 0.105, 0, 4.27, 0.07, 4.23, "#a6a4aa");
    for (const s of [-1, 1]) {
      box(s * 2.03, 0.153, 0, 0.035, 0.018, 3.9, "#d3bfac");
      box(0, 0.153, s * 2.03, 3.96, 0.018, 0.035, "#d3bfac");
    }
  }
  function roofUnit(x: number, y: number, z: number, s = 1) {
    box(x, y + 0.1 * s, z, 0.42 * s, 0.2 * s, 0.34 * s, "#99a5af");
    box(x, y + 0.205 * s, z, 0.33 * s, 0.028, 0.25 * s, "#475568");
    drum(x, y + 0.228 * s, z, 0.17 * s, 0.028, 0.17 * s, 8, "#738397");
  }
  function aerial(x: number, y: number, z: number, h: number, tip: string) {
    drum(x, y + 0.12, z, 0.19, 0.24, 0.19, 8, "#637386");
    drum(x, y + h / 2, z, 0.048, h, 0.048, 6, "#b6c3c9");
    drum(x, y + h, z, 0.09, 0.095, 0.09, 8, tip, 1, true);
  }
  function building(
    x: number,
    z: number,
    w: number,
    d: number,
    h: number,
    body: string,
    glass: string,
    accent: string,
    floors: number,
    cap = "#a0a6b7",
    base = 0.15,
  ) {
    box(x, base + 0.11, z, w + 0.14, 0.22, d + 0.14, "#647185");
    box(x, base + h / 2, z, w, h, d, body);
    const step = h / (floors + 0.45);
    const nw = Math.max(2, Math.round(w / 0.38)),
      nd = Math.max(2, Math.round(d / 0.4));
    for (let f = 0; f < floors; f++) {
      const y = base + (f + 0.68) * step;
      for (const side of [-1, 1]) {
        box(
          x,
          y,
          z + side * (d / 2 + 0.012),
          w * 0.9,
          step * 0.54,
          0.027,
          glass,
        );
        for (let i = 0; i < nw; i++) {
          const coin = random(),
            pane = coin < 0.13 ? "#fbd7a3" : coin < 0.28 ? accent : glass;
          box(
            x + ((i + 0.5) / nw - 0.5) * w * 0.9,
            y,
            z + side * (d / 2 + 0.033),
            ((w * 0.9) / nw) * 0.72,
            step * 0.41,
            0.014,
            pane,
            coin < 0.28,
          );
        }
        box(
          x + side * (w / 2 + 0.012),
          y,
          z,
          0.027,
          step * 0.5,
          d * 0.92,
          glass,
        );
        for (let i = 0; i < nd; i++) {
          const lit = random() < 0.2;
          if (lit)
            box(
              x + side * (w / 2 + 0.033),
              y,
              z + ((i + 0.5) / nd - 0.5) * d * 0.9,
              0.014,
              step * 0.35,
              ((d * 0.9) / nd) * 0.65,
              accent,
              true,
            );
        }
      }
    }
    box(x, base + h + 0.01, z, w + 0.095, 0.12, d + 0.095, cap);
    box(x, base + h + 0.085, z, w - 0.12, 0.045, d - 0.12, body);
    roofUnit(
      x + w * 0.24,
      base + h + 0.105,
      z - d * 0.22,
      Math.min(1, w / 1.3),
    );
  }
  function sign(
    label: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    bg: string,
    ink: string,
    side = 0,
  ) {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 384;
    canvas.height = 96;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 384, 96);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(6, 6, 372, 84);
    ctx.font = "bold 62px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = ink;
    ctx.fillText(label, 192, 49, 350);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    const geo = new THREE.PlaneGeometry(w, h);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = side;
    if (current.userData.district)
      mesh.userData.district = current.userData.district;
    current.add(mesh);
    assets.add(tex);
    assets.add(mat);
    assets.add(geo);
  }
  const hilite = "#b7bbca",
    navy = "#384761",
    slate = "#61748e",
    mint = "#87f4d7",
    lilac = "#ddaeff";
  // AI: a stepped observatory with external fins, a bright atrium and a suspended lattice.
  district("ai", 0, -3.31, 9.15);
  building(-0.08, 0.05, 2.45, 2.06, 2.3, "#8da0af", "#344b67", "#90e7e9", 4);
  building(
    -0.25,
    -0.18,
    1.65,
    1.5,
    3.36,
    "#6c819d",
    "#324865",
    "#86f6f4",
    6,
    "#acbac7",
    2.49,
  );
  building(
    -0.32,
    -0.27,
    1.13,
    1.07,
    1.29,
    "#a3a8c2",
    "#3f536b",
    "#c2feff",
    3,
    "#aab6cb",
    5.89,
  );
  for (const x of [-1, 0.52]) {
    box(x, 3.98, 0.61, 0.13, 3.12, 0.13, "#9cacc4");
    box(x, 4.22, 0.69, 0.045, 2.61, 0.024, cyan, true);
  }
  box(-0.32, 6.56, 0.299, 0.075, 1.12, 0.045, cyan, true);
  drum(-0.32, 7.39, -0.27, 0.84, 0.32, 0.84, 8, navy, 0.64);
  drum(-0.32, 7.69, -0.27, 0.3, 0.51, 0.3, 8, hilite, 0.59);
  drum(-0.32, 7.82, -0.27, 0.16, 0.63, 0.16, 8, cyan, 0.8, true);
  const core: XYZ = [-0.32, 8.35, -0.27];
  const poleUp: XYZ = [core[0], core[1] + 0.64, core[2]],
    poleDown: XYZ = [core[0], core[1] - 0.64, core[2]];
  const equator: XYZ[] = [];
  for (let i = 0; i < 4; i++)
    equator.push([
      core[0] + Math.cos((i * Math.PI) / 2 + 0.62) * 0.58,
      core[1],
      core[2] + Math.sin((i * Math.PI) / 2 + 0.62) * 0.58,
    ]);
  for (let i = 0; i < 4; i++) {
    beam(poleUp, equator[i], 0.047, cyan, true);
    beam(poleDown, equator[i], 0.047, "#72bff8", true);
    beam(equator[i], equator[(i + 1) % 4], 0.033, "#a4fff6", true);
  }
  stamp(octahedron, core, [0.48, 0.64, 0.48], "#9ffbeb", true);
  building(1.44, -0.8, 0.72, 1.15, 2.58, slate, "#435d75", "#8cddfd", 4);
  building(-1.55, 0.6, 0.62, 0.98, 1.25, "#8295a7", "#4c5f73", "#abefe8", 2);
  sign("SAIGO", -0.08, 1.85, 1.112, 1.67, 0.4, "#263c50", "#c5fff1");
  tree(1.55, 1.52, 0.85);
  bench(-0.5, 1.59);
  aerial(-0.84, 2.61, 0.62, 0.56, "#ffc3b3");
  // Cloud: twin server stacks, violet cooling bands and a rooftop uplink dish.
  district("cloud", -5.57, -3.35, 6.36);
  building(
    -0.64,
    -0.3,
    1.65,
    1.53,
    4.19,
    "#998ab0",
    "#484662",
    "#d5acf6",
    7,
    "#c0acbf",
  );
  building(
    0.99,
    0.41,
    1.16,
    1.32,
    3.24,
    "#716d92",
    "#40435c",
    "#e4bcf7",
    6,
    "#ad9eb6",
  );
  building(-0.4, 1.25, 1.44, 0.7, 1.12, "#9c94b3", "#4c5572", "#e1bcf8", 2);
  for (let i = 0; i < 3; i++) {
    box(-0.64, 3.02 + i * 0.46, -0.3, 1.83, 0.105, 1.71, "#baafc6");
    box(-0.64, 3.065 + i * 0.46, 0.56, 1.46, 0.044, 0.045, "#dcb4ff", true);
  }
  box(0.23, 2.87, 0.01, 1.36, 0.33, 0.51, "#8c84a1");
  box(0.23, 2.9, 0.275, 0.7, 0.12, 0.04, "#d7b4f1", true);
  drum(-0.64, 4.56, -0.31, 0.55, 0.44, 0.55, 8, "#83839d", 0.7);
  const dish = geometry(
    "dish",
    () =>
      new THREE.SphereGeometry(
        0.5,
        14,
        5,
        0,
        Math.PI * 2,
        Math.PI * 0.26,
        Math.PI * 0.24,
      ),
  );
  // A shallow convex shell tilted towards the sky and its receiver.
  stamp(
    dish,
    [-0.64, 4.87, -0.31],
    [1.62, 1.32, 1.62],
    "#d9c6d7",
    false,
    [0.34, 0.3, 2.55],
  );
  beam([-0.95, 4.75, -0.24], [-0.3, 5.47, -0.21], 0.05, "#a2a0af");
  drum(-0.3, 5.47, -0.21, 0.11, 0.13, 0.11, 6, lilac, 1, true);
  aerial(-1.19, 4.42, -0.78, 0.96, "#ffb6dd");
  for (const z of [-1.35, 1.5]) tree(1.5, z, 0.67);
  // Development: a blue-glass engineering campus, generous cantilevers and connecting atrium.
  district("dev", -5.57, 3.2, 4.32);
  building(-0.7, -0.25, 1.61, 1.65, 3.41, "#93a7b2", "#3b5d71", "#9cecd5", 6);
  building(0.81, 0.46, 1.45, 1.72, 2.19, "#a8bbb9", "#4a676e", "#b5f8dc", 4);
  building(-0.64, 1.14, 1.73, 0.81, 1.1, "#c4b5a6", "#526a73", "#e4c8a8", 2);
  for (const y of [1.47, 2.6, 3.36])
    box(-0.72, y, -0.22, 1.89, 0.105, 1.88, "#a2b6b7");
  box(0.1, 2.02, -0.35, 1.42, 0.34, 0.62, "#60918c");
  box(0.13, 2.04, -0.025, 1.32, 0.16, 0.02, mint, true);
  for (let i = 0; i < 3; i++)
    box(0.73, 2.49, -0.06 + i * 0.28, 0.82, 0.035, 0.16, "#78938a");
  sign("DEV", -0.68, 2.96, 0.59, 0.98, 0.33, "#294a50", "#b4f4d2");
  for (const x of [-1.59, 0.15, 1.54]) tree(x, 1.72, 0.67);
  bench(1.54, -1.59);
  // Cyber: a red-lit fortified data vault with buttresses, corner towers and security pylons.
  district("cyber", 5.56, -3.34, 4.94);
  drum(0, 0.42, -0.05, 3.14, 0.54, 2.91, 8, "#8c7f93", 0.96);
  drum(0, 1.5, -0.05, 2.65, 1.76, 2.49, 8, "#666577", 0.85);
  drum(0, 2.45, -0.05, 2.32, 0.15, 2.16, 8, "#eba6ad");
  drum(0, 2.57, -0.05, 2.2, 0.12, 2.02, 8, "#ff8c9d", 1, true);
  drum(0, 2.84, -0.05, 2.16, 0.45, 1.98, 8, "#8e8495", 0.76);
  drum(0, 3.18, -0.05, 1.19, 0.3, 1.12, 8, "#4e5064");
  drum(0, 3.52, -0.05, 0.81, 0.4, 0.81, 8, "#d98b98", 0.8);
  stamp(octahedron, [0, 4.01, -0.05], [0.63, 0.81, 0.63], "#ff99ad", true);
  for (const x of [-1.35, 1.35])
    for (const z of [-1.2, 1.18]) {
      drum(x, 0.81, z, 0.69, 1.27, 0.69, 8, "#8d8390", 0.81);
      drum(x, 1.48, z, 0.63, 0.13, 0.63, 8, "#ffacaa", 1, true);
      drum(x, 1.61, z, 0.63, 0.17, 0.63, 8, "#686779", 0.8);
      aerial(x, 1.72, z, 0.36, "#ffc7bc");
      beam([x, 0.55, z], [x * 0.68, 2.5, z * 0.66], 0.19, "#ad97a3");
    }
  for (const s of [-1, 1]) {
    box(s * 0.77, 0.89, 1.17, 0.64, 0.25, 0.1, "#454859");
    for (let i = 0; i < 3; i++)
      box(
        s * 0.77 + (i - 1) * 0.17,
        0.91,
        1.24,
        0.09,
        0.11,
        0.04,
        "#ffb4aa",
        true,
      );
  }
  sign("VAULT", 0, 1.25, 1.22, 0.86, 0.28, "#522f44", "#ffc5c5");
  // Knowledge: a brass-ribbed observatory over a colonnade, with civic steps and pocket gardens.
  district("knowledge", 0, 3.21, 3.7);
  box(-0.4, 0.32, 0.05, 2.23, 0.32, 2.37, "#b1a69b");
  box(-0.4, 0.91, -0.1, 1.88, 1.09, 1.72, "#d6c3aa");
  for (let i = 0; i < 4; i++) {
    drum(-1.15 + i * 0.5, 0.88, 0.82, 0.17, 0.91, 0.17, 8, "#e6d5bc");
    box(-1.17 + i * 0.52, 0.97, 0.773, 0.27, 0.61, 0.04, "#655b65");
  }
  box(-0.4, 1.47, -0.03, 2.18, 0.16, 2.03, "#d8c7ae");
  drum(-0.4, 1.66, -0.1, 1.77, 0.25, 1.77, 16, "#847582");
  stamp(dome, [-0.4, 1.78, -0.1], [1.8, 1.85, 1.8], "#b79ba0");
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    for (let k = 0; k < 4; k++) {
      const start = (k / 4) * Math.PI * 0.49,
        end = ((k + 1) / 4) * Math.PI * 0.49;
      beam(
        [
          -0.4 + Math.cos(a) * 0.905 * Math.cos(start),
          1.78 + 0.927 * Math.sin(start),
          -0.1 + Math.sin(a) * 0.905 * Math.cos(start),
        ],
        [
          -0.4 + Math.cos(a) * 0.905 * Math.cos(end),
          1.78 + 0.927 * Math.sin(end),
          -0.1 + Math.sin(a) * 0.905 * Math.cos(end),
        ],
        0.038,
        "#e5c497",
      );
    }
  }
  drum(-0.4, 2.73, -0.1, 0.21, 0.13, 0.21, 8, "#e5c498");
  ring(-0.4, 3.05, -0.1, 0.29, 0.036, "#ffda9c", true, [0, 0.21, 0.48], 18);
  ring(
    -0.4,
    3.05,
    -0.1,
    0.255,
    0.025,
    "#c7b59c",
    false,
    [0.82, 1.04, 0.09],
    18,
  );
  for (let i = 0; i < 3; i++)
    box(-0.4, 0.18 + i * 0.05, 1.48 - i * 0.145, 1.5, 0.055, 0.25, "#dbceba");
  building(
    1.3,
    -0.49,
    0.84,
    1.94,
    1.35,
    "#b8acaa",
    "#615e71",
    "#f1cb9e",
    3,
    "#cfc0ac",
  );
  tree(1.38, 1.35, 0.77);
  tree(-1.63, -1.47, 0.86);
  bench(0.63, 1.7);
  // Career: streamlined station hall and an Art Deco office spire.
  district("career", 5.57, 3.19, 4.84);
  building(-0.31, -0.36, 1.64, 1.31, 2.48, "#8491ac", "#424f68", "#a4cafa", 5);
  building(
    -0.31,
    -0.45,
    1.22,
    1.03,
    1.0,
    "#9aa6bc",
    "#52617a",
    "#c1d6fc",
    2,
    "#c1bdc9",
    2.72,
  );
  building(
    -0.31,
    -0.49,
    0.8,
    0.79,
    0.55,
    "#aab0c0",
    "#5a6681",
    "#dbdcf1",
    1,
    "#c4c5ca",
    3.81,
  );
  for (const dx of [-0.6, 0.6])
    box(-0.31 + dx, 2.04, 0.31, 0.078, 2.56, 0.1, "#c6c0c5");
  aerial(-0.31, 4.46, -0.49, 0.51, "#ffc195");
  box(0.13, 0.65, 0.99, 2.89, 0.93, 0.74, "#a2a4b1");
  for (let i = 0; i < 8; i++)
    box(
      -1.15 + i * 0.36,
      0.69,
      1.375,
      0.23,
      0.54,
      0.032,
      i % 4 === 0 ? "#f4c8a4" : "#526b82",
      i % 4 === 0,
    );
  box(0.13, 1.15, 0.99, 3.16, 0.14, 1.06, "#ccbdba");
  box(0.13, 1.19, 1.53, 2.75, 0.048, 0.025, "#ffd2a4", true);
  sign("TRANSIT", 0.06, 0.98, 1.39, 1.13, 0.22, "#36475c", "#ffe3b0");
  tree(1.6, -1.35, 0.97);
  bench(-1.2, 1.82);
  current = root;
  // Taller, narrow serviced plots form the second skyline behind the main avenue.
  current = built.get("cloud")!;
  building(2.29, -3.2, 0.79, 0.83, 3.02, "#817f9e", "#4e536e", "#d5c4eb", 6);
  building(
    2.29,
    -3.2,
    0.63,
    0.67,
    0.82,
    "#9c95a9",
    "#575b70",
    "#c0cbed",
    2,
    "#b8adbb",
    3.25,
  );
  aerial(2.29, 4.2, -3.2, 0.47, "#ffb8d7");
  building(-1.13, -3.24, 0.91, 0.72, 1.95, "#aaa0ad", "#55657a", "#b7d7e4", 4);
  current = built.get("ai")!;
  building(1.16, -3.28, 1.09, 0.76, 3.68, "#8495aa", "#495d75", "#a1e6e5", 7);
  for (let f = 0; f < 3; f++)
    box(1.16, 1.24 + f * 0.82, -3.28, 1.16, 0.09, 0.85, "#bcc2be");
  current = built.get("cyber")!;
  building(-1.62, -3.23, 0.87, 0.78, 2.63, "#a68b9f", "#615873", "#eec1c4", 5);
  drum(-1.62, 2.99, -3.23, 0.47, 0.27, 0.47, 8, "#b497a7", 0.74);
  current = root;
  // A continuous elevated railway snakes around all six blocks. Strip geometry keeps
  // its parallel running rails smooth on bends and gives the train a single shared path.
  const loopPoints = [
    [-7.96, -5.55],
    [-5.5, -5.6],
    [-2.3, -5.6],
    [1.85, -5.6],
    [6.9, -5.54],
    [8.56, -4.95],
    [8.97, -3.3],
    [8.97, 0.65],
    [8.96, 3.64],
    [8.43, 5.2],
    [7.15, 6.62],
    [5.36, 6.91],
    [2.39, 6.9],
    [-1.52, 6.9],
    [-5.96, 6.85],
    [-7.54, 6.5],
    [-8.78, 5.34],
    [-9.05, 3.85],
    [-9.0, 0.2],
    [-9.0, -3.57],
  ];
  const railHeight = 1.23;
  const railway = new THREE.CatmullRomCurve3(
    loopPoints.map(([x, z]) => new THREE.Vector3(x, railHeight, z)),
    true,
    "centripetal",
  );
  const pathLength = railway.getLength();
  function trackStrip(
    offset: number,
    width: number,
    bottom: number,
    top: number,
    color: string,
    glow = false,
  ) {
    const vertices: number[] = [],
      indices: number[] = [];
    const N = 150;
    for (let i = 0; i < N; i++) {
      const p = railway.getPointAt(i / N),
        t = railway.getTangentAt(i / N);
      for (const [l, y] of [
        [offset - width / 2, bottom],
        [offset - width / 2, top],
        [offset + width / 2, top],
        [offset + width / 2, bottom],
      ]) {
        vertices.push(p.x + t.z * l, y, p.z - t.x * l);
      }
    }
    for (let i = 0; i < N; i++) {
      const next = (i + 1) % N;
      for (let j = 0; j < 4; j++) {
        const q = (j + 1) % 4;
        indices.push(
          i * 4 + j,
          next * 4 + j,
          i * 4 + q,
          i * 4 + q,
          next * 4 + j,
          next * 4 + q,
        );
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    const m = glow
      ? new THREE.MeshBasicMaterial({
          color,
          side: THREE.DoubleSide,
          toneMapped: false,
        })
      : new THREE.MeshStandardMaterial({
          color,
          side: THREE.DoubleSide,
          roughness: 0.74,
          metalness: 0.24,
        });
    assets.add(g);
    assets.add(m);
    root.add(new THREE.Mesh(g, m));
  }
  trackStrip(0, 0.48, railHeight - 0.28, railHeight - 0.06, "#68738c");
  trackStrip(0, 0.55, railHeight - 0.12, railHeight + 0.01, "#c5bac4");
  trackStrip(
    0.243,
    0.038,
    railHeight - 0.15,
    railHeight - 0.095,
    "#c7adff",
    true,
  );
  trackStrip(
    -0.243,
    0.038,
    railHeight - 0.15,
    railHeight - 0.095,
    "#a0cfdf",
    true,
  );
  for (const side of [-1, 1])
    trackStrip(
      side * 0.106,
      0.035,
      railHeight + 0.01,
      railHeight + 0.047,
      "#b0bdc9",
    );
  for (let i = 0; i < 27; i++) {
    const p = railway.getPointAt(i / 27);
    box(p.x, 0.38, p.z, 0.29, 0.63, 0.37, "#858797");
    drum(p.x, 0.86, p.z, 0.35, 0.38, 0.35, 4, "#a19ca9", 1.4, false, 0.77);
    box(p.x, 0.108, p.z, 0.5, 0.115, 0.53, "#767a8a");
  }
  // Platform, shelter and a ticket sign face the visitor on the outer circuit.
  box(5.1, 1.03, 6.33, 2.75, 0.24, 0.48, "#a89eaa");
  for (const x of [3.98, 6.19])
    box(x, 1.52, 6.27, 0.065, 0.82, 0.065, "#72758a");
  box(5.08, 1.95, 6.3, 2.65, 0.085, 0.64, "#b3acc1");
  box(5.08, 1.91, 6.58, 2.6, 0.045, 0.045, "#ffcaa6", true);
  // Solar collection field and ventilation cabinets bring scale to the back rim.
  for (const x of [-5.26, -0.64, 6.18]) {
    box(x, 0.31, -6.69, 0.82, 0.28, 0.63, "#8995a2");
    for (let i = 0; i < 3; i++)
      stamp(
        boxGeometry,
        [x + (i - 1) * 0.24, 0.515, -6.69],
        [0.2, 0.05, 0.64],
        "#5e748b",
        false,
        [-0.15, 0, 0],
      );
  }
  for (const x of [-6.4, -4.7, -1.6, 1.7, 4.13, 7.1]) {
    box(x, -0.53, 7.26, 0.83, 0.19, 0.21, "#4c506c");
    for (let i = 0; i < 3; i++)
      box(
        x + (i - 1) * 0.185,
        -0.52,
        7.396,
        0.11,
        0.063,
        0.06,
        i === 0 ? "#b0dbcc" : "#f3c39d",
        true,
      );
  }
  function flush() {
    for (const batch of batches.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(batch.positions, 3),
      );
      g.setAttribute(
        "normal",
        new THREE.Float32BufferAttribute(batch.normals, 3),
      );
      g.setAttribute(
        "color",
        new THREE.Float32BufferAttribute(batch.colors, 3),
      );
      g.setIndex(batch.indices);
      g.computeBoundingSphere();
      assets.add(g);
      const mesh = new THREE.Mesh(
        g,
        batch.surface === "light" ? lightMaterial : surfaceMaterial,
      );
      mesh.name = batch.group.name + " " + batch.surface;
      if (batch.group.userData.district) {
        mesh.userData.district = batch.group.userData.district;
        targets.push(mesh);
      }
      batch.group.add(mesh);
    }
    batches.clear();
  }
  const metro = Array.from({ length: 3 }, (_, i) => {
    current = new THREE.Group();
    current.name = "Metro carriage";
    root.add(current);
    const length = 1.01;
    box(0, 0.1, 0, 0.36, 0.15, length, "#757784");
    box(0, 0.24, 0, 0.39, 0.23, length - 0.04, i === 0 ? "#f2bdb0" : "#e0cdca");
    box(0, 0.37, 0, 0.34, 0.073, length - 0.09, "#d7c9c7");
    box(0, 0.35, 0, 0.4, 0.05, length - 0.03, "#ee97ae");
    for (const side of [-1, 1]) {
      for (let j = 0; j < 4; j++)
        box(
          side * 0.199,
          0.259,
          (j - 1.5) * 0.222,
          0.014,
          0.122,
          0.164,
          "#4b6177",
        );
      box(side * 0.204, 0.17, 0, 0.015, 0.036, length - 0.08, "#ffe0b2", true);
    }
    box(0, 0.254, 0.494, 0.26, 0.13, 0.018, "#4e6576");
    for (const x of [-0.115, 0.115])
      box(x, 0.156, 0.51, 0.055, 0.045, 0.02, "#fff1bf", true);
    return current;
  });
  // Cars share one body and one signal-light geometry. Their transforms and paint
  // colours live in instance buffers, so traffic costs two draw calls at every phase.
  const vehicles: {
    lane: number;
    speed: number;
    start: number;
    cross: boolean;
  }[] = [];
  const autoColors = [
    "#dbb598",
    "#b4b0df",
    "#9ebdcb",
    "#f0989c",
    "#b0d7bb",
    "#d7ac7e",
    "#c2cad7",
  ];
  const carTemplate = new THREE.Group();
  current = carTemplate;
  box(0, 0.14, 0, 0.165, 0.12, 0.36, "#ffffff");
  box(0, 0.227, -0.02, 0.136, 0.063, 0.19, "#556882");
  for (const x of [-0.056, 0.056]) {
    box(x, 0.153, 0.183, 0.042, 0.035, 0.009, "#ffe6ba", true);
    box(x, 0.151, -0.183, 0.035, 0.033, 0.012, "#ff9f99", true);
  }
  for (let i = 0; i < 13; i++) {
    const cross = i >= 7,
      lane = cross
        ? [-8.45, -2.78, 2.78, 8.45][(i - 7) % 4]
        : [0, 6.09, -6.07][i % 3];
    vehicles.push({
      lane,
      speed: (i % 2 ? -1 : 1) * (0.45 + random() * 0.26),
      start: random() * 40,
      cross,
    });
  }
  current = new THREE.Group();
  current.name = "City service drone";
  root.add(current);
  const drone = current;
  stamp(octahedron, [0, 0, 0], [0.47, 0.24, 0.38], "#c9c4cb");
  box(0, -0.02, 0.16, 0.23, 0.08, 0.08, "#8affea", true);
  for (const x of [-0.22, 0.22]) {
    box(x, 0.02, 0, 0.17, 0.05, 0.09, "#64677e");
    ring(x, 0.07, 0, 0.125, 0.024, "#d0c4eb", true, [Math.PI / 2, 0, 0], 12);
  }
  flush();
  const instanceBuffers: THREE.InstancedMesh[] = [];
  const vehiclePose = new THREE.Object3D();
  for (const part of [...carTemplate.children]) {
    if (!(part instanceof THREE.Mesh)) continue;
    const mesh = new THREE.InstancedMesh(
      part.geometry,
      part.material,
      vehicles.length,
    );
    mesh.name =
      part.material === lightMaterial
        ? "Vehicle navigation lights"
        : "City vehicles";
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (part.material !== lightMaterial) {
      for (let i = 0; i < vehicles.length; i++)
        mesh.setColorAt(i, new THREE.Color(autoColors[i % autoColors.length]));
    }
    // The cars range over the entire island. A fixed local bound avoids rebuilding it
    // after every simulation tick and keeps trains and traffic visible when orbiting.
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.15, 0), 12);
    instanceBuffers.push(mesh);
    root.add(mesh);
  }
  carTemplate.clear();
  const sky = new THREE.HemisphereLight("#fff1ea", "#9d89b9", 2.0);
  const sun = new THREE.DirectionalLight("#ffddc1", 2.4);
  sun.position.set(-9, 16, 9);
  const fill = new THREE.DirectionalLight("#a1bbff", 1.4);
  fill.position.set(10, 7, -5);
  const rim = new THREE.DirectionalLight("#ef9ebd", 0.85);
  rim.position.set(-7, 8, -9);
  root.add(sky, sun, fill, rim);
  const era: Record<District, number> = {
    knowledge: 0,
    cyber: 1,
    dev: 2,
    career: 2,
    cloud: 3,
    ai: 3,
  };
  const allTargets = [...targets];
  let phase = 3,
    theme: Theme = "dusk";
  function setPhase(value: number) {
    phase = Math.max(0, Math.min(3, Math.round(value)));
    for (const [id, group] of built)
      group.visible = era[id as District] <= phase;
    // Three.js raycasting can return invisible ancestors. Keep the public pick list
    // in sync with what the current historical era displays.
    targets.splice(
      0,
      targets.length,
      ...allTargets.filter((mesh) => mesh.parent?.visible),
    );
    drone.visible = phase >= 2;
    for (const car of metro) car.visible = phase >= 1;
    for (const buffer of instanceBuffers)
      buffer.count = Math.min(vehicles.length, (phase + 1) * 3 + 1);
  }
  function setTheme(value: Theme) {
    theme = value;
    const night = theme === "night";
    sky.color.set(night ? "#9baee9" : "#fff1ea");
    sky.groundColor.set(night ? "#675b91" : "#9d89b9");
    sky.intensity = night ? 1.16 : 2.0;
    sun.intensity = night ? 1.1 : 2.4;
    sun.color.set(night ? "#b4c5ff" : "#ffddc1");
    fill.intensity = night ? 1.55 : 1.4;
    rim.intensity = night ? 1.2 : 0.85;
  }
  function tick(seconds: number, _dt: number) {
    const lead = 0.582 + (seconds * 0.88) / pathLength;
    for (let i = 0; i < metro.length; i++) {
      const t = (((lead - (i * 1.14) / pathLength) % 1) + 1) % 1;
      const p = railway.getPointAt(t),
        v = railway.getTangentAt(t);
      metro[i].position.copy(p);
      metro[i].position.y += 0.045;
      metro[i].rotation.y = Math.atan2(v.x, v.z);
    }
    for (let i = 0; i < vehicles.length; i++) {
      const v = vehicles[i];
      const len = v.cross ? 10.62 : 15.57;
      const s = ((((v.start + seconds * v.speed) % len) + len) % len) - len / 2;
      const side = Math.sign(v.speed);
      if (v.cross) {
        vehiclePose.position.set(v.lane + side * 0.24, 0.07, s);
        vehiclePose.rotation.y = side > 0 ? 0 : Math.PI;
      } else {
        vehiclePose.position.set(s, 0.07, v.lane - side * 0.25);
        vehiclePose.rotation.y = (side * Math.PI) / 2;
      }
      vehiclePose.updateMatrix();
      for (const buffer of instanceBuffers)
        buffer.setMatrixAt(i, vehiclePose.matrix);
    }
    for (const buffer of instanceBuffers)
      buffer.instanceMatrix.needsUpdate = true;
    drone.position.set(
      -3.35 + 0.62 * Math.sin(seconds * 0.29),
      4.98 + 0.18 * Math.sin(seconds * 1.12),
      0.59 + 0.55 * Math.cos(seconds * 0.29),
    );
    drone.rotation.y = 0.56 + seconds * 0.12;
  }
  setPhase(3);
  setTheme("dusk");
  tick(0, 0);
  return {
    landmarks,
    targets,
    tick,
    setPhase,
    setTheme,
    dispose() {
      scene.remove(root);
      for (const buffer of instanceBuffers) buffer.dispose();
      for (const asset of assets) asset.dispose();
      root.clear();
    },
  };
}
