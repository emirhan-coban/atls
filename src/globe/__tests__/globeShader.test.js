/**
 * @jest-environment node
 *
 * Draws the real globe shader on the CPU with CanvasKit (the same Skia the app uses), so a shader that does not compile
 * or colours the wrong country fails here instead of showing an empty Home. GLOBE_PNG_DIR=/some/dir also saves pictures.
 */
import fs from 'fs';
import path from 'path';
import { TextDecoder as NodeTextDecoder } from 'util';
import { darkColors, lightColors } from '../../theme/colors';
import { labelOfIso } from '../countryIndex';
import { lonLatToScreen, solveFlyTo, toLocalUniform } from '../globeMath';
import { GLOBE_SKSL } from '../globeShader';
import { buildStatusLut, hexToRgb } from '../statusLut';

jest.mock('@shopify/react-native-skia', () => ({ Skia: { RuntimeEffect: { Make: () => ({}) } } }));

const CanvasKitInit = jest.requireActual('canvaskit-wasm');
const root = process.cwd();
const SIZE = 480;
const R = 200;
const unit = (hex) => hexToRgb(hex).map((v) => v / 255);

const MARKED = [
  ['IT', 'visited'], ['EG', 'visited'], ['FR', 'visited'], ['ES', 'visited'], ['TR', 'lived'], ['SA', 'want'], ['NO', 'want']
].map(([id, status]) => ({ id, status }));

describe('globe shader', () => {
  let ck;
  let ids;
  beforeAll(async () => {
    // the Expo preset installs a UTF-8 only TextDecoder; CanvasKit also needs utf-16le
    global.TextDecoder = NodeTextDecoder;
    ck = await CanvasKitInit({ locateFile: (f) => path.join(root, 'node_modules/canvaskit-wasm/bin', f) });
    ids = ck.MakeImageFromEncoded(fs.readFileSync(path.join(root, 'assets/globe/country-id.png')));
  }, 30000);

  function draw(colors, scheme, focus, radius = R) {
    const errors = [];
    const effect = ck.RuntimeEffect.Make(GLOBE_SKSL, (e) => errors.push(e));
    expect(errors).toEqual([]);
    const at = labelOfIso(focus);
    const pose = solveFlyTo(at.lon, at.lat);
    const values = {
      idRes: [4096, 2048], center: [SIZE / 2, SIZE / 2], radius: [radius], toLocal: toLocalUniform(pose.spinY, pose.tiltX),
      seaColor: unit(colors.map.ocean), seaEdgeColor: unit(colors.map.oceanEdge), landColor: unit(colors.map.land),
      borderColor: unit(colors.map.border), outlineColor: unit(colors.map.ocean), wantEdgeColor: unit(colors.map.wantEdge),
      shadeColor: unit(scheme === 'light' ? colors.text.primary : colors.canvas.base), selectColor: unit(colors.map.visited),
      selectId: [0], selectPulse: [0], celebrateId: [0], celebrateT: [0], celebrateOrigin: [0, 0], oceanDir: [0, 0, 1], oceanActive: [0], oceanTime: [0],
    };
    const uniforms = [];
    for (let i = 0; i < effect.getUniformCount(); i++) uniforms.push(...values[effect.getUniformName(i)]);
    const lutBytes = buildStatusLut(MARKED, { visited: hexToRgb(colors.map.visited), lived: hexToRgb(colors.map.lived), want: hexToRgb(colors.map.want) });
    const lut = ck.MakeImage({ width: 256, height: 1, colorType: ck.ColorType.RGBA_8888, alphaType: ck.AlphaType.Premul, colorSpace: ck.ColorSpace.SRGB }, lutBytes, 1024);
    const nearest = (img) => img.makeShaderOptions(ck.TileMode.Clamp, ck.TileMode.Clamp, ck.FilterMode.Nearest, ck.MipmapMode.None);
    const surface = ck.MakeSurface(SIZE, SIZE);
    const canvas = surface.getCanvas();
    canvas.clear(ck.parseColorString(colors.canvas.base));
    const paint = new ck.Paint();
    paint.setShader(effect.makeShaderWithChildren(uniforms, [nearest(ids), nearest(lut)]));
    canvas.drawRect(ck.LTRBRect(0, 0, SIZE, SIZE), paint);
    const image = surface.makeImageSnapshot();
    const pixels = image.readPixels(0, 0, { width: SIZE, height: SIZE, colorType: ck.ColorType.RGBA_8888, alphaType: ck.AlphaType.Unpremul, colorSpace: ck.ColorSpace.SRGB });
    if (process.env.GLOBE_PNG_DIR) fs.writeFileSync(path.join(process.env.GLOBE_PNG_DIR, `globe-${scheme}-${focus}.png`), image.encodeToBytes());
    const pixelAt = (iso) => {
      const l = labelOfIso(iso);
      const s = lonLatToScreen(l.lon, l.lat, { ...pose, cx: SIZE / 2, cy: SIZE / 2, radius });
      const i = (Math.round(s.y) * SIZE + Math.round(s.x)) * 4;
      return Array.from(pixels.slice(i, i + 3));
    };
    return { pixelAt, corner: Array.from(pixels.slice(0, 3)) };
  }

  const near = (actual, hex) => {
    hexToRgb(hex).forEach((v, i) => expect(Math.abs(actual[i] - v)).toBeLessThanOrEqual(22)); // room for the rim shade
  };

  it.each([
    ['light', lightColors],
    ['dark', darkColors],
  ])('colours land and every status in the %s theme', (scheme, colors) => {
    const { pixelAt, corner } = draw(colors, scheme, 'TR');
    near(pixelAt('EG'), colors.map.visited);
    near(pixelAt('TR'), colors.map.lived);
    near(pixelAt('SA'), colors.map.want);
    near(pixelAt('LY'), colors.map.land);
    near(corner, colors.canvas.base);
  });

  it('stays sharp when zoomed in', () => {
    const { pixelAt } = draw(lightColors, 'light', 'IT', R * 1.75);
    near(pixelAt('FR'), lightColors.map.visited);
  });
});
