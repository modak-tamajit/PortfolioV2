/* Interactive models use illustrative data only. No project code or server is loaded. */
(() => {
  "use strict";

  const mounted = new WeakMap();

  function frame(container, subject, body) {
    const panel = document.createElement("div");
    panel.className = "cd-shell";
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-label", subject + " simulation");
    panel.innerHTML = `
      <div class="cd-header">
        <span class="cd-kind">Simulation</span>
        <strong>${subject}</strong>
        <button class="cd-reset" type="button">Reset</button>
      </div>
      ${body}
      <div class="cd-note" role="status" aria-atomic="true">
        <strong></strong> <span></span>
      </div>`;
    container.replaceChildren(panel);
    const find = selector => panel.querySelector(selector);
    const note = (title, detail) => {
      find(".cd-note strong").textContent = title;
      find(".cd-note span").textContent = detail;
    };
    return { panel, find, note };
  }

  // The 16 units omit alignment and header overhead. Traverse free blocks in list
  // order, but use physical neighbours to merge free space.
  function forge(container) {
    const { find, note } = frame(container, "First fit", `
      <div class="cd-console">
        <div class="cd-pair cd-meta"><span>Guided example</span><span>16 MiB → 16 units</span></div>
        <div class="cd-command"><code></code><span></span></div>
      </div>
      <div class="cd-diagram">
        <div class="cd-pair cd-meta"><span>Physical order</span><span class="cd-total"></span></div>
        <div class="cd-heap" role="group" aria-label="Memory in physical order"></div>
        <div class="cd-free" role="group" aria-label="Free list in search order"></div>
        <div class="cd-pair cd-meta"><span>Free list</span><span class="cd-search"></span></div>
      </div>
      <div class="cd-actions">
        <button class="cd-fill" type="button" data-size="8">Allocate 8</button>
        <button type="button" data-size="4">Allocate 4</button>
        <span class="cd-tip">Select a filled block to free it.</span>
      </div>`);
    const heap = find(".cd-heap");
    let blocks, freeList;

    function terminal(call, result) {
      find(".cd-command code").textContent = call;
      find(".cd-command span").textContent = result;
    }
    function render() {
      const free = freeList.reduce((total, block) => total + block.size, 0);
      const largest = Math.max(0, ...freeList.map(block => block.size));
      find(".cd-total").textContent = `${free} free · largest gap ${largest}`;
      const alignment = [];
      let offset = 0;
      const cells = blocks.map(block => {
        block.offset = offset;
        offset += block.size;
        const cell = document.createElement(block.id ? "button" : "span");
        const marker = document.createElement("span");
        alignment.push(marker);
        cell.style.flexGrow = marker.style.flexGrow = block.size;
        const units = block.size + " units";
        if (block.id) {
          cell.type = "button";
          cell.textContent = "Free " + block.id;
          cell.setAttribute("aria-label", `Free ${block.id}, ${units} at offset ${block.offset}`);
          cell.onclick = () => {
            const focused = cell.matches(":focus-visible");
            release(block);
            if (focused) find(".cd-fill").focus({ preventScroll: true });
          };
        } else {
          cell.textContent = "Free";
          marker.textContent = "#" + (freeList.indexOf(block) + 1);
          marker.className = "cd-gap";
          marker.setAttribute("aria-label", `Visit ${freeList.indexOf(block) + 1}, offset ${block.offset}, ${units}`);
        }
        const size = document.createElement("small");
        size.textContent = units;
        cell.append(size);
        return cell;
      });
      heap.replaceChildren(...cells);
      find(".cd-free").replaceChildren(...alignment);
      const order = freeList.map(b => b.offset).join(" → ");
      find(".cd-search").textContent = order ? "Search offsets " + order : "Empty";
    }

    function allocate(amount) {
      const call = `forge_malloc(${amount})`;
      const selected = freeList.find(block => block.size >= amount);
      if (!selected) {
        terminal(call, "NULL · no single gap fits");
        const total = freeList.reduce((n, block) => n + block.size, 0);
        const bridge = blocks.find((b, i) => b.id && i > 0 && i + 1 < blocks.length &&
          !blocks[i - 1].id && !blocks[i + 1].id);
        note(total >= amount ? "Space is fragmented." : "Too little space.",
          bridge ? `Free ${bridge.id} to join the gaps, then try again.` :
            `Release a block to make room for ${amount} units.`);
        return;
      }
      const rank = freeList.indexOf(selected) + 1;
      freeList.splice(rank - 1, 1);
      const remaining = selected.size - amount;
      if (remaining) {
        const remainder = { size: remaining };
        blocks.splice(blocks.indexOf(selected) + 1, 0, remainder);
        freeList.unshift(remainder);
      }
      selected.id = [..."ABCD"].find(id => !blocks.some(b => b.id === id));
      selected.size = amount;
      render();
      terminal(call, `${selected.id} · offset ${selected.offset}`);
      note(`Allocated ${selected.id}.`, remaining ?
        `Split gap #${rank} and kept ${remaining} units free.` :
        `Gap #${rank} held exactly ${amount} units.`);
    }

    function release(block) {
      const i = blocks.indexOf(block);
      const left = blocks[i - 1], right = blocks[i + 1];
      const start = left && !left.id ? i - 1 : i;
      const end = right && !right.id ? i + 1 : i;
      const region = blocks.slice(start, end + 1);
      const gap = { size: region.reduce((n, item) => n + item.size, 0) };
      blocks.splice(start, region.length, gap);
      freeList = [gap, ...freeList.filter(item => !region.includes(item))];
      render();
      terminal(`forge_free(${block.id})`, `gap of ${gap.size} at offset ${gap.offset}`);
      note(`Released ${block.id}.`, region.length > 1 ?
        `Adjacent gaps merged into ${gap.size} units. Try allocating ${gap.size >= 8 ? 8 : 4}.` :
        `${gap.size} units are available. Neighbours in use stay separate.`);
    }

    function reset() {
      blocks = [{size:4}, {size:4,id:"A"}, {size:4}, {size:4,id:"B"}];
      freeList = [blocks[0], blocks[2]];
      render();
      terminal("forge_malloc(8)", "Ready to run");
      note("Eight units are free.", "Try allocating 8, then free A and try again.");
    }
    for (const size of [4, 8]) find(`[data-size="${size}"]`).onclick = () => allocate(size);
    find(".cd-reset").onclick = reset;
    reset();
  }

  function cameraFrame(category) {
    // Clean technical proximity viewport: bounding box occupies 6%, 14% or 30% of 320 × 160.
    const [w, h, area, est] = {
      ahead:  [48, 64,  '6%',  '~4.8 m'],
      nearby: [72, 100, '14%', '~2.4 m'],
      close:  [108,142, '30%', '~1.1 m']
    }[category];
    const x = 160 - w / 2, y = 80 - h / 2;
    const grid = Array.from({length: 9}, (_, i) => `<line x1="${i * 40}" y1="0" x2="${i * 40}" y2="160"/>`).join('')
      + Array.from({length: 5}, (_, i) => `<line x1="0" y1="${i * 40}" x2="320" y2="${i * 40}"/>`).join('');
    return `<svg aria-hidden="true" viewBox="0 0 320 160" class="cd-view">
      <rect width="320" height="160" fill="#0c1219"/>
      <g stroke="#1c2a38" stroke-width="1">${grid}</g>
      <g transform="translate(${x} ${y})">
        <rect width="${w}" height="${h}" fill="#77e6ff12" stroke="#77e6ff66" stroke-width="1"/>
        <path stroke="#8ae6ff" stroke-width="2.4" fill="none" d="M0 10V0h10m${w - 20} 0h10v10M0 ${h - 10}v10h10m${w - 20} 0h10v-10"/>
        <rect x="0" y="${y > 16 ? -15 : 2}" width="62" height="13" rx="2" fill="#0b1824e8" stroke="#77e6ff55" stroke-width=".8"/>
        <text x="5" y="${y > 16 ? -6 : 11}" font-family="ui-monospace,Consolas,monospace" font-size="7.5" fill="#bceeff">AREA ${area}</text>
      </g>
      <text x="10" y="14" font-family="ui-monospace,Consolas,monospace" font-size="7.5" fill="#708599">BOX ${w}×${h}px</text>
      <text x="310" y="14" font-family="ui-monospace,Consolas,monospace" font-size="7.5" fill="#8ae6ff" text-anchor="end">EST ${est}</text>
      <text x="310" y="152" font-family="ui-monospace,Consolas,monospace" font-size="7" fill="#5b6f82" text-anchor="end">320×160 MODEL</text>
    </svg>`;
  }

  function echo(container) {
    const { find, note } = frame(container, "Repeat cues", `
      <div class="cd-pair cd-meta"><span>CameraX → Local detector</span><span>Illustrated frames</span></div>
      <div class="cd-frames">
        <div>${cameraFrame("ahead")}<div class="cd-pair"><span>Person ahead</span><span class="cd-meta">0.0 s</span></div></div>
        <div><div class="cd-second"></div><div class="cd-pair"><span class="cd-category"></span><span class="cd-meta cd-stamp"></span></div></div>
      </div>
      <div class="cd-controls">
        <label class="cd-text"><span>Next detection</span>
          <select aria-label="Next detection of the same person">
            <option value="close">Very close</option>
            <option value="nearby">Nearby</option>
            <option value="ahead">Still ahead</option>
          </select>
        </label>
        <label class="cd-slider">
          <span class="cd-pair">Time since first cue <b></b></span>
          <input type="range" min="0" max="11" step="0.5" value="1" aria-label="Seconds since first cue">
        </label>
      </div>
      <div class="cd-cues">
        <div><span class="cd-meta">Filter output</span><strong class="cd-filter"></strong></div>
        <span aria-hidden="true" class="cd-wave">${[6,14,25,9,20,29,12,20,8,16,24,10,32,19,5].map(h =>
          `<i style="height:${h}px"></i>`).join("")}</span>
        <div><span class="cd-meta">Test expectation</span><strong class="cd-test"></strong></div>
      </div>
      <div class="cd-actions">
        <button type="button" class="cd-sound">Play cue tones</button>
        <span class="cd-tip cd-transcript"></span>
      </div>
      <span class="cd-audio-status cd-meta" role="status" hidden></span>`);
    const time = find("input"), next = find("select"), sound = find(".cd-sound");
    const feedback = find(".cd-audio-status");
    let announced, audio, previous;
    function stop() {
      if (audio && audio.state !== "closed") audio.close().catch(() => {});
      audio = null;
    }
    function evaluate() {
      stop();
      feedback.hidden = true;
      const category = {ahead:"ahead",nearby:"nearby",close:"very close"}[next.value];
      const elapsed = +time.value;
      const changed = next.value !== "ahead";
      announced = elapsed >= 3 && (changed || elapsed > 10);
      if (next.value !== previous) find(".cd-second").innerHTML = cameraFrame(next.value);
      previous = next.value;
      find(".cd-category").textContent = "Person " + category;
      find(".cd-stamp").textContent = elapsed.toFixed(1) + " s";
      find(".cd-filter").textContent = announced ? "Send cue" : "Stay quiet";
      find(".cd-test").textContent = changed ? "Cue on change" : elapsed < 3 ? "Stay quiet" : "Not specified";
      find(".cd-transcript").textContent = announced
        ? `Two tones. First “Person ahead”, then “Person ${category}”. Timing compressed.`
        : "One tone for “Person ahead”. No second cue.";
      find(".cd-wave").classList.toggle("cd-quiet", !announced);
      find(".cd-slider b").textContent = elapsed.toFixed(1) + " s";
      time.setAttribute("aria-valuetext", elapsed + (elapsed === 1 ? " second" : " seconds"));
      if (elapsed < 3) {
        note("Quiet for 3 seconds.", changed ?
          "The test expects an immediate cue when proximity changes. Slide to 3 s to hear when the filter allows it." :
          "This label was just announced. Move past 10 s to treat it as new.");
      } else if (changed) {
        note("Announce again.", "The proximity label changed and the three-second wait is over.");
      } else if (announced) {
        note("Announce again.", "After more than 10 seconds, the same label counts as new.");
      } else {
        note("Still quiet.", "The proximity label is unchanged. Try moving past 10 seconds.");
      }
    }
    // An explicitly requested local earcon, with a transcript, stands in for speech.
    sound.onclick = async () => {
      stop();
      const Context = window.AudioContext || window.webkitAudioContext;
      let context;
      try {
        context = audio = new Context();
        await context.resume();
        if (context !== audio) return;
        const tones = announced ? [440,660] : [440];
        tones.forEach((frequency, i) => {
          const tone = context.createOscillator(), gain = context.createGain();
          const start = context.currentTime + i * .36;
          tone.frequency.value = frequency;
          gain.gain.setValueAtTime(0, start);
          gain.gain.linearRampToValueAtTime(.09, start + .025);
          gain.gain.exponentialRampToValueAtTime(.0001, start + .22);
          tone.connect(gain).connect(context.destination);
          if (i === tones.length - 1) tone.onended = () => { if (audio === context) stop(); };
          tone.start(start);
          tone.stop(start + .23);
        });
      } catch {
        if (context && context !== audio) return;
        stop();
        feedback.hidden = false;
        feedback.textContent = "Audio unavailable. Read the transcript beside the button.";
      }
    };
    time.oninput = next.onchange = evaluate;
    find(".cd-reset").onclick = () => { time.value = "1"; next.value = "close"; evaluate(); };
    find(".cd-reset").onclick();
    return stop;
  }

  function nexux(container) {
    // Interactive 3-round detective investigation + SQLite packet recovery simulation.
    const rounds = [
      {
        title: "Vanished commit",
        clues: [
          "14:04 · Team submits answer ‘Kalyani’ — server writes SQLite WAL frame #12",
          "14:05 · Client socket drops before HTTP 200 arrives; .db checkpoint pending"
        ],
        prompt: "Where does the team’s submitted clue live before checkpoint?",
        choices: ["Client browser memory", "SQLite -wal journal", "Dropped on timeout"],
        answer: 1
      },
      {
        title: "Duplicate clock",
        clues: [
          "14:10 · First POST /start inserts SQLite row #409 (deadline 14:35:00)",
          "14:12 · Missed ACK triggers client retry sending a second POST /start"
        ],
        prompt: "Which deadline does Express return so every team stays synced?",
        choices: ["Existing 14:10 deadline", "Fresh 14:12 deadline", "Reset both clocks"],
        answer: 0
      },
      {
        title: "Organiser pause",
        clues: [
          "14:20 · Round deadline is 14:55:00; organiser pauses 40 s for room audio",
          "14:21 · Client local clock drifted +3 min ahead while disconnected"
        ],
        prompt: "What is the authoritative round deadline on reconnect?",
        choices: ["Client clock (+3 min)", "14:55:00 (no pause)", "14:55:40 (+40 s pause)"],
        answer: 2
      }
    ];
    const { find, note } = frame(container, "Case board & recovery", `
      <div class="cd-pair cd-meta"><span>Detective dispatch · 3 rounds</span><span class="cd-progress"></span></div>
      <div class="cd-rounds" role="group" aria-label="Select detective investigation round">
        ${rounds.map((r, i) => `<button type="button" data-round="${i}">Round 0${i + 1}<small>${r.title}</small></button>`).join("")}
      </div>
      <div class="cd-clues" aria-live="polite">
        <ul class="cd-clue-list"></ul>
        <strong class="cd-question"></strong>
        <div class="cd-choices" role="group" aria-label="Select deduction">
          ${[0, 1, 2].map(i => `<button type="button" data-choice="${i}"></button>`).join("")}
        </div>
      </div>
      <div class="cd-stored">
        <div><span>SQLite rows</span><strong class="cd-count"></strong></div>
        <div><span>Client view</span><strong class="cd-player"></strong></div>
        <div><span>Server status</span><strong class="cd-server"></strong></div>
      </div>
      <div class="cd-actions">
        <button type="button" class="cd-fill">Submit clue</button>
        <label class="cd-dated cd-drop"><input type="checkbox" aria-label="Simulate dropped reply"> Drop next reply</label>
      </div>
      <details class="cd-trace"><summary>SSE &amp; SQLite log</summary><ol></ol></details>`);
    const roundBtns = rounds.map((_, i) => find(`[data-round="${i}"]`));
    const choiceBtns = [0, 1, 2].map(i => find(`[data-choice="${i}"]`));
    const submit = find(".cd-fill"), dropBox = find(".cd-drop input");
    const clueList = find(".cd-clue-list"), question = find(".cd-question");
    const countEl = find(".cd-count"), playerEl = find(".cd-player"), serverEl = find(".cd-server");
    const progressEl = find(".cd-progress");
    let current = 0, picked = 0, writes = 0, solved = [false, false, false], lost = false, events = [];

    function logEvent(text) {
      events.push(text);
      if (events.length > 10) events.shift();
      find(".cd-trace ol").replaceChildren(...events.map(t => {
        const li = document.createElement("li");
        li.textContent = t;
        return li;
      }));
    }

    function render() {
      const r = rounds[current];
      const totalSolved = solved.filter(Boolean).length;
      progressEl.textContent = `${totalSolved} / 3 solved`;
      roundBtns.forEach((b, i) => {
        b.setAttribute("aria-pressed", String(i === current));
        b.querySelector("small").textContent = solved[i] ? "Solved ✓" : r.title && rounds[i].title;
      });
      clueList.innerHTML = r.clues.map(c => `<li>${c}</li>`).join("");
      question.textContent = r.prompt;
      choiceBtns.forEach((b, i) => {
        b.textContent = r.choices[i];
        b.setAttribute("aria-pressed", String(i === picked));
        b.disabled = lost || solved[current];
      });
      countEl.textContent = `${writes} ${writes === 1 ? "commit" : "commits"}`;
      playerEl.textContent = lost ? "Offline" : solved[current] ? "Synced" : "Ready";
      serverEl.textContent = lost ? "Row saved" : totalSolved === 3 ? "Case closed" : "Listening";
      submit.disabled = solved[current] && !lost;
      submit.textContent = lost ? "Recover from SQLite" : solved[current] ? "Solved ✓" : "Submit clue";
      dropBox.disabled = lost || solved[current];
    }

    function selectRound(i) {
      if (lost) return;
      current = i;
      picked = 0;
      render();
      note(`Round 0${i + 1}: ${rounds[i].title}.`, "Review the clues, choose your answer, or toggle ‘Drop next reply’ to test SQLite recovery.");
    }

    choiceBtns.forEach((b, i) => b.onclick = () => {
      picked = i;
      render();
    });

    roundBtns.forEach((b, i) => b.onclick = () => selectRound(i));
    dropBox.onchange = () => {
      if (dropBox.checked) note("Packet drop armed.", "Next submit commits to SQLite while dropping the HTTP reply.");
    };

    submit.onclick = () => {
      if (lost) {
        lost = false;
        logEvent(`Round 0${current + 1} recovered from SQLite without duplicate POST.`);
        render();
        note("Recovered.", "The client fetched the saved SQLite row on reconnect—no lost clue and no duplicate commit.");
        return;
      }
      const r = rounds[current];
      if (picked !== r.answer) {
        logEvent(`Round 0${current + 1} guess rejected locally (evidence mismatch).`);
        note("Check the logs again.", "Compare the timestamps and SQLite behavior in both clues before submitting.");
        return;
      }
      writes += 1;
      solved[current] = true;
      if (dropBox.checked) {
        lost = true;
        dropBox.checked = false;
        logEvent(`SQLite committed Round 0${current + 1} (#${writes}); HTTP reply dropped before client ACK.`);
        render();
        note("Reply lost!", "Server saved the solve to SQLite, but the client timed out. Click ‘Recover from SQLite’ to resync.");
        return;
      }
      logEvent(`Round 0${current + 1} committed (#${writes}) & pushed to Organiser SSE.`);
      render();
      const allDone = solved.every(Boolean);
      note(allDone ? "All 3 rounds solved." : `Round 0${current + 1} synced.`,
        allDone ? "Every deduction committed once and survived packet loss simulation." : "Pick the next round above to inspect its clue logs.");
    };

    find(".cd-reset").onclick = () => {
      current = 0; picked = 0; writes = 0; solved = [false, false, false]; lost = false; events = [];
      dropBox.checked = false;
      find(".cd-trace").open = false;
      logEvent("New N.E.X.U.X case started. Inspect Round 01 clues.");
      render();
      note("Inspect the dispatch.", "Solve a round or toggle ‘Drop next reply’ before submitting to see SQLite keep state.");
    };

    find(".cd-reset").onclick();
    return () => {};
  }

  function extracta(container) {
    const { find, note } = frame(container, "Task rules", `
      <div class="cd-pair cd-meta"><span>Fictional assignment</span>
        <button type="button" class="cd-align" aria-pressed="false">Align layers</button>
      </div>
      <div class="cd-layers">
        <div class="cd-sheet">
          <div class="cd-meta">01 · Vision OCR</div>
          <strong class="cd-sample"></strong>
          <span class="cd-ocr"></span>
        </div>
        <div class="cd-sheet">
          <div class="cd-meta">02 · Classification</div>
          <strong class="cd-tag"></strong>
          <span class="cd-class"></span>
        </div>
        <div class="cd-sheet">
          <div class="cd-meta">03 · Task decision</div>
          <strong class="cd-decision"></strong>
          <span class="cd-outcome"></span>
        </div>
      </div>
      <div class="cd-controls cd-edit">
        <label class="cd-text"><span>Recognised text</span>
          <input type="text" maxlength="90" autocomplete="off" spellcheck="false" placeholder="Try “Submit lab report”">
        </label>
        <label class="cd-text"><span>Category</span><select aria-label="Screenshot category">
          <option>Assignments</option><option>Deadlines</option><option>Study Notes</option><option>General</option>
        </select></label>
        <label class="cd-dated"><input type="checkbox"> Date detected</label>
      </div>
      <div class="cd-controls cd-scores">
        <label class="cd-slider">
          <span class="cd-pair">Combined confidence <b></b></span>
          <input type="range" min="10" max="100" step="1" value="75" aria-label="Combined confidence score">
        </label>
        <div class="cd-presets" role="group" aria-label="Compare confidence scores">
          ${[71,75,78].map(n=>`<button type="button" data-score="${n}">0.${n}</button>`).join("")}
        </div>
      </div>`);
    const text = find('[type="text"]'), category = find("select");
    const score = find('[type="range"]'), dated = find('[type="checkbox"]');
    const align = find(".cd-align");
    const presets = [71,75,78].map(value => ({value, button: find(`[data-score="${value}"]`)}));
    let aligned;
    function arrange(on) {
      aligned = on;
      align.setAttribute("aria-pressed",String(on));
      align.textContent = on ? "Spread layers" : "Align layers";
      find(".cd-layers").classList.toggle("cd-aligned", on);
    }
    function evaluate() {
      // Choose synthetic OCR and categorisation scores whose weighted mean
      // equals the selected value. Compare integer hundredths at the thresholds.
      const value = +score.value;
      const spread = value <= 97 ? 1 : 0;
      const decimal = n => (n/100).toFixed(2);
      const title = text.value.trim();
      find(".cd-sample").textContent = title || "No text";
      find(".cd-ocr").textContent = decimal(value + 3 * spread) + " × 70%";
      find(".cd-tag").textContent = category.value;
      find(".cd-class").textContent = decimal(value - 7 * spread) + " × 30%";
      find(".cd-slider b").textContent = decimal(value);
      score.setAttribute("aria-valuetext", decimal(value));
      presets.forEach(p => p.button.setAttribute("aria-pressed", String(p.value === value)));
      function decision(label, result, explanation) {
        find(".cd-decision").textContent = label;
        find(".cd-outcome").textContent = result;
        note(label + ".", explanation);
      }
      if (category.value === "General" || value < 72) {
        decision("Flag for review", "Image only", category.value === "General" ?
          "General screenshots always need a second look, even above 0.78." :
          "Below 0.72, the app flags the image. Compare 0.75 and 0.78.");
      } else if (value < 78) {
        decision("Save only", "Image only", "Raise the score to 0.78 to allow a task suggestion.");
      } else if (!["Assignments", "Deadlines"].includes(category.value)) {
        decision("Save only", "Image only", "Only assignments and deadlines qualify for automatic tasks.");
      } else if (!dated.checked && !/due|submit/i.test(title)) {
        decision("Save only", "Image only", "Mark a detected date or include “due” or “submit” in the text.");
      } else {
        decision("Suggest task", "Image + task", `The sample would add “${title || "Screenshot task"}” to the library.`);
      }
    }
    align.onclick = () => arrange(!aligned);
    presets.forEach(({value,button}) => button.onclick = () => { score.value = String(value); evaluate(); });
    score.oninput = text.oninput = category.onchange = dated.onchange = evaluate;
    find(".cd-reset").onclick = () => {
      text.value = "Submit the lab report";
      category.value = "Assignments";
      dated.checked = false;
      score.value = "75";
      arrange(false);
      evaluate();
    };
    find(".cd-reset").onclick();
  }

  window.mountDemo = (container, index) => {
    const make = [forge, echo, nexux, extracta][index];
    if (!make) throw new RangeError("Expected a project index from 0 to 3");
    mounted.get(container)?.();
    container.classList.add("case-demo");
    const stop = make(container);
    const dispose = () => {
      if (mounted.get(container) !== dispose) return;
      if (stop) stop();
      container.replaceChildren();
      mounted.delete(container);
    };
    mounted.set(container, dispose);
    return dispose;
  };
})();
