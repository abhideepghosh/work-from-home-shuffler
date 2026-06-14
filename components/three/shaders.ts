/** Fullscreen-quad vertex shader — ignores the camera, fills clip space. */
export const fullscreenVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

/** Flowing "cosmic aurora" nebula via FBM simplex noise. */
export const nebulaFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uMouse;
uniform float uIntensity;
uniform float uAspect;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform vec3 uColorD;

vec3 mod289(vec3 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x){ return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x){ return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                     -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 p){
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * snoise(p);
    p = p * 2.0 + 11.3;
    a *= 0.5;
  }
  return v;
}

void main(){
  vec2 p = vUv - 0.5;
  p.x *= uAspect;
  vec2 m = uMouse * 0.12;
  float t = uTime * 0.04;

  vec2 q = p * 1.4 + m;
  float n1 = fbm(q + vec2(t, -t));
  float n2 = fbm(q * 1.9 + vec2(-t * 0.7, t * 0.5) + n1);
  float field = n1 + n2 * 0.6;

  float k = smoothstep(-0.7, 0.9, field);
  vec3 col = mix(uColorA, uColorB, smoothstep(0.0, 0.6, k));
  col = mix(col, uColorC, smoothstep(0.45, 0.95, n2 * 0.5 + 0.5));
  col = mix(col, uColorD, smoothstep(0.65, 1.05, pow(k, 1.4)));

  float vig = smoothstep(1.25, 0.15, length(p));
  col *= vig * uIntensity;

  gl_FragColor = vec4(col, 1.0);
}
`;
