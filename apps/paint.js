// An opaque, pixel-aligned 640 × 400 sheet. Keep a single drawing for this visit.
(() => {
  'use strict';
  const W = 640, H = 400, widths = [1, 5, 11, 19];
  let sheet, tool = 'brush', size = 1, front = '#000000', back = '#ffffff';
  const cursor = {x: W / 2, y: H / 2};

  // Use the same byte ordering as ImageData on any host.
  function packed(hex) {
    const bytes = new Uint8Array([...hex.slice(1).match(/../g).map(s => parseInt(s, 16)), 255]);
    return new Uint32Array(bytes.buffer)[0];
  }
  function sample(image, x, y) {
    const offset = (y * W + x) * 4;
    return '#' + Array.from(image.data.subarray(offset, offset + 3), n => n.toString(16).padStart(2, '0')).join('');
  }

  // Only allocate the image on first open. A gesture, including a shape preview,
  // consumes one undo slot. A new stroke after Undo replaces the forward branch.
  function createSheet(ctx) {
    const image = ctx.createImageData(W, H);
    const pixels = new Uint32Array(image.data.buffer);
    pixels.fill(packed('#ffffff'));
    const history = [pixels.slice()];
    let position = 0;
    return {
      image, pixels,
      get canUndo() { return position > 0; },
      get canRedo() { return position < history.length - 1; },
      restore() { pixels.set(history[position]); },
      travel(delta) {
        const next = position + delta;
        if (history[next]) position = next;
        this.restore();
      },
      commit() {
        const old = history[position];
        let i = 0;
        while (i < old.length && pixels[i] === old[i]) i++;
        if (i === old.length) return;
        history.splice(position + 1, Infinity, pixels.slice());
        if (history.length > 11) history.shift();
        position = history.length - 1;
      }
    };
  }

  function flood(pixels, x, y, ink) {
    const index = y * W + x, old = pixels[index];
    if (old === ink) return;
    const queue = new Uint32Array(pixels.length);
    let end = 0;
    function visit(i) {
      if (pixels[i] !== old) return;
      pixels[i] = ink;
      queue[end++] = i;
    }
    visit(index);
    for (let head = 0; head < end; head++) {
      const i = queue[head];
      if (i % W) visit(i - 1);
      if (i % W < W - 1) visit(i + 1);
      if (i >= W) visit(i - W);
      if (i < pixels.length - W) visit(i + W);
    }
  }

  function segment(x0, y0, x1, y1, dot) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy));
    if (!n) return dot(x0, y0);
    for (let i = 0; i <= n; i++) dot(x0 + Math.round(i * dx / n), y0 + Math.round(i * dy / n));
  }
  function tip(pixels, kind, ink, diameter) {
    const radius = (diameter - 1) / 2;
    const halfWidths = [];
    for (let y = -radius; y <= radius; y++) {
      halfWidths.push(kind === 'eraser' || kind === 'pencil'
        ? radius : Math.floor(Math.sqrt((radius + .5) ** 2 - y ** 2)));
    }
    return (x, y) => {
      for (let j = -radius; j <= radius; j++) {
        if (y + j < 0 || y + j >= H) continue;
        const row = (y + j) * W, d = halfWidths[j + radius];
        pixels.fill(ink, row + Math.max(0, x - d), row + Math.min(W, x + d + 1));
      }
    };
  }
  function spray(pixels, ink, diameter) {
    const r = 4 + diameter;
    return (x, y) => {
      for (let i = 0; i < r; i++) {
        const a = Math.random() * Math.PI * 2, d = r * Math.sqrt(Math.random());
        const px = x + Math.round(d * Math.cos(a)), py = y + Math.round(d * Math.sin(a));
        if (px >= 0 && px < W && py >= 0 && py < H) pixels[py * W + px] = ink;
      }
    };
  }
  function outline(kind, a, b, dot) {
    if (kind === 'rect') {
      segment(a.x, a.y, b.x, a.y, dot);
      segment(b.x, a.y, b.x, b.y, dot);
      segment(b.x, b.y, a.x, b.y, dot);
      segment(a.x, b.y, a.x, a.y, dot);
    } else if (kind === 'oval' && a.x !== b.x && a.y !== b.y) {
      const rx = (b.x - a.x) / 2, ry = (b.y - a.y) / 2;
      const steps = Math.ceil(2 * Math.PI * Math.max(Math.abs(rx), Math.abs(ry)));
      for (let i = 0; i < steps; i++) {
        const angle = i * Math.PI * 2 / steps;
        dot(Math.round(a.x + rx * (1 + Math.cos(angle))), Math.round(a.y + ry * (1 + Math.sin(angle))));
      }
    } else segment(a.x, a.y, b.x, b.y, dot);
  }

  // A little souvenir of the desk. The keyboard, lamp and trim take the chosen ink.
  const pc = [
    ' ..................  ....... ',
    '.##################..-------.',
    '.#++++++++++++++++#..-#####-.',
    '.#+bbbbbbbbbbbbbb+#..-.....-.',
    '.#+bbbbbbwwbbbbbb+#..-------.',
    '.#+bbbbbwwwwbbbbB+#..-#####-.',
    '.#+bbbbbbbbbbbbBB+#..-------.',
    '.#+bbbbbbbbbbBBBB+#..---xx--.',
    '.#+ggggggggBBBBBB+#..-------.',
    '.#+GGGGGGGggggggg+#..-------.',
    '.#+GGGGGGGGGGGGGG+#..--###--.',
    '.#++++++++++++++++#..--#x#--.',
    '.#####xx########x##..--###--.',
    ' .................. .-------.',
    '      .######.      .-------.',
    '    .++++++++++.     ....... ',
    ' ..................          ',
    ' .x+x+x+x+x+x+x+x+.   .xx.   ',
    '.xx+x+xxxxx+x+x+xx.   .##.   ',
    '...................    ..    '
  ];
  const stampInks = Object.fromEntries(Object.entries({
    '.':'#141828','#':'#eeeade','+':'#a39e9a','-':'#393b44',b:'#2191ee',B:'#1568cc',
    g:'#a5e743',G:'#70b11b',w:'#ffffff'
  }).map(([key, hex]) => [key, packed(hex)]));
  function stamp(pixels, x, y, ink, scale) {
    pc.forEach((line, row) => {
      const top = y + (row - 10) * scale;
      for (let i = 0; i < line.length; i++) {
        const key = line[i];
        if (key === ' ') continue;
        const left = x + (i - 14) * scale;
        if (left >= W || left + scale <= 0) continue;
        for (let dy = Math.max(0, top); dy < Math.min(H, top + scale); dy++) {
          pixels.fill(key === 'x' ? ink : stampInks[key],
            dy * W + Math.max(0, left), dy * W + Math.min(W, left + scale));
        }
      }
    });
  }
  function stroke(sheet, kind, start, ink, sizeIndex) {
    const {pixels} = sheet;
    const dab = kind === 'spray' ? spray(pixels, ink, widths[sizeIndex]) : tip(pixels, kind, ink, widths[sizeIndex]);
    let last = start;
    return point => {
      if (kind === 'stamp' || kind === 'line' || kind === 'rect' || kind === 'oval') {
        sheet.restore();
        if (kind === 'stamp') stamp(pixels, point.x, point.y, ink, sizeIndex + 1);
        else outline(kind, start, point, dab);
      } else segment(last.x, last.y, point.x, point.y, dab);
      last = point;
    };
  }

  const tools = {
    pencil:['Pencil','Draw a free-form line one pixel wide.'],
    brush:['Brush','Draws using a brush with the selected shape and size.'],
    eraser:['Eraser','Erases a portion of the picture using the background color.'],
    fill:['Fill With Color','Fills an area with the current drawing color.'],
    picker:['Pick Color','Picks a color from the picture for drawing.'],
    spray:['Airbrush','Draws using an airbrush of the selected size.'],
    line:['Line','Draws a straight line with the selected line width.'],
    rect:['Rectangle','Draws a rectangle with the selected line width.'],
    oval:['Ellipse','Draws an ellipse with the selected line width.'],
    stamp:['PC Stamp','Places a mini PC. Size changes scale.']
  };

  // Classic crisp 16×16 Windows XP Paint toolbox icons (monochrome with subtle classic accents).
  const paths = {
    pencil:`<path fill="#fff" d="M2 14l1-4 8-8 3 3-8 8z"/><path d="M2 14l1-4 8-8 3 3-8 8zM9 4l3 3"/><path fill="#000" stroke="none" d="M2 14l1-3 2 2z"/>`,
    brush:`<path fill="#c09040" stroke="#000" d="M8 8l5-6 1 1-5 6z"/><path fill="#808080" stroke="#000" d="M6 10l2-2 2 2-2 2z"/><path fill="#000" stroke="none" d="M2 14c1-3 3-3 4-4l2 2c-1 2-3 2-6 2z"/>`,
    eraser:`<path fill="#ffd6d0" stroke="#000" d="M2 10l6-6h4l2 2-6 6H4z"/><path fill="#fff" stroke="#000" d="M2 10l4-4 4 4-4 4H4z"/><path d="M10 13h4"/>`,
    fill:`<path fill="#d8e4f0" stroke="#000" d="M4 7l5-4 5 5-5 4z"/><path d="M5 6q0-4 4-4"/><path fill="#0080c0" stroke="none" d="M13 8c-1 2-1 4 0 5s2-2 0-5zM1 12l2-3 2 2-2 2z"/>`,
    picker:`<path fill="#fff" stroke="#000" d="M2 14l1-3 6-6 2 2-6 6z"/><path fill="#000" stroke="#000" d="M8 4l3 3 3-3-3-3z"/>`,
    spray:`<path fill="#c0c0c0" stroke="#000" d="M7 6h6v8H7z"/><path fill="#000" stroke="none" d="M8 9h4v2H8zM9 4h2v2H9zM2 2h1v1H2zM4 3h1v1H4zM1 5h1v1H1zM5 1h1v1H5zM3 6h1v1H3z"/>`,
    line:`<path d="M2 14L14 2"/>`,
    rect:`<rect x="2" y="4" width="12" height="8"/>`,
    oval:`<ellipse cx="8" cy="8" rx="6" ry="4.5"/>`,
    stamp:`<rect x="2" y="3" width="9" height="8" fill="#80c0ff"/><path fill="#000" stroke="none" d="M3 8h7v2H3z"/><path d="M4 13h5M12 3h3v10h-3z"/>`
  };
  const svgCursor = (body, x, y, fallback = 'crosshair') =>
    `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16">${body}</svg>`)}") ${x} ${y}, ${fallback}`;
  const staticCursors = {
    pencil:svgCursor(`<path d="M1 14l1-4L11 1l4 4-9 9z" fill="#fff" stroke="#000"/><path d="M1 14l1-3 2 2z" fill="#000"/>`, 1, 14),
    fill:svgCursor(`<path d="M6 3l6 4-4 5-6-4z" fill="#fff" stroke="#000"/><path d="M6 4q0-3 3-3" fill="none" stroke="#000"/><path d="M2 9c-1 2-1 4 0 5s2-2 0-5z" fill="#000"/>`, 2, 14),
    picker:svgCursor(`<path d="M1 14l2-4 6-6 3 3-6 6z" fill="#fff" stroke="#000"/><path d="M10 1l5 5-3 3-5-5z" fill="#000"/>`, 1, 14),
    spray:svgCursor(`<path d="M7 6h6v8H7z" fill="#fff" stroke="#000"/><path d="M9 4h2v2H9zM2 2h1v1H2zM4 4h1v1H4zM1 5h1v1H1zM5 1h1v1H5zM3 6h1v1H3z" fill="#000"/>`, 2, 3),
    line:'crosshair', rect:'crosshair', oval:'crosshair', stamp:'copy'
  };
  function cursorFor(kind, sizeIndex) {
    if (kind === 'eraser') {
      const s = Math.max(6, widths[sizeIndex]), w = s + 2, c = Math.floor(w / 2);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}"><rect x=".5" y=".5" width="${s + 1}" height="${s + 1}" fill="#fff" stroke="#000"/></svg>`;
      return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${c} ${c}, cell`;
    }
    if (kind === 'brush') {
      const d = Math.max(7, widths[sizeIndex]), w = d + 4, c = w / 2, r = d / 2;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}"><circle cx="${c}" cy="${c}" r="${r + .5}" fill="none" stroke="#fff"/><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#000"/><rect x="${c - .5}" y="${c - .5}" width="1" height="1" fill="#000"/></svg>`;
      return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${Math.floor(c)} ${Math.floor(c)}, crosshair`;
    }
    return staticCursors[kind] || 'crosshair';
  }

  const palette = [
    ['Black','000000'],['Gray','808080'],['Maroon','800000'],['Olive','808000'],
    ['Green','008000'],['Teal','008080'],['Navy','000080'],['Purple','800080'],
    ['Gold','ffbd34'],['Orange','ff6600'],['Brown','804000'],['Indigo','47449e'],
    ['White','ffffff'],['Silver','c0c0c0'],['Red','ff0000'],['Yellow','ffff00'],
    ['Lime','00ff00'],['Cyan','00ffff'],['Blue','0000ff'],['Magenta','ff00ff'],
    ['Peach','ffdca9'],['Pink','ff91b9'],['Sky blue','80c9ff'],['Violet','ad81fb']
  ];
  const glyph = id => `<svg viewBox="0 0 16 16" aria-hidden="true">${paths[id]}</svg>`;
  const choices = Object.entries(tools).map(([key,[name]]) =>
    `<button type="button" data-tool="${key}" title="${name}" aria-label="${name}">${glyph(key)}</button>`).join('');
  const sizes = widths.map((width, i) =>
    `<button type="button" data-size="${i}" title="${width} px" aria-label="${width} pixels"><i style="height:${i * 2 + 1}px"></i></button>`).join('');
  const swatches = palette.map(([label, hex]) =>
    `<button type="button" data-ink="#${hex}" aria-label="${label}" title="${label}" style="--chip:#${hex}"></button>`).join('');

  const menuBar = `<div class="pt-menubar" role="menubar">
    <div class="pt-menu-wrap"><button type="button" data-menu="file" aria-expanded="false"><span><u>F</u>ile</span></button>
      <div class="pt-drop" data-menu-panel="file" hidden>
        <button type="button" data-command="clear"><span>New</span><span>Ctrl+N</span></button><hr>
        <button type="button" data-command="save"><span>Save As PNG...</span><span>Ctrl+S</span></button>
      </div>
    </div>
    <div class="pt-menu-wrap"><button type="button" data-menu="edit" aria-expanded="false"><span><u>E</u>dit</span></button>
      <div class="pt-drop" data-menu-panel="edit" hidden>
        <button type="button" data-command="undo"><span>Undo</span><span>Ctrl+Z</span></button>
        <button type="button" data-command="redo"><span>Redo</span><span>Ctrl+Y</span></button>
      </div>
    </div>
    <div class="pt-menu-wrap"><button type="button" data-menu="view" aria-expanded="false"><span><u>V</u>iew</span></button>
      <div class="pt-drop" data-menu-panel="view" hidden>
        <button type="button" data-toggle="tools" aria-pressed="true"><span>Tool Box</span></button>
        <button type="button" data-toggle="colors" aria-pressed="true"><span>Color Box</span></button>
        <button type="button" data-toggle="status" aria-pressed="true"><span>Status Bar</span></button>
      </div>
    </div>
    <div class="pt-menu-wrap"><button type="button" data-menu="image" aria-expanded="false"><span><u>I</u>mage</span></button>
      <div class="pt-drop" data-menu-panel="image" hidden>
        <button type="button" data-command="clear"><span>Clear Image</span></button>
      </div>
    </div>
    <div class="pt-menu-wrap"><button type="button" data-menu="colors" aria-expanded="false"><span><u>C</u>olors</span></button>
      <div class="pt-drop" data-menu-panel="colors" hidden>
        <button type="button" data-action="mix"><span>Edit Colors...</span></button>
      </div>
    </div>
    <div class="pt-menu-wrap"><button type="button" data-menu="help" aria-expanded="false"><span><u>H</u>elp</span></button>
      <div class="pt-drop" data-menu-panel="help" hidden>
        <button type="button" data-action="help"><span>Help Topics</span></button>
      </div>
    </div>
  </div>`;

  function markup() {
    return `<div class="xp-paint">${menuBar}
      <div class="pt-work">
        <div class="pt-tools">
          <div role="group" aria-label="Painting tools">${choices}</div>
          <div role="group" aria-label="Stroke width">${sizes}</div>
        </div>
        <div class="pt-viewport">
          <div class="pt-mat">
            <div class="pt-paper">
              <canvas width="${W}" height="${H}" tabindex="0" role="application" aria-label="Drawing canvas" aria-describedby="pt-instructions"></canvas>
              <span class="pt-cursor" hidden></span><span class="pt-handle-b" aria-hidden="true"></span>
            </div>
          </div>
          <div class="pt-scroll-v" aria-hidden="true"><i>▲</i><i>▼</i></div>
          <div class="pt-scroll-h" aria-hidden="true"><i>◀</i><i>▶</i></div>
          <div class="pt-scroll-corner" aria-hidden="true"></div>
        </div>
      </div>
      <div class="pt-colors">
        <button type="button" class="pt-swap" aria-label="Swap colors" title="Swap colors"></button>
        <div class="pt-inks" role="group" aria-label="Palette">${swatches}</div>
        <label class="pt-mix" title="Edit Colors"><input type="color" aria-label="Custom color"></label>
      </div>
      <div class="pt-status">
        <span role="status"></span><span class="pt-xy"></span><span class="pt-dim">${W} × ${H} px</span>
      </div>
      <span id="pt-instructions" hidden>Use arrow keys to move, or Shift and arrows to move ten pixels. Space starts or finishes a stroke. Use Control and Z to undo. Right-click to use the second color.</span>
    </div>`;
  }

  window.deskApps ||= {};
  window.deskApps.paint = host => {
    host.innerHTML = markup();
    const root = host.querySelector('.xp-paint');
    const find = selector => root.querySelector(selector);
    const canvas = find('canvas'), ctx = canvas.getContext('2d');
    if (!ctx) {
      root.textContent = 'This browser cannot open the drawing canvas. Try a browser with 2D canvas support.';
      return () => root.remove();
    }
    sheet ||= createSheet(ctx);
    const custom = find('input'), swap = find('.pt-swap');
    const status = find('[role=status]'), xy = find('.pt-xy'), mark = find('.pt-cursor');
    const undo = find('[data-command=undo]'), redo = find('[data-command=redo]');
    const sets = [...root.querySelectorAll('[role=group]')];
    const menus = [...root.querySelectorAll('[data-menu]')];
    const panels = [...root.querySelectorAll('[data-menu-panel]')];
    let drag = null, pointer = null, lastTool = 'brush', openMenu = '';

    function closeMenus() {
      openMenu = '';
      for (const m of menus) m.setAttribute('aria-expanded', 'false');
      for (const p of panels) p.hidden = true;
    }
    function toggleMenu(name) {
      const next = openMenu === name ? '' : name;
      closeMenus();
      if (!next) return;
      openMenu = next;
      const m = menus.find(b => b.dataset.menu === next);
      const p = panels.find(el => el.dataset.menuPanel === next);
      if (m) m.setAttribute('aria-expanded', 'true');
      if (p) p.hidden = false;
    }
    function paint() {
      ctx.putImageData(sheet.image, 0, 0);
    }
    function hint(message = tools[tool][1]) {
      status.textContent = message;
    }
    function sync() {
      undo.disabled = !sheet.canUndo;
      redo.disabled = !sheet.canRedo;
      swap.style.setProperty('--front', front);
      swap.style.setProperty('--back', back);
      swap.title = `Swap colors (${front} / ${back})`;
      custom.value = front;
      canvas.style.cursor = cursorFor(tool, size);
      for (const group of sets) {
        for (const button of group.children) {
          const data = button.dataset;
          const active = data.tool === tool || Number(data.size) === size || data.ink === front;
          button.setAttribute('aria-pressed', active);
          button.tabIndex = active ? 0 : -1;
          if (data.size !== undefined) {
            const label = tool === 'stamp' ? `Scale ${Number(data.size) + 1}×` : `${widths[data.size]} px`;
            button.title = label;
            button.setAttribute('aria-label', label);
          }
        }
        if (!group.querySelector('[aria-pressed=true]')) group.firstElementChild.tabIndex = 0;
      }
      hint();
    }
    function command(action) {
      closeMenus();
      if (drag) finish();
      switch (action) {
        case 'save': {
          try {
            function download(href) {
              const link = document.createElement('a');
              link.download = 'My-first-PC.png';
              link.href = href;
              link.hidden = true;
              root.append(link);
              link.click();
              link.remove();
            }
            canvas.toBlob(blob => {
              if (!blob) return hint('PNG export unavailable here.');
              const url = URL.createObjectURL(blob);
              try { download(url); }
              finally { setTimeout(() => URL.revokeObjectURL(url), 30000); }
            },'image/png');
          } catch {
            hint('PNG export unavailable here.');
          }
          return;
        }
        case 'undo': sheet.travel(-1); break;
        case 'redo': sheet.travel(1); break;
        case 'clear':
          sheet.pixels.fill(packed('#ffffff'));
          sheet.commit();
          break;
        default: return;
      }
      paint();
      sync();
      if (action === 'clear' && sheet.canUndo) hint('Cleared. Undo restores your drawing.');
    }
    function selectColor(hex, secondary = false) {
      if (secondary) back = hex;
      else front = hex;
      sync();
      hint(`${secondary ? 'Background' : 'Foreground'} color ${hex.toUpperCase()}`);
    }
    function begin(secondary) {
      if (tool === 'picker') {
        tool = lastTool;
        selectColor(sample(sheet.image, cursor.x, cursor.y), secondary);
        return;
      }
      const ink = packed(secondary !== (tool === 'eraser') ? back : front);
      if (tool === 'fill') {
        flood(sheet.pixels, cursor.x, cursor.y, ink);
        sheet.commit();
        sync();
      } else {
        drag = stroke(sheet, tool, {...cursor}, ink, size);
        drag({...cursor});
      }
      paint();
    }
    function finish(cancel = false) {
      if (drag) {
        if (cancel) sheet.restore();
        else sheet.commit();
        drag = null;
        paint();
        sync();
      }
      pointer = null;
    }
    function move(x, y, keyboard = false) {
      cursor.x = Math.max(0, Math.min(W - 1, Math.floor(x)));
      cursor.y = Math.max(0, Math.min(H - 1, Math.floor(y)));
      xy.textContent = `${cursor.x}, ${cursor.y}`;
      mark.hidden = !keyboard;
      if (keyboard) {
        mark.style.left = (cursor.x + .5) / W * 100 + '%';
        mark.style.top = (cursor.y + .5) / H * 100 + '%';
        hint(drag ? 'Space to finish.' : 'Arrows move · Space paints.');
      }
      if (drag) {
        drag({...cursor});
        paint();
      }
    }
    function locate(e) {
      const r = canvas.getBoundingClientRect();
      move((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height);
    }

    for (const group of sets) {
      group.onkeydown = e => {
        const items = [...group.children];
        const columns = getComputedStyle(group).gridTemplateColumns.split(' ').length;
        const step = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-columns, ArrowDown:columns}[e.key];
        if (!step) return;
        e.preventDefault();
        const index = (items.indexOf(e.target) + step + items.length) % items.length;
        items[index].focus();
      };
    }
    root.onclick = e => {
      const button = e.target.closest('button');
      if (!button) return closeMenus();
      const data = button.dataset;
      if (data.menu) return toggleMenu(data.menu);
      if (data.toggle) {
        const el = data.toggle === 'tools' ? find('.pt-work') : find('.pt-' + data.toggle);
        const on = button.getAttribute('aria-pressed') !== 'true';
        button.setAttribute('aria-pressed', String(on));
        if (data.toggle === 'tools') el.toggleAttribute('data-no-tools', !on);
        else el.hidden = !on;
        return closeMenus();
      }
      if (data.action === 'mix') { closeMenus(); return custom.click?.(); }
      if (data.action === 'help') {
        closeMenus();
        return hint('Arrows move · Space draws · Right-click uses background color · Ctrl+Z undo.');
      }
      closeMenus();
      if (drag) finish();
      if (data.command) return command(data.command);
      if (data.ink) return selectColor(data.ink);
      if (data.tool) {
        if (tool !== 'picker') lastTool = tool;
        tool = data.tool;
      }
      if (data.size !== undefined) size = Number(data.size);
      if (button === swap) [front, back] = [back, front];
      sync();
    };
    custom.oninput = () => selectColor(custom.value);
    root.oncontextmenu = e => {
      const chip = e.target.closest('[data-ink]');
      if (chip || e.target === canvas) e.preventDefault();
      if (chip) selectColor(chip.dataset.ink, true);
    };
    canvas.onpointerdown = e => {
      if (!e.isPrimary || pointer !== null || (e.button !== 0 && e.button !== 2)) return;
      closeMenus();
      e.preventDefault();
      if (drag) finish();
      canvas.focus({preventScroll:true});
      locate(e);
      hint();
      begin(e.button === 2);
      if (drag) {
        pointer = e.pointerId;
        canvas.setPointerCapture(pointer);
      }
    };
    canvas.onpointermove = e => {
      if (pointer === e.pointerId || (!drag && e.isPrimary && e.pointerType === 'mouse')) locate(e);
    };
    canvas.onpointerup = e => {
      if (pointer !== e.pointerId) return;
      locate(e);
      finish();
    };
    canvas.onpointercancel = e => { if (pointer === e.pointerId) finish(true); };
    canvas.onlostpointercapture = e => { if (pointer === e.pointerId) finish(); };
    canvas.onfocus = () => move(cursor.x, cursor.y, true);
    canvas.onblur = () => {
      if (drag) finish();
      mark.hidden = true;
      hint();
    };
    root.onkeydown = e => {
      if (e.altKey) return;
      if (e.key === 'Escape' && openMenu) { e.preventDefault(); e.stopPropagation(); return closeMenus(); }
      if (e.ctrlKey || e.metaKey) {
        const shortcut = {z:e.shiftKey ? 'redo' : 'undo', y:'redo', s:'save', n:'clear'}[e.key.toLowerCase()];
        if (shortcut) {
          e.preventDefault();
          command(shortcut);
        }
        return;
      }
      if (e.target !== canvas || pointer !== null) return;
      const step = e.shiftKey ? 10 : 1;
      const dir = {ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0]}[e.key];
      if (dir) {
        e.preventDefault();
        move(cursor.x + dir[0] * step, cursor.y + dir[1] * step, true);
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (e.repeat) return;
        if (drag) finish();
        else begin(false);
        move(cursor.x, cursor.y, true);
      } else if (e.key === 'Escape' && drag) {
        e.preventDefault();
        e.stopPropagation();
        finish(true);
      }
    };
    sync();
    paint();
    hint('For Help, click Help Topics on the Help Menu.');
    return () => {
      if (drag) finish();
      root.remove();
    };
  };
})();
