// Real 3D trading card: a rounded slab with holographic foil, drawn in WebGL2.
// The rainbow is worked out from the diffraction grating equation (light in + light out along the groove),
// so it only moves when the card, the light or the viewer moves, like the printed thing.
export const CARD = { w: 63, h: 88, depth: 0.9, r: 3.1 }; // millimetres
const NX = 84, NY = 117; // size of the groove distance field in *.bin

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 uv;
uniform mat4 uVP; uniform mat3 uR; out vec3 vP, vN; out vec2 vUV;
void main(){ vec3 w = uR*p; vP = w; vN = uR*n; vUV = uv; gl_Position = uVP*vec4(w,1.); }`;
const COMMON = `#version 300 es
precision highp float;
in vec3 vP, vN; in vec2 vUV; out vec4 o; uniform vec3 uEye, uL; uniform mat3 uR;
float sq(float x){ return x*x; }
float box(vec2 p, vec2 c, vec2 s, float k){ vec2 q = abs(p-c)-s; return 1.-smoothstep(-k, k, max(q.x, q.y)); }
// studio: one large softbox upper left, one tube on the right
float studio(vec3 r){ if (r.z < .05) return .04; vec2 p = r.xy/r.z; return .95*box(p, vec2(-.62,.86), vec2(.40,.24), .09) + .6*box(p, vec2(.98,-.05), vec2(.07,.8), .05); }
`;
const FACE = COMMON + `
// uMap: R foil, G raised height, B silver foil (front) or ridge profile (back). uField: xy groove direction, z+w distance in mm
uniform sampler2D uArt, uMap; uniform highp sampler2D uField; uniform float uBack;
vec3 spectrum(float w){ return vec3(exp(-sq((w-.612)/.052))+.30*exp(-sq((w-.432)/.024)), exp(-sq((w-.543)/.044)), exp(-sq((w-.462)/.034))); }
vec3 grating(float u, float d){ vec3 c = vec3(0.); float a = abs(u)*d; for (int m = 1; m <= 4; m++) c += spectrum(a/float(m))/(.7+.3*float(m)); return c; }
vec3 band(float k){ return spectrum(.385+.36*fract(k))+.6*spectrum(.385+.36*fract(k+.5)); }
vec3 h32(vec2 p){ vec3 q = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q += dot(q, q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
// glitter: every fleck faces its own way and only lights up at the right angle
vec3 flakes(vec2 mm, vec2 s, float cell, float r0, float tight){
  vec2 q = mm/cell, id = floor(q), f = fract(q); vec3 a = h32(id), b = h32(id+71.7);
  float disc = smoothstep(r0, r0*.5, length(f-.5-(a.xy-.5)*.45)); vec2 nf = (b.xy-.5)*1.7;
  return disc*exp(-dot(s-nf, s-nf)/(2.*tight*tight))*mix(vec3(1.), spectrum(.43+.2*b.z)*1.5, .5); }
void main(){
  vec3 N = normalize(vN), V = normalize(uEye-vP), L = normalize(uL-vP), X = uR*vec3(uBack > .5 ? -1. : 1.,0.,0.), Y = uR*vec3(0.,1.,0.);
  vec3 art = texture(uArt, vUV).rgb, M = texture(uMap, vUV).rgb; vec4 G = texture(uField, vUV); vec2 e = vec2(.0625)/vec2(63.,88.), mm = (vUV-.5)*vec2(63.,88.);
  vec2 rel = clamp(vec2(texture(uMap, vUV-vec2(e.x,0.)).g-texture(uMap, vUV+vec2(e.x,0.)).g, texture(uMap, vUV+vec2(0.,e.y)).g-texture(uMap, vUV-vec2(0.,e.y)).g)*2.816, -1., 1.);
  vec2 g = normalize(G.xy+vec2(1e-4)); float dist = G.z+G.w, px = fwidth(mm.x)+fwidth(mm.y), fine = 1.-smoothstep(.18,.42,px);
  float tint = smoothstep(.08,.6,M.r), groove = uBack > .5 ? M.b*2.-1. : sin(dist*10.134)*fine, silver = uBack > .5 ? 0. : M.b, nl = max(dot(N,L),0.);
  vec3 S = V+L; vec2 s = vec2(dot(S,X), dot(S,Y));
  vec3 Nr = normalize(N+(X*rel.x+Y*rel.y)*.8), col = art*(.80+.24*nl);
  // grooves: bright only where the line runs towards the light, so beams fan out from the character
  float u = dot(s,g), v = dot(s,vec2(-g.y,g.x)), beam = exp(-v*v/(2.*sq(.12))), halo = exp(-v*v/(2.*sq(.42)));
  vec3 ray = grating(u, 1.12)*(beam*1.5+halo*.42)+vec3(.55)*beam*exp(-sq(u/.16));
  // base foil: one wide rainbow across the whole card
  float a = dot(s,vec2(-.62,.78))*1.25+1.15*dot(vUV-.5,vec2(.55,.84))+.60; vec3 wash = band(a*1.15);
  vec3 spark = (flakes(mm, s, .62, .34, .085)*1.5+flakes(mm+17.3, s, .36, .36, .10)*.9)*mix(.45, 1., fine);
  if (tint > .001) {
    vec3 Nm = normalize(N+(X*g.x+Y*g.y)*groove*(uBack > .5 ? .34 : .16)); float ev = studio(reflect(-V,Nm)), lam = max(dot(Nm,L),0.);
    vec3 R = uBack > .5 ? (ray*.85+wash*.62)*vec3(1.,.56,1.) : ray*.80+wash*.60, base = art*(uBack > .5 ? .34+.72*lam : .46+.56*lam)+art*ev*.6;
    vec3 m = base/(1.-min(R*(uBack > .5 ? .50 : .58),vec3(.86)))+R*(uBack > .5 ? vec3(.34) : vec3(.46,.24,.24))*(.55+.45*lam)+spark*(uBack > .5 ? .6 : 1.1);
    col = mix(col, m, tint); }
  if (silver > .001) {
    float b = .5+.5*sin(dot(s,vec2(.8,.6))*9.+dot(vUV,vec2(2.2,9.)));
    vec3 m = mix(vec3(.88,.91,.97), vec3(1.), smoothstep(.1,.7,b))*mix(vec3(1.), .74+wash*.58, .80)+ray*.08+spark*.8;
    col = mix(col, m, silver); }
  // clear coat over everything; raised edges catch one extra line of light
  vec3 r = reflect(-V,Nr); float fr = pow(1.-max(dot(N,V),0.),5.), edge = length(rel);
  col += studio(r)*(.27+.6*fr)+fr*.10+edge*pow(max(dot(Nr,normalize(S)),0.),38.)*.55-edge*.10*(1.-smoothstep(.0,.5,dot(Nr,normalize(S))));
  o = vec4(clamp(col,0.,1.),1.); }`;
const EDGE = COMMON + `void main(){ vec3 N = normalize(vN), V = normalize(uEye-vP), L = normalize(uL-vP); o = vec4(clamp(vec3(.86,.17,.27)*(.42+.6*max(dot(N,L),0.))+studio(reflect(-V,N))*.35,0.,1.), 1.); }`;
const SHV = `#version 300 es
out vec2 q; void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2)*2.-1.; q = p; gl_Position = vec4(p,.9999,1.); }`;
const SHF = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform vec4 uBox; uniform vec2 uHalf; uniform float uDark;
void main(){ vec2 p = q*uHalf, d = abs(p-uBox.xy)-uBox.zw; float sd = length(max(d,0.))+min(max(d.x,d.y),0.), a = uDark*(1.-smoothstep(-5.,7.,sd)); vec2 k = smoothstep(vec2(1.),vec2(.9),abs(q)); o = vec4(0.,0.,0.,a*k.x*k.y); }`;

function mesh(W: number, H: number, D: number, R: number, seg = 14) {
  const ring: number[][] = [];
  for (const [cx, cy, a0] of [[W / 2 - R, H / 2 - R, 0], [-W / 2 + R, H / 2 - R, 1], [-W / 2 + R, -H / 2 + R, 2], [W / 2 - R, -H / 2 + R, 3]])
    for (let i = 0; i <= seg; i++) {
      const a = ((a0 + i / seg) * Math.PI) / 2;
      ring.push([cx + R * Math.cos(a), cy + R * Math.sin(a), Math.cos(a), Math.sin(a)]);
    }
  const v: number[] = [];
  const face = (z: number): [number, number] => {
    const s = v.length / 8, n = Math.sign(z);
    const put = (x: number, y: number) => v.push(x, y, z, 0, 0, n, 0.5 + (n * x) / W, 0.5 - y / H);
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length], [p, q] = n > 0 ? [a, b] : [b, a];
      put(0, 0); put(p[0], p[1]); put(q[0], q[1]);
    });
    return [s, v.length / 8 - s];
  };
  const front = face(D / 2), back = face(-D / 2), s = v.length / 8;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], P = (c: number[], z: number) => v.push(c[0], c[1], (z * D) / 2, c[2], c[3], 0, 0.5 + z / 2, 0);
    P(a, 1); P(a, -1); P(b, -1); P(a, 1); P(b, -1); P(b, 1);
  });
  return { data: new Float32Array(v), front, back, edge: [s, v.length / 8 - s] as [number, number] };
}

/** Smoothly enlarge the coarse distance grid and add its slope: RGBA = direction x, direction y, distance (coarse), distance (rest). */
function fieldTexels(src: Uint16Array, k: number) {
  const cubic = (p: number, a: number, b: number, c: number, d: number) => b + 0.5 * p * (c - a + p * (2 * a - 5 * b + 4 * c - d + p * (3 * (b - c) + d - a)));
  const w = NX * k, h = NY * k, tmp = new Float32Array(w * NY), d = new Float32Array(w * h), out = new Float32Array(w * h * 4);
  const cl = (v: number, m: number) => (v < 0 ? 0 : v > m ? m : v);
  for (let y = 0; y < NY; y++) for (let x = 0; x < w; x++) {
    const f = (x + 0.5) / k - 0.5, i = Math.floor(f), at = (n: number) => src[y * NX + cl(i + n, NX - 1)] / 1000;
    tmp[y * w + x] = cubic(f - i, at(-1), at(0), at(1), at(2));
  }
  for (let y = 0; y < h; y++) { const f = (y + 0.5) / k - 0.5, i = Math.floor(f); for (let x = 0; x < w; x++) { const at = (n: number) => tmp[cl(i + n, NY - 1) * w + x]; d[y * w + x] = cubic(f - i, at(-1), at(0), at(1), at(2)); } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 4, gx = d[y * w + cl(x + 1, w - 1)] - d[y * w + cl(x - 1, w - 1)], gy = d[cl(y + 1, h - 1) * w + x] - d[cl(y - 1, h - 1) * w + x], n = Math.hypot(gx, gy) + 1e-6, v = d[y * w + x], hi = Math.round(v * 4) / 4;
    out[o] = gx / n; out[o + 1] = -gy / n; out[o + 2] = hi; out[o + 3] = v - hi;
  }
  return { w, h, out };
}

export type CardTex = { art: WebGLTexture; map: WebGLTexture; field: WebGLTexture };
export type CardUrls = { art: string; map: string; field: string };
export type Pose = { yaw: number; pitch: number; hx?: number; hy?: number };
type Prog = { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null };

export class Foil {
  readonly gl: WebGL2RenderingContext;
  private face: Prog; private edge: Prog; private shadow: Prog;
  private m = mesh(CARD.w, CARD.h, CARD.depth, CARD.r);
  private vao: WebGLVertexArrayObject; private none: WebGLVertexArrayObject;
  private aniso: EXT_texture_filter_anisotropic | null;
  private cache = new Map<string, Promise<CardTex>>();

  constructor(readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 is not available');
    this.gl = gl;
    this.face = this.program(VS, FACE); this.edge = this.program(VS, EDGE); this.shadow = this.program(SHV, SHF);
    this.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    this.vao = gl.createVertexArray()!; this.none = gl.createVertexArray()!;
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, this.m.data, gl.STATIC_DRAW);
    for (const [i, n, o] of [[0, 3, 0], [1, 3, 12], [2, 2, 24]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); }
  }

  private program(vs: string, fs: string): Prog {
    const gl = this.gl, p = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) || 'shader');
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
    const c = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (n) => { if (!c.has(n)) c.set(n, gl.getUniformLocation(p, n)); return c.get(n)!; } };
  }

  private async image(url: string) {
    const gl = this.gl, im = new Image(); im.src = url; await im.decode();
    const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    for (const a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, a, gl.CLAMP_TO_EDGE);
    if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  }

  private async field(url: string, k: number) {
    const gl = this.gl, r = await fetch(url); if (!r.ok) throw new Error(url);
    const { w, h, out } = fieldTexels(new Uint16Array(await r.arrayBuffer()), k), t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.FLOAT, out);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    return t;
  }

  load(u: CardUrls, detail: number): Promise<CardTex> {
    const hit = this.cache.get(u.art); if (hit) return hit;
    const p = Promise.all([this.image(u.art), this.image(u.map), this.field(u.field, detail)]).then(([art, map, field]) => ({ art, map, field }));
    p.catch(() => this.cache.delete(u.art)); this.cache.set(u.art, p); return p;
  }

  /** Draws into the lower-left w×h pixels. At rest the card's face covers exactly `box` (a fraction of the height), centred. */
  draw(w: number, h: number, box: number, pose: Pose, front: CardTex, back: CardTex | null, shadow = 0.34) {
    const gl = this.gl, { w: W, h: H, depth: D } = CARD, half = Math.tan((12 * Math.PI) / 180), f = 1 / half, asp = w / h;
    const dist = H / 2 / box / half + D / 2, n = 10, r = 2000, cy = Math.cos(pose.yaw), sy = Math.sin(pose.yaw), cp = Math.cos(pose.pitch), sp = Math.sin(pose.pitch);
    const R = [cy, 0, -sy, sy * sp, cp, cy * sp, sy * cp, -sp, cy * cp], VP = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, ((r + n) / (n - r)) * -dist + (2 * r * n) / (n - r), dist];
    gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (shadow > 0) {
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.useProgram(this.shadow.p); gl.bindVertexArray(this.none);
      gl.uniform2f(this.shadow.u('uHalf'), dist * half * asp, dist * half); gl.uniform1f(this.shadow.u('uDark'), shadow);
      gl.uniform4f(this.shadow.u('uBox'), sy * 2, -3 - 2 * pose.pitch, (W / 2) * Math.abs(cy) * 0.97, (H / 2) * Math.abs(cp) * 0.985); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.bindVertexArray(this.vao);
    const set = (P: Prog) => { gl.useProgram(P.p); gl.uniformMatrix4fv(P.u('uVP'), false, VP); gl.uniformMatrix3fv(P.u('uR'), false, R); gl.uniform3f(P.u('uEye'), 0, 0, dist); gl.uniform3f(P.u('uL'), -95 + (pose.hx || 0) * 30, 150 - (pose.hy || 0) * 30, 250); };
    set(this.face);
    for (const [t, part, isBack] of [[front, this.m.front, 0], [back, this.m.back, 1]] as const) {
      if (!t || (isBack ? cy * cp > 0.2 : cy * cp < -0.2)) continue;
      ([['uArt', t.art], ['uMap', t.map], ['uField', t.field]] as const).forEach(([k, x], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(this.face.u(k), i); });
      gl.uniform1f(this.face.u('uBack'), isBack); gl.drawArrays(gl.TRIANGLES, part[0], part[1]);
    }
    set(this.edge); gl.drawArrays(gl.TRIANGLES, this.m.edge[0], this.m.edge[1]);
  }

  resize(w: number, h: number) { if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; } }
  dispose() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); this.cache.clear(); }
}
