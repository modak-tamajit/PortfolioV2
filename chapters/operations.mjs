// Evidence comes from the December 2026 project review. The exercises use synthetic inputs.
export const operations=[
 {
  name:'Lost reply',project:'N.E.X.U.X',route:'nexux',title:'Can the clock recover?',
  question:'The player starts a timed round. The server saves it, but the reply never arrives.',
  stations:['Player','Service','Record'],labels:['TypeScript','Express','SQLite'],
  steps:[
   ['Start round','12:00','The player asks to start. Only the service can set the official deadline.',0],
   ['Save deadline','12:15','Express commits a 15-minute round. The organiser receives an update through server-sent events.',2],
   ['Drop reply','No reply','The player sees a connection error. The saved clock keeps running. Starting again could create a duplicate.',1],
   ['Recover progress','14:30 left','The client reads the existing record. Both views agree on the deadline. One start was recorded.',0]
  ],
  evidence:'The network test interrupts a successful start, reconciles a pause and checks that only one start request was made.',
  expected:'One start and one deadline survive the interruption.',observed:'The test checks that the start is unchanged and only paused time extends the deadline.',risk:'Real venue load and network conditions still need a rehearsal.',
  source:'Project report · 17 Dec 2026 · local Chrome and Edge',test:'tests/network.spec.ts · private source',link:'Compare both clocks'
 },
 {
  name:'Restore drill',project:'N.E.X.U.X',route:'nexux',title:'Which copy can we trust?',
  question:'An organiser needs a new working copy of an event. The original must stay untouched.',
  stations:['Original','Backup','New copy'],labels:['Event','Snapshot','Destination'],
  steps:[
   ['Take backup','Saved','The backup script copies the live SQLite file. The original stays in place.',0],
   ['Validate copy','Verified','The backup agrees with its manifest. A mismatch would stop the restore here.',1],
   ['Restore separately','Restored','Write to a fresh destination and verify the copy. Existing files cannot be replaced.',2],
   ['Check readiness','Checked','The restored copy passes the sample checks. The separate readiness test checks the database, schedule and assets without issuing a session.',2]
  ],
  failure:['Validate copy','Blocked','The sample copy changed. Validation stops the restore before anything is written. Take a fresh backup to continue.',1],
  expected:'A changed snapshot must never replace a valid event.',observed:'The restore path checks the manifest before copying and verifies the fresh database before use.',evidence:'The game includes backup, validation and recovery scripts. The illustration uses fictional states and has no access to event files.',
  risk:'Time a full restore on the venue machine before relying on a recovery window.',
  source:'Implemented · local source review · 18 Dec 2026',test:'scripts/database.ts · tests/readiness.test.ts',link:'Open the game case'
 },
 {
  name:'Stress test',project:'ForgeOS',route:'forgeos',title:'What did the test miss?',
  question:'The allocator harness exits successfully. A second output stream tells a different story.',
  stations:['Source','Tests','Review'],labels:['C11','MinGW','Diagnostics'],
  steps:[
   ['Run harness','9 tests','Run the isolated allocator through the Windows compatibility harness. A shared header was adapted for this check.',0],
   ['Read stdout','84 passed','All 84 assertion executions pass, including 64 iterations in a single loop. The program exits with code zero.',1],
   ['Inspect stderr','184 errors','Both repeats emit 184 allocation diagnostics each during stress. Successful assertions alone missed them.',2],
   ['Review coverage','Open issue','The final integrity check looks at block markers. Add a check to every intended allocation and capture both streams on native Linux.',0]
  ],
  expected:'Every intended allocation has an explicit success check.',observed:'The harness passed its existing assertions while reporting allocation failures. The cause is unresolved.',evidence:'This replay uses the recorded outputs of a Windows compatibility check. It does not execute C in the browser.',
  risk:'A native Linux trace is needed before drawing conclusions about the allocator.',
  source:'Observed locally · 18 Dec 2026 · MinGW-w64 GCC 13.2.0',test:'tests/test_memory.c · memory.c',link:'Experiment with the heap'
 }
];

const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
function board(x,y,i) {
 const face='M0 0 87 43 0 86 -87 43Z';
 const edge='M-87 43 0 86 87 43V55L0 98 -87 55Z';
 const layers=i===2?3:i+1;
 return `<g class="ops-station" data-node="${i}" transform="translate(${x} ${y})">
  <path d="M0 -10L110 45 0 100 -110 45Z" stroke-dasharray="3 6" opacity=".65"/>
  <ellipse cx="0" cy="58" rx="116" ry="54" fill="url(#opsAura)" stroke="none"/>
  ${repeat(layers,k=>`<g transform="translate(0 ${-k*22-10})">
    <path d="${edge}" fill="url(#opsEdge)"/><path d="${face}" fill="url(#opsTop)"/>
    <path d="M0 86v12M-83 50l44 22" opacity=".45"/>
    ${repeat(5,j=>`<path d="M${13+6*j} ${84-3*j}v4" stroke-width="2.3" opacity="${1-.13*j}"/>`)}
   </g>`)}
  <g transform="translate(0 ${-(layers-1)*22-10})">
    <path d="M0 12 62 43 0 74 -62 43Z" opacity=".45"/>
    ${i===2?'<g fill="#121b31"><path d="M-24 36v14a24 10 0 0 0 48 0V36"/><ellipse cy="36" rx="24" ry="10"/><path d="M-24 43a24 10 0 0 0 48 0" fill="none"/></g>':i===1?'<path d="M-27 42l27-14 27 14-27 14zM-27 42v6l27 14 27-14v-6M0 56v6" fill="currentColor" fill-opacity=".25"/>':'<path d="M-29 42l24-12 32 16-24 12ZM-18 41l8 4-6 3M-7 50l9 4" stroke-width="2"/>'}
    <path d="M0 -46V2" stroke-dasharray="3 4"/><circle cy="-46" r="4" fill="currentColor"/>
    <text y="-64" text-anchor="middle" class="ops-node" stroke="#0d1828" style="paint-order:stroke;stroke-width:6px;stroke:#0d1828">${operations[0].stations[i]}</text>
  </g></g>`;
}
function circuit(){
 return `<svg viewBox="0 0 620 354" class="ops-board" aria-hidden="true">
  <defs>
    <linearGradient id="opsTop" x2="1" y2=".9"><stop stop-color="#283950"/><stop offset=".5" stop-color="#152031"/><stop offset="1" stop-color="#080d1d"/></linearGradient>
    <linearGradient id="opsEdge"><stop stop-color="#25334a"/><stop offset=".49" stop-color="#11192b"/><stop offset=".5" stop-color="#040919"/><stop offset="1" stop-color="#212d45"/></linearGradient>
    <radialGradient id="opsAura"><stop stop-color="currentColor" stop-opacity=".52"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
    <pattern id="opsGrid" width="70" height="35" patternUnits="userSpaceOnUse"><path d="M0 0 70 35M70 0 0 35" stroke="#a7bff8" opacity=".135"/><circle r="2" cx="35" cy="17.5" fill="#96b6f9" opacity=".44" stroke="none"/></pattern>
  </defs>
  <path fill="url(#opsGrid)" stroke="none" d="M0 0H620V354H0z"/>
  <g stroke="#7a9acd" opacity=".54">${repeat(4,j=>`<path d="M15 ${290+9*j}l100 -50 188 94 190-95 120 60M8 ${137-9*j}l148-74 63 31M400 ${95-9*j}l62-31 151 75"/>`)}</g>
  <path d="M106 237 306 137 506 237 306 337Z" stroke="#4c5678" stroke-width="4"/>
  <path class="ops-wire" d="M106 237 306 137 506 237 306 337Z" stroke-dasharray="4 7" stroke-width="2"/>
  ${board(306,98,1)}${board(106,198,0)}${board(506,198,2)}
 </svg>`;
}
export function renderOperations(){
 const first=operations[0];
 return `<section id="devops" aria-labelledby="ops-title">
 <div class="ops-head"><div><p class="eyebrow"><span class="spark"></span>DevOps &amp; infrastructure</p>
 <h2 id="ops-title">After <em>deployment.</em></h2></div>
 <p>Code is only the beginning. What happens after deployment matters. I’m learning platform engineering by testing where my systems can fail.</p></div>
 <div class="ops-options">${operations.map((o,i)=>`<button aria-pressed="${i===0}" data-trace="${i}"><span>0${i+1}</span> ${o.name}</button>`).join('')}</div>
 <div class="ops-layout">
   <div class="ops-diagram" data-lit="0">${circuit()}
    <div class="ops-meta"><span id="ops-caption">N.E.X.U.X</span><span>Simulation</span></div>
    <div class="ops-stations">${first.labels.map(s=>`<span>${s}</span>`).join('')}</div>
   </div>
   <div class="ops-detail"><h3>${first.title}</h3><p>${first.question}</p>
    <div class="ops-report" aria-live="polite" aria-atomic="true"><div><span></span><b></b></div><p></p></div>
    <div hidden class="ops-delay"><label for="ops-interval">Offline for</label> <output for="ops-interval" aria-label="Offline duration">30 s</output><input id="ops-interval" type="range" min="5" step="5" max="120" value="30" aria-label="Seconds offline"></div>
    <label hidden class="ops-output"><input type="checkbox"> Compare diagnostics with stdout</label>
    <label hidden class="ops-corrupt"><input type="checkbox"> Simulate a changed backup</label>
    <div class="ops-actions"><button class="primary" id="ops-next"></button><button id="ops-reset">Reset</button></div>
   </div>
 </div>
 <div class="ops-evidence"><div><p class="ops-kicker"></p><p id="ops-finding"></p></div><a class="case-related" href="#nexux"></a></div>
 <details class="ops-record"><summary>Inspect the evidence</summary><dl></dl></details>
 <div class="ops-static">${operations.map(o=>`<h3>${o.title}</h3><p>${o.question} ${o.observed} ${o.risk}</p><p>${o.source} · ${o.test}</p><a href="#${o.route}">${o.link} ↗</a>`).join('')}</div>
 <p class="ops-learning">I’m exploring containers, cloud deployment and observability next. <a href="#lab-deploy">Try the deployment simulation →</a></p>
 <script type="application/json" id="ops-data">${JSON.stringify(operations)}</script>
 </section>`;
}
