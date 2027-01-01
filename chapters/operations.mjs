// Evidence comes from the December 2026 project review. The exercises use synthetic inputs.
export const operations=[
 {
  name:'Lost reply',kind:'Simulation',project:'N.E.X.U.X',route:'nexux',title:'Can the clock recover?',
  question:'The server saves a round, but the reply gets lost. Can the player reconnect without starting twice?',
  steps:[
   ['Start round','12:00','The player asks for a 15-minute round. Only the service can set its deadline.'],
   ['Save deadline','12:15','Express saves the deadline in SQLite. The organiser receives an update through server-sent events.'],
   ['Drop reply','No reply','The player sees a connection error. The saved clock keeps running. Starting again could create a duplicate.'],
   ['Recover progress','14:30 left','The client reads the existing record. Both views agree on the deadline. One start was recorded.']
  ],
  evidence:'The network test interrupts a successful start, reconciles a pause and checks that only one start request was made.',
  expected:'One start and one deadline survive the interruption.',observed:'The test checks that the start is unchanged and only paused time extends the deadline.',risk:'Real venue load and network conditions still need a rehearsal.',
  source:'Project report · 17 Dec 2026 · local Chrome and Edge',test:'tests/network.spec.ts · private source',link:'Compare both clocks'
 },
 {
  name:'Restore drill',kind:'Simulation',project:'N.E.X.U.X',route:'nexux',title:'Which copy can we trust?',
  question:'An organiser needs a new working copy of an event. The original must stay untouched.',
  steps:[
   ['Take backup','Saved','The script copies the SQLite event file. A changed backup should fail validation.'],
   ['Validate copy','Verified','The backup agrees with its manifest. A mismatch would stop the restore here.'],
   ['Restore separately','Restored','The restore writes to a fresh destination and verifies the copy. Existing files cannot be replaced.'],
   ['Check readiness','Checked','The restored copy passes. A separate readiness test checks the database, schedule and assets without issuing a session.']
  ],
  failure:['Validate copy','Blocked','The sample copy changed. Validation stops the restore before any write. Take a fresh backup to continue.'],
  expected:'A changed snapshot must never replace a valid event.',observed:'The restore path checks the manifest before copying and verifies the fresh database before use.',evidence:'The game includes backup, validation and recovery scripts. This simulation uses a fictional event and leaves real files untouched.',
  risk:'Time a full restore on the venue machine before relying on a recovery window.',
  source:'Implemented · local source review · 18 Dec 2026',test:'scripts/database.ts · tests/readiness.test.ts',link:'Open the game case'
 },
 {
  name:'Stress test',kind:'Recorded run',project:'ForgeOS',route:'forgeos',title:'What did the test miss?',
  question:'The allocator test exits with code zero. Did every intended allocation succeed?',
  steps:[
   ['Run harness','9 tests','A Windows compatibility run tested the C allocator with MinGW and a modified shared header.'],
   ['Read stdout','84 passed','All 84 assertion executions pass, including 64 iterations in a single loop. The program exits with code zero.'],
   ['Inspect stderr','184 errors','Both repeat runs report 184 allocation errors each during stress. The assertions miss these failures.'],
   ['Review coverage','Open issue','The final integrity check looks at block markers. Add a check to every intended allocation and capture both streams on native Linux.']
  ],
  expected:'Every intended allocation has an explicit success check.',observed:'The harness passed its existing assertions while reporting allocation failures. The cause is unresolved.',evidence:'This display replays both output streams recorded during the Windows compatibility check.',
  risk:'A native Linux trace is needed before drawing conclusions about the allocator.',
  source:'Observed locally · 18 Dec 2026 · MinGW-w64 GCC 13.2.0',test:'tests/test_memory.c · memory.c',link:'Experiment with the heap'
 }
];

function lostReplyView(){
 return `<div class="ops-view ops-view-clock">
  <div class="ops-lanes" aria-hidden="true">
   <div class="ops-lane-head"><span>Participant client</span><span>Server · SQLite</span></div>
   <ol class="ops-events">
    <li data-ev="0"><time>12:00</time><div><b>POST /round/start</b><small>Requests a 15-minute round</small></div><span class="ops-dir">→</span><div><b>Accepts request</b><small>Single authoritative clock</small></div></li>
    <li data-ev="1"><time>12:00</time><div><b>Waiting for reply</b><small>UI shows pending start</small></div><span class="ops-dir">←</span><div><b>Deadline 12:15</b><small>Saved + SSE to organiser</small></div></li>
    <li data-ev="2"><time class="ops-ev-drop">12:00+</time><div><b>Connection lost</b><small>No reply reached browser</small></div><span class="ops-dir">✕</span><div><b>Clock still running</b><small>1 start row persisted</small></div></li>
    <li data-ev="3"><time class="ops-ev-sync">12:00:30</time><div><b>GET /session</b><small>Reads saved deadline</small></div><span class="ops-dir">⇄</span><div><b>Synced · 14:30 left</b><small>Both views agree</small></div></li>
   </ol>
  </div>
  <div class="ops-clock-summary" aria-hidden="true">
   <div><small>Remaining</small><strong class="ops-remaining">15:00</strong></div>
   <div class="ops-meter"><i class="ops-meter-fill"></i></div>
   <span class="ops-clock-label">Round limit</span>
  </div>
  <dl class="ops-readouts">${['Start','Deadline','Reply'].map(label=>`<div><dt>${label}</dt><dd>—</dd></div>`).join('')}</dl>
 </div>`;
}

function restoreView(){
 return `<div class="ops-view ops-view-backup" aria-hidden="true">
  <ol class="ops-pipeline">
   <li data-gate="0"><span>01</span><div><b>Original database</b><small>Live event file</small></div><em>Intact</em></li>
   <li data-gate="1"><span>02</span><div><b>Backup &amp; manifest</b><small>SHA / integrity check before copy</small></div><em class="ops-gate-backup">Saved</em></li>
   <li data-gate="2"><span>03</span><div><b>Restore destination</b><small>Writes only to a fresh path</small></div><em class="ops-gate-restore">—</em></li>
   <li data-gate="3"><span>04</span><div><b>Readiness check</b><small>DB, schedule &amp; assets without session</small></div><em class="ops-gate-ready">—</em></li>
  </ol>
  <p class="ops-guard-note">If the backup differs from its manifest, step 02 halts and nothing is written.</p>
 </div>`;
}

function streamsView(){
 return `<div class="ops-view ops-view-streams" aria-hidden="true">
  <div class="ops-stream ops-stdout">
   <div class="ops-stream-head"><span>stdout · assertions</span><strong>—</strong></div>
   <div class="ops-bar"><i style="width:100%"></i></div>
   <p>9 tests · 84 assertion executions passed · <b>exit code 0</b></p>
  </div>
  <div class="ops-stream ops-stderr">
   <div class="ops-stream-head"><span>stderr · diagnostics</span><strong>—</strong></div>
   <div class="ops-bar"><i style="width:100%"></i></div>
   <p>184 out-of-memory errors logged in each repeat run · <b>unasserted</b></p>
  </div>
  <div class="ops-stream-split">
   <span>Recorded run · MinGW-w64 GCC 13.2.0 · 18 Dec 2026</span>
   <span>Open issue: verify on native Linux</span>
  </div>
 </div>`;
}

function consoleBoard(){
 return `<div class="ops-board">
  <div class="ops-options" role="group" aria-label="Select a scenario">${operations.map((o,i)=>`
    <button type="button" aria-pressed="${i===0}" data-trace="${i}">
      <span>${o.name}</span>
      <small class="ops-tag" data-kind="${i===2?'recorded':'sim'}">${o.kind}</small>
    </button>`).join('')}
  </div>
  <div class="ops-panel">
   <div class="ops-panel-meta">
    <span id="ops-caption">N.E.X.U.X</span>
    <span id="ops-kind" data-kind="sim">Simulation</span>
   </div>
   <div class="ops-diagram" data-mode="clock" data-stage="0" role="img" aria-label="15 minute round">
    ${lostReplyView()}
    ${restoreView()}
    ${streamsView()}
   </div>
  </div>
 </div>`;
}

export function renderOperations(){
 const first=operations[0];
 return `<section id="devops" aria-labelledby="ops-title">
 <div class="ops-head">
  <div><p class="eyebrow"><span class="spark"></span>DevOps &amp; infrastructure</p>
  <h2 id="ops-title">Where does it <em>break?</em></h2></div>
  <p>Inspect two recovery simulations from N.E.X.U.X and one recorded allocator test run from ForgeOS. Each view separates what was expected from what was observed.</p>
 </div>
 <div class="ops-layout">
   ${consoleBoard()}
   <div class="ops-detail">
    <h3>${first.title}</h3>
    <p>${first.question}</p>
    <div class="ops-report" aria-live="polite" aria-atomic="true">
     <div><span></span><b></b></div><p></p>
    </div>
    <div class="ops-adjust">
     <div hidden class="ops-delay"><label for="ops-interval">Time offline</label><input id="ops-interval" type="range" min="5" step="5" max="120" value="30" aria-label="Seconds offline"><output for="ops-interval" aria-label="Offline duration">30 s</output></div>
     <label hidden class="ops-output"><input type="checkbox"> Compare diagnostics with stdout</label>
     <label hidden class="ops-corrupt"><input type="checkbox"> Simulate a changed backup</label>
    </div>
    <div class="ops-actions"><button type="button" class="primary" id="ops-next"></button><button type="button" id="ops-reset">Reset</button></div>
   </div>
 </div>
 <div class="ops-evidence"><div><p class="ops-kicker"></p><p id="ops-finding"></p></div><a class="case-related" href="#nexux"></a></div>
 <details class="ops-record"><summary>Inspect the evidence</summary><dl></dl></details>
 <div class="ops-static">${operations.map(o=>`<h3>${o.title}</h3><p>${o.kind} · ${o.question} ${o.observed} ${o.risk}</p><p>${o.source} · ${o.test}</p><a href="#${o.route}">${o.link} ↗</a>`).join('')}</div>
 <p class="ops-learning">I’m exploring containers, cloud deployment and observability next. <a href="#lab-deploy">Try the deployment simulation →</a></p>
 <script type="application/json" id="ops-data">${JSON.stringify(operations)}</script>
 </section>`;
}
