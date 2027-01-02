import {
  BufferAttribute, BufferGeometry, CustomBlending, DepthTexture, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, MaxEquation, Mesh,
  NoBlending, OneFactor, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderTarget, type Camera, type WebGLRenderer,
} from "three";
import { formations, logoCorners } from "@/formations";
import { LIGHT } from "@/formations/svg";

export const COUNT = 25;
const SHADOW_SCALE = 0.4; // shadow map size relative to the page: small and blurred is enough
const SUN_MAP = 1024;

/**
 * A cube whose vertices say where they belong instead of where they are: `spot` is the place on the
 * core of the tile (-1 to 1) and `normal` the direction in which the rounded edge grows out of it.
 * That keeps an even edge however a tile is stretched, and leaves enough points to bend it.
 */
function tileGeometry() {
  // Along each side: three points for the edge, a row across the face, three points for the edge.
  const side = (n: number) => [
    ...[-1, -0.5].map((bend) => [-1, bend] as const),
    ...Array.from({ length: n + 1 }, (_, i) => [-1 + (2 * i) / n, 0] as const),
    ...[0.5, 1].map((bend) => [1, bend] as const),
  ];
  const rows = [side(14), side(8), side(8)], spot: number[] = [], normal: number[] = [], index: number[] = [];
  const v = new Vector3();
  for (let axis = 0; axis < 3; axis++)
    for (const sign of [-1, 1]) {
      const u = (axis + 1) % 3, w = (axis + 2) % 3, U = rows[u]!, W = rows[w]!, first = spot.length / 3;
      for (const [gw, bw] of W) for (const [gu, bu] of U) {
        const g = [0, 0, 0];
        g[axis] = sign; g[u] = gu; g[w] = gw;
        spot.push(...g);
        v.setComponent(axis, sign).setComponent(u, Math.tan((bu * Math.PI) / 4)).setComponent(w, Math.tan((bw * Math.PI) / 4)).normalize();
        normal.push(v.x, v.y, v.z);
      }
      for (let j = 0; j + 1 < W.length; j++) for (let i = 0; i + 1 < U.length; i++) {
        const a = first + j * U.length + i, b = a + 1, c = a + U.length, d = c + 1;
        index.push(...(sign > 0 ? [a, b, d, a, d, c] : [a, d, b, a, c, d]));
      }
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(spot), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  geometry.setIndex(index);
  return geometry;
}

// Everything is in CSS pixels. `pull` moves the logo's corners onto the traced outline.
const place = /* glsl */ `
  attribute vec3 size;
  attribute vec4 pullTop, pullBottom, formA, formB, paint;
  uniform float bevel, pull;
  // From the block (-1 to 1) to the tapered, rounded body. See loft() in formations/index.ts.
  vec3 shape(vec3 b) {
    float t = clamp(b.x * 0.5 + 0.5, 0.0, 1.0), c = formB.w;
    float e = mix(t, c > 0.0 ? sqrt(1.0 - (1.0 - t) * (1.0 - t)) : 1.0 - sqrt(1.0 - t * t), abs(c));
    vec2 s = mix(b.yz, b.yz * sqrt(max(vec2(0.0), 1.0 - 0.5 * b.zy * b.zy)), formB.z);
    return vec3(b.x, s * mix(formA.xy, formA.zw, e) + 2.0 * formB.xy * mix(t, e, step(0.0, -c))) * size * 0.5;
  }
  vec3 block() {
    float r = min(bevel, min(size.x, min(size.y, size.z)) * 0.5) * (1.0 - 0.8 * paint.a);
    vec3 reach = max(size * 0.5, 1e-4); // the logo at rest has no depth at all
    return (position * (reach - r) + normal * r) / reach;
  }
  vec3 place(vec3 b) {
    vec3 p = (instanceMatrix * vec4(shape(b), 1.0)).xyz;
    vec2 k = position.xy * 0.5 + 0.5;
    p.xy += pull * mix(mix(pullBottom.zw, pullBottom.xy, k.x), mix(pullTop.xy, pullTop.zw, k.x), k.y);
    return p;
  }
`;

// Same green as formations/svg.ts: a flat face turned straight to the viewer is exactly the brand
// green. With depth it becomes a glazed tile: it reflects a soft window, and shades its neighbours.
const tileMaterial = () => new ShaderMaterial({
  uniforms: {
    bevel: { value: 0 }, pull: { value: 0 }, body: { value: 0 }, flood: { value: 0 }, light: { value: new Vector3(...LIGHT) },
    sun: { value: new Matrix4() }, sunMap: { value: null }, sunlit: { value: 0 }, unit: { value: 1 }, turn: { value: 0 }, tint: { value: new Vector3(1, 1, 1) },
    photoA: { value: null }, photoB: { value: null }, depthA: { value: null }, depthB: { value: null }, cropA: { value: new Vector4(0, 0, 1, 1) }, cropB: { value: new Vector4(0, 0, 1, 1) }, lean: { value: new Vector2() },
  },
  vertexShader: /* glsl */ `
    ${place}
    attribute float tone, kind, photo;
    uniform float body, unit;
    uniform mat4 sun;
    varying vec3 vNormal, vEye, vSun, vSpot;
    varying float vBack, vTone, vKind, vTurned;
    varying vec4 vPaint, vPiece;
    // Turns normals correctly even where the shape narrows to a point.
    mat3 cofactor(mat3 m) { return mat3(cross(m[1], m[2]), cross(m[2], m[0]), cross(m[0], m[1])); }
    void main() {
      vec3 b = block(), n = normal;
      if (formB.z > 0.0 || formA != vec4(1.0) || formB.xy != vec2(0.0)) {
        // How the shape bends space here tells which way the surface now faces.
        vec3 s = mix(vec3(-0.02), vec3(0.02), step(0.0, b)), o = shape(b);
        mat3 bend = mat3((o - shape(b - vec3(s.x, 0.0, 0.0))) / s.x, (o - shape(b - vec3(0.0, s.y, 0.0))) / s.y, (o - shape(b - vec3(0.0, 0.0, s.z))) / s.z);
        n = normalize(cofactor(bend) * (normal * size));
      }
      vec3 p = place(b);
      vNormal = mat3(instanceMatrix) * n;
      vEye = cameraPosition - p;
      vSun = (sun * vec4(p + normalize(vNormal) * unit * 0.03, 1.0)).xyz * 0.5 + 0.5;
      vSpot = vec3(b.x, b.yz * mix(vec2(1.0), sqrt(max(vec2(0.0), 1.0 - 0.5 * b.zy * b.zy)), formB.z));
      vBack = (1.0 - abs(normal.z)) * step(position.z, 0.0) * body;
      vTone = tone; vKind = kind; vPaint = paint;
      vTurned = 1.0 - abs(normalize(mat3(instanceMatrix) * vec3(0.0, 0.0, 1.0)).z);
      vPiece = vec4(float(gl_InstanceID % 5), float(gl_InstanceID / 5), normal.z, photo);
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 light, tint;
    uniform float flood, body, sunlit, turn;
    uniform sampler2D sunMap;
    varying vec3 vNormal, vEye, vSun, vSpot;
    varying float vBack, vTone, vKind, vTurned;
    varying vec4 vPaint, vPiece;
    uniform sampler2D photoA, photoB, depthA, depthB;
    uniform vec4 cropA, cropB;
    uniform vec2 lean;
    const vec3 brand = vec3(108.0, 175.0, 70.0) / 255.0;
    const vec3 shade = vec3(38.0, 80.0, 15.0) / 255.0;
    const vec3 flagGreen = vec3(0.0, 0.573, 0.275), flagRed = vec3(0.808, 0.169, 0.216);

    // ITALIA in straight strokes, one unit high. x runs along the word, which is WORD wide.
    const float WORD = 5.24;
    float stroke(vec2 p, vec2 a, vec2 b) {
      vec2 d = normalize(b - a), q = p - a;
      return max(abs(q.x * d.y - q.y * d.x) - 0.12, max(-dot(q, d), dot(p - b, d)));
    }
    float letterA(vec2 p) {
      p.x = abs(p.x - 0.48);
      return min(stroke(p, vec2(0.39, -0.3), vec2(-0.03, 1.3)), max(abs(p.y - 0.3) - 0.1, p.x - 0.3));
    }
    float italia(vec2 p) {
      float i = min(abs(p.x - 0.12), abs(p.x - 3.94)) - 0.12;
      float t = min(abs(p.x - 0.9) - 0.12, max(0.78 - p.y, abs(p.x - 0.9) - 0.4));
      float l = min(abs(p.x - 2.9) - 0.12, max(p.y - 0.22, abs(p.x - 3.1) - 0.32));
      return max(min(min(i, t), min(l, min(letterA(p - vec2(1.5, 0.0)), letterA(p - vec2(4.28, 0.0))))), abs(p.y - 0.5) - 0.5);
    }

    float sunshine() {
      if (sunlit <= 0.0) return 1.0;
      float s = 0.0;
      for (int i = 0; i < 12; i++) {
        float k = float(i) + 0.5, a = k * 2.399963;
        s += step(vSun.z - 0.004, texture2D(sunMap, vSun.xy + vec2(cos(a), sin(a)) * sqrt(k / 12.0) * 0.0045).r);
      }
      return mix(1.0, s / 12.0, sunlit);
    }

    // A piece of the photograph. Near things move more than far ones, so it has depth.
    vec3 picture(sampler2D map, sampler2D deep, vec4 crop, vec2 at) {
      vec2 p = crop.xy + at * crop.zw, q = p;
      for (int i = 0; i < 4; i++) q = p + lean * (texture2D(deep, q).r - 0.5);
      return texture2D(map, q).rgb;
    }

    void main() {
      vec3 n = normalize(vNormal), eye = normalize(vEye);
      float lit = sunshine(), facing = dot(n, light), glance = pow(1.0 - max(0.0, dot(n, eye)), 5.0);
      vec3 mirror = reflect(-eye, n);

      // On the green flood the faces are lighter, or they would vanish into it.
      vec3 green = mix(brand, vec3(140.0, 196.0, 107.0) / 255.0, flood);
      green = vTone > 0.0 ? mix(green, shade, vTone * 0.24) : mix(green, vec3(1.0), -vTone * 0.62);
      float d = facing - light.z;
      vec3 c = d >= 0.0 ? mix(green, vec3(1.0), min(0.32, d)) : mix(green, shade, min(0.8, -d * 0.75));
      c = mix(c, shade, vBack * 0.22);
      c = mix(c, shade, (1.0 - lit) * 0.5 * smoothstep(-0.1, 0.4, facing));
      float satin = smoothstep(0.955, 1.0, dot(n, normalize(light + vec3(0.0, 0.0, 1.0))));
      // A tall soft window in the glaze, and a brighter rim where the surface turns away.
      vec2 pane = smoothstep(vec2(0.34, 0.5), vec2(0.0), abs(mirror.xy - vec2(-0.5, 0.62)));
      c = mix(c, vec3(1.0), lit * max(satin * 0.22, pane.x * pane.y * 0.34 * body) + glance * 0.3 * body * (1.0 - flood));

      if (vPaint.a > 0.0) {
        vec3 base = vPaint.rgb;
        float gloss = 1.0;
        if (vKind > 0.5 && vKind < 1.5) {
          // Three cabin windows on each ring, a green, white and red line under them, and the name above.
          vec2 w = vec2(abs(fract((vSpot.x * 0.5 + 0.5) * 3.0) - 0.5) * 0.4, vSpot.y - 0.08);
          float glass = 1.0 - smoothstep(0.05, 0.075, length(w * vec2(1.0, 0.62)));
          float line = smoothstep(0.045, 0.03, abs(vSpot.y + 0.13)), line2 = smoothstep(0.045, 0.03, abs(vSpot.y + 0.31));
          base = mix(mix(mix(base, flagGreen, line), flagRed, line2), vec3(0.12, 0.17, 0.22), glass);
          // Along the fuselage in tiles, and around it: the word reads from tail to nose on the left side, from nose to tail on the right.
          float id = vPiece.x + 5.0 * vPiece.y, along = -2.5 + 1.2 * (id - 1.5 + vSpot.x * 0.5), side = sign(vSpot.z);
          vec2 at = vec2((along - 1.25) * side, asin(clamp(vSpot.y, -1.0, 1.0)) * 0.6 - 0.15) / 0.5;
          float ink = italia(at + vec2(WORD * 0.5, 0.0));
          if (id > 1.5 && id < 6.5) base = mix(base, flagGreen * 0.8, smoothstep(0.02, -0.02, ink));
        } else if (vKind > 1.5 && vKind < 2.5) {
          float x = vSpot.x * 0.5 + 0.5, y = vSpot.y;
          float pane = smoothstep(0.02, 0.05, x) * smoothstep(0.42, 0.38, x + (0.62 - y) * 0.25) * smoothstep(0.3, 0.34, y) * smoothstep(0.72, 0.68, y);
          pane *= smoothstep(0.02, 0.035, abs(vSpot.z)) * smoothstep(0.02, 0.035, abs(abs(vSpot.z) - 0.42));
          base = mix(base, vec3(0.1, 0.14, 0.18), pane);
        } else if (vKind > 3.5) {
          base = mix(mix(flagRed, base, smoothstep(-0.36, -0.32, vSpot.y)), flagGreen, smoothstep(0.32, 0.36, vSpot.y));
        } else if (vKind > 2.5) {
          float r = length(vSpot.yz), a = atan(vSpot.z, vSpot.y);
          float blade = 0.5 + 0.5 * sin(a * 18.0 + r * 5.0 - turn);
          base = mix(base + 0.16 * blade, vec3(0.72), smoothstep(0.26, 0.22, r));
          gloss = 0.3;
        }
        vec3 sky = mix(vec3(0.5, 0.58, 0.66), vec3(0.8, 0.88, 0.97), n.y * 0.5 + 0.5);
        vec3 p = base * (sky * 0.72 + vec3(1.0, 0.96, 0.88) * 0.62 * max(0.0, facing) * lit);
        p += gloss * (pow(max(0.0, dot(mirror, light)), 70.0) * 0.65 * lit + glance * 0.45 * mix(vec3(0.62, 0.7, 0.78), vec3(0.95, 0.98, 1.0), mirror.y * 0.5 + 0.5));
        c = mix(c, min(p, vec3(1.0)), vPaint.a);
      }
      if (vPiece.w > 0.0 && abs(vPiece.z) > 0.5) {
        bool ahead = vPiece.z > 0.0;
        vec2 at = (vPiece.xy + vec2(ahead ? vSpot.x : -vSpot.x, -vSpot.y) * 0.5 + 0.5) / 5.0;
        vec3 p = ahead ? picture(photoA, depthA, cropA, at) : picture(photoB, depthB, cropB, at);
        // Flat, it is exactly the photo. Turning, it takes the light like a glossy print.
        float tilt = smoothstep(0.0, 0.06, 1.0 - n.z);
        p *= mix(0.3, 1.0, clamp(facing / light.z, 0.0, 1.0)) * mix(0.5, 1.0, lit);
        p += tilt * (pane.x * pane.y * 0.3 + glance * 0.25) * lit;
        c = mix(c, p, vPiece.w);
      } else c *= mix(1.0, smoothstep(0.02, 0.2, vTurned), vPiece.w); // the green sides show in a turn only
      gl_FragColor = vec4(c * tint, 1.0);
    }`,
});

// Tiles flattened along the light onto a wall or a floor: the plane through `ground` facing `up`.
// Red is the shadow; green is how close the tile is to the surface, for the dark line where it touches.
const castMaterial = (uniforms: ShaderMaterial["uniforms"]) => new ShaderMaterial({
  uniforms: { ...uniforms, ground: { value: new Vector3() }, up: { value: new Vector3(0, 0, 1) } },
  vertexShader: /* glsl */ `
    ${place}
    uniform vec3 light, ground, up;
    uniform float unit;
    varying float vHeight;
    void main() {
      vec3 p = place(block());
      float h = max(0.0, dot(p - ground, up));
      vHeight = h / unit;
      gl_Position = projectionMatrix * viewMatrix * vec4(p - light * h * 0.8 / max(dot(light, up), 0.3), 1.0);
    }`,
  fragmentShader: `varying float vHeight; void main() { gl_FragColor = vec4(1.0, exp(-vHeight * 2.2), 0.0, 1.0); }`,
  side: DoubleSide, depthTest: false, depthWrite: false,
  blending: CustomBlending, blendEquation: MaxEquation, blendSrc: OneFactor, blendDst: OneFactor,
});

// The same tiles seen from the light: what it reaches first is lit, the rest is in their shadow.
const sunMaterial = (uniforms: ShaderMaterial["uniforms"]) => new ShaderMaterial({
  uniforms,
  vertexShader: `${place} uniform mat4 sun; void main() { gl_Position = sun * vec4(place(block()), 1.0); }`,
  fragmentShader: `void main() { gl_FragColor = vec4(1.0); }`,
});

// The page itself: see-through except for shadows and the green flood, so photos below shine through.
const backdropMaterial = () => new ShaderMaterial({
  uniforms: { shadow: { value: null }, texel: { value: new Vector2() }, strength: { value: 0 }, flood: { value: 0 }, day: { value: new Vector4(-9, -9, 0, 0) }, room: { value: new Vector4(0.5, 0.5, 1, 1) }, fence: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D shadow;
    uniform vec2 texel;
    uniform float strength, flood, fence;
    uniform vec4 day, room; // open sky beyond the last gateway, and the photo shadows stay in: centre and half size on screen
    varying vec2 vUv;
    void main() {
      float s = 0.0, touch = 0.0;
      if (strength > 0.0) {
        for (int i = 0; i < 20; i++) {
          float k = float(i) + 0.5, a = k * 2.399963;
          vec2 o = vec2(cos(a), sin(a)) * sqrt(k / 20.0) * texel;
          s += texture2D(shadow, vUv + o).r;
          touch += texture2D(shadow, vUv + o * 0.4).g;
        }
      }
      vec2 e = abs(vUv - day.xy) - day.zw;
      float green = flood * smoothstep(-0.0007, 0.0007, max(e.x, e.y));
      float dark = clamp((s * 0.15 + touch * 0.2) / 20.0, 0.0, 1.0) * strength;
      vec2 away = step(room.zw, abs(vUv - room.xy));
      dark *= 1.0 - fence * max(away.x, away.y);
      vec3 c = mix(vec3(108.0, 175.0, 70.0) / 255.0 * green, vec3(26.0, 40.0, 20.0) / 255.0, dark);
      gl_FragColor = vec4(c, green + dark * (1.0 - green));
    }`,
  depthTest: false, depthWrite: false, blending: NoBlending,
});

/** The 25 tiles as one instanced mesh, with their shadows. */
export function createTiles() {
  const material = tileMaterial();
  const cast = castMaterial(material.uniforms), sunCast = sunMaterial(material.uniforms);
  const geometry = tileGeometry();
  const changing = (name: string, n: number) => {
    const a = new InstancedBufferAttribute(new Float32Array(COUNT * n), n).setUsage(DynamicDrawUsage);
    geometry.setAttribute(name, a as unknown as BufferAttribute);
    return a;
  };
  const attributes = { size: changing("size", 3), tone: changing("tone", 1), formA: changing("formA", 4), formB: changing("formB", 4), paint: changing("paint", 4), kind: changing("kind", 1), photo: changing("photo", 1) };

  const pullTop = new Float32Array(COUNT * 4), pullBottom = new Float32Array(COUNT * 4);
  for (const [i, corners] of logoCorners) {
    const { position: [x, y], scale: [w, h], rotation: [, , a] } = formations.logo[i]!;
    const pull = corners.flatMap(([cx, cy], k) => {
      const u = (k === 0 || k === 3 ? -w : w) / 2, v = (k < 2 ? h : -h) / 2;
      return [cx - (x + u * Math.cos(a) - v * Math.sin(a)), cy - (y + u * Math.sin(a) + v * Math.cos(a))];
    });
    pullTop.set(pull.slice(0, 4), i * 4);
    pullBottom.set(pull.slice(4), i * 4);
  }
  geometry.setAttribute("pullTop", new InstancedBufferAttribute(pullTop, 4) as unknown as BufferAttribute);
  geometry.setAttribute("pullBottom", new InstancedBufferAttribute(pullBottom, 4) as unknown as BufferAttribute);

  const mesh = new InstancedMesh(geometry, material, COUNT);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;

  const target = new WebGLRenderTarget(1, 1, { depthBuffer: false });
  const sunTarget = new WebGLRenderTarget(SUN_MAP, SUN_MAP, { depthTexture: new DepthTexture(SUN_MAP, SUN_MAP) });
  const backdrop = new Mesh(new PlaneGeometry(1, 1), backdropMaterial());
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -1;
  const scene = new Scene().add(backdrop, mesh);
  const tile = material.uniforms, sky = backdrop.material.uniforms;
  sky.shadow!.value = target.texture;

  // Looks along the light at a circle around all tiles.
  const toward = new Matrix4().lookAt(new Vector3(...LIGHT), new Vector3(), new Vector3(0, 1, 0)).invert(), move = new Matrix4(), fit = new Matrix4();
  const aim = (centre: Vector3, reach: number) => {
    fit.makeScale(1 / reach, 1 / reach, -1 / reach);
    (tile.sun!.value as Matrix4).copy(fit).multiply(toward).multiply(move.makeTranslation(-centre.x, -centre.y, -centre.z));
  };

  return {
    mesh, attributes, aim,
    /** Set by the director before each frame. */
    look: { tile, sky, ground: cast.uniforms.ground!.value as Vector3, up: cast.uniforms.up!.value as Vector3 },
    resize(width: number, height: number) {
      target.setSize(Math.ceil(width * SHADOW_SCALE), Math.ceil(height * SHADOW_SCALE));
    },
    /** Compiles off the main thread where the browser can, then draws once so nothing stalls later. */
    async warm(gl: WebGLRenderer, camera: Camera) {
      for (const m of [cast, sunCast, material]) {
        mesh.material = m;
        await gl.compileAsync(scene, camera);
      }
      sky.strength!.value = tile.sunlit!.value = 1;
      this.render(gl, camera, 1);
    },
    render(gl: WebGLRenderer, camera: Camera, softness: number) {
      const into = (map: WebGLRenderTarget, m: ShaderMaterial) => {
        backdrop.visible = false;
        mesh.material = m;
        gl.setRenderTarget(map);
        gl.render(scene, camera);
        gl.setRenderTarget(null);
        mesh.material = material;
        backdrop.visible = true;
      };
      gl.setClearColor(0x000000, 0);
      if (tile.sunlit!.value > 0) {
        tile.sunMap!.value = null; // never read from the map being drawn
        into(sunTarget, sunCast);
        tile.sunMap!.value = sunTarget.depthTexture;
      }
      if (sky.strength!.value > 0) {
        sky.texel!.value.set((softness * SHADOW_SCALE) / target.width, (softness * SHADOW_SCALE) / target.height);
        into(target, cast);
      }
      gl.render(scene, camera);
    },
    dispose() {
      for (const x of [geometry, material, cast, sunCast, target, sunTarget, mesh, backdrop.geometry, backdrop.material]) x.dispose();
    },
  };
}
