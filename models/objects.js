import * as T from 'three';

// Four Selected Work hardware/UI showcases:
// 01 ForgeOS  -> Midnight black MacBook Air running macOS Terminal
// 02 EchoNav  -> Samsung Galaxy S26 Ultra running One UI / CameraX navigation UX
// 03 N.E.X.U.X -> Archival dossier with authentic-style SQLite/Express WAL log file
// 04 Extracta -> Native iOS SwiftUI screenshot in a Dynamic Island iPhone (no JSON card)
const tau = 2 * Math.PI;
function place(parent, item, x = 0, y = 0, z = 0) {
  item.position.set(x, y, z);
  parent.add(item);
  return item;
}
function mesh(parent, geometry, material, x, y, z) {
  return place(parent, new T.Mesh(geometry, material), x, y, z);
}
function finish(color, metalness = .22, roughness = .42) {
  return new T.MeshStandardMaterial({color, metalness, roughness});
}
function shape(w, h, r) {
  const s = new T.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
}
function slab(parent, w, h, d, r, material, x, y, z) {
  const b = Math.min(.011, d / 3);
  const body = new T.ExtrudeGeometry(shape(w - 2 * b, h - 2 * b, Math.max(.004, r - b)), {
    depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 6
  });
  return mesh(parent, body.translate(0, 0, b - d / 2), material, x, y, z);
}
function ink(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const c = canvas.getContext('2d');
  const rect = (fill, x, y, w, h, r = 0) => {
    c.fillStyle = fill;
    if (!r) c.fillRect(x, y, w, h);
    else { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
  };
  const strokeRect = (color, x, y, w, h, lw = 2, r = 0) => {
    c.strokeStyle = color; c.lineWidth = lw;
    if (!r) c.strokeRect(x, y, w, h);
    else { c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke(); }
  };
  const dot = (fill, x, y, r) => {
    c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, tau); c.fill();
  };
  const type = (text, x, y, size, color, font = 'sans-serif', weight = 500, align = 'left') => {
    c.fillStyle = color; c.font = `${weight} ${size}px ${font}`;
    c.textAlign = align; c.fillText(text, x, y);
  };
  const line = (color, x0, y0, x1, y1, lw = 2) => {
    c.strokeStyle = color; c.lineWidth = lw;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  };
  const grad = (x0, y0, x1, y1, ...stops) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((col, i) => g.addColorStop(i / (stops.length - 1), col));
    return g;
  };
  c.lineJoin = c.lineCap = 'round';
  paint({c, rect, strokeRect, dot, type, line, grad}, width, height);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  return new T.MeshBasicMaterial({map});
}
function face(parent, w, h, r, material, x, y, z) {
  const geo = new T.ShapeGeometry(shape(w, h, r), 6);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + .5, pos.getY(i) / h + .5);
  return mesh(parent, geo, material, x, y, z);
}

// 01. ForgeOS — Midnight Black MacBook Air displaying a real macOS Terminal session running ./bin/forgeos.
function macScreen({c, rect, strokeRect, dot, type, line}, w, h) {
  // Subtle dark macOS Sonoma/Sequoia desktop backdrop (clean radial studio tone, no cartoon shapes)
  const bg = c.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#0a121d');
  bg.addColorStop(.55, '#132030');
  bg.addColorStop(1, '#080c14');
  rect(bg, 0, 0, w, h);
  const glow = c.createRadialGradient(w * .52, h * .46, 40, w * .52, h * .46, w * .62);
  glow.addColorStop(0, '#2a4d6e33');
  glow.addColorStop(1, '#04060a88');
  rect(glow, 0, 0, w, h);

  // macOS Menu Bar + centered MacBook Air camera notch
  rect('#0b0f16e6', 0, 0, w, 34);
  line('#ffffff18', 0, 34, w, 34, 1);
  // Crisp vector Apple silhouette
  c.save();
  c.translate(22, 19);
  c.fillStyle = '#eef2f7';
  c.beginPath();
  c.moveTo(0, -6);
  c.bezierCurveTo(3.5, -6, 6.2, -3.5, 6.2, -.5);
  c.bezierCurveTo(3.5, 0, 3.6, 3.6, 6.4, 4.7);
  c.bezierCurveTo(5.6, 6.9, 4.1, 8.6, 2.5, 8.6);
  c.bezierCurveTo(1.4, 8.6, .8, 7.9, 0, 7.9);
  c.bezierCurveTo(-.9, 7.9, -1.5, 8.6, -2.5, 8.6);
  c.bezierCurveTo(-4.1, 8.6, -5.8, 6.6, -6.5, 3.6);
  c.bezierCurveTo(-7.3, .2, -5.6, -4.8, -2.6, -5.8);
  c.bezierCurveTo(-1.3, -6.2, -.5, -5.7, 0, -6);
  c.fill();
  c.beginPath(); c.ellipse(.8, -8.3, 1.8, 3.1, .6, 0, tau); c.fill();
  c.restore();

  const uiFont = '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
  type('Terminal', 46, 22, 15, '#ffffff', uiFont, 700);
  ['Shell', 'Edit', 'View', 'Window', 'Help'].forEach((item, i) =>
    type(item, 126 + i * 56, 22, 14.5, '#d8dfe9', uiFont, 400));

  // Notch + Menu Bar right status (Wi-Fi, battery, clock)
  rect('#030406', w / 2 - 74, 0, 148, 34, 9);
  dot('#182231', w / 2, 17, 4.5);
  type('Tue 3:42 AM', w - 22, 22, 14.5, '#e7ecf4', uiFont, 500, 'right');
  strokeRect('#e7ecf4cc', w - 148, 12, 24, 12, 1.5, 2.5);
  rect('#e7ecf4', w - 145, 14.5, 17, 7, 1);
  rect('#e7ecf4', w - 123, 15.5, 2, 5, 1);

  // Authentic macOS Terminal window (Pro theme) running real ./bin/forgeos from GitHub
  const wx = 78, wy = 62, ww = w - 156, wh = h - 98;
  c.save();
  c.shadowColor = '#000000cc'; c.shadowBlur = 42; c.shadowOffsetY = 18;
  rect('#0d1016f2', wx, wy, ww, wh, 12);
  c.restore();
  strokeRect('#ffffff2c', wx, wy, ww, wh, 1.5, 12);

  // Native macOS Terminal titlebar
  rect('#252830', wx, wy, ww, 38, 12);
  rect('#252830', wx, wy + 22, ww, 16);
  line('#00000080', wx, wy + 38, wx + ww, wy + 38, 1);
  dot('#ff5f57', wx + 22, wy + 19, 6.8);
  dot('#febc2e', wx + 44, wy + 19, 6.8);
  dot('#28c840', wx + 66, wy + 19, 6.8);
  type('ForgeOS — ./bin/forgeos — 80×24', wx + ww / 2, wy + 24, 15, '#cfd6e2', uiFont, 500, 'center');

  // Subtle native macOS scrollbar thumb
  rect('#ffffff10', wx + ww - 12, wy + 40, 10, wh - 42, 4);
  rect('#ffffff38', wx + ww - 10, wy + 52, 6, 120, 3);

  const mono = 'Consolas, "SF Mono", Menlo, monospace';
  const px = wx + 28;
  let py = wy + 68;
  const lh = 26;
  const lineRuns = runs => {
    let cx = px;
    for (const [s, col, wt] of runs) {
      type(s, cx, py, 16, col, mono, wt);
      c.font = `${wt} 16px ${mono}`;
      cx += c.measureText(s).width;
    }
  };

  // Command invocation in zsh
  lineRuns([['tamajit@MacBook-Air ~/ForgeOS % ', '#8b95a5', 500], ['./bin/forgeos', '#f4f7fb', 700]]);
  py += lh + 6;

  // Verbatim forge_print_banner() ASCII banner from src/main.c (C_BCYN)
  const banner = [
    '  ███████╗ ██████╗ ██████╗  ██████╗ ███████╗ ██████╗ ███████╗',
    '  ██╔════╝██╔═══██╗██╔══██╗██╔════╝ ██╔════╝██╔═══██╗██╔════╝',
    '  █████╗  ██║   ██║██████╔╝██║  ███╗█████╗  ██║   ██║███████╗',
    '  ██╔══╝  ██║   ██║██╔══██╗██║   ██║██╔══╝  ██║   ██║╚════██║',
    '  ██║     ╚██████╔╝██║  ██║╚██████╔╝███████╗╚██████╔╝███████║',
    '  ╚═╝      ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚══════╝ ╚═════╝ ╚══════╝',
  ];
  banner.forEach(row => {
    type(row, px, py, 16.5, '#56d4dd', mono, 700);
    py += 21;
  });
  py += 6;
  type('  A Terminal Operating Environment Built in C', px, py, 16, '#8b95a5', mono, 400);
  py += 23;
  lineRuns([['  Version ', '#8b95a5', 400], ['1.0.0', '#e5c07b', 700], [' (Ironclad)  |  MIT License', '#8b95a5', 400]]);
  py += 23;
  lineRuns([['  Type ', '#8b95a5', 400], ['help', '#ffffff', 700], [' for available commands.', '#8b95a5', 400]]);
  py += lh + 10;

  // Verbatim shell_build_prompt() from src/shell/shell.c + builtin `mem`
  const drawPrompt = (cmdText = '', cursor = false) => {
    const runs = [
      ['tamajit', '#61afef', 700],
      ['@', '#cfd7e2', 400],
      ['forge', '#56d4dd', 700],
      [':', '#cfd7e2', 400],
      ['~/ForgeOS', '#e5c07b', 600],
      [' ❯ ', '#56d364', 700],
    ];
    if (cmdText) runs.push([cmdText, '#f2f6fc', 500]);
    lineRuns(runs);
    if (cursor) {
      let wRun = 0;
      for (const [s, , wt] of runs) { c.font = `${wt} 16px ${mono}`; wRun += c.measureText(s).width; }
      rect('#d8e0ea', px + wRun, py - 14, 9, 18, 1);
    }
  };
  drawPrompt('mem');
  py += lh + 6;

  // Verbatim forge_mem_print_stats() + forge_mem_check_integrity() from src/memory/memory.c
  type('┌─────────────── Memory Allocator Statistics ───────────────┐', px, py, 16, '#56d4dd', mono, 600);
  py += 23;
  const stats = [
    ['Heap capacity    :', '   16384 KB', '#f0f6fc'],
    ['In use now       :', '       0 bytes', '#56d364'],
    ['Peak usage       :', '       0 bytes', '#e5c07b'],
    ['Total freed      :', '       0 bytes', '#56d364'],
    ['Utilization      :', '    0.00 %', '#f0f6fc'],
    ['Alloc calls      :', '       0', '#f0f6fc'],
    ['Free  calls      :', '       0', '#f0f6fc'],
    ['Realloc calls    :', '       0', '#f0f6fc'],
  ];
  for (const [k, v, vc] of stats) {
    type('  ' + k, px, py, 16, '#b8c2cf', mono, 400);
    type(v, px + 215, py, 16, vc, mono, 600);
    py += 22;
  }
  type('└───────────────────────────────────────────────────────────┘', px, py, 16, '#56d4dd', mono, 600);
  py += 25;
  lineRuns([['[ok]', '#56d364', 700], ['    Heap integrity check passed', '#dce4ee', 400]]);
  py += lh + 10;
  drawPrompt('', true);
}

export function laptop(kit) {
  const root = new T.Group();
  const body = place(root, new T.Group(), 0, -.02, 0);
  // Real front-facing Apple MacBook Air studio elevation (clean, iconic silhouette)
  body.rotation.set(.04, -.07, 0, 'YXZ');
  const midnight = finish(0x1f242d, .68, .25);
  const rim = finish(0x3a4250, .75, .22);
  const glass = finish(0x050608, .2, .12);
  const foot = finish(0x0d0f13, .1, .8);

  // Ultra-thin aluminum display shell + razor-thin edge-to-edge black glass
  const lid = place(body, new T.Group(), 0, .06, -.03);
  slab(lid, 2.52, 1.62, .052, .068, midnight, 0, 0, 0);
  slab(lid, 2.48, 1.58, .022, .056, glass, 0, 0, .022);
  face(lid, 2.40, 1.50, .028, ink(1280, 800, macScreen), 0, .005, .035);

  // Signature razor-thin flat MacBook Air lower base bar peeking directly below display
  const baseW = 2.74, baseH = .068, baseD = .34;
  slab(body, baseW, baseH, baseD, .020, rim, 0, -.78, .06);
  // Centered front thumb-opening indent
  mesh(body, kit.round(.36, .032, .04, .010), glass, 0, -.755, .225);
  // Subtle dark hinge line between display bottom and deck top
  mesh(body, kit.round(2.44, .030, .04, .008), glass, 0, -.745, .02);
  // Tiny low-profile rubber feet under left and right corners
  for (const x of [-1.14, 1.14]) {
    mesh(body, kit.round(.14, .022, .12, .008), foot, x, -.822, .06);
  }
  return {root, width: 2.86, height: 1.92};
}

// 02. EchoNav — Samsung Galaxy S26 Ultra (sharp titanium silhouette, punch-hole, S Pen slot)
// with polished UI/UX-centric One UI / CameraX navigation sheet.
function drawEchoOverlay({c, rect, strokeRect, dot, type, line}, w, h) {
  // Subtle status bar flanking tiny centered S26 Ultra punch-hole
  type('9:41', 28, 34, 21, '#f4f8fc', '-apple-system,Arial,sans-serif', 600);
  dot('#06080b', w / 2, 26, 9.5);
  strokeRect('#f4f8fc', w - 58, 19, 28, 14, 2, 3);
  rect('#f4f8fc', w - 55, 22, 20, 8, 1);
  rect('#f4f8fc', w - 28, 23, 3, 6, 1);
  type('5G', w - 72, 33, 15, '#f4f8fc', 'sans-serif', 700, 'right');

  // Floating frosted top navigation pill bar
  rect('#0e141dcc', 22, 58, w - 44, 56, 28);
  strokeRect('#ffffff26', 22, 58, w - 44, 56, 1.5, 28);
  dot('#42e39a', 48, 86, 6);
  type('EchoNav', 64, 93, 21, '#fff', 'sans-serif', 700);
  type('Live Guidance', 158, 92, 16, '#b8cadb', 'sans-serif', 500);
  dot('#ffffff1a', w - 52, 86, 18);
  line('#fff', w - 58, 82, w - 46, 82, 2);
  line('#fff', w - 58, 90, w - 46, 90, 2);

  // Clean UX corner-bracket focus frame (no harsh full rectangle!)
  const bx = 152, by = 326, bw = 216, bh = 380, bl = 28;
  [[bx,by,1,1],[bx+bw,by,-1,1],[bx,by+bh,1,-1],[bx+bw,by+bh,-1,-1]].forEach(([x,y,sx,sy]) => {
    line('#8be4ff', x, y, x + sx * bl, y, 4.5);
    line('#8be4ff', x, y, x, y + sy * bl, 4.5);
  });
  // Sleek frosted glass detection tag above subject
  rect('#0b1520dd', bx + 18, by - 46, 180, 36, 18);
  strokeRect('#8be4ff88', bx + 18, by - 46, 180, 36, 1.5, 18);
  type('Person · 3.2 m', bx + 108, by - 21, 18, '#e6f7ff', 'sans-serif', 600, 'center');

  // Ergonomic One UI sheet with live Android Logcat telemetry from EchoNav source
  const sy = 716;
  rect('#111720f2', 0, sy, w, h - sy, 28);
  rect('#111720f2', 0, sy + 28, w, h - sy - 28);
  strokeRect('#ffffff1a', 0, sy, w, 2, 1);
  rect('#ffffff44', w / 2 - 24, sy + 12, 48, 5, 3);

  // Speaker badge + primary spoken announcement from BuildAnnouncementUseCase.kt
  dot('#1c3a4f', 50, sy + 56, 22);
  rect('#8be4ff', 41, sy + 49, 7, 14, 1);
  c.beginPath(); c.moveTo(47, sy + 49); c.lineTo(56, sy + 41); c.lineTo(56, sy + 71); c.lineTo(47, sy + 63); c.fillStyle = '#8be4ff'; c.fill();
  type('Person very close ahead', 86, sy + 54, 24, '#f6faff', 'sans-serif', 700);
  type('normalizedArea 0.28 > 0.25  ·  Cooldown 3000ms', 86, sy + 78, 13.5, '#99aec2', 'monospace', 500);

  // Authentic Android Logcat terminal strip inside app drawer (EchoNav Kotlin source)
  rect('#0a0f16', 22, sy + 96, w - 44, 128, 12);
  strokeRect('#253447', 22, sy + 96, w - 44, 128, 1.5, 12);
  type('logcat · com.echonav  [ObjectDetectorRepo]', 36, sy + 118, 12.5, '#7c93aa', 'monospace', 600);
  type('I  efficientdet_lite2.tflite (NNAPI ok)', 36, sy + 144, 13, '#63d9b4', 'monospace', 500);
  type('D  FeedbackFilter: pass=true (area 0.28)', 36, sy + 168, 13, '#8be4ff', 'monospace', 500);
  type('I  TTS: "Please be careful."  [haptic=HIGH]', 36, sy + 192, 13, '#f3b778', 'monospace', 500);
  type('SOURCE TRACE · CAMERAX + TFLITE', w / 2, sy + 244, 11.5, '#7d90a3', 'monospace', 500, 'center');
  rect('#ffffffcc', w / 2 - 64, h - 14, 128, 5, 3);
}
function streetTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 520; canvas.height = 1000;
  const c = canvas.getContext('2d');
  const h = {
    c,
    rect(fill, x, y, w, h, r = 0) { c.fillStyle = fill; if (!r) c.fillRect(x, y, w, h); else { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); } },
    strokeRect(col, x, y, w, h, lw = 2, r = 0) { c.strokeStyle = col; c.lineWidth = lw; if (!r) c.strokeRect(x, y, w, h); else { c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke(); } },
    dot(fill, x, y, r) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, tau); c.fill(); },
    type(text, x, y, size, color, font = 'sans-serif', weight = 500, align = 'left') { c.fillStyle = color; c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.fillText(text, x, y); },
    line(col, x0, y0, x1, y1, lw = 2) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
  };
  h.rect('#10161e', 0, 0, 520, 1000);
  drawEchoOverlay(h, 520, 1000);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const source = document.querySelector('image[data-echo-frame]');
  const href = source?.getAttribute('href');
  if (href) {
    const img = new Image();
    img.onload = () => {
      c.drawImage(img, 0, 0, 520, 772);
      drawEchoOverlay(h, 520, 1000);
      map.needsUpdate = true;
    };
    img.src = href;
  }
  return new T.MeshBasicMaterial({map});
}
export function street(kit) {
  const root = new T.Group();
  const phone = place(root, new T.Group(), 0, 0, 0);
  phone.rotation.set(.05, .20, -.03, 'YXZ');
  // Samsung Galaxy S26 Ultra: signature sharp-cornered flat titanium frame + razor-thin bezels
  const titanium = finish(0x2e3239, .62, .30);
  const screenEdge = finish(0x0a0d12, .12, .45);
  slab(phone, 1.39, 2.66, .126, .068, titanium, 0, 0, 0);
  slab(phone, 1.35, 2.62, .036, .054, screenEdge, 0, 0, .060);
  face(phone, 1.29, 2.54, .036, streetTexture(), 0, 0, .080);
  // Right-side power + volume buttons
  const buttons = [
    kit.round(.024, .34, .042, .008).translate(.702, .48, 0),
    kit.round(.024, .18, .042, .008).translate(.702, .08, 0)
  ];
  mesh(phone, kit.merge(buttons), titanium);
  // Subtle S Pen tip groove on bottom-left edge
  mesh(phone, kit.round(.11, .022, .044, .008), finish(0x16191e, .2, .5), -.48, -1.326, 0);
  return {root, width: 2.02, height: 2.74};
}

// 03. N.E.X.U.X — Authentic archival server/SQLite WAL log printout inside a manila dossier.
function dossier({c, rect, strokeRect, type, line}, w, h) {
  rect('#f4f1ea', 0, 0, w, h);
  // Subtle dot-matrix paper margin tint & header
  rect('#e9e4d9', 0, 0, w, 72);
  line('#2a2422', 36, 72, w - 36, 72, 2);
  line('#2a2422', 36, 77, w - 36, 77, 1);
  type('N.E.X.U.X  /  INCIDENT & SESSION RECOVERY LOG', 40, 34, 19, '#1f1b19', 'monospace', 700);
  type('FILE: wal_round03_recovery.log   SQLite 3.45.2 (WAL)', 40, 58, 14, '#5e554e', 'monospace', 500);
  type('ILLUSTRATIVE', w - 40, 34, 14, '#7d443c', 'monospace', 700, 'right');

  // Authentic metadata block
  type('ROUND_ID=nx-r03-2025   TZ=UTC+05:30   STATUS=RECOVERED   DEADLINE=12:15:00 IST', 40, 102, 13.5, '#4c443f', 'monospace', 600);
  line('#c8c1b3', 36, 114, w - 36, 114, 1.2);

  // Real-feeling dense structured server & SQLite log entries
  const logs = [
    ['12:04:01.114', 'INFO', '#255c44', 'express  POST /api/rounds/3/start req=8f2a client=p19'],
    ['12:04:01.121', 'SQL ', '#2a4b78', 'sqlite   BEGIN IMMEDIATE; INSERT round_state (id,t_start,seq)'],
    ['12:04:01.129', 'SQL ', '#2a4b78', 'sqlite   VALUES (3, 1742884441, 14) -- COMMIT wal_frame=42'],
    ['12:04:01.132', 'HTTP', '#394859', 'express  201 Created {"t_start":1742884441} 18ms'],
    ['12:04:19.408', 'WARN', '#8e3b2e', 'socket   client=p19 disconnected (ECONNRESET)'],
    ['12:04:19.412', 'INFO', '#255c44', 'clock    pause_start=1742884459 accum_paused=0s'],
    ['12:09:42.063', 'HTTP', '#394859', 'express  GET /api/rounds/3/state client=p19 retry=1'],
    ['12:09:42.071', 'SQL ', '#2a4b78', 'sqlite   SELECT t_start, paused_s FROM round_state WHERE id=3'],
    ['12:09:42.074', 'INFO', '#255c44', 'sync     recovered t_start=1742884441 paused=323s'],
    ['12:09:42.078', 'HTTP', '#394859', 'express  200 OK {"state":"ACTIVE","remaining":318} 15ms'],
    ['12:15:00.002', 'WARN', '#8e3b2e', 'timer    deadline reached -> round_state="LOCKED"'],
    ['12:15:00.009', 'INFO', '#255c44', 'audit    sha256:9c4e71..7b1a  single-start check PASS'],
  ];
  logs.forEach(([ts, lvl, col, msg], i) => {
    const y = 148 + i * 38;
    if (i % 2 === 1) rect('#ece7dc88', 36, y - 20, w - 72, 32);
    type(ts, 42, y, 13.5, '#665d55', 'monospace', 500);
    type(`[${lvl}]`, 152, y, 13.5, col, 'monospace', 700);
    type(msg, 212, y, 13.5, '#24201d', 'monospace', 500);
  });

  line('#2a2422', 36, h - 76, w - 36, h - 76, 1.5);
  type('EOF · 12 log entries · 1 start accepted · 0 duplicates', 40, h - 50, 14, '#4e453e', 'monospace', 600);
  type('Page 1 / 1  ·  Reconstructed from N.E.X.U.X rules', 40, h - 28, 12.5, '#72685f', 'monospace', 500);
  // Subtle archival stamp in bottom-right clear area
  c.save();
  c.translate(w - 122, h - 42);
  c.rotate(-.04);
  strokeRect('#8a332f', -78, -18, 156, 36, 2);
  type('ARCHIVED · OK', 0, 5, 14, '#8a332f', 'monospace', 700, 'center');
  c.restore();
}
export function caseFile() {
  const root = new T.Group();
  const folder = place(root, new T.Group(), 0, -.01, 0);
  folder.rotation.set(.12, -.16, .04, 'YXZ');
  const board = finish(0xc6b397, .02, .88), paper = finish(0xece6da, .02, .84);
  slab(folder, 2.38, 1.88, .088, .032, board, 0, 0, 0);
  slab(folder, .72, .24, .038, .026, board, -.81, .95, -.016);
  // Stacked inner sheets for realistic thickness
  slab(folder, 2.22, 1.72, .032, .016, finish(0xded7c8, .02, .88), -.04, -.01, .056).rotation.z = .024;
  slab(folder, 2.20, 1.70, .030, .016, paper, -.015, .004, .082).rotation.z = .012;
  const card = place(folder, new T.Group(), .01, .01, .106);
  card.rotation.z = -.012;
  slab(card, 2.20, 1.70, .028, .014, paper, 0, 0, 0);
  face(card, 2.18, 1.68, .01, ink(920, 708, dossier), 0, 0, .016);
  const clip = place(folder, new T.Group(), .79, .93, .128);
  slab(clip, .28, .17, .064, .014, finish(0x2d3138, .48, .42), 0, 0, 0);
  return {root, width: 2.70, height: 2.32};
}

// 04. Extracta — Exact native iOS SwiftUI screenshot in a single Dynamic Island iPhone (no JSON card).
function iosScreenshot({c, rect, strokeRect, dot, type, line}, w, h) {
  // Authentic iOS grouped background (#f2f2f7)
  rect('#f2f2f7', 0, 0, w, h);

  // iOS Status Bar + centered Dynamic Island pill
  type('9:41', 42, 46, 22, '#000', '-apple-system,Arial,sans-serif', 700);
  rect('#000', w / 2 - 76, 18, 152, 42, 21);
  dot('#191f2a', w / 2 + 46, 39, 7);
  // Cellular bars + Wi-Fi + battery
  [6, 10, 14, 18].forEach((bh, i) => rect('#000', w - 122 + i * 7, 46 - bh, 4.5, bh, 1));
  strokeRect('#000', w - 76, 29, 34, 17, 2, 4);
  rect('#000', w - 73, 32, 26, 11, 2);
  rect('#000', w - 40, 34, 3, 7, 1);

  // iOS Navigation Bar (Back chevron + large bold SwiftUI title)
  type('‹ Back', 24, 102, 21, '#007aff', '-apple-system,Arial,sans-serif', 500);
  type('Extracta', 28, 152, 42, '#000', '-apple-system,Arial,sans-serif', 700);
  rect('#e5e5ea', w - 82, 118, 54, 34, 17);
  type('iOS', w - 55, 141, 15, '#3a3a3c', '-apple-system,Arial,sans-serif', 600, 'center');

  // Captured screenshot preview card (rounded white iOS card)
  rect('#fff', 24, 180, w - 48, 210, 18);
  strokeRect('#e5e5ea', 24, 180, w - 48, 210, 1.5, 18);
  rect('#f7f8fa', 40, 196, w - 80, 134, 12);
  type('CS-304 · Systems Lab', 56, 224, 17, '#3a3a3c', '-apple-system,Arial,sans-serif', 600);
  type('Lab Report Submission', 56, 256, 22, '#000', 'Georgia,serif', 700);
  rect('#e4f7ee', 54, 272, w - 108, 44, 8);
  strokeRect('#28a673', 54, 272, w - 108, 44, 2, 8);
  type('Submit lab report · Fri 18:00', 68, 300, 18, '#146244', '-apple-system,Arial,sans-serif', 600);
  dot('#28a673', 48, 362, 6);
  type('On-device Vision OCR  ·  Local', 64, 368, 16, '#6e6e73', '-apple-system,Arial,sans-serif', 500);
  type('81%', w - 44, 368, 16, '#28a673', '-apple-system,Arial,sans-serif', 700, 'right');

  // iOS Inset Grouped List: DETECTED ITEM
  type('DETECTED ITEM', 44, 434, 15, '#6e6e73', '-apple-system,Arial,sans-serif', 600);
  rect('#fff', 24, 448, w - 48, 212, 16);
  const rows = [
    ['Action', 'Submit lab report', '#000', 600],
    ['Due Date', 'Fri, 6:00 PM', '#007aff', 500],
    ['Category', 'Deadline', '#146244', 600],
    ['Confidence', '0.81  (>= 0.78)', '#6e6e73', 500]
  ];
  rows.forEach(([k, v, vc, vw], i) => {
    const ry = 448 + i * 53;
    if (i > 0) line('#e5e5ea', 44, ry, w - 24, ry, 1.2);
    type(k, 44, ry + 33, 19, '#000', '-apple-system,Arial,sans-serif', 400);
    if (i === 2) {
      rect('#e4f7ee', w - 148, ry + 13, 108, 28, 14);
      type(v, w - 94, ry + 33, 16, vc, '-apple-system,Arial,sans-serif', vw, 'center');
    } else {
      type(v, w - 44, ry + 33, 19, vc, '-apple-system,Arial,sans-serif', vw, 'right');
    }
  });

  // Primary native iOS blue action button + secondary row
  rect('#007aff', 24, 692, w - 48, 56, 14);
  type('Add to Reminders', w / 2, 728, 21, '#fff', '-apple-system,Arial,sans-serif', 600, 'center');
  rect('#fff', 24, 764, w - 48, 50, 14);
  strokeRect('#e5e5ea', 24, 764, w - 48, 50, 1, 14);
  type('Copy Extracted Text', w / 2, 796, 19, '#007aff', '-apple-system,Arial,sans-serif', 500, 'center');
  type('Saved offline · No network requests', w / 2, 846, 15, '#8e8e93', '-apple-system,Arial,sans-serif', 500, 'center');

  // Authentic iOS Tab Bar + Home Indicator
  rect('#f9f9fbf2', 0, h - 98, w, 98);
  line('#d1d1d6', 0, h - 98, w, h - 98, 1.2);
  [['Scan', '#007aff'], ['History', '#8e8e93'], ['Settings', '#8e8e93']].forEach(([lbl, col], i) => {
    const cx = w * (i + .5) / 3;
    strokeRect(col, cx - 12, h - 78, 24, 22, 2.2, 5);
    type(lbl, cx, h - 38, 14, col, '-apple-system,Arial,sans-serif', i === 0 ? 600 : 500, 'center');
  });
  rect('#000', w / 2 - 78, h - 18, 156, 6, 3);
}
export function assignment(kit) {
  const root = new T.Group();
  const phone = place(root, new T.Group(), 0, 0, 0);
  phone.rotation.set(.05, -.20, .03, 'YXZ');
  // Modern titanium iPhone housing for exact SwiftUI screenshot showcase
  const frame = finish(0x2d3036, .62, .28);
  const bezel = finish(0x090b0f, .12, .42);
  slab(phone, 1.38, 2.66, .128, .20, frame, 0, 0, 0);
  slab(phone, 1.34, 2.62, .036, .185, bezel, 0, 0, .060);
  face(phone, 1.27, 2.53, .16, ink(520, 1036, iosScreenshot), 0, 0, .080);
  const buttons = [
    kit.round(.024, .14, .042, .008).translate(-.696, .62, 0),
    kit.round(.024, .22, .042, .008).translate(-.696, .32, 0),
    kit.round(.024, .22, .042, .008).translate(-.696, .04, 0),
    kit.round(.024, .30, .042, .008).translate(.696, .38, 0)
  ];
  mesh(phone, kit.merge(buttons), frame);
  return {root, width: 2.0, height: 2.74};
}
