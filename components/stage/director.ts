import { gsap } from "gsap";
import type Lenis from "lenis";
import { Matrix4, PerspectiveCamera, Quaternion, Vector3, type Vector4 } from "three";
import { formations as f, GATE_STEP, HERO_POSE, LOGO_CENTRE, LOGO_UNIT, SQUARE_AT } from "@/formations";
import { sectors, type Sector } from "@/formations/sectors";
import { live } from "@/formations/live";
import { lavoro, sectorViews } from "@/formations/views";
import { EYE, RAIL, view } from "../bridge/view";
import { INTRO_HOME } from "../intro";
import { createGallery } from "./gallery";
import { COUNT, createTiles } from "./tiles";
import { clamp, compose, copyWorld, createWorld, fly, lerp, loose, smooth, type Flight, type Pose, type World } from "./world";

const RAD = Math.PI / 180;
/** On smaller screens the pinned scenes do not fit, so the page keeps its drawings. */
const ROOM = "(min-width: 64rem) and (min-height: 560px), (min-width: 360px) and (min-height: 640px)";
const { abs, atan, exp, floor, hypot, max, min, sin, tan, tanh } = Math;

type Spring = { x: number; v: number };
const spring = (): Spring => ({ x: 0, v: 0 });
/** Returns true while still moving, the final snap onto the target included. */
const step = (s: Spring, to: number, stiffness: number, damping: number, dt: number) => {
  s.v += ((to - s.x) * stiffness - s.v * damping) * dt;
  s.x += s.v * dt;
  if (abs(to - s.x) + abs(s.v) > 2e-3) return true;
  const snapped = s.x !== to;
  s.x = to; s.v = 0;
  return snapped;
};

type Slot = { across: number; origin: [number, number] };
type Station = { name: string; el: HTMLElement; pin: HTMLElement | null; slot?: Slot };

/**
 * The only place that moves tiles. The page is a row of stations: every [data-scene] element,
 * from the hero to the logo in the contact section. Scroll gives one number, "between station 3
 * and 4, 40% of the way", and the 25 tiles are placed from it. Then a frame is drawn, but only
 * if something changed.
 */
export function createDirector(scroll: Lenis, canvas: HTMLElement) {
  const tiles = createTiles();
  const camera = new PerspectiveCamera(2);
  const root = document.documentElement;
  const hold = new URLSearchParams(location.search).get("stage") === "logo"; // flat logo at rest, for checking
  const hero = document.querySelector<HTMLElement>("[data-hero]")!;
  const all: Station[] = [...document.querySelectorAll<HTMLElement>("[data-scene]")].map((el) => ({
    name: el.dataset.scene!, el, pin: el.closest<HTMLElement>("[data-pin]"), slot: el.dataset.slot ? JSON.parse(el.dataset.slot) as Slot : undefined,
  }));
  let stations = all.slice(0, 1), moved = false;
  let width = 0, height = 0, dirty = true, time = 0;
  /** Seconds of ambient motion. Stands still while the visitor has paused it. */
  let clock = 0;
  const paused = () => root.dataset.motion === "off";
  const sky = document.querySelector<HTMLElement>(".sky"), trails = [...document.querySelectorAll(".flight-route path")];

  /* ---- Intro: wait for the drawn logo, take over in place, then settle into the hero ---- */
  const flight = { move: hold ? 0 : 1, turn: hold ? 0 : 1 };
  let from: { x: number; y: number; unit: number } | undefined;
  const travel = document.getAnimations().find((a) => (a as CSSAnimation).animationName === "intro-home");
  let waiting = !!travel && Number(travel.currentTime) < INTRO_HOME, ready = false;
  let timeline: gsap.core.Timeline | undefined;
  if (waiting) root.dataset.stageNext = ""; // the still need not fade in

  const awaitLogo = () => {
    const now = travel!.currentTime;
    if (now !== null && Number(now) < INTRO_HOME) {
      const box = document.querySelector(".brand svg")!.getBoundingClientRect(), s = box.width / 1015;
      from = { x: box.left + (LOGO_CENTRE[0] - 37) * s, y: box.top + (LOGO_CENTRE[1] - 119) * s, unit: LOGO_UNIT * s };
      return;
    }
    waiting = false;
    delete root.dataset.stageNext;
    if (!from || now === null) return;
    flight.move = flight.turn = 0;
    timeline = gsap.timeline({ onComplete: () => void (from = undefined) })
      .to(flight, { move: 1, duration: 0.85, ease: "power2.inOut" }, 0)
      .to(flight, { turn: 1, duration: 0.8, ease: "back.out(1.3)" }, 0.1)
      .timeScale(travel!.playbackRate);
  };

  /* ---- Pointer: tilt everywhere, drag on the hero and the sectors, keys on the hero ---- */
  const yaw = spring(), pitch = spring(), keys = Array.from({ length: COUNT }, spring);
  const pointer = { x: 0, y: 0, inside: false, over: false };
  let drag: { id: number; x: number; y: number; el: HTMLElement; hero: boolean } | undefined;
  let ripples: { x: number; y: number; age: number }[] = [];
  let spot = { x: 0, y: 0, over: false };
  const heroPose = new Matrix4(), near = new Vector3(), far = new Vector3();

  /** Where the pointer meets the front of the mark, in tile units. */
  const hit = (px: number, py: number) => {
    const inverse = heroPose.clone().invert();
    near.set(px - width / 2, height / 2 - py, 1000).applyMatrix4(inverse);
    far.set(px - width / 2, height / 2 - py, -1000).applyMatrix4(inverse);
    near.lerp(far, (near.z - 0.3) / (near.z - far.z));
    const over = f.logo.some(({ position: [x, y], scale: [w, h], rotation: [, , a] }) => {
      const dx = near.x - x, dy = near.y - y, c = Math.cos(a), s = sin(a);
      return abs(dx * c + dy * s) < w / 2 + 0.25 && abs(dy * c - dx * s) < h / 2 + 0.25;
    });
    return { x: near.x, y: near.y, over };
  };

  const dragArea = (e: Event) => ((e.target as Element).closest("a, button, label") ? null : (e.target as Element).closest<HTMLElement>("[data-drag]"));
  const track = (e: PointerEvent) => {
    if (drag && e.pointerId !== drag.id) return;
    Object.assign(pointer, { x: e.clientX, y: e.clientY, inside: e.pointerType === "mouse" || !!drag });
    const area = drag?.el ?? dragArea(e);
    let over = false;
    if (area === hero && place < 0.05) {
      spot = hit(e.clientX, e.clientY);
      over = spot.over;
      if (over && !pointer.over && !drag) ripples.push({ x: spot.x, y: spot.y, age: 0 });
    }
    pointer.over = over;
    if (area) area.style.cursor = drag ? "grabbing" : over || area !== hero ? "grab" : "";
    dirty = true;
  };
  const down = (e: PointerEvent) => {
    const el = dragArea(e);
    if (e.button || !el || (el !== hero && !("scenes" in root.dataset))) return;
    if (el === hero) {
      pointer.over = true; // the ripple below replaces the one a new hover would start
      track(e);
      if (!pointer.over) return;
      ripples.push({ x: spot.x, y: spot.y, age: 0 });
    }
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, el, hero: el === hero };
    Object.assign(pointer, { x: e.clientX, y: e.clientY, inside: true });
    el.setPointerCapture(e.pointerId);
    el.style.cursor = "grabbing";
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== drag?.id) return;
    drag.el.style.cursor = "grab";
    drag = undefined;
    if (e.pointerType !== "mouse") pointer.inside = pointer.over = false;
    dirty = true;
  };
  const leave = () => {
    pointer.inside = pointer.over = false;
    dirty = true;
  };
  // A drag on the tiles must not select text.
  const noSelect = (e: Event) => { if (drag || pointer.over) e.preventDefault(); };
  const touched = () => { dirty = true; };

  /* ---- Choices: a sector or a partner type ---- */
  const gallery = createGallery(), frame = all.find((s) => s.name === "sectors")?.el;
  const readSector = () => {
    const input = document.querySelector<HTMLInputElement>("input[name=sector]:checked"), at = input?.closest("label")?.getBoundingClientRect();
    if (input && frame) gallery.choose(input.value as Sector, frame.getBoundingClientRect(), at && { x: at.left, y: at.top + at.height / 2 });
    dirty = true;
  };
  readSector();
  // The photo is on its way before the click.
  const soon = (e: Event) => {
    const input = (e.target as Element).closest?.("label")?.querySelector<HTMLInputElement>("input[name=sector]");
    if (input && "scenes" in root.dataset) void gallery.want(input.value as Sector);
  };
  const changed = (e: Event) => {
    if ((e.target as HTMLInputElement).name === "sector") readSector();
    dirty = true;
  };
  const reset = () => setTimeout(readSector); // radios clear after the event

  const events = new AbortController(), { signal } = events;
  addEventListener("pointermove", track, { signal, passive: true });
  addEventListener("pointerdown", down, { signal });
  addEventListener("pointerup", up, { signal });
  addEventListener("pointercancel", up, { signal });
  root.addEventListener("pointerleave", leave, { signal });
  addEventListener("selectstart", noSelect, { signal });
  addEventListener("scroll", () => { moved = dirty = true; lastScroll = performance.now(); }, { signal, passive: true });
  addEventListener("change", changed, { signal });
  addEventListener("pointerover", soon, { signal, passive: true });
  addEventListener("reset", reset, { signal });
  const observer = new ResizeObserver(touched);
  observer.observe(document.body);

  /* ---- Pinned layout: switched on (or off) only while no pinned section is on screen, and the
          page is held still under the reader ---- */
  const room = matchMedia(ROOM);
  let linked = location.hash ? performance.now() : 0, lastScroll = 0;
  addEventListener("click", (e) => { if ((e.target as Element).closest('a[href*="#"]')) linked = performance.now(); }, { signal, capture: true });
  const arrange = () => {
    const on = "scenes" in root.dataset;
    if (hold || on === room.matches) return;
    // Never move the goal while the page glides to a link.
    if (linked && performance.now() - max(linked, lastScroll) < 250) return;
    linked = 0;
    const pins = [...document.querySelectorAll<HTMLElement>("[data-pin]")];
    if (pins.some((p) => { const r = p.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; })) return;
    const anchor = document.elementsFromPoint(innerWidth / 2, innerHeight / 2).map((e) => e.closest("section, footer")).find(Boolean);
    const before = anchor?.getBoundingClientRect().top ?? 0;
    root.style.overflowAnchor = "none";
    if (on) delete root.dataset.scenes; else root.dataset.scenes = "";
    const shift = (anchor?.getBoundingClientRect().top ?? 0) - before;
    scroll.resize(); // it would learn the new height too late for the next link
    if (abs(shift) > 1) scroll.scrollTo(scrollY + shift, { immediate: true, force: true });
    root.style.overflowAnchor = "";
    if (on && sky) { sky.hidden = false; sky.style.transform = ""; }
    if (on) for (const s of all) s.pin?.querySelectorAll<HTMLElement>("li").forEach((li) => { li.style.transform = li.style.opacity = ""; });
    place = target();
    dirty = true;
  };

  /* ---- Scroll: which two stations, and how far between them ---- */
  let place = 0, scrolled = 0;
  const target = () => {
    stations = "scenes" in root.dataset ? all.filter(({ el }) => el.getClientRects().length) : all.slice(0, 1);
    const vh = innerHeight;
    // How far the page still has to scroll (in screens) until a station lets go, or is reached.
    const lets = stations.map(({ name, el, pin }) => {
      const r = (pin ?? el).getBoundingClientRect();
      if (name === "hero") return (hero.getBoundingClientRect().top - 72) / vh + 0.06;
      return pin ? r.bottom / vh - 1 : (r.top + r.height / 2) / vh - (name === "sectors" ? 0.16 : 0.36);
    });
    const gets = stations.map(({ el, pin, name }) => {
      const r = (name === "theorem" ? el : pin ?? el).getBoundingClientRect();
      return pin ? (name === "theorem" ? el.closest(".theorem-pin")!.getBoundingClientRect().top / vh - 0.12 : r.top / vh) : (r.top + r.height / 2) / vh - 0.64;
    });
    let at = 0;
    for (let i = 0; i + 1 < stations.length; i++) {
      let a = lets[i]!, b = gets[i + 1]!;
      if (b - a < 0.35) { const mid = (a + b) / 2; a = mid - 0.175; b = mid + 0.175; }
      const t = clamp(-a / (b - a));
      if (t <= 0) break;
      at = i + t;
      if (t < 1) break;
    }
    return at;
  };
  /** 0 to 1 through a pinned section, eased a little so a wheel click is not a jump. */
  const progress = new Map<string, number>();
  const through = (s: Station) => {
    const r = s.pin!.getBoundingClientRect(), head = s.name === "theorem" ? s.el.closest<HTMLElement>(".theorem-pin")!.previousElementSibling!.clientHeight : 0;
    return clamp((-r.top - head) / (r.height - head - innerHeight));
  };

  /* ---- Scenes ---- */
  const slotPose = ({ el, slot }: Station) => {
    const box = el.getBoundingClientRect();
    return { unit: box.width / slot!.across, x: box.left + slot!.origin[0] * box.width - width / 2, y: height / 2 - (box.top + slot!.origin[1] * box.height) };
  };
  const a = createWorld(), b = createWorld(), c = createWorld(), was = createWorld(), now = createWorld();
  const tinted = (i: number) => (lavoro(i) ? 1 : 0);

  /** A slow wave that travels over the mark, from corner to corner. */
  const breath = (i: number) => { const [x, y] = f.logo[i]!.position; return clock ? 0.07 * (1 + sin(clock * 1.1 - x * 0.55 + y * 0.4)) * min(1, clock / 2) : 0; };

  const heroScene = (out: World, s: Station) => {
    const { move, turn } = flight, { x, y, unit } = slotPose(s);
    const start = from ? { x: from.x - width / 2, y: height / 2 - from.y, unit: from.unit } : { x, y, unit };
    const free = clamp(turn), size = start.unit * (unit / start.unit) ** move;
    const o: Pose = {
      unit: size, x: lerp(start.x, x, move), y: lerp(start.y, y, move),
      yaw: HERO_POSE.yaw * turn + (yaw.x + 2.2 * sin(clock * 0.45)) * free, pitch: HERO_POSE.pitch * turn + (pitch.x + 1.2 * sin(clock * 0.37 + 1)) * free, depth: free, plane: "wall", base: -0.3 * free,
      lift: (i) => (f.hero[i]!.position[2] - f.logo[i]!.position[2]) * free + max(keys[i]!.x, -0.25) + breath(i) * free,
    };
    compose(out, f.logo, o);
    heroPose.compose(near.set(o.x, o.y, 0), turnOf(o), far.set(size, size, size));
  };

  // Ring tiles first, then the inside, each landing in its own time.
  const proof: Flight = { delay: (i) => (lavoro(i) ? 0.62 + ((i - 16) / 8) * 0.38 : ((i * 5) % 16) / 15 * 0.55), span: 0.34, arc: 2.6, spin: true };
  const theoremScene = (out: World, s: Station, p: number) => {
    const pose: Pose = { ...slotPose(s), yaw: yaw.x * 0.5, pitch: pitch.x * 0.5, plane: "wall", base: -0.2, fov: 26, tone: tinted };
    const t = clamp((p - 0.3) / 0.46);
    compose(a, f.legs, pose);
    compose(b, f.square, { ...pose, shift: [SQUARE_AT, 0, 0] });
    fly(out, a, b, t, proof);
    // Once it is complete, the square moves towards its words.
    const slide = smooth((p - 0.76) / 0.1) * -2.3 * pose.unit;
    for (let i = 0; i < COUNT; i++) out.p[i * 3]! += slide;
    out.ground.x += slide;
    const beat = String(p < 0.13 ? 1 : t <= 0.02 ? 2 : p < 0.85 ? 3 : 4);
    if (s.pin!.dataset.beat !== beat) s.pin!.dataset.beat = beat;
    const line = s.el.querySelector("svg")!, seen = t < 0.9 ? "1" : "0";
    if (line.style.opacity !== seen) line.style.opacity = seen;
  };

  // One gateway is passed per stage. `cam` counts them: at 0, 1, 2, 3 a stage is being read.
  const FOV = 50, NEAR = 0.3, PASS = (1 + NEAR) / 2; // depths in eye distances; gateways stand 2 apart
  const swing: Flight = { delay: () => 0, span: 1, arc: 0 };
  let day: [number, number] = [0, 0], dayAt = 0;
  const gatewayScene = (out: World, s: Station, p: number) => {
    const wide = matchMedia("(min-width: 64rem)").matches;
    const eye = height / 2 / tan((FOV / 2) * RAD), rest = 1 / (1 + NEAR);
    const outer = wide ? min(0.88 * innerHeight, 0.56 * innerWidth) : min(0.86 * innerWidth, 0.4 * innerHeight);
    const unit = outer / 5 / rest;
    const offX = wide ? 0.19 * innerWidth : 0, offY = wide ? (height - innerHeight) / 2 - 30 : height / 2 - 72 - outer / 2 - 4;

    const go = clamp((p - 0.1) / 0.9) * 4, stage = min(3, floor(go)), u = go - stage;
    const cam = stage + (u < 0.5 ? 0.015 * (u / 0.5) : 0.015 + 0.985 * smooth((u - 0.5) / 0.5));
    const along = cam - floor(cam);
    // Beside the reader while a stage is read, on the axis while a gateway goes by.
    const aside = cam >= 4 ? 0 : 1 - smooth((along - 0.06) / 0.4) * (stage === 3 ? 1 : 1 - smooth((along - PASS) / (1 - PASS)));
    const x = (offX / rest) * aside, y = (offY / rest) * aside;
    const z = (cam * 2 - NEAR) * eye;
    const flood = smooth((p - 0.03) / 0.07);
    const pose: Pose = { unit, x, y, z, fov: FOV, flood, plane: "wall", base: -0.2, shade: 1 - smooth(p / 0.03) };
    const spread = smooth((p - 0.045) / 0.08), stretch = lerp(1, (2 * eye) / (GATE_STEP * unit), spread);

    const door = clamp(p / 0.05), first = door < 0.5;
    const tone = (i: number) => tinted(i) * (1 - smooth(p / 0.08));
    compose(a, first ? f.square : f.ajar, { ...pose, tone });
    compose(b, first ? f.ajar : f.open, { ...pose, tone });
    fly(c, a, b, first ? door * 2 : door * 2 - 1, swing);
    compose(b, f.gateway, { ...pose, stretch });
    if (spread < 1) fly(out, c, b, spread, swing); else copyWorld(out, b);

    // Gateways already behind the visitor wait below the page, small, ready to become the plane.
    if (cam > 3.5) for (let i = 0; i < COUNT; i++) if (out.p[i * 3 + 2]! > eye) {
      out.p.set([((i % 5) / 5 - 0.5) * 0.7 * width, -0.62 * height - floor(i / 5) * 30, 0], i * 3);
      for (let k = 0; k < 3; k++) out.s[i * 3 + k]! *= 0.12;
    }

    // The open sky waits just past the last gateway.
    const beyond = (3.72 * 2 + NEAR) * eye - cam * 2 * eye, zoom = eye / max(1, eye + beyond);
    day = [0.5 + (x * zoom) / width, 0.5 + (y * zoom) / height];
    dayAt = flood < 1 ? 0 : beyond < -eye * 0.98 ? 9 : 1.9 * unit * zoom * smooth((p - 0.1) / 0.04);
    if (dayAt === 9) out.flood = 0;

    // Signs: fixed to their gateway, turned to the reader when it is their turn.
    const head = s.pin!.querySelector<HTMLElement>(".gateway-head")!;
    head.style.opacity = String(1 - smooth((p - 0.075) / 0.035));
    s.pin!.querySelectorAll<HTMLElement>(".gateway-stages > li").forEach((li, i) => {
      const k = 1 / (1 + NEAR - (cam - i) * 2) / rest, behind = 1 + NEAR - (cam - i) * 2 < 0.08;
      const seen = behind || k < 0.4 ? 0 : smooth((k - 0.62) / 0.3) * (1 - smooth((k - 1.03) / (wide ? 0.4 : 0.16))) * (i ? 1 : smooth((p - 0.1) / 0.03));
      li.style.opacity = seen.toFixed(3);
      if (!seen) return void (li.style.transform = "scale(0)");
      const bx = li.offsetLeft + (wide ? 0 : li.offsetWidth / 2) - width / 2, by = wide ? 0 : height / 2 - li.offsetTop;
      const dx = offX * aside + (bx - offX) * k - bx + offX * 0, dy = wide ? 0 : by - (offY * aside + (by - offY) * k);
      const angle = 68 * (1 - smooth((k - 0.5) / 0.45));
      li.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) perspective(1100px) rotate${wide ? "Y" : "X"}(${(wide ? angle : -angle).toFixed(2)}deg) scale(${k.toFixed(4)})`;
    });
  };

  // The plane keeps to a curve: it lines up, climbs, leans into the turn and levels out over Italy.
  const flightScene = (out: World, s: Station, p: number) => {
    const wide = matchMedia("(min-width: 64rem)").matches, W = innerWidth, H = innerHeight;
    const P = wide ? [[-0.02, 0.84], [0.56, 0.9], [0.8, 0.37]] : [[-0.1, 0.8], [0.6, 0.86], [0.8, 0.52]];
    const at = (t: number, k: 0 | 1) => (1 - t) ** 2 * P[0]![k]! + 2 * t * (1 - t) * P[1]![k]! + t * t * P[2]![k]!;
    const t = 0.3 + 0.57 * lerp(p, smooth(p), 0.5);
    const dx = (at(t + 0.01, 0) - at(t - 0.01, 0)) * W, dy = (at(t - 0.01, 1) - at(t + 0.01, 1)) * H;
    const climb = Math.atan2(dy, dx) / RAD, unit = lerp(wide ? 0.066 : 0.08, wide ? 0.047 : 0.058, p) * min(W, H * 1.6);
    // Two slow waves that never repeat together: air, not a pendulum.
    const air = sin(clock * 0.9) * 0.6 + sin(clock * 1.43 + 2) * 0.4;
    compose(out, f.plane, {
      unit, x: at(t, 0) * W - width / 2, y: height / 2 - at(t, 1) * H + air * unit * 0.12,
      yaw: lerp(-38, -20, p) + yaw.x * 0.5, pitch: lerp(20, 13, p) + pitch.x * 0.4, roll: climb * 0.62 + sin(clock * 0.7) * 0.8,
      bank: lerp(4, -13, sin(p * 3.1)) + sin(clock * 0.61) * 2.2, fov: 26,
    });
    s.el.querySelector<HTMLElement>(".flight-from")!.style.opacity = smooth((p - 0.1) / 0.2).toFixed(2); // under the plane until it leaves
    // Two trails, each a soft wide line and a bright core, ending behind the engines.
    const end = max(0.001, t - ((3.4 * unit) / hypot(dx, dy)) * 0.02);
    const q0 = P[0]!, q1 = [lerp(q0[0]!, P[1]![0]!, end), lerp(q0[1]!, P[1]![1]!, end)];
    trails.forEach((path, i) => {
      const off = (i % 2 ? 1 : -1) * unit * 0.42 + unit * 0.1, Y = (v: number) => (v * H + off).toFixed(1);
      path.setAttribute("d", `M${q0[0]! * W} ${Y(q0[1]!)}Q${q1[0]! * W} ${Y(q1[1]!)} ${at(end, 0) * W} ${Y(at(end, 1))}`);
    });
  };

  /** The photographed sky stands behind the page: first seen through the last gateway, then all around the plane. */
  const showSky = () => {
    if (!sky || !("scenes" in root.dataset)) return;
    const pin = sky.parentElement!.getBoundingClientRect(), gate = progress.get("gateway") ?? 0;
    const seen = gate > 0.1 && pin.bottom > 0;
    if (sky.hidden === seen) sky.hidden = !seen;
    const all = String(dayAt === 9 || place >= stations.findIndex((s) => s.name === "flight") - 0.6);
    if (sky.parentElement!.dataset.open !== all) sky.parentElement!.dataset.open = all;
    if (!seen) return;
    // Its words and trails stay behind when the bridge comes up.
    sky.parentElement!.style.setProperty("--leave", smooth((1 - pin.bottom / innerHeight) / 0.3).toFixed(3));
    sky.style.transform = `translateY(${min(0, pin.bottom - innerHeight).toFixed(1)}px)`;
    sky.style.setProperty("--along", (gate * 0.4 + (progress.get("flight") ?? 0) * 0.6).toFixed(4));
  };

  const LANDED = 0.012; // share of the bridge scrolled when stone takes over
  // The parts of the plane land where the bridge still misses its railing.
  const railingScene = (out: World, s: Station) => {
    const r = s.el.getBoundingClientRect(), metre = r.height / view.tall, far = EYE / (EYE + RAIL);
    compose(out, f.railing, {
      unit: metre * far, x: r.left + r.width / 2 + (view.bay - view.x) * metre * far - width / 2,
      y: height / 2 - r.bottom + (1.7 - view.low - view.y * far) * metre, fov: 26,
    });
  };

  /** Stone takes over once every part is in place, and the walk tells its story. Returns how visible the tiles are. */
  const BEATS = 6;
  const showBridge = () => {
    const i = stations.findIndex((s) => s.name === "bridge");
    if (i < 0) return 1;
    const { el, pin } = stations[i]!, p = progress.get("bridge") ?? 0;
    view.built = !view.tall || (place >= i && p > LANDED);
    el.style.setProperty("--top", `${clamp(pin!.getBoundingClientRect().top / (0.28 * innerHeight)) * 28}svh`);
    const beat = String(1 + min(BEATS - 1, floor(max(0, p - 0.04) / (0.96 / BEATS))));
    if (pin!.dataset.beat !== beat) pin!.dataset.beat = beat;
    return place === i && p < LANDED + 0.03 ? 1 - smooth((p - LANDED) / 0.03) : 1;
  };

  const sway = (size: number) => size * 3 * sin(clock * 0.5);

  let photoBox: [number, number, number, number] = [0.5, 0.5, 1, 1]; // the photo on screen: centre and half size
  /** Tiles inside a photograph, seen through the camera that took it. */
  const shelves = (out: World, s: Station) => {
    const frame = s.el.querySelector<HTMLElement>(".live-frame")!;
    frame.style.scale = String(1.03 + 0.03 * sin(clock * 0.22)); // a slow breath of the camera, for the photo and the tiles alike
    const box = frame.getBoundingClientRect(), k = box.width / 1800, edge = s.el.getBoundingClientRect();
    photoBox = [(edge.left + edge.width / 2) / width, 1 - (edge.top + edge.height / 2) / height, edge.width / 2 / width, edge.height / 2 / height];
    const on = ([u, v]: readonly [number, number]) => [box.left + u * k - width / 2, height / 2 - box.top - v * k] as const;
    const [x, y] = on(live.at);
    compose(out, live.play(clock > 0.5 ? clock - 0.5 : live.still), {
      unit: live.unit * k, x, y, plane: "wall", base: live.base, tone: live.tone, tint: live.tint, eye: on(live.centre), fov: (2 * atan(height / 2 / (live.lens * k))) / RAD, fence: 1,
    });
  };
  /** Tiles that are a photograph. */
  const photoScene = (out: World, s: Station) => {
    const box = s.el.getBoundingClientRect(), x = box.left + box.width / 2 - width / 2, y = height / 2 - box.top - box.height / 2;
    compose(out, gallery.formation(box, clock), { unit: box.width / 5, x, y, eye: [x, y], fov: 26, photo: 1 });
    gallery.dress(tiles.look.tile, box, [0.0032 * yaw.x + 0.012 * sin(clock * 0.31), 0.004 * pitch.x + 0.008 * sin(clock * 0.23 + 1)]);
  };

  const scene = (out: World, s: Station) => {
    const p = progress.get(s.name) ?? 0;
    if (s.name === "hero") return heroScene(out, s);
    if (s.name === "theorem") return theoremScene(out, s, p);
    if (s.name === "gateway") return gatewayScene(out, s, p);
    if (s.name === "flight") return flightScene(out, s, p);
    if (s.name === "bridge" && p < LANDED + 0.03 && view.tall) return railingScene(out, s);
    // The rest of the walk needs no tiles: they wait beside the page.
    if (s.name === "bridge") return void compose(out, f.plane, { unit: 0.03 * min(innerWidth, innerHeight * 1.6), x: width * 0.85, y: height * 0.35, yaw: -20, pitch: 13, roll: 8, fov: 26 });
    if (s.name === "contact") return void compose(out, f.logo, { ...slotPose(s), depth: 0 });
    if (s.name.startsWith("sector-")) {
      const one = s.name.slice(7) as Sector, v = sectorViews[one], pale = v.pale;
      return void compose(out, sectors[one](clock > 0.5 ? clock - 0.5 : v.still), {
        ...slotPose(s), yaw: v.yaw! + yaw.x + sway(1), pitch: v.pitch! + pitch.x, plane: v.shadow, base: v.base, fov: 14, tone: pale && ((i) => (pale(i) ? -1 : 0)),
      });
    }
    if (s.name === "sectors") return photoScene(out, s);
    // A wall behind the founder, with a slow wave running through it.
    if (s.name === "founder") return void compose(out, f.square, { ...slotPose(s), yaw: -16 + yaw.x + sway(1), pitch: 12 + pitch.x, fov: 14, tone: tinted, lift: (i) => { const [x, y] = f.square[i]!.position; return 0.32 * (1 + sin(clock * 0.9 - x * 0.7 + y * 0.5)); } });
    shelves(out, s);
  };

  /* ---- Rebuilding on the spot, after a choice or a long jump ---- */
  let rebuilt = 1, names = "";
  const rebuild = () => { copyWorld(was, now); rebuilt = 0; };

  /** Moves springs; true while anything is alive. */
  const animate = (dt: number) => {
    time += dt;
    if (!paused()) clock += dt;
    let alive = !!timeline?.isActive() || !!drag;
    const tx = pointer.inside ? (pointer.x / width) * 2 - 1 : 0, ty = pointer.inside ? (pointer.y / height) * 2 - 1 : 0;
    const pull = (d: number, limit: number) => limit * tanh(d / 260);
    const left = drag?.hero ? 30 : 60; // the hero already faces left
    const toYaw = drag ? pull(pointer.x - drag.x, pointer.x < drag.x ? left : 50 + (drag.hero ? 0 : 30)) : tx * 9;
    const toPitch = drag ? pull(pointer.y - drag.y, 34) : ty * 6;
    const [k, d] = drag ? [220, 26] : [58, 8.5];
    alive = step(yaw, toYaw, k!, d!, dt) || alive;
    alive = step(pitch, toPitch, k!, d!, dt) || alive;

    if (place < 0.2) {
      ripples = ripples.filter((r) => (r.age += dt) < 1.6);
      keys.forEach((key, i) => {
        const [x, y] = f.logo[i]!.position;
        let to = pointer.over ? 0.55 * exp(-(((x - spot.x) ** 2 + (y - spot.y) ** 2) / 1.3)) : 0;
        for (const r of ripples) {
          const away = hypot(x - r.x, y - r.y), front = away - r.age * 7;
          to += 0.75 * exp(-(front * front) / 0.7) * exp(-r.age * 1.8);
        }
        alive = step(key, to, 210, 17, dt) || alive;
      });
      alive ||= ripples.length > 0;
    }
    if (rebuilt < 1) {
      rebuilt = min(1, rebuilt + dt / 1.15);
      alive = true;
    }

    // Follow the scroll closely, but never in steps.
    const ease = 1 - exp(-dt * 11), real = target();
    if (moved) { scrolled = time; moved = false; }
    // When the reader stops, tiles never stay in the air over the text: they land on the nearer side.
    const resting = time - scrolled > 0.3, to = resting ? floor(real + 0.5) : real;
    if (!resting && real !== floor(real)) alive = true;
    if (abs(to - place) > 1.6) { rebuild(); place = to; alive = true; }
    if (to !== place) { place = abs(to - place) < 5e-4 ? to : lerp(place, to, resting ? 1 - exp(-dt * 5) : ease); alive = true; }
    for (const s of stations) {
      if (!s.pin) continue;
      const want = through(s), have = progress.get(s.name) ?? want;
      if (have === want && progress.has(s.name)) continue;
      progress.set(s.name, abs(want - have) < 1e-4 ? want : lerp(have, want, ease));
      alive = true;
    }
    const here = stations[floor(place + 0.5)]?.name, photos = stations.findIndex((s) => s.name === "sectors");
    if (frame && photos > 0 && abs(place - photos) < 1.2) {
      alive = gallery.tick(dt, frame.getBoundingClientRect(), devicePixelRatio, pointer) || alive;
      frame.toggleAttribute("data-dim", gallery.open === 1);
    }
    // Scenes that live on their own. The proof, the gateways and the final logo wait for the reader.
    if (!paused() && here && !/theorem|gateway|bridge|contact/.test(here)) alive = true;
    const list = stations.map((s) => s.name).join();
    if (list !== names) {
      if (names && stations.length > 1 && names.includes("theorem") && here?.startsWith("sector-")) rebuild();
      names = list;
      alive = true;
    }
    return alive;
  };

  /** Places all tiles for this moment. False when none is on screen. */
  const pose = () => {
    const i = min(floor(place), stations.length - 1), t = place - i;
    dayAt = 0;
    if (t > 0 && stations[i + 1]) {
      scene(now, stations[i]!); copyWorld(startOf, now);
      scene(now, stations[i + 1]!); copyWorld(endOf, now);
      fly(now, startOf, endOf, t, loose);
    } else scene(now, stations[i]!);
    if (rebuilt < 1) { copyWorld(endOf, now); fly(now, was, endOf, rebuilt, loose); }

    const { mesh, attributes, look } = tiles;
    let visible = dayAt > 0 || now.flood > 0;
    for (let k = 0; k < COUNT; k++) {
      const x = now.p[k * 3]!, y = now.p[k * 3 + 1]!, reach = hypot(now.s[k * 3]!, now.s[k * 3 + 1]!, now.s[k * 3 + 2]!) + 2 * now.unit;
      visible ||= abs(x) < width / 2 + reach && abs(y) < height / 2 + reach;
      mesh.setMatrixAt(k, matrix.compose(near.set(x, y, now.p[k * 3 + 2]!), quat.fromArray(now.q, k * 4), one));
    }
    const { size, tone, paint, kind, photo, formA, formB } = attributes;
    size.array.set(now.s);
    tone.array.set(now.tone);
    paint.array.set(now.paint);
    kind.array.set(now.kind);
    photo.array.set(now.photo);
    for (let k = 0; k < COUNT; k++) { formA.array.set(now.form.subarray(k * 8, k * 8 + 4), k * 4); formB.array.set(now.form.subarray(k * 8 + 4, k * 8 + 8), k * 4); }
    mesh.instanceMatrix.needsUpdate = true;
    for (const x of Object.values(attributes)) x.needsUpdate = true;

    // The light looks at all tiles, unless they are spread through the gateways.
    near.set(0, 0, 0);
    for (let k = 0; k < COUNT; k++) near.add(far.fromArray(now.p, k * 3));
    near.divideScalar(COUNT);
    let reach = 1;
    for (let k = 0; k < COUNT; k++) reach = max(reach, far.fromArray(now.p, k * 3).distanceTo(near) + hypot(now.s[k * 3]!, now.s[k * 3 + 1]!, now.s[k * 3 + 2]!) / 2);
    tiles.aim(near, reach * 1.02);
    look.tile.sunlit!.value = now.body * (1 - now.flood) * clamp(3 - reach / (12 * now.unit));
    look.tile.unit!.value = now.unit;
    look.tile.turn!.value = clock * 30;
    look.tile.bevel!.value = now.bevel;
    look.tile.pull!.value = now.pull;
    look.tile.body!.value = now.body;
    look.tile.flood!.value = now.flood;
    look.ground.copy(now.ground);
    look.up.copy(now.up);
    look.sky.strength!.value = now.shade < 0.01 ? 0 : now.shade;
    look.sky.fence!.value = now.fence;
    (look.sky.room!.value as Vector4).set(...photoBox);
    look.sky.flood!.value = now.flood;
    (look.sky.day!.value as Vector4).set(day[0], day[1], dayAt === 9 ? 9 : dayAt / width, dayAt === 9 ? 9 : dayAt / height);
    if (!dayAt) (look.sky.day!.value as Vector4).set(-9, -9, 0, 0);
    look.tile.tint!.value = now.tint;
    lens(now.fov, now.eye.x, now.eye.y);
    showSky();
    canvas.style.opacity = String(showBridge());
    return visible;
  };
  const startOf = createWorld(), endOf = createWorld();
  const matrix = new Matrix4(), one = new Vector3(1, 1, 1), quat = new Quaternion();

  /** One unit is one CSS pixel at the page plane, whatever the lens. */
  const lens = (fov: number, x = 0, y = 0) => {
    const distance = height / 2 / tan((fov / 2) * RAD);
    if (camera.fov === fov && camera.position.x === x && camera.position.y === y && camera.position.z === distance) return;
    camera.fov = fov;
    camera.near = max(4, distance - 5000);
    camera.far = distance + max(5000, 9 * distance * (fov > 10 ? 1 : 0));
    camera.position.set(x, y, distance);
    camera.updateProjectionMatrix();
    // Standing off centre, it still shows the page plane where it is.
    camera.projectionMatrix.elements[8] = (-2 * x) / width;
    camera.projectionMatrix.elements[9] = (-2 * y) / height;
  };

  let seen = true;
  return {
    resize(w: number, h: number) {
      [width, height] = [w, h];
      camera.aspect = w / h;
      camera.position.z = 0;
      lens(2);
      tiles.resize(w, h);
      dirty = true;
    },
    async warm(gl: Parameters<typeof tiles.warm>[0]) {
      await tiles.warm(gl, camera);
      place = target();
      ready = true;
    },
    /** Returns true when a new frame is needed. */
    tick(dt: number) {
      if (!ready || !width) return false;
      if (waiting) {
        awaitLogo();
        if (waiting) return false;
        dirty = true;
      }
      arrange();
      if (hold ? !dirty : !animate(min(dt, 1 / 30)) && !dirty) return false;
      dirty = false;
      const visible = pose(), draw = visible || seen;
      seen = visible;
      return draw;
    },
    render(gl: Parameters<typeof tiles.render>[0]) {
      tiles.render(gl, camera, now.unit * 0.16);
      if (!("stage" in root.dataset)) root.dataset.stage = "";
    },
    dispose() {
      if (sky) sky.hidden = false; // back to the drawn page
      for (const key of ["stage", "stageNext", "scenes"]) delete root.dataset[key];
      timeline?.kill();
      events.abort();
      observer.disconnect();
      tiles.dispose();
      gallery.dispose();
    },
  };
}

const turned = new Quaternion(), up3 = new Vector3(0, 1, 0), right3 = new Vector3(1, 0, 0), spare = new Quaternion();
const turnOf = (o: Pose) => turned.setFromAxisAngle(right3, (o.pitch ?? 0) * RAD).multiply(spare.setFromAxisAngle(up3, (o.yaw ?? 0) * RAD));
