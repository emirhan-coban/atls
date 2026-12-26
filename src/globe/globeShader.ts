import { Skia } from '@shopify/react-native-skia';

/**
 * The two-tone Earth in one fragment shader: the sphere is ray-traced analytically per pixel (orthographic) and
 * coloured from the country ID map and the status lookup, with flat theme colours. See globeMath.ts for the
 * coordinate conventions.
 *
 * The ID map can only be sampled with nearest filtering (ids must not blend), so the four texels around a pixel are
 * coloured first and the colours are blended: coasts and borders stay smooth. All colours are plain sRGB.
 */
export const GLOBE_SKSL = `
uniform shader idMap;
uniform shader statusLut;
uniform float2 idRes;
uniform float2 center;
uniform float radius;
uniform float3x3 toLocal;
uniform float3 seaColor;
uniform float3 seaEdgeColor;
uniform float3 landColor;
uniform float3 borderColor;
uniform float3 outlineColor;
uniform float3 wantEdgeColor;
uniform float3 shadeColor;
uniform float selectId;
uniform float3 selectColor;
uniform float selectPulse;
uniform float celebrateId;
uniform float celebrateT;
uniform float2 celebrateOrigin;
uniform float3 oceanDir;
uniform float oceanActive;
uniform float oceanTime;

const float PI = 3.14159265;

float wrapPi(float a) {
  return a - 6.2831853 * floor((a + PI) / 6.2831853);
}

float idAt(float2 p) {
  return floor(idMap.eval(float2(mod(p.x + idRes.x, idRes.x), clamp(p.y, 0.5, idRes.y - 0.5))).r * 255.0 + 0.5);
}

// Colour of one ID-map texel; fill is how far the celebration has spread at this pixel (1 = done).
float3 texelColor(float2 p, float3 sea, float fill) {
  float sid = idAt(p);
  if (sid < 0.5) return sea;

  float4 n = float4(idAt(p + float2(1.0, 0.0)), idAt(p - float2(1.0, 0.0)), idAt(p + float2(0.0, 1.0)), idAt(p - float2(0.0, 1.0)));
  float4 differs = step(float4(0.5), abs(n - float4(sid)));
  float edge = step(0.5, dot(differs, float4(1.0)));
  // a border needs land on both sides; a coast is already drawn by the change of colour
  float border = step(0.5, dot(differs * step(float4(0.5), n), float4(1.0)));

  float3 col = mix(landColor, borderColor, border);

  half4 st = statusLut.eval(float2(sid + 0.5, 0.5));
  float a = float(st.a);
  if (a > 0.001) {
    float isWant = 1.0 - step(0.9, a);
    float3 own = mix(float3(st.rgb) / a, mix(outlineColor, wantEdgeColor, isWant), edge * mix(1.0, 0.45, isWant));
    float amount = abs(sid - celebrateId) < 0.5 ? fill : 1.0;
    col = mix(col, own, amount);
  }
  if (selectId > 0.5 && abs(sid - selectId) < 0.5) {
    // an unmarked country fills with the accent; a marked one only breathes, so its status stays readable
    float amount = a > 0.001 ? 0.10 + 0.08 * selectPulse : 0.55 + 0.08 * selectPulse;
    col = mix(col, selectColor, amount);
  }
  return col;
}

half4 main(float2 xy) {
  float2 p = (xy - center) / radius;
  float r2 = dot(p, p);
  if (r2 > 1.0) return half4(0.0);

  float3 nW = float3(p.x, -p.y, sqrt(1.0 - r2));
  float3 nL = toLocal * nW;
  float u = fract(atan(nL.z, -nL.x) / 6.2831853 + 1.0);
  float v = acos(clamp(nL.y, -1.0, 1.0)) / PI;

  // soft light from the upper left: the sea falls off toward the rim, then everything darkens a little at the edge
  float fall = length(p - float2(-0.24, -0.40)) / 1.56;
  float3 sea = mix(seaColor, seaEdgeColor, clamp(fall, 0.0, 1.0));

  float fill = 1.0;
  float ring = 0.0;
  if (celebrateId > 0.5) {
    float lon = atan(-nL.z, nL.x);
    float lat = asin(clamp(nL.y, -1.0, 1.0));
    float dLon = wrapPi(lon - celebrateOrigin.x) * cos(lat);
    float d = length(float2(dLon, lat - celebrateOrigin.y));
    float reach = celebrateT * 1.4;
    fill = 1.0 - smoothstep(reach - 0.1, reach, d);
    ring = exp(-pow(abs(d - reach * 0.4) * 22.0, 2.0)) * (1.0 - celebrateT) * step(0.001, celebrateT);
  }

  float2 q = float2(u * idRes.x, v * idRes.y) - 0.5;
  float2 f = fract(q);
  float2 b = floor(q) + 0.5;
  float3 col = mix(
    mix(texelColor(b, sea, fill), texelColor(b + float2(1.0, 0.0), sea, fill), f.x),
    mix(texelColor(b + float2(0.0, 1.0), sea, fill), texelColor(b + float2(1.0, 1.0), sea, fill), f.x),
    f.y);

  col = mix(col, selectColor, ring * 0.35);

  if (oceanActive > 0.001) {
    float d = acos(clamp(dot(normalize(nL), oceanDir), -1.0, 1.0));
    float env = 1.0 - smoothstep(0.0, 0.16, d);
    float crest = pow(max(sin(d * 78.0 - oceanTime * 3.0), 0.0), 3.2) * smoothstep(0.014, 0.05, d);
    float isSea = 1.0 - step(0.5, idAt(floor(q + 0.5) + 0.5));
    col = mix(col, landColor, crest * env * 0.8 * isSea * oceanActive);
  }

  col = mix(col, shadeColor, 0.20 * smoothstep(0.62, 1.0, fall));

  float edge = 1.0 - smoothstep(1.0 - 1.5 / radius, 1.0, sqrt(r2));
  col = clamp(col, 0.0, 1.0);
  return half4(half3(col) * half(edge), half(edge));
}
`;

export const globeEffect = Skia.RuntimeEffect.Make(GLOBE_SKSL);
if (!globeEffect) {
  // Fails loudly in development: a shader that does not compile would otherwise render nothing at all
  console.warn('[globe] SkSL failed to compile');
}
