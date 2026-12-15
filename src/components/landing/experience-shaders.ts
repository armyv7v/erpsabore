export const VERTEX_SHADER = `#version 300 es
in vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;
out vec4 fragColor;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform float uScroll;
uniform float uOrbit;
uniform float uFit;
uniform float uCamX;
uniform float uShot;

float hash(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

mat2 rot2(float a){
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float sdRoundBox(vec3 p, vec3 b, float r){
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

vec2 opU(vec2 a, vec2 b){
  return a.x < b.x ? a : b;
}

float shotW(){
  return 1.0 - smoothstep(0.5, 1.5, uShot);
}

void shotAt(float i, out vec3 c, out float d, out float y, out float pt){
  if (i < 0.5){ c = vec3(0.0, 0.10, 0.0); d = 4.15; y = 0.0; pt = 0.03; }
  else if (i < 1.5){ c = vec3(-0.08, 0.40, 0.05); d = 1.55; y = 0.10; pt = 0.02; }
  else if (i < 2.5){ c = vec3(0.52, -0.28, 0.05); d = 1.45; y = -0.16; pt = 0.10; }
  else if (i < 3.5){ c = vec3(-0.50, -0.26, 0.05); d = 1.35; y = 0.18; pt = 0.05; }
  else if (i < 4.5){ c = vec3(0.80, -0.40, 0.32); d = 1.30; y = -0.20; pt = 0.12; }
  else { c = vec3(0.0, 0.05, 0.0); d = 5.40; y = 0.32; pt = 0.10; }
}

vec3 scenePoint(vec3 p){
  float w = shotW();
  vec3 q = p / uFit;
  q.xz = rot2(uOrbit * w) * q.xz;
  q.yz = rot2(uPointer.y * 0.12 * w) * q.yz;
  q.y += uScroll * 0.03 * w;
  return q;
}

vec3 panelPoint(vec3 sp){
  vec3 q = sp - vec3(0.0, 0.02 + 0.006 * sin(uTime * 0.4), 0.0);
  q.yz = rot2(0.08 + 0.005 * sin(uTime * 0.33)) * q.yz;
  q.xy = rot2(-0.02) * q.xy;
  return q;
}

vec3 chipPoint(vec3 p){
  vec3 q = p - vec3(0.86, -0.52 + 0.008 * sin(uTime * 0.6 + 1.7), 0.34);
  q.yz = rot2(0.12) * q.yz;
  q.xy = rot2(-0.05) * q.xy;
  return q;
}

vec2 mapObject(vec3 p){
  vec3 q = panelPoint(p);
  float zUI = 0.047;

  vec2 res = vec2(1e5, 0.0);
  // chasis del panel (cafe oscuro) y pantalla (marfil)
  res = opU(res, vec2(sdRoundBox(q, vec3(1.10, 0.72, 0.040), 0.014), 1.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(0.0, 0.0, 0.038), vec3(1.04, 0.66, 0.006), 0.010), 2.0));
  // barra superior y chip de acento
  res = opU(res, vec2(sdRoundBox(q - vec3(0.0, 0.585, zUI), vec3(1.04, 0.075, 0.003), 0.004), 3.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(0.90, 0.585, zUI + 0.002), vec3(0.075, 0.020, 0.004), 0.003), 8.0));
  // barra lateral e items de menu
  res = opU(res, vec2(sdRoundBox(q - vec3(-0.93, -0.015, zUI), vec3(0.11, 0.50, 0.0028), 0.004), 4.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(-0.93, 0.28, zUI + 0.002), vec3(0.085, 0.011, 0.003), 0.002), 7.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(-0.93, 0.18, zUI + 0.002), vec3(0.070, 0.011, 0.003), 0.002), 7.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(-0.93, 0.08, zUI + 0.002), vec3(0.078, 0.011, 0.003), 0.002), 7.0));
  // tarjetas KPI
  vec3 c1 = q - vec3(-0.52, 0.36, zUI + 0.001);
  vec3 c2 = q - vec3(0.12, 0.36, zUI + 0.001);
  vec3 c3 = q - vec3(0.76, 0.36, zUI + 0.001);
  res = opU(res, vec2(sdRoundBox(c1, vec3(0.28, 0.105, 0.004), 0.007), 5.0));
  res = opU(res, vec2(sdRoundBox(c2, vec3(0.28, 0.105, 0.004), 0.007), 5.0));
  res = opU(res, vec2(sdRoundBox(c3, vec3(0.28, 0.105, 0.004), 0.007), 5.0));
  res = opU(res, vec2(sdRoundBox(c1 - vec3(-0.10, 0.035, 0.004), vec3(0.14, 0.028, 0.005), 0.004), 8.0));
  res = opU(res, vec2(sdRoundBox(c2 - vec3(-0.10, 0.035, 0.004), vec3(0.14, 0.028, 0.005), 0.004), 8.0));
  res = opU(res, vec2(sdRoundBox(c3 - vec3(-0.10, 0.035, 0.004), vec3(0.14, 0.028, 0.005), 0.004), 10.0));
  res = opU(res, vec2(sdRoundBox(c1 - vec3(-0.12, -0.045, 0.004), vec3(0.16, 0.011, 0.004), 0.002), 7.0));
  res = opU(res, vec2(sdRoundBox(c2 - vec3(-0.12, -0.045, 0.004), vec3(0.16, 0.011, 0.004), 0.002), 7.0));
  res = opU(res, vec2(sdRoundBox(c3 - vec3(-0.12, -0.045, 0.004), vec3(0.16, 0.011, 0.004), 0.002), 7.0));
  // titulo de seccion
  res = opU(res, vec2(sdRoundBox(q - vec3(0.12, 0.16, zUI), vec3(0.42, 0.014, 0.003), 0.003), 7.0));
  // grafico de barras (pedidos por canal)
  float h1 = 0.16, h2 = 0.26, h3 = 0.20, h4 = 0.34, h5 = 0.24, h6 = 0.42, h7 = 0.30;
  res = opU(res, vec2(sdRoundBox(q - vec3(0.10, -0.52 + h1 * 0.5, zUI), vec3(0.045, h1 * 0.5, 0.003), 0.004), 6.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(0.24, -0.52 + h2 * 0.5, zUI), vec3(0.045, h2 * 0.5, 0.003), 0.004), 6.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(0.38, -0.52 + h3 * 0.5, zUI), vec3(0.045, h3 * 0.5, 0.003), 0.004), 6.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(0.52, -0.52 + h4 * 0.5, zUI), vec3(0.045, h4 * 0.5, 0.003), 0.004), 6.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(0.66, -0.52 + h5 * 0.5, zUI), vec3(0.045, h5 * 0.5, 0.003), 0.004), 6.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(0.80, -0.52 + h6 * 0.5, zUI), vec3(0.045, h6 * 0.5, 0.003), 0.004), 6.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(0.94, -0.52 + h7 * 0.5, zUI), vec3(0.045, h7 * 0.5, 0.003), 0.004), 6.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(0.52, -0.525, zUI), vec3(0.50, 0.005, 0.003), 0.002), 7.0));
  // filas de la tabla de pedidos
  res = opU(res, vec2(sdRoundBox(q - vec3(-0.54, -0.16, zUI), vec3(0.18, 0.013, 0.003), 0.002), 7.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(-0.60, -0.26, zUI), vec3(0.12, 0.013, 0.003), 0.002), 7.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(-0.56, -0.36, zUI), vec3(0.16, 0.013, 0.003), 0.002), 7.0));
  res = opU(res, vec2(sdRoundBox(q - vec3(-0.62, -0.46, zUI), vec3(0.10, 0.013, 0.003), 0.002), 7.0));
  // tarjeta flotante de cumplimiento
  vec3 qc = chipPoint(p);
  res = opU(res, vec2(sdRoundBox(qc, vec3(0.26, 0.175, 0.014), 0.010), 9.0));
  res = opU(res, vec2(sdRoundBox(qc - vec3(0.0, 0.0, 0.0145), vec3(0.23, 0.145, 0.002), 0.006), 2.0));
  vec2 dq = qc.xy - vec2(-0.11, 0.0);
  float ring = length(vec2(length(dq) - 0.055, qc.z - 0.0175)) - 0.014;
  res = opU(res, vec2(ring, 10.0));
  res = opU(res, vec2(sdRoundBox(qc - vec3(0.10, 0.045, 0.0175), vec3(0.085, 0.013, 0.003), 0.002), 8.0));
  res = opU(res, vec2(sdRoundBox(qc - vec3(0.10, 0.0, 0.0175), vec3(0.065, 0.011, 0.003), 0.002), 7.0));
  res = opU(res, vec2(sdRoundBox(qc - vec3(0.10, -0.045, 0.0175), vec3(0.075, 0.011, 0.003), 0.002), 7.0));
  return res;
}

vec2 map(vec3 p){
  vec3 q = scenePoint(p);
  vec2 res = mapObject(q);
  return vec2(res.x * uFit, res.y);
}

vec3 normalAt(vec3 p){
  const float e = 0.0016;
  vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * map(p + k.xyy * e).x +
    k.yyx * map(p + k.yyx * e).x +
    k.yxy * map(p + k.yxy * e).x +
    k.xxx * map(p + k.xxx * e).x
  );
}

float calcAO(vec3 p, vec3 n){
  float occ = 0.0;
  float sca = 1.0;
  for (int i = 0; i < 5; i++){
    float h = 0.015 + 0.05 * float(i);
    float d = map(p + n * h).x;
    occ += (h - d) * sca;
    sca *= 0.86;
  }
  return clamp(1.0 - 1.8 * occ, 0.0, 1.0);
}

vec3 backdrop(vec2 p){
  vec3 c = vec3(0.953, 0.949, 0.941);
  float ember = exp(-length(p * vec2(0.92, 1.12) - vec2(0.06, 0.04)) * 2.6);
  c += vec3(0.604, 0.373, 0.149) * ember * 0.045;
  vec2 warmPos = p - vec2(0.34, -0.26);
  c += vec3(0.902, 0.659, 0.408) * exp(-length(warmPos) * 4.0) * 0.10;
  vec2 olivePos = p - vec2(-0.42, 0.30);
  c += vec3(0.259, 0.263, 0.110) * exp(-length(olivePos) * 4.2) * 0.040;
  vec2 underPos = p - vec2(0.10, -0.55);
  c += vec3(0.604, 0.373, 0.149) * exp(-length(underPos) * 2.2) * 0.050;
  return c;
}

vec3 shade(vec3 p, vec3 n, vec3 rd, float mat){
  vec3 sp = scenePoint(p);
  vec3 pp = panelPoint(sp);
  vec3 base = vec3(0.5);

  if (mat == 1.0){
    base = vec3(0.133, 0.086, 0.063);
    base *= 0.96 + 0.04 * hash(floor(sp.xz * 90.0));
  } else if (mat == 2.0){
    base = vec3(0.953, 0.949, 0.941);
    float gx = 1.0 - smoothstep(0.0012, 0.0030, abs(fract(pp.x / 0.11) - 0.5) * 0.11);
    float gy = 1.0 - smoothstep(0.0012, 0.0030, abs(fract(pp.y / 0.11) - 0.5) * 0.11);
    base = mix(base, vec3(0.898, 0.886, 0.866), max(gx, gy) * 0.5);
  } else if (mat == 3.0){
    base = vec3(0.11, 0.082, 0.07);
  } else if (mat == 4.0){
    base = vec3(0.914, 0.902, 0.880);
  } else if (mat == 5.0){
    base = vec3(0.988, 0.976, 0.968);
    base *= 1.0 + 0.03 * clamp(pp.y - 0.36, -0.2, 0.2);
  } else if (mat == 6.0){
    float hgt = clamp((pp.y + 0.52) / 0.42, 0.0, 1.0);
    base = mix(vec3(0.604, 0.373, 0.149), vec3(0.902, 0.659, 0.408), hgt);
  } else if (mat == 7.0){
    base = vec3(0.478, 0.435, 0.404);
  } else if (mat == 8.0){
    base = vec3(0.604, 0.373, 0.149);
  } else if (mat == 9.0){
    base = vec3(1.0, 0.984, 0.992);
  } else {
    base = vec3(0.259, 0.263, 0.110);
  }

  float ao = calcAO(p, n);
  vec3 L = normalize(vec3(-0.55 + 0.30 * sin(uTime * 0.22), 0.90, 0.60));
  float diff = max(dot(n, L), 0.0);
  float fill = max(dot(n, normalize(vec3(0.70, 0.18, 0.45))), 0.0);
  vec3 col = base * (0.34 + 0.16 * n.y + diff * 0.72 * ao + fill * 0.14 * ao);

  vec3 v = -rd;
  vec3 h = normalize(L + v);
  float spec = pow(max(dot(n, h), 0.0), 40.0);
  col += vec3(0.98, 0.94, 0.86) * spec * (mat == 2.0 ? 0.22 : (mat == 1.0 ? 0.10 : 0.06)) * ao;

  float fres = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0);
  col += vec3(0.90, 0.78, 0.60) * fres * 0.08 * ao;
  return col;
}

void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;

  float si = floor(uShot);
  float sf = clamp(uShot - si, 0.0, 1.0);
  sf = sf * sf * (3.0 - 2.0 * sf);
  vec3 cA, cB; float dA, dB, yA, yB, pA, pB;
  shotAt(si, cA, dA, yA, pA);
  shotAt(si + 1.0, cB, dB, yB, pB);
  vec3 target = mix(cA, cB, sf);
  float dist = mix(dA, dB, sf);
  float yaw = mix(yA, yB, sf);
  float pitch = mix(pA, pB, sf);

  float w = shotW();
  target.x -= uCamX * w;
  dist *= mix(1.0, clamp(uFit * 1.30, 0.60, 1.0), 1.0 - w);
  dist += uScroll * 0.40 * w;
  yaw += uOrbit * w + uPointer.x * (0.10 * w + 0.05);
  pitch += uPointer.y * (0.10 * w + 0.02) + 0.004 * sin(uTime * 0.32) * w;

  float cp = cos(pitch);
  vec3 ro = target + dist * vec3(sin(yaw) * cp, sin(pitch), cos(yaw) * cp);
  vec3 fw = normalize(target - ro);
  vec3 rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(rt, fw);
  vec3 rd = normalize(p.x * rt + p.y * up + 1.55 * fw);

  float t = 0.0;
  float d = 0.0;
  bool hit = false;
  vec2 res = vec2(0.0);

  for (int i = 0; i < 120; i++){
    vec3 pos = ro + rd * t;
    res = map(pos);
    d = res.x;
    if (d < 0.0012){
      hit = true;
      break;
    }
    t += max(d * 0.86, 0.0025);
    if (t > 11.0) break;
  }

  vec3 col = backdrop(p);
  if (hit){
    vec3 pos = ro + rd * t;
    vec3 n = normalAt(pos);
    vec3 shaded = shade(pos, n, rd, res.y);
    float fade = 1.0 - smoothstep(8.0, 11.0, t);
    col = mix(col, shaded, 0.06 + 0.94 * fade);
  }

  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.012;
  float vig = 1.0 - smoothstep(0.35, 1.45, length(p * vec2(0.92, 1.06)));
  col *= 0.94 + 0.06 * vig;
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;
