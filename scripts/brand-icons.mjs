/**
 * Draws the app icon, Android layers, splash images and favicon: the two-tone globe with the orange flag.
 * Needs Google Chrome (renders the SVGs headless). Usage: node scripts/brand-icons.mjs
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = new URL('..', import.meta.url).pathname;
const world = JSON.parse(readFileSync(join(root, 'node_modules/world-atlas/land-110m.json'), 'utf8'));
const land = feature(world, world.objects.land);

const PETROL = '#0E6A6C';
const FLAG = '#F26B35';

/** Globe of radius r at (cx, cy) in a 1024 box, flag planted near the top. */
function globe({ cx, cy, r, pole, flag, mono = false }) {
  const projection = geoOrthographic().rotate([-15, -22, 0]).scale(r).translate([cx, cy]).clipAngle(90);
  const [fx, fy] = projection([14, 58]);
  const sea = mono ? '<circle CIRCLE fill="#fff" opacity=".35"/>' : '<circle CIRCLE fill="url(#sea)"/>';
  const shade = mono ? '' : '<circle CIRCLE fill="url(#shade)"/>';
  const body = `${sea}<path d="${geoPath(projection)(land)}" fill="${mono ? '#fff' : '#9CCAC4'}"/>${shade}`;
  return `<defs>
    <radialGradient id="sea" cx="38%" cy="30%" r="78%"><stop offset="0" stop-color="#E9F4F2"/><stop offset="1" stop-color="#CBE3DF"/></radialGradient>
    <radialGradient id="shade" cx="38%" cy="30%" r="76%"><stop offset=".6" stop-color="#0F2E30" stop-opacity="0"/><stop offset="1" stop-color="#0F2E30" stop-opacity=".2"/></radialGradient>
  </defs>${body.replaceAll('CIRCLE', `cx="${cx}" cy="${cy}" r="${r}"`)}
  <g transform="translate(${fx} ${fy}) scale(${flag})">
    <path d="M0 0V-40" stroke="${pole}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M1.3 -39H27L20.5 -30.5L27 -22H1.3Z" fill="${mono ? '#fff' : FLAG}" stroke="${mono ? '#fff' : FLAG}" stroke-width="1.5" stroke-linejoin="round"/>
  </g>`;
}

const rising = (bg) => `<rect width="1024" height="1024" fill="${bg}"/>${globe({ cx: 512, cy: 811, r: 418, pole: '#fff', flag: 9.8 })}`;
// inside the circle every Android launcher keeps visible
const whole = (pole, mono = false) => globe({ cx: 512, cy: 592, r: 208, pole, flag: 5.4, mono });

const tmp = mkdtempSync(join(tmpdir(), 'atls-icons-'));
/** Always drawn at 1024 (Chrome refuses small windows), then scaled down. Opaque images carry no alpha channel. */
function render(name, svg, size, opaque = false) {
  const html = join(tmp, `${name}.html`);
  const shot = join(tmp, `${name}.png`);
  writeFileSync(html, `<!doctype html><style>*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${svg}</svg>`);
  execFileSync(CHROME, ['--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', ...(opaque ? [] : ['--default-background-color=00000000']), '--window-size=1024,1024', `--screenshot=${shot}`, `file://${html}`], { stdio: 'ignore' });
  execFileSync('sips', ['-z', String(size), String(size), shot, '--out', join(root, 'assets', `${name}.png`)], { stdio: 'ignore' });
  console.log(name, size);
}

render('icon', rising(PETROL), 1024, true);
render('favicon', rising(PETROL), 48, true);
render('android-icon-foreground', whole('#fff'), 1024);
render('android-icon-monochrome', whole('#fff', true), 432);
render('splash-icon', whole('#0F2E30'), 1024);
render('splash-icon-dark', whole('#F4F1EA'), 1024);
