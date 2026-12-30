import { gsap } from "gsap";
import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, InstancedMesh, LinearSRGBColorSpace, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera,
  PlaneGeometry, RepeatWrapping, Scene, ShaderMaterial, TextureLoader, Vector2, WebGLRenderer, AdditiveBlending, type Texture,
} from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { EYE, RAIL, view } from "./view";

// One unit is one metre. The walker crosses at z = 0.5; the monuments stand 20 to 45 m behind.
// Where the suitcase is in each of the walk's 24 frames: x, y in the 330 x 480 cell, and its tilt in degrees.
const CASE = [
  [146.5, 320.5, 0], [135.8, 321.3, -1.6], [127.8, 321.4, -2.1], [118.7, 321, -2.2], [112.8, 321.3, -2.9], [111.9, 322.5, -3.2], [116, 324.3, -1.8], [124.1, 328, -1.5],
  [134.9, 331.4, -1.7], [148.9, 332.3, -1.1], [163.5, 331.5, 0], [179.5, 328.5, 0], [197.7, 325.1, 1.3], [212.6, 321.8, 2.8], [222.9, 319.4, 2.8], [226.3, 320.2, 2.7],
  [226.6, 321, 3.1], [223.6, 321.8, 2.2], [219.4, 322.8, 2.5], [211.8, 324.4, 2.1], [201.4, 325.2, 1.4], [187.5, 326, 0], [173.5, 325.5, 0], [158.8, 324.4, -0.8],
] as const;
const WATER = -3.8, BAY = 10, STRIDE = 1.214, FRAMES = 24;
const DEEP = "vec3(.13,.31,.36)", HAZE = "vec3(.965,.80,.67)";
const { abs, exp, floor, max, min, round, sign, sin, PI } = Math;
const clamp = (v: number) => min(1, max(0, v)), lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Cut = { file: string; x: number; z: number; h: number; aspect: number; bulge?: number; haze?: number; flip?: boolean; y?: number };
const GROUND = -1.9;
const cuts: Cut[] = [
  // India
  { file: "line", x: -58, z: -52, h: 6, aspect: 8 }, { file: "line", x: -24, z: -46, h: 5, aspect: 8, flip: true },
  { file: "taj", x: -23.2, z: -35, h: 12, aspect: 1660 / 774 },
  { file: "qutub", x: -35.5, z: -28, h: 12.2, aspect: 232 / 853, bulge: 1.6 },
  { file: "gate", x: -10.6, z: -22, h: 7.6, aspect: 522 / 524 },
  { file: "tree1", x: -42.5, z: -24, h: 7.5, aspect: 900 / 640 }, { file: "tree2", x: -30.8, z: -21, h: 5.4, aspect: 900 / 640 }, { file: "tree1", x: -16.2, z: -20, h: 5, aspect: 900 / 640, flip: true }, { file: "tree2", x: -5.4, z: -19, h: 5, aspect: 900 / 640 },
  // Italy
  { file: "line", x: 60, z: -56, h: 6, aspect: 8, flip: true }, { file: "line", x: 25, z: -50, h: 5, aspect: 8 },
  { file: "milan", x: 39.5, z: -42, h: 14, aspect: 1231 / 1001 },
  { file: "colosseum", x: 13.2, z: -32, h: 10, aspect: 1480 / 712, bulge: 4 },
  { file: "pisa", x: 26.6, z: -26, h: 11, aspect: 590 / 1169, bulge: 1.8 },
  { file: "pines", x: 33.6, z: -23, h: 8, aspect: 817 / 900 }, { file: "cypress", x: 21.6, z: -21, h: 5.6, aspect: 249 / 837 }, { file: "cypress", x: 20.2, z: -22, h: 4.7, aspect: 249 / 837, flip: true }, { file: "pines", x: 4.6, z: -21, h: 6.6, aspect: 817 / 900, flip: true },
  // Far away, on both sides
  { file: "line", x: -95, z: -170, h: 11, aspect: 8, haze: 0.72 }, { file: "line", x: 95, z: -170, h: 11, aspect: 8, haze: 0.72, flip: true },
];

const vertex = "varying vec2 vUv; varying float vY; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }";

/** Real depth, painted surfaces. Throws when anything fails to load: the still stays. */
export async function createWorld(canvas: HTMLCanvasElement, box: HTMLElement) {
  const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  gl.outputColorSpace = LinearSRGBColorSpace; // the pictures are finished: no colour conversion on the way
  const scene = new Scene(), camera = new PerspectiveCamera(), loader = new TextureLoader(), owned: { dispose(): void }[] = [gl];
  const own = <T extends { dispose(): void }>(o: T) => (owned.push(o), o);
  const dispose = () => { view.tall = 0; view.built = true; owned.reverse().forEach((o) => o.dispose()); };

  const names = [...new Set(cuts.map((c) => c.file)), "sky", "bay", "walk", "label", "grass"];
  let maps: Record<string, Texture>, bay: ArrayBuffer;
  try {
    [maps, bay] = await Promise.all([
      Promise.all(names.map(async (n) => [n, own(await loader.loadAsync(`/bridge/${n}.avif`))] as const)).then((all) => Object.fromEntries(all)),
      fetch("/bridge/bay.bin").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }),
    ]);
  } catch (e) {
    dispose();
    throw e;
  }
  for (const map of Object.values(maps)) map.anisotropy = 8;

  /* ---- Sky ---- */
  const sky = new Mesh(own(new PlaneGeometry(1, 1).translate(0, 0.5, 0)), own(new MeshBasicMaterial({ map: maps.sky!, depthWrite: false })));
  sky.position.set(0, -9, -320); // reaches below the far edge of the water
  sky.renderOrder = -10;
  scene.add(sky);

  /* ---- Water: mirrors everything above it, broken by small waves that calm down with distance ---- */
  const water = new Reflector(own(new PlaneGeometry(900, 330)), {
    clipBias: 0.01, multisample: 0, textureWidth: 512, textureHeight: 512,
    shader: {
      name: "Water",
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, time: { value: 0 } },
      vertexShader: "uniform mat4 textureMatrix; varying vec4 vRef; varying vec3 vPos; void main(){ vRef = textureMatrix * vec4(position, 1.); vec4 w = modelMatrix * vec4(position, 1.); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: `
        uniform sampler2D tDiffuse; uniform float time; varying vec4 vRef; varying vec3 vPos;
        float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
        float waves(vec2 p){ return noise(p*vec2(.55,1.5) + time*vec2(.22,.35)) + .5*noise(p*vec2(1.3,3.4) - time*vec2(.3,.42)) + .25*noise(p*vec2(3.,7.) + time*.7); }
        void main(){
          vec2 p = vPos.xz; float far = distance(vPos, cameraPosition), calm = 1. / (1. + far * .035);
          float h = waves(p), dx = waves(p + vec2(.12, 0.)) - h, dy = waves(p + vec2(0., .12)) - h;
          vec4 at = vRef; at.xy += vec2(dx, dy * 2.2) * at.w * .10 * calm;
          vec3 mirror = texture2DProj(tDiffuse, at).rgb;
          float facing = clamp((cameraPosition.y - vPos.y) / far, 0., 1.), glance = mix(.42, .93, pow(1. - facing, 3.));
          vec3 c = mix(${DEEP} * (.82 + .3 * h), mirror * vec3(.90,.95,1.), glance);
          c += vec3(1., .82, .58) * smoothstep(.12, .26, dy + dx * .4) * .34 * calm;
          c = mix(c, ${HAZE}, min(1., 1.08 - 1.08 * exp(-max(0., far - 34.) / 95.)));
          gl_FragColor = vec4(c, 1.);
        }`,
    },
  });
  owned.push(water);
  const waves = (water.material as ShaderMaterial).uniforms.time!;
  water.rotation.x = -PI / 2;
  water.position.set(0, WATER, -140);
  scene.add(water);

  /* ---- The two banks ---- */
  maps.grass!.wrapS = maps.grass!.wrapT = RepeatWrapping;
  const bank = own(new ShaderMaterial({
    uniforms: { map: { value: maps.grass! } },
    vertexShader: "varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `uniform sampler2D map; varying vec3 vP; void main(){ vec3 c = texture2D(map, vP.xz * .11).rgb * vec3(.86,.98,.70); c = mix(c, vec3(.30,.27,.2), smoothstep(${GROUND.toFixed(1)}, ${WATER.toFixed(1)}, vP.y) * .7); float d = distance(vP, cameraPosition); gl_FragColor = vec4(mix(c, ${HAZE}, 1. - exp(-max(0., d - 26.) / 52.)), 1.); }`,
  }));
  for (const side of [-1, 1]) {
    // A shore with a soft outline: flat on top, sloping under the water.
    const g = own(new PlaneGeometry(110, 60, 60, 30).rotateX(-PI / 2)), at = g.attributes.position!;
    for (let i = 0; i < at.count; i++) {
      const x = at.getX(i) * side + 55, z = at.getZ(i); // metres from the inner end
      const edge = min((x - 3 - 1.6 * sin(z * 0.31) - 0.8 * sin(z * 0.83)) / 9, (30 - z - 1.4 - 1.2 * sin(x * 0.27) - 0.5 * sin(x * 0.9)) / 3.4);
      at.setY(i, lerp(WATER - 1.2, GROUND, clamp(edge)));
    }
    const shore = new Mesh(g, bank);
    shore.position.set(side * 55, 0, -44);
    scene.add(shore);
  }

  /* ---- Monuments and trees ---- */
  for (const { file, x, z, h, aspect, bulge = 0, haze, flip, y = GROUND - 0.15 } of cuts) {
    const w = h * aspect, g = own(new PlaneGeometry(w, h, bulge ? 24 : 1, 1).translate(0, h / 2, 0)), at = g.attributes.position!;
    if (bulge) for (let i = 0; i < at.count; i++) at.setZ(i, bulge * Math.sqrt(max(0, 1 - (at.getX(i) / (w / 2)) ** 2)));
    const m = own(new ShaderMaterial({
      uniforms: { map: { value: maps[file]! }, haze: { value: haze ?? 1 - exp(z / 190) }, mirror: { value: flip ? 1 : 0 }, soft: { value: /line|tree|pines/.test(file) ? 1 : 0 } }, vertexShader: vertex, transparent: true, depthWrite: false,
      fragmentShader: `uniform sampler2D map; uniform float haze, mirror, soft; varying vec2 vUv; varying float vY;
        void main(){ vec4 c = texture2D(map, vec2(mix(vUv.x, 1. - vUv.x, mirror), vUv.y)); c.a *= mix(1., smoothstep(0., .04, vUv.x) * smoothstep(1., .96, vUv.x), soft); if (c.a < .01) discard; float mist = .34 * exp(-max(0., vY - ${GROUND.toFixed(1)}) * .55); gl_FragColor = vec4(mix(c.rgb, ${HAZE}, clamp(haze + mist, 0., 1.)), c.a); }`,
    }));
    const mesh = new Mesh(g, m);
    mesh.position.set(x, haze ? WATER : y, z);
    mesh.renderOrder = z / 1000;
    scene.add(mesh);
  }

  /* ---- Bridge: one bay, its light already baked in, nine times ---- */
  const [points, corners] = new Uint32Array(bay, 0, 2) as unknown as [number, number];
  const stone = own(new BufferGeometry());
  stone.setAttribute("position", new BufferAttribute(new Float32Array(bay, 8, points * 3), 3));
  stone.setAttribute("uv", new BufferAttribute(new Float32Array(bay, 8 + points * 12, points * 2), 2));
  stone.setIndex(new BufferAttribute(new Uint16Array(bay, 8 + points * 20, corners), 1));
  // One bay has no railing until the plane's parts have landed there.
  const gap = { value: -1 }, masonry = own(new MeshBasicMaterial({ map: maps.bay!, side: DoubleSide }));
  masonry.onBeforeCompile = (s) => {
    s.uniforms.gap = gap;
    s.vertexShader = s.vertexShader.replace("void main() {", "uniform float gap; varying vec4 vSpot;\nvoid main() { vSpot = vec4(position, step(abs(float(gl_InstanceID) - gap), .5));");
    s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec4 vSpot;\nvoid main() { if (vSpot.w > .5 && abs(vSpot.x) < 4.68 && vSpot.y > .175 && vSpot.y < .97 && vSpot.z < ${(0.4 - RAIL).toFixed(2)}) discard;`);
  };
  const bays = own(new InstancedMesh(stone, masonry, 9));
  for (let i = 0; i < 9; i++) bays.setMatrixAt(i, new Matrix4().makeTranslation((i - 4) * BAY, 0, 0));
  bays.frustumCulled = false;
  bays.renderOrder = 1;
  scene.add(bays);

  // Lamps, lit for the evening.
  const spot = document.createElement("canvas");
  spot.width = spot.height = 64;
  const ink = spot.getContext("2d")!, fade = ink.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, "rgba(255,214,140,.8)"); fade.addColorStop(0.18, "rgba(255,186,96,.26)"); fade.addColorStop(1, "rgba(255,160,70,0)");
  ink.fillStyle = fade; ink.fillRect(0, 0, 64, 64);
  const glow = own(new InstancedMesh(own(new PlaneGeometry(1.5, 1.5)), own(new MeshBasicMaterial({ map: own(new CanvasTexture(spot)), blending: AdditiveBlending, transparent: true, depthWrite: false })), 10));
  for (let i = 0; i < 10; i++) glow.setMatrixAt(i, new Matrix4().makeTranslation((i - 4.5) * BAY, 3.5, -1.8));
  glow.frustumCulled = false;
  glow.renderOrder = 2;
  scene.add(glow);

  /* ---- The walker, and the long evening shadow ---- */
  const cell = { value: new Vector2() }, facing = { value: 1 };
  const H = 2.02, W = (H * 330) / 480;
  const figure = (dark: boolean) => own(new ShaderMaterial({
    uniforms: { map: { value: maps.walk! }, cell, facing }, vertexShader: vertex, transparent: true, depthWrite: false, side: DoubleSide,
    fragmentShader: `uniform sampler2D map; uniform vec2 cell; uniform float facing; varying vec2 vUv;
      void main(){ vec2 u = vec2(facing > 0. ? vUv.x : 1. - vUv.x, vUv.y); vec4 c = texture2D(map, (cell + u) / vec2(6., 4.)); ${dark ? "gl_FragColor = vec4(.10,.07,.09, c.a * .55 * (1. - vUv.y * .75));" : "if (c.a < .02) discard; gl_FragColor = c;"} }`,
  }));
  const flat = own(new PlaneGeometry(W, H).translate(0, H / 2 - 0.06, 0)), cast = own(flat.clone()), foot = cast.attributes.position!;
  for (let i = 0; i < foot.count; i++) { const up = foot.getY(i); foot.setXYZ(i, foot.getX(i) + up * 1.1, 0.012, -up * 1.1); }
  const walker = new Mesh(flat, figure(false)), shadow = new Mesh(cast, figure(true));
  walker.renderOrder = 4;
  shadow.renderOrder = 3;
  // The logo on the suitcase is its own small plane, so it still reads the right way round when the walker turns back.
  const label = new Mesh(own(new PlaneGeometry(0.315, 0.28)), own(new MeshBasicMaterial({ map: maps.label!, transparent: true, depthWrite: false })));
  label.renderOrder = 5;
  scene.add(shadow, walker, label);

  /* ---- A few birds ---- */
  const wing = own(new BufferGeometry());
  wing.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, 0.12, 0, 0, -0.1, 1, 0, 0, 0, 0, 0.12, -1, 0, 0, 0, 0, -0.1]), 3));
  const beat = { value: 0 };
  const flock = own(new InstancedMesh(wing, own(new ShaderMaterial({
    uniforms: { beat }, side: DoubleSide,
    vertexShader: "uniform float beat; void main(){ vec3 p = position; float k = float(gl_InstanceID); p.y += abs(p.x) * (.15 + .5 * sin(beat * (6. + mod(k, 3.)) + k * 2.1)); gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(p, 1.); }",
    fragmentShader: "void main(){ gl_FragColor = vec4(.27,.24,.28,1.); }",
  })), 7));
  [[0, 0], [1.6, 0.5], [2.9, 1.3], [1.9, -0.8], [3.6, -1.2], [5.2, 0.3], [6.4, 1.5]].forEach(([x, y], i) => flock.setMatrixAt(i, new Matrix4().makeScale(0.34, 0.34, 0.34).setPosition(x!, y!, i % 3)));
  flock.frustumCulled = false;
  scene.add(flock);

  /* ---- View ---- */
  let width = 0, height = 0, half = 9, walk = 23, enter = -30, sharp = min(devicePixelRatio, matchMedia("(pointer: coarse)").matches ? 1.5 : 2);
  const resize = () => {
    width = box.clientWidth; height = box.clientHeight;
    if (!width || !height) return;
    gl.setPixelRatio(sharp);
    gl.setSize(width, height, false);
    water.getRenderTarget().setSize(round(width * sharp * 0.5), round(height * sharp * 0.5));
    // At least 7.4 m across, so a phone still sees a whole monument.
    const tall = max(10.4, (7.4 * height) / width), low = -3.8 - (tall - 10.4) * 0.8;
    half = (tall * width) / height / 2;
    walk = clamp((39 - 2 * half - 23) / 8) * 8 + 23; // a narrow screen sees less at once: walk further, past every monument
    enter = -walk - 0.64 * half - 1.2; // out of sight on the left
    Object.assign(view, { tall, low, bay: round((-walk + 0.36 * half) / BAY) * BAY });
    const k = 1 / EYE; // the view is measured on the plane of the walk; the horizon stays below the middle
    camera.projectionMatrix.makePerspective(-half * k, half * k, (low + tall - 1.7) * k, (low - 1.7) * k, 1, 700);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    const top = 1.7 + ((low + tall - 1.7) * (sky.position.z * -1 + EYE)) / EYE;
    sky.scale.set(max(430, half * 2 * 17 + 60), max(91, top + 19), 1);
  };

  let place = NaN, lookX = 0, lookY = 0, aimX = 0, aimY = 0, clock = 0, drift = 0, still = 0, shown = "", spent = 0, frames = 0;
  const goal = () => { const r = box.parentElement!.getBoundingClientRect(); return clamp(-r.top / max(1, r.height - innerHeight)); };
  const draw = (x: number) => {
    const p = clamp((x + walk) / (2 * walk)), wide = sin(p * PI);
    const steps = (((x / STRIDE) % 1) + 1) % 1, frame = floor((facing.value > 0 ? steps : 1 - steps) * FRAMES) % FRAMES;
    cell.value.set(frame % 6, 3 - floor(frame / 6));
    walker.position.set(x, 0, 0.5);
    shadow.position.copy(walker.position);
    const [cx, cy, tilt] = CASE[frame]!, px = H / 480;
    label.position.set(x + (cx - 165) * px * facing.value, H - 0.06 - cy * px, 0.51);
    label.rotation.z = (-tilt * facing.value * PI) / 180;
    // The view runs a little slower than the walker: first the way ahead is open, at the end the way behind.
    camera.position.set(lerp(-walk + 0.36 * half, walk - 0.36 * half, p) + lookX * 0.9, 1.7 + wide * 0.8 - lookY * 0.45, EYE + wide * 2.6);
    flock.position.set(-26 + ((clock * 1.1 + 18) % 70), 8.6 + sin(clock * 0.3) * 0.5, -24);
    view.x = camera.position.x; view.y = camera.position.y;
    gap.value = view.built ? -1 : view.bay / BAY + 4;
    waves.value = beat.value = clock;
    gl.render(scene, camera);
  };

  const pointer = (e: PointerEvent) => { if (e.pointerType === "mouse") { aimX = (e.clientX / innerWidth) * 2 - 1; aimY = (e.clientY / innerHeight) * 2 - 1; } };
  addEventListener("pointermove", pointer, { passive: true });
  const watch = new ResizeObserver(() => { resize(); shown = ""; });
  watch.observe(box);

  const tick = (_: number, ms: number) => {
    const r = box.getBoundingClientRect(), { motion, scenes } = document.documentElement.dataset, paused = motion === "off";
    if (!width || scenes === undefined || r.bottom < 0 || r.top > innerHeight) return;
    const dt = min(ms / 1000, 1 / 20), along = goal(), want = lerp(enter, walk, clamp((along - 0.05) / 0.93));
    if (Number.isNaN(place)) place = want;
    const before = place;
    if (abs(want - place) > 14) place = want; // a jump, not a walk
    // At rest, finish the step: nobody stands still in mid-stride.
    still = abs(want - drift) < 1e-3 ? still + dt : 0;
    drift = want;
    const end = still > 0.15 && want > enter && want < walk ? round(want / (STRIDE / 2)) * (STRIDE / 2) : want;
    place += (end - place) * (1 - exp(-dt * (still > 0.15 ? 4 : 9)));
    if (abs(end - place) < 1e-3) place = end;
    if (abs(want - place) > 0.35) facing.value = sign(want - place);
    const free = along > 0.1 ? 1 - exp(-dt * 3) : 0; // the view holds still while the railing is being built
    lookX += (aimX - lookX) * free; lookY += (aimY - lookY) * free;
    if (!free) { lookX *= exp(-dt * 6); lookY *= exp(-dt * 6); }
    if (!paused) clock += dt;
    const key = `${place.toFixed(3)} ${lookX.toFixed(3)} ${lookY.toFixed(3)} ${clock} ${view.built}`;
    if (key === shown && before === place) return;
    shown = key;
    draw(place);
    // A device that cannot keep up gets fewer pixels instead of fewer frames.
    spent += ms;
    if (++frames < 40) return;
    if (spent / frames > 24 && sharp > 1) { sharp = max(1, sharp * 0.75); resize(); }
    spent = frames = 0;
  };

  gl.setClearColor(new Color().setRGB(0.965, 0.8, 0.67));
  resize();
  for (const map of Object.values(maps)) gl.initTexture(map);
  await gl.compileAsync(scene, camera);
  gsap.ticker.add(tick);
  return () => {
    gsap.ticker.remove(tick);
    removeEventListener("pointermove", pointer);
    watch.disconnect();
    dispose();
  };
}
