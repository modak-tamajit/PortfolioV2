// Two pocket-sized fields, each with its own clock. Both live only in this page.
(() => {
  'use strict';

  const side = 9, size = side * side;
  const around = Array.from({length:size}, (_, i) => {
    const nearby = [];
    for (let y = -1; y <= 1; y++) {
      for (let x = -1; x <= 1; x++) {
        const j = i + y * side + x;
        if ((x || y) && j >= 0 && j < size && i % side + x >= 0 && i % side + x < side)
          nearby.push(j);
      }
    }
    return nearby;
  });

  function createRound(count, random = Math.random) {
    const cells = Array.from({length:size}, () => ({mine:false, open:false, flag:false, near:0}));
    const game = {
      cells, count, flags:0, remaining:size - count, phase:'ready',
      toggleFlag, reveal
    };
    const finished = () => game.phase === 'won' || game.phase === 'lost';

    // Exclude the first tile and its entire perimeter before sampling.
    function plant(first) {
      const pool = cells.map((c,i) => i).filter(i => i !== first && !around[first].includes(i));
      for (let n = 0; n < count; n++) {
        const [i] = pool.splice(Math.floor(random() * pool.length), 1);
        cells[i].mine = true;
        for (const j of around[i]) cells[j].near++;
      }
      game.phase = 'playing';
    }

    function toggleFlag(i) {
      const cell = cells[i];
      if (finished() || cell.open) return;
      if (!cell.flag && game.flags === count) return 'All flags placed. Remove one to move it.';
      cell.flag = !cell.flag;
      game.flags += cell.flag ? 1 : -1;
    }

    function reveal(i) {
      const cell = cells[i];
      if (finished()) return;
      if (cell.flag) return 'Remove this flag before digging.';
      if (game.phase === 'ready') plant(i);
      let pending = [i];
      if (cell.open) {
        if (!cell.near) return;
        const flags = around[i].filter(j => cells[j].flag).length;
        if (flags !== cell.near) return 'Match this number with nearby flags first.';
        pending = around[i].slice();
      }
      // A misflagged chord can hit a mine even when most neighbours are safe.
      while (pending.length) {
        const j = pending.pop();
        const tile = cells[j];
        if (tile.open || tile.flag) continue;
        tile.open = true;
        if (tile.mine) {
          game.phase = 'lost';
          return;
        }
        game.remaining--;
        if (tile.near === 0) pending.push(...around[j]);
      }
      if (game.remaining === 0) {
        for (const tile of cells) tile.flag = tile.mine;
        game.flags = count;
        game.phase = 'won';
      }
    }
    return game;
  }

  function makeClock(now = () => performance.now()) {
    let stored = 0, since = null;
    return {
      running(active) {
        if (active && since === null) since = now();
        if (!active && since !== null) {
          stored += now() - since;
          since = null;
        }
      },
      seconds() {
        return Math.floor((stored + (since === null ? 0 : now() - since)) / 1000);
      }
    };
  }

  // Hand-drawn, integer-grid sprites for an amber-cased field robot and its kit.
  const sprite = (path, box = '0 0 16 16') =>
    '<svg aria-hidden="true" viewBox="' + box + '" shape-rendering="crispEdges">' + path + '</svg>';
  const ink = (fill,d) => '<path fill="' + fill + '" d="' + d + '"/>';
  const flag = sprite(
    ink('#182134','M3 13h2v-2h3V1h2v10h2v2h2v2H3z') +
    ink('#b50d1f','M9 1v8H6V8H4V7H2V6H1V4h2V3h2V2h2V1z') +
    ink('#fa3924','M8 2v5H6V6H4V5H3V4h2V3h2V2z') +
    ink('#838c9c','M5 13h5v1H5z')
  );
  const shovel = sprite(
    ink('#192339','M1 10h1V9h2V8h3V7h1V6h1V5h1V4H9V2h1V1h4v1h1v4h-1v1h-2v1h-1v1h-1v1H9v3H8v1H6v1H1z') +
    ink('#ee7d18','M10 2h4v4h-2V5h1V3h-2v1h-1z') +
    ink('#a67539','M6 10h1V9h1V8h1V7h1V6h1v2h-1v1H9v1H8v1H6z') +
    ink('#c2ceda','M2 10h2V9h2v1H5v2h2v-1h1v2H6v1H2z') +
    ink('#fff','M2 10h2v1H3v2H2z')
  );
  const mine = sprite(
    ink('#171524','M7 1h2v2h2v1h1V3h1V2h1v2h-1v1h-1v1h1v1h2v2h-2v2h-1v1h1v1h1v1h-2v-1h-1v-1h-1v1H9v2H7v-2H5v-1H4v1H3v1H2v-2h1v-1h1v-1H3V9H1V7h2V5h1V4H3V3H2V2h2v1h1v1h1V3h1z') +
    ink('#49516a','M5 5h5v1h1v3h-1v2H6v-1H5z') +
    ink('#8795a8','M5 6h1V5h3v1H7v2H5z') + ink('#fff','M6 5h2v2H6z')
  );
  const mistake = sprite(ink('#d51128','M2 1l6 5 5-5 2 2-5 5 5 5-2 2-5-5-6 5-1-2 5-5-5-5z'));
  const faces = {
    ready:'M8 9h2v3H8zM14 9h2v3h-2zM10 12h4v1h-4z',
    playing:'M8 9h3v3H8zM14 9h3v3h-3z',
    lost:'M7 9h1v1h1V9h1v1H9v1h1v1H9v-1H8v1H7v-1h1v-1H7zM14 9h1v1h1V9h1v1h-1v1h1v1h-1v-1h-1v1h-1v-1h1v-1h-1zM11 12h2v1h-2z',
    won:'M7 10h1V9h1v1h1v2H9v-1H8v1H7zM14 10h1V9h1v1h1v2h-1v-1h-1v1h-1zM11 12h2v1h-2z'
  };
  function robot(phase) {
    return sprite(
      ink('#3d2d25','M11 2h2v2h6v1h2v2h1v2h2v4h-2v2h-1v2H3v-2H2v-2H0V9h2V7h1V5h2V4h6z') +
      ink('#f59a13','M5 5h14v1h1v1h1v8h-2v1H5v-1H3V7h1V6h1zM11 0h2v2h-2z') +
      ink('#ffdb4f','M5 5h13v1H7v1H5v7H4V7h1z') + ink('#fff0b1','M6 5h6v1H6z') +
      ink('#112031','M6 7h12v1h1v5h-1v1H6v-1H5V8h1z') +
      ink(phase === 'lost' ? '#ff715c' : '#8bffdd',faces[phase]) +
      ink('#fff','M20 9h1v1h-1zM1 10h1v2H1z'), '0 0 24 18'
    );
  }

  const meter = '<span>' + '<i></i>'.repeat(7) + '</span>';
  function updateMeter(node,number,units) {
    const digits = String(Math.min(999,number)).padStart(3,'0');
    if (digits === node.dataset.value) return;
    node.dataset.value = digits;
    node.setAttribute('aria-label',number + ' ' + units);
    for (let i = 0; i < 3; i++) node.children[i].dataset.n = digits[i];
  }

  const rounds = new Map();
  let count = 10;
  function current() {
    if (!rounds.has(count)) rounds.set(count,{
      game:createRound(count), clock:makeClock(), cursor:40, flagging:false
    });
    return rounds.get(count);
  }

  function mount(host) {
    const root = document.createElement('div');
    root.className = 'mine-desk';
    const counter = (kind,label) =>
      '<div class="mine-stat"><div class="mine-digits mine-' + kind +
      '" role="img">' + meter.repeat(3) + '</div>' + label + '</div>';
    root.innerHTML =
      '<div class="mine-frame">' +
        '<div class="mine-tools">' +
          '<select aria-label="Difficulty"><option value="10">Easy · 10</option><option value="18">Hard · 18</option></select>' +
          '<button type="button" data-action="dig" aria-pressed="true">' + shovel + 'Dig</button>' +
          '<button type="button" data-action="flag" aria-pressed="false">' + flag + 'Flag</button>' +
          '<button type="button" data-action="help" aria-label="How to play" title="How to play" aria-expanded="false">?</button>' +
        '</div>' +
        '<div class="mine-panel">' + counter('left','Flags left') +
          '<button type="button" data-action="restart" aria-label="New game" title="New game"></button>' +
          counter('timer','Seconds') +
        '</div>' +
        '<div class="mine-grid" role="grid" aria-label="Minefield, nine rows and nine columns. Move with arrows, press F to flag."></div>' +
        '<section class="mine-help" hidden>' +
          '<h3>Clear the field</h3>' +
          '<p>Open every tile without a mine. Your first dig clears a safe patch.</p>' +
          '<p>A number counts mines touching that tile, even diagonally. Use Flag or right-click to mark a tile. Repeat to remove its flag.</p>' +
          '<p>When nearby flags match a number, dig that number to clear its neighbours. A misplaced flag can cost the game.</p>' +
          '<p>Arrows move. Enter or Space uses your tool. F toggles a flag. Select the robot to restart.</p>' +
          '<button type="button" data-action="back">Back to game</button>' +
        '</section>' +
        '<p class="mine-status" role="status" aria-atomic="true"></p>' +
      '</div>';
    host.replaceChildren(root);
    const get = selector => root.querySelector(selector);
    const grid = get('.mine-grid'), help = get('.mine-help'), status = get('.mine-status');
    const left = get('.mine-left'), timer = get('.mine-timer'), difficulty = get('select');
    const action = name => get('[data-action="' + name + '"]');
    const reset = action('restart'), hint = action('help');
    const buttons = [];
    for (let y = 0; y < side; y++) {
      const row = document.createElement('div');
      row.setAttribute('role','row');
      for (let x = 0; x < side; x++) {
        const wrap = document.createElement('div'), b = document.createElement('button');
        wrap.setAttribute('role','gridcell');
        b.type = 'button';
        b.dataset.tile = buttons.length;
        buttons.push(b);
        wrap.append(b);
        row.append(wrap);
      }
      grid.append(row);
    }

    let session = current(), tick;
    const showTime = () => updateMeter(timer,session.clock.seconds(),'seconds');
    function stop() {
      session.clock.running(false);
      clearInterval(tick);
      tick = undefined;
    }
    function syncTime() {
      if (session.game.phase === 'playing' && help.hidden && !document.hidden) {
        session.clock.running(true);
        if (tick === undefined) tick = setInterval(showTime,250);
      } else stop();
      showTime();
    }

    function cursor(i,focus = true) {
      buttons[session.cursor].tabIndex = -1;
      buttons[i].tabIndex = 0;
      session.cursor = i;
      if (focus) buttons[i].focus();
    }

    function paintTile(b,i) {
      const tile = session.game.cells[i];
      const lost = session.game.phase === 'lost';
      let state = 'covered', image = '';
      if (lost && tile.flag && !tile.mine) {
        state = 'wrong flag';
        image = flag + mistake;
      } else if (tile.flag) {
        state = 'flagged';
        image = flag;
      } else if (lost && tile.mine) {
        state = tile.open ? 'exploded mine' : 'mine';
        image = mine;
      } else if (tile.open) {
        state = tile.near ? 'open, ' + tile.near : 'clear';
        image = tile.near ? String(tile.near) : '';
      }
      b.tabIndex = session.cursor === i ? 0 : -1;
      if (b.dataset.state === state) return;
      b.dataset.state = state;
      b.setAttribute('aria-label','Row ' + (Math.floor(i/side)+1) + ', column ' + (i%side+1) + ', ' + state);
      b.innerHTML = image;
    }

    function draw(message) {
      const {game,flagging} = session;
      difficulty.value = String(count);
      if (reset.dataset.face !== game.phase) {
        reset.dataset.face = game.phase;
        reset.innerHTML = robot(game.phase);
      }
      action('dig').setAttribute('aria-pressed',String(!flagging));
      action('flag').setAttribute('aria-pressed',String(flagging));
      updateMeter(left,count - game.flags,'flags left');
      buttons.forEach(paintTile);
      syncTime();
      status.dataset.phase = game.phase;
      if (game.phase === 'lost') status.textContent = 'Mine hit! Select the robot to retry.';
      else if (game.phase === 'won') status.textContent = 'Field cleared in ' + session.clock.seconds() + ' s. Nice work!';
      else if (!help.hidden) status.textContent = 'Clock paused.';
      else if (message) status.textContent = message;
      else if (flagging) status.textContent = 'Tap to flag. Choose Dig to open tiles.';
      else if (game.phase === 'ready') status.textContent = 'Your first dig is safe. Robot restarts.';
      else status.textContent = game.remaining + (game.remaining === 1 ? ' safe tile' : ' safe tiles') + ' left. F or right-click flags.';
    }

    function showHelp(visible) {
      grid.hidden = visible;
      help.hidden = !visible;
      hint.setAttribute('aria-expanded',String(visible));
      draw();
    }
    function play(i,mark) {
      cursor(i,false);
      draw(mark ? session.game.toggleFlag(i) : session.game.reveal(i));
    }

    difficulty.addEventListener('change',() => {
      stop();
      count = Number(difficulty.value);
      session = current();
      showHelp(false);
    });
    reset.onclick = () => {
      stop();
      rounds.delete(count);
      session = current();
      showHelp(false);
    };
    hint.onclick = () => showHelp(help.hidden);
    action('back').onclick = () => {
      showHelp(false);
      cursor(session.cursor);
    };
    for (const name of ['dig','flag']) action(name).onclick = () => {
      session.flagging = name === 'flag';
      showHelp(false);
    };
    grid.addEventListener('click',e => {
      const b = e.target.closest('[data-tile]');
      if (b) play(Number(b.dataset.tile),session.flagging);
    });
    grid.addEventListener('contextmenu',e => {
      const b = e.target.closest('[data-tile]');
      if (b) {
        e.preventDefault();
        play(Number(b.dataset.tile),true);
      }
    });
    grid.addEventListener('keydown',e => {
      if (e.altKey || e.metaKey || e.ctrlKey) return;
      const i = Number(e.target.dataset.tile), x = i % side;
      const move = {
        ArrowLeft:x ? i-1 : i, ArrowRight:x < side-1 ? i+1 : i,
        ArrowUp:i >= side ? i-side : i, ArrowDown:i < size-side ? i+side : i,
        Home:i-x, End:i-x+side-1
      };
      if (Object.hasOwn(move,e.key)) {
        e.preventDefault();
        cursor(move[e.key]);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        if (!e.repeat) play(i,true);
      }
    });
    document.addEventListener('visibilitychange',syncTime);
    draw();
    return () => {
      stop();
      document.removeEventListener('visibilitychange',syncTime);
      root.remove();
    };
  }

  window.deskApps ||= {};
  window.deskApps.mines = Object.assign(mount,{createRound,makeClock});
})();
