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
    // The drawn rectangle occupies 6%, 14% or 30% of the 320 × 160 illustration.
    const [w,h] = {ahead:[48,64],nearby:[72,100],close:[108,142]}[category];
    const x = 172 - w/2, y = 80 - h/2;
    return `<svg aria-hidden="true" viewBox="0 0 320 160" class="cd-view">
      <path fill="#34495b" d="M0 0h320v160H0z"/>
      <path fill="#7894a7" d="M0 0h320L190 76h-60z"/>
      <path fill="#233948" d="M0 160l130-70h60l130 70z"/>
      <path fill="#b3c4ce" d="M115 45h90v58h-90z"/>
      <path fill="#708798" d="M115 100V71h9v8h6V62h8v17h9V61h5v18h35v-8h7v7h11v22z"/>
      <path fill="#162332" d="M0 0l18 7v135L0 156zm48 19l12 4v97l-12 6zm35 13l7 3v69l-7 4zm20 9l4 1v53l-4 2zM320 0l-18 7v135l18 14zm-48 19l-12 4v97l12 6zm-35 13l-7 3v69l7 4zm-20 9l-4 1v53l4 2z"/>
      <path stroke="#deefff" opacity=".42" d="M0 68l114 9m92 0 114-9M0 153l115-55m205 55L205 98M73 160l66-62m106 62-66-62M0 124h320M0 149h320"/>
      <path fill="#e0f1fb" d="M91 0h16l33 40h-6zm139 0h-16l-33 40h6z"/>
      <g transform="translate(${x} ${y}) scale(${w/100} ${h/100})">
        <ellipse fill="#101824" opacity=".5" cx="51" cy="99" rx="31" ry="3"/>
        <ellipse fill="#0c1724" cx="50" cy="11" rx="10" ry="9"/>
        <path fill="#0c1724" d="M43 19h14l12 7 6 28-6 2-7-20 2 24 5 37h-9l-11-34-8 34H31l6-41 1-20-8 20-6-2 7-28z"/>
        <path fill="#1d324a" d="M41 23h18l1 25H40z"/>
      </g>
      <g transform="translate(${x} ${y})" stroke="#77e6ff">
        <rect width="${w}" height="${h}" fill="#5dcaff14" stroke-width="1"/>
        <path stroke-width="3" d="M0 9V0h9m${w-18} 0h9v9M0 ${h-9}v9h9m${w-18} 0h9v-9"/>
      </g>
      <path stroke="#c9eaff" stroke-width="1" d="M11 20v-9h9m280 0h9v9M11 140v9h9m280 0h9v-9"/>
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
    // Independent scenarios use the defaults in shared/timing.ts. The synthetic
    // session starts at 14:00. A simulated skip advances both clocks equally.
    const minutes = [15, 25, 35];
    const { find, note } = frame(container, "Lost reply", `
      <div class="cd-pair cd-meta"><span>Case file · Three rounds</span><span>Sample team</span></div>
      <div class="cd-rounds" role="group" aria-label="Start a new example with this round">
        ${minutes.map((m,i) => `<button type="button" data-round="${i}">Round 0${i+1}<small>${m} min</small></button>`).join("")}
      </div>
      <div class="cd-clocks">
        <div><span class="cd-meta">Organiser</span><strong class="cd-server"></strong><span class="cd-meta cd-staff"></span></div>
        <span class="cd-link" aria-hidden="true"></span>
        <div><span class="cd-meta">Participant</span><strong class="cd-player"></strong><span class="cd-meta cd-team"></span></div>
      </div>
      <div class="cd-stored">
        <div><span>SQLite model</span><strong class="cd-count"></strong></div>
        <div><span>Original end</span><strong class="cd-original"></strong></div>
        <div><span>Current end</span><strong class="cd-end"></strong></div>
      </div>
      <div class="cd-actions">
        <button type="button" class="cd-fill">Start round</button>
        <button type="button" class="cd-skip">+30 seconds</button>
        <button type="button" class="cd-pause">Pause</button>
      </div>
      <details class="cd-trace"><summary>Event transcript</summary><ol></ol></details>`);
    const server = find(".cd-server"), player = find(".cd-player"), link = find(".cd-link");
    const next = find(".cd-fill"), skip = find(".cd-skip"), pause = find(".cd-pause");
    const roundButtons = minutes.map((_, i) => find(`[data-round="${i}"]`));
    const origin = 14 * 3600;
    let round = 0, start, state, deadline, pausedAt, jump, timer, log;
    const elapsed = () => Math.floor((Date.now() - start) / 1000) + jump;
    const time = seconds => [Math.floor(seconds / 60), seconds % 60]
      .map(n => String(n).padStart(2, "0")).join(":");
    const stamp = t => `${String(Math.floor(t / 3600) % 24).padStart(2,"0")}:${time(t % 3600)}`;

    function event(text) {
      const item = document.createElement("li");
      item.textContent = stamp(origin + elapsed()) + " · " + text;
      log.push(item);
      if (log.length > 12) log.shift();
      find(".cd-trace ol").replaceChildren(...log);
    }
    function render() {
      const ready = state === "ready", ended = state === "ended";
      const paused = pausedAt !== null;
      const saved = state === "synced";
      next.textContent = { ready:"Start round", sent:"Drop reply", lost:"Reconnect",
        synced:"Run again", ended:"Run again" }[state];
      skip.disabled = pause.disabled = ready || ended;
      pause.textContent = paused ? "Resume" : "Pause";
      next.disabled = (paused && saved);
      link.dataset.step = state;
      find(".cd-staff").textContent = ready ? "Standby" : ended ? "Ended" : paused ? "Paused" : "Running";
      find(".cd-team").textContent = saved ? (paused ? "Paused" : "In sync") :
        {ready:"Waiting",sent:"Pending",lost:"Offline",ended:"Ended"}[state];
      find(".cd-count").textContent = ready ? "0 starts" : "1 start";
      find(".cd-original").textContent = ready ? "—" : stamp(origin + minutes[round] * 60);
      find(".cd-end").textContent = ready ? "—" : stamp(origin + deadline);
    }
    function tick() {
      if (state === "ready" || state === "ended") return;
      const remaining = Math.max(0, deadline - (pausedAt ?? elapsed()));
      server.textContent = time(remaining);
      if (state === "synced") player.textContent = time(remaining);
      if (remaining === 0) {
        clearInterval(timer);
        state = "ended";
        render();
        event("Deadline reached.");
        note("Round over.", "The saved deadline has passed. Run the example again.");
      }
    }
    function reset(i) {
      clearInterval(timer);
      state = "ready";
      round = i;
      jump = 0;
      log = [];
      start = Date.now();
      pausedAt = null;
      deadline = minutes[i] * 60;
      server.textContent = time(deadline);
      player.textContent = "--:--";
      roundButtons.forEach((button, n) => button.setAttribute("aria-pressed", String(i === n)));
      render();
      event(`Round ${i + 1} ready. Pick a round to reset the example.`);
      note("One deadline.", "Start a round, drop the reply, advance time and reconnect. Changing rounds resets this example.");
    }
    next.onclick = () => {
      tick();
      if (state === "ready") {
        state = "sent";
        start = Date.now();
        timer = setInterval(tick, 500);
        event("Express saves the start and deadline in the model. The organiser receives an event.");
        note("Start accepted.", "The organiser sees the deadline. Drop the reply before it reaches the participant.");
      } else if (state === "sent") {
        state = "lost";
        event("The reply fails on its way back to the participant.");
        note("Reply lost.", "Advance 30 seconds or pause as the organiser. Reconnect to read the saved state.");
      } else if (state === "lost") {
        state = "synced";
        event("The participant retrieves the saved round without sending another start.");
        note("Clocks synced.", pausedAt !== null ?
          "The participant also sees the pause. Advance time, then resume to extend the deadline." :
          "The saved deadline survived. Try Pause, advance 30 seconds, then Resume.");
      } else { reset(round); return; }
      render();
      tick();
    };
    skip.onclick = () => {
      jump += 30;
      event("Advance simulated time by 30 seconds.");
      tick();
      if (state !== "ended") note("30 seconds later.", pausedAt !== null ?
        "The clock is frozen. Resume to add the pause to the deadline." :
        `The organiser has ${server.textContent} left. ${state === "lost" ? "Reconnect to recover that time." : "The saved deadline holds."}`);
    };
    pause.onclick = () => {
      tick();
      if (state === "ended") return;
      const now = elapsed();
      if (pausedAt === null) {
        pausedAt = now;
        event("Organiser pauses the round. The saved end stays unchanged.");
        note("Round paused.", "Advance time while paused, then resume. Only the paused interval gets added.");
      } else {
        const duration = now - pausedAt;
        deadline += duration;
        pausedAt = null;
        event(`Organiser resumes. Add ${duration} s to the end time.`);
        note("Round resumed.", `Added ${duration} s of paused time. The original start stays fixed.`);
      }
      render();
      tick();
    };
    roundButtons.forEach((button, i) => button.onclick = () => reset(i));
    find(".cd-reset").onclick = () => { find(".cd-trace").open = false; reset(0); };
    reset(0);
    return () => clearInterval(timer);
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
