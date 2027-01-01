'use strict';
// Content shared by the static case articles, the interactive reader and the Lab.
const studies = [
  {
    "id": "forgeos",
    "title": "ForgeOS",
    "tint": "#ffad62",
    "label": "Memory allocator",
    "stack": "C11 / Linux / User space",
    "question": "Why can a request fail when memory is free?",
    "role": "I built a Linux terminal environment in C, including the shell, text editor and memory allocator. Each allocation has to keep two views of the same memory in agreement.",
    "mechanism": "The allocator manages a 16 MiB heap. A physical list records which blocks are neighbours. A second list lets first-fit search only free blocks. Allocation can split a large block, and releasing it can join free neighbours. The model uses a much smaller heap to make each decision visible.",
    "limits": "The stress loop checks block markers but skips an assertion on each allocation. A clean exit leaves those failures unexplained.",
    "evidence": [
      [
        "Read the allocator",
        "https://github.com/modak-tamajit/ForgeOS/blob/a691eefdcaf8184440b7af44a8b0944fecadcb3f/src/memory/memory.c#L95-L187"
      ],
      [
        "Inspect the tests",
        "https://github.com/modak-tamajit/ForgeOS/blob/a691eefdcaf8184440b7af44a8b0944fecadcb3f/tests/test_memory.c#L12-L167"
      ],
      [
        "Integrity check",
        "https://github.com/modak-tamajit/ForgeOS/blob/a691eefdcaf8184440b7af44a8b0944fecadcb3f/src/memory/memory.c#L288-L303"
      ]
    ],
    "credit": "Shell, editor and allocator · release a691eef",
    "diagram": [
      "Shell request",
      "Free list",
      "First fit",
      "Split or merge"
    ],
    "example": "Try asking for eight units. Two gaps can add up to eight without either one being large enough.",
    "observed": "On 18 December 2026, an isolated Windows build using MinGW-w64 GCC 13.2.0 passed 84 assertions in nine tests. Both repeat runs also logged 184 out-of-memory diagnostics each. The compatibility build adapted a shared header.",
    "scope": "Observed locally",
    "next": "Run the same harness on native Linux, record both output streams and check each allocation before using it.",
    "related": [
      "devops",
      "Inspect the stress run"
    ]
  },
  {
    "id": "echonav",
    "title": "EchoNav",
    "tint": "#88ddff",
    "label": "Camera feedback",
    "stack": "Kotlin / Android / CameraX",
    "question": "When should an assistant stay quiet?",
    "role": "I wrote the first Android implementation for this shared project, then added the foreground service and revised the detector. EchoNav turns camera detections into speech or vibration cues.",
    "mechanism": "CameraX keeps the latest frame. The detector runs locally and the filter checks recent announcements before giving a cue. The bounding box area estimates proximity. It does not measure physical distance.",
    "limits": "The README names EfficientDet-Lite0. The runtime targets Lite2, and the reviewed repository has no model binary. The actual package, accuracy and safety remain unverified.",
    "evidence": [
      [
        "My contribution",
        "https://github.com/manav-Mnv/EchoNav/commit/102cb6183925d987da4ba9c8c1d85dc2c92f2fbe"
      ],
      [
        "Read the filter",
        "https://github.com/manav-Mnv/EchoNav/blob/1bf98fc389a465666db62d73facb0cbf7c01b132/app/src/main/java/com/echonav/domain/usecase/FeedbackFilterUseCase.kt#L18-L58"
      ],
      [
        "Conflicting test",
        "https://github.com/manav-Mnv/EchoNav/blob/1bf98fc389a465666db62d73facb0cbf7c01b132/app/src/test/java/com/echonav/EchoNavUseCaseTest.kt#L133-L147"
      ],
      [
        "Runtime model",
        "https://github.com/manav-Mnv/EchoNav/blob/1bf98fc389a465666db62d73facb0cbf7c01b132/app/src/main/java/com/echonav/data/repository/ObjectDetectorRepository.kt#L35-L42"
      ],
      [
        "README",
        "https://github.com/manav-Mnv/EchoNav/blob/1bf98fc389a465666db62d73facb0cbf7c01b132/README.md#L29-L37"
      ]
    ],
    "credit": "Shared project · Android client and service · 1bf98fc",
    "diagram": [
      "Latest frame",
      "Local detection",
      "Cue filter",
      "Speech or vibration"
    ],
    "example": "A person fills more of the frame one second after the first cue. Should the change interrupt the cooldown?",
    "observed": "In the Kotlin source the three-second cooldown wins, even if the category changes. A unit test expects the second cue immediately. This is a source comparison. No device run is implied.",
    "scope": "Source review",
    "next": "Agree on the cue priority with the team, then check the packaged model and the changed-category test on Android.",
    "related": [
      "lab-architecture",
      "Follow the detection path"
    ]
  },
  {
    "id": "nexux",
    "title": "N.E.X.U.X",
    "tint": "#c2aeff",
    "label": "Session recovery",
    "stack": "Detective game / TypeScript / Express / SQLite",
    "question": "Which clock survives a lost reply?",
    "role": "I reimagined a childhood game as a computer science mystery, drawing on classic Bengali detective stories, especially Byomkesh. I worked on the initial build and revised its interface.",
    "mechanism": "In this three-round detective game, the server stores the start of each round in SQLite. When a response is lost, the client retrieves saved progress and the original deadline. This keeps teams on the same clock. The organiser receives updates through server-sent events.",
    "limits": "The later recovery work belongs to the project. My confirmed contributions cover the original idea, early implementation and interface. A rehearsal cannot establish venue capacity.",
    "evidence": [],
    "credit": "Concept, first build and interface · 28f5f11 / 8a6fcba",
    "diagram": [
      "TypeScript client",
      "Express service",
      "SQLite record",
      "Organiser events"
    ],
    "example": "Inspect the clues in each detective round, submit a deduction, and test what survives if the reply drops mid-round.",
    "observed": "The game’s 17 December 2026 test report records 54 Vitest checks and 14 browser scenarios each in Chrome and Edge. Its local rehearsals used simulated teams. The network test checks one accepted start and a deadline extended only by time paused.",
    "scope": "Project report",
    "next": "Record a recovery drill with fictional players and compare the original start, pause interval and restored deadline on two devices.",
    "related": [
      "devops",
      "Trace a database restore"
    ],
    "privateSource": "Local source review · server/contest.ts, src/session.ts, src/Organiser.tsx and tests/network.spec.ts. The event repository is private."
  },
  {
    "id": "extracta",
    "title": "Extracta",
    "tint": "#84ecce",
    "label": "On-device analysis",
    "stack": "Swift / SwiftUI / Vision",
    "question": "When is a screenshot actionable?",
    "role": "I wrote the on-device OCR, analysis and task services, then revised the SwiftUI views. I wanted saving a screenshot and acting on it to stay separate decisions.",
    "mechanism": "Text recognition and image classification run concurrently. Their scores contribute 70% and 30% respectively. A score below 0.72 or a general category flags the result for review. A task suggestion needs at least 0.78, an eligible category, and either a date or actionable wording.",
    "limits": "The score is a heuristic. Recognition is configured for English. A plausible suggestion can still have the wrong date.",
    "evidence": [
      [
        "Analysis service",
        "https://github.com/modak-tamajit/Extracta/blob/11974b3e606f7e0e7e2d82ab2ce3b8bb4311af3f/Sources/Services/AnalysisService.swift#L14-L34"
      ],
      [
        "Task rules",
        "https://github.com/modak-tamajit/Extracta/blob/11974b3e606f7e0e7e2d82ab2ce3b8bb4311af3f/Sources/Services/TaskGenerationService.swift#L3-L14"
      ],
      [
        "Suggestion decision",
        "https://github.com/modak-tamajit/Extracta/blob/11974b3e606f7e0e7e2d82ab2ce3b8bb4311af3f/Sources/ViewModels/LibraryViewModel.swift#L45-L71"
      ],
      [
        "Five rule tests",
        "https://github.com/modak-tamajit/Extracta/blob/11974b3e606f7e0e7e2d82ab2ce3b8bb4311af3f/Tests/ExtractaTests.swift"
      ]
    ],
    "credit": "Services, tests and interface · Swift revision 11974b3",
    "diagram": [
      "Screenshot",
      "OCR + classifier",
      "Weighted score",
      "Task decision"
    ],
    "example": "Start with “Submit the lab report”. Try 0.78, then remove “Submit” or change the category to see which rule wins.",
    "observed": "Five XCTest cases in the reviewed Swift package describe the rule decisions. I checked the source here. Device OCR and Photos import still need an Apple test run.",
    "scope": "Source review",
    "next": "Run all five tests on Apple hardware, import a synthetic assignment from Photos and compare recognised text, category and suggested task with the original.",
    "related": [
      "lab-architecture",
      "Trace the on-device model"
    ]
  }
];

function illustration(index,view='graphic') {
  // IDs must be unique when a gallery poster and its article share one document.
  const key = `${view}-${index}-`;
  const paint = name => `url(#${key}${name})`;
  const repeat = (count, draw) => Array.from({length:count}, (_,i)=>draw(i)).join('');
  const gradient = (name, stops, direction='x2="1" y2="1"') =>
    `<linearGradient id="${key}${name}" ${direction}>${stops.map((color,i) =>
      `<stop offset="${i/(stops.length-1)}" stop-color="${color}"/>`).join('')}</linearGradient>`;
  const mono = 'Consolas, "SF Mono", ui-monospace, monospace';
  const ui = '-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';

  // 01. ForgeOS — Midnight Black MacBook Air displaying real ./bin/forgeos Terminal output from GitHub.
  function laptop() {
    return `<defs>
      ${gradient('edge',['#3a4250','#181c23','#2f3643'])}
      ${gradient('deck',['#454e5d','#242933','#3b4351'])}
      ${gradient('bg',['#0a121d','#132030','#080c14'])}
      <clipPath id="${key}scr"><rect x="34" y="17" width="292" height="186" rx="5"/></clipPath>
    </defs>
    <g>
      <rect x="28" y="11" width="304" height="198" rx="11" fill="#07090d" stroke="${paint('edge')}" stroke-width="2.6"/>
      <g clip-path="${paint('scr')}">
        <rect x="34" y="17" width="292" height="186" fill="${paint('bg')}"/>
        <rect x="34" y="17" width="292" height="13" fill="#0b0f16e6"/>
        <rect x="155" y="17" width="50" height="13" rx="3" fill="#030406"/>
        <circle cx="180" cy="23.5" r="1.8" fill="#182231"/>
        <g font-family="${ui}" font-size="6.8" fill="#e6ecf4">
          <text x="44" y="26" font-weight="700">Terminal</text>
          <text x="79" y="26" opacity=".8">Shell  Edit  View  Window  Help</text>
          <text x="319" y="26" text-anchor="end">Tue 3:42 AM</text>
        </g>
        <g transform="translate(48 35)">
          <rect width="264" height="162" rx="6.5" fill="#0d1016f2" stroke="#ffffff2c" stroke-width=".9"/>
          <path d="M0 6.5a6.5 6.5 0 0 1 6.5-6.5h251a6.5 6.5 0 0 1 6.5 6.5v8H0Z" fill="#252830"/>
          <circle cx="10" cy="7.2" r="2.4" fill="#ff5f57"/>
          <circle cx="19" cy="7.2" r="2.4" fill="#febc2e"/>
          <circle cx="28" cy="7.2" r="2.4" fill="#28c840"/>
          <text x="132" y="9.8" font-family="${ui}" font-size="6" fill="#cfd6e2" text-anchor="middle">ForgeOS — ./bin/forgeos — 80×24</text>
          <g font-family="${mono}" font-size="4.5">
            <text x="10" y="24" fill="#8b95a5">tamajit@MacBook-Air ~/ForgeOS % <tspan fill="#f4f7fb" font-weight="700">./bin/forgeos</tspan></text>
            <text x="10" y="34" fill="#56d4dd" font-weight="700" font-size="4" xml:space="preserve">  ███████╗ ██████╗ ██████╗  ██████╗ ███████╗ ██████╗ ███████╗</text>
            <text x="10" y="40" fill="#56d4dd" font-weight="700" font-size="4" xml:space="preserve">  ██╔════╝██╔═══██╗██╔══██╗██╔════╝ ██╔════╝██╔═══██╗██╔════╝</text>
            <text x="10" y="46" fill="#56d4dd" font-weight="700" font-size="4" xml:space="preserve">  █████╗  ██║   ██║██████╔╝██║  ███╗█████╗  ██║   ██║███████╗</text>
            <text x="10" y="52" fill="#56d4dd" font-weight="700" font-size="4" xml:space="preserve">  ██╔══╝  ██║   ██║██╔══██╗██║   ██║██╔══╝  ██║   ██║╚════██║</text>
            <text x="10" y="58" fill="#56d4dd" font-weight="700" font-size="4" xml:space="preserve">  ██║     ╚██████╔╝██║  ██║╚██████╔╝███████╗╚██████╔╝███████║</text>
            <text x="10" y="64" fill="#56d4dd" font-weight="700" font-size="4" xml:space="preserve">  ╚═╝      ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚══════╝ ╚═════╝ ╚══════╝</text>
            <text x="10" y="73" fill="#8b95a5">  A Terminal Operating Environment Built in C</text>
            <text x="10" y="80" fill="#8b95a5">  Version <tspan fill="#e5c07b" font-weight="700">1.0.0</tspan> (Ironclad)  |  MIT License</text>
            <text x="10" y="91" fill="#61afef" font-weight="700">tamajit<tspan fill="#cfd7e2" font-weight="400">@</tspan><tspan fill="#56d4dd">forge</tspan><tspan fill="#cfd7e2" font-weight="400">:</tspan><tspan fill="#e5c07b">~/ForgeOS</tspan><tspan fill="#56d364"> ❯ </tspan><tspan fill="#f2f6fc" font-weight="500">mem</tspan></text>
            <text x="10" y="100" fill="#56d4dd">┌─────────── Memory Allocator Statistics ───────────┐</text>
            <text x="10" y="108" fill="#b8c2cf" xml:space="preserve">  Heap capacity    :    <tspan fill="#f0f6fc">16384 KB</tspan></text>
            <text x="10" y="116" fill="#b8c2cf" xml:space="preserve">  In use now       :    <tspan fill="#56d364">    0 bytes</tspan></text>
            <text x="10" y="124" fill="#b8c2cf" xml:space="preserve">  Peak usage       :    <tspan fill="#e5c07b">    0 bytes</tspan></text>
            <text x="10" y="132" fill="#b8c2cf" xml:space="preserve">  Utilization      :    <tspan fill="#f0f6fc"> 0.00 %</tspan></text>
            <text x="10" y="140" fill="#56d4dd">└───────────────────────────────────────────────────┘</text>
            <text x="10" y="149" fill="#56d364" font-weight="700">[ok]<tspan fill="#dce4ee" font-weight="400">    Heap integrity check passed</tspan></text>
            <text x="10" y="157" fill="#61afef" font-weight="700">tamajit<tspan fill="#cfd7e2" font-weight="400">@</tspan><tspan fill="#56d4dd">forge</tspan><tspan fill="#cfd7e2" font-weight="400">:</tspan><tspan fill="#e5c07b">~/ForgeOS</tspan><tspan fill="#56d364"> ❯ </tspan><tspan fill="#d8e0ea">▌</tspan></text>
          </g>
        </g>
      </g>
      <rect x="11" y="210" width="338" height="10" rx="3.5" fill="${paint('deck')}" stroke="#4f5868" stroke-width=".7"/>
      <rect x="152" y="210" width="56" height="4" rx="2" fill="#0b0d12"/>
      <rect x="25" y="220" width="18" height="4" rx="1.5" fill="#14171d"/>
      <rect x="317" y="220" width="18" height="4" rx="1.5" fill="#14171d"/>
    </g>`;
  }

  // 02. EchoNav — Samsung Galaxy S26 Ultra with CameraX frame + authentic Logcat telemetry.
  function phone() {
    return `<defs>
      ${gradient('ti',['#434851','#1e2228','#353a42'])}
      <clipPath id="${key}glass"><rect x="118" y="10" width="124" height="232" rx="7"/></clipPath>
    </defs>
    <g>
      <rect x="113" y="5" width="134" height="242" rx="9" fill="#090c11" stroke="${paint('ti')}" stroke-width="2.5"/>
      <rect x="247" y="58" width="2.5" height="32" rx="1" fill="#434851"/>
      <rect x="247" y="102" width="2.5" height="17" rx="1" fill="#434851"/>
      <g clip-path="${paint('glass')}">
        <rect x="118" y="10" width="124" height="232" fill="#0f151d"/>
        <image data-echo-frame href="${typeof document==='undefined'?'assets/echonav-frame.webp':(document.querySelector('image[data-echo-frame]')?.getAttribute('href')||'')}" x="118" y="10" width="124" height="162" preserveAspectRatio="xMidYMid slice"/>
        <text x="128" y="21" font-family="${ui}" font-size="6.8" font-weight="600" fill="#fff">9:41</text>
        <circle cx="180" cy="18.5" r="2.6" fill="#05070a"/>
        <text x="232" y="21" font-family="${ui}" font-size="5.5" font-weight="700" fill="#fff" text-anchor="end">5G</text>
        <rect x="124" y="28" width="112" height="16" rx="8" fill="#0e141dd6" stroke="#ffffff2c" stroke-width=".7"/>
        <circle cx="132" cy="36" r="2.2" fill="#42e39a"/>
        <text x="138" y="38.2" font-family="${ui}" font-size="6.5" font-weight="700" fill="#fff">EchoNav</text>
        <text x="228" y="38" font-family="${ui}" font-size="5.5" fill="#b7cade" text-anchor="end">NNAPI</text>
        <path d="M156 104V94h10m28 0h10v10m0 42v10h-10m-28 0h-10v-10" fill="none" stroke="#8be4ff" stroke-width="2"/>
        <rect x="152" y="79" width="56" height="12" rx="6" fill="#0b1520e0" stroke="#8be4ff88" stroke-width=".7"/>
        <text x="180" y="87" font-family="${ui}" font-size="5.6" font-weight="600" fill="#e6f7ff" text-anchor="middle">Person · area 0.28</text>
        <path d="M118 168a9 9 0 0 1 9-9h106a9 9 0 0 1 9 9v74H118Z" fill="#111720f5"/>
        <rect x="170" y="162" width="20" height="2" rx="1" fill="#ffffff44"/>
        <text x="125" y="177" font-family="${ui}" font-size="7.6" font-weight="700" fill="#f6faff">Person very close ahead</text>
        <rect x="124" y="182" width="112" height="44" rx="4" fill="#0a0f16" stroke="#253447" stroke-width=".7"/>
        <g font-family="${mono}" font-size="4.3">
          <text x="128" y="191" fill="#7c93aa" font-weight="600">logcat · ObjectDetectorRepo</text>
          <text x="128" y="200" fill="#63d9b4">I efficientdet_lite2.tflite</text>
          <text x="128" y="209" fill="#8be4ff">D Filter: pass=true (3000ms)</text>
          <text x="128" y="218" fill="#f3b778">I TTS: "Please be careful."</text>
        </g>
        <rect x="163" y="235" width="34" height="2" rx="1" fill="#ffffffcc"/>
      </g>
    </g>`;
  }

  // 03. N.E.X.U.X — Real archival server/SQLite WAL log printout.
  function dossier() {
    const logs = [
      ['12:04:01.114','INFO','#255c44','POST /api/rounds/3/start req=8f2a'],
      ['12:04:01.121','SQL ','#2a4b78','BEGIN IMMEDIATE; INSERT round_state'],
      ['12:04:01.129','SQL ','#2a4b78','VALUES (3,1742884441,14) wal_frame=42'],
      ['12:04:01.132','HTTP','#394859','201 Created {"t_start":1742884441} 18ms'],
      ['12:04:19.408','WARN','#8e3b2e','client=p19 disconnected (ECONNRESET)'],
      ['12:04:19.412','INFO','#255c44','pause_start=1742884459 accum=0s'],
      ['12:09:42.063','HTTP','#394859','GET /api/rounds/3/state retry=1'],
      ['12:09:42.071','SQL ','#2a4b78','SELECT t_start,paused_s WHERE id=3'],
      ['12:09:42.074','INFO','#255c44','recovered t_start=1742884441 paused=323s'],
      ['12:15:00.002','WARN','#8e3b2e','deadline reached -> state="LOCKED"'],
      ['12:15:00.009','INFO','#255c44','sha256:9c4e71..7b1a single-start PASS']
    ].map(([ts, lvl, col, msg], i) => {
      const y = 76 + i * 11.4;
      return `${i % 2 ? `<rect x="47" y="${y - 7.5}" width="268" height="10" fill="#ebe5d9"/>` : ''}
        <text x="50" y="${y}" fill="#665d55">${ts}</text>
        <text x="95" y="${y}" fill="${col}" font-weight="700">[${lvl}]</text>
        <text x="120" y="${y}" fill="#231f1c">${msg}</text>`;
    }).join('');
    return `<g transform="translate(180 126) rotate(-2) translate(-180 -126)">
      <path d="M26 24h76l10 10h218q6 0 6 6v190q0 6-6 6H32q-6 0-6-6V30q0-6 6-6Z" fill="#bda88a"/>
      <rect x="38" y="34" width="286" height="196" rx="2" fill="#e2dbcd" transform="rotate(1 181 132)"/>
      <rect x="40" y="30" width="284" height="196" rx="2" fill="#f5f2eb" stroke="#d4ccbc" stroke-width="1"/>
      <rect x="40" y="30" width="284" height="24" fill="#e9e4d8"/>
      <line x1="47" y1="54" x2="317" y2="54" stroke="#2a2422" stroke-width="1.4"/>
      <text x="50" y="42" font-family="${mono}" font-size="7.2" font-weight="700" fill="#1e1a18">N.E.X.U.X / wal_round03_recovery.log</text>
      <text x="50" y="50" font-family="${mono}" font-size="5.5" fill="#5e554e">SQLite 3.45.2 (WAL) · TZ=UTC+05:30 · STATUS=RECOVERED</text>
      <text x="314" y="42" font-family="${mono}" font-size="5.5" font-weight="700" fill="#843a33" text-anchor="end">ILLUSTRATIVE</text>
      <line x1="47" y1="64" x2="317" y2="64" stroke="#c8c1b3" stroke-width=".8"/>
      <text x="50" y="61" font-family="${mono}" font-size="5.2" fill="#4c443f">ROUND_ID=nx-r03-2025   DEADLINE=12:15:00 IST</text>
      <g font-family="${mono}" font-size="5.6">${logs}</g>
      <line x1="47" y1="205" x2="317" y2="205" stroke="#2a2422" stroke-width=".8"/>
      <text x="50" y="216" font-family="${mono}" font-size="5.6" font-weight="600" fill="#4e453e">EOF · 11 entries · 1 start accepted · 0 duplicates</text>
      <g transform="translate(277 215) rotate(-3)">
        <rect x="-34" y="-7" width="68" height="14" fill="none" stroke="#8a332f" stroke-width="1"/>
        <text y="2.2" font-family="${mono}" font-size="5.8" font-weight="700" fill="#8a332f" text-anchor="middle">ARCHIVED · OK</text>
      </g>
      <rect x="260" y="21" width="38" height="16" rx="2" fill="#2b2f36"/>
    </g>`;
  }

  // 04. Extracta — Exact native iOS SwiftUI screenshot in a single Dynamic Island iPhone.
  function notes() {
    return `<defs>
      ${gradient('ti',['#434851','#1e2228','#353a42'])}
      <clipPath id="${key}ios"><rect x="118" y="10" width="124" height="232" rx="16"/></clipPath>
    </defs>
    <g>
      <rect x="113" y="5" width="134" height="242" rx="20" fill="#090c11" stroke="${paint('ti')}" stroke-width="2.5"/>
      <rect x="110.5" y="48" width="2.5" height="13" rx="1" fill="#434851"/>
      <rect x="110.5" y="68" width="2.5" height="20" rx="1" fill="#434851"/>
      <rect x="247" y="64" width="2.5" height="26" rx="1" fill="#434851"/>
      <g clip-path="${paint('ios')}">
        <rect x="118" y="10" width="124" height="232" fill="#f2f2f7"/>
        <text x="129" y="23" font-family="${ui}" font-size="6.8" font-weight="700" fill="#000">9:41</text>
        <rect x="160" y="14" width="40" height="11" rx="5.5" fill="#000"/>
        <rect x="218" y="17.5" width="13" height="6" rx="1.5" fill="none" stroke="#000" stroke-width=".9"/>
        <rect x="219.5" y="19" width="9" height="3" rx=".5" fill="#000"/>
        <text x="126" y="37" font-family="${ui}" font-size="6.5" fill="#007aff">‹ Back</text>
        <text x="126" y="52" font-family="${ui}" font-size="12.5" font-weight="700" fill="#000">Extracta</text>
        <rect x="125" y="59" width="110" height="49" rx="7" fill="#fff" stroke="#e5e5ea" stroke-width=".7"/>
        <rect x="130" y="64" width="100" height="29" rx="4" fill="#f6f7f9"/>
        <text x="134" y="72" font-family="${ui}" font-size="5.3" font-weight="600" fill="#3a3a3c">CS-304 · Systems Lab</text>
        <rect x="134" y="76" width="92" height="13" rx="3" fill="#e4f7ee" stroke="#28a673" stroke-width=".8"/>
        <text x="138" y="84.5" font-family="${ui}" font-size="5.8" font-weight="600" fill="#146244">Submit lab report · Fri 18:00</text>
        <circle cx="132" cy="100" r="2" fill="#28a673"/>
        <text x="137" y="102" font-family="${ui}" font-size="5" fill="#6e6e73">On-device Vision OCR</text>
        <text x="229" y="102" font-family="${ui}" font-size="5.4" font-weight="700" fill="#28a673" text-anchor="end">81%</text>
        <text x="130" y="121" font-family="${ui}" font-size="5" font-weight="600" fill="#6e6e73">DETECTED ITEM</text>
        <rect x="125" y="125" width="110" height="53" rx="6" fill="#fff"/>
        <g font-family="${ui}" font-size="6">
          <text x="131" y="135" fill="#000">Action</text><text x="229" y="135" font-weight="600" fill="#000" text-anchor="end">Submit lab report</text>
          <line x1="131" y1="139" x2="235" y2="139" stroke="#e5e5ea" stroke-width=".6"/>
          <text x="131" y="148" fill="#000">Due Date</text><text x="229" y="148" fill="#007aff" text-anchor="end">Fri, 6:00 PM</text>
          <line x1="131" y1="152" x2="235" y2="152" stroke="#e5e5ea" stroke-width=".6"/>
          <text x="131" y="161" fill="#000">Category</text>
          <rect x="198" y="154.5" width="32" height="9" rx="4.5" fill="#e4f7ee"/>
          <text x="214" y="161" font-size="5" font-weight="600" fill="#146244" text-anchor="middle">Deadline</text>
          <line x1="131" y1="165" x2="235" y2="165" stroke="#e5e5ea" stroke-width=".6"/>
          <text x="131" y="174" fill="#000">Confidence</text><text x="229" y="174" fill="#6e6e73" text-anchor="end">0.81 (≥ 0.78)</text>
        </g>
        <rect x="125" y="185" width="110" height="17" rx="5.5" fill="#007aff"/>
        <text x="180" y="195.8" font-family="${ui}" font-size="6.4" font-weight="600" fill="#fff" text-anchor="middle">Add to Reminders</text>
        <rect x="125" y="206" width="110" height="14" rx="5" fill="#fff" stroke="#e5e5ea" stroke-width=".6"/>
        <text x="180" y="215" font-family="${ui}" font-size="5.8" fill="#007aff" text-anchor="middle">Copy Extracted Text</text>
        <rect x="118" y="224" width="124" height="18" fill="#f9f9fb"/>
        <line x1="118" y1="224" x2="242" y2="224" stroke="#d1d1d6" stroke-width=".6"/>
        <text x="142" y="232.5" font-family="${ui}" font-size="4.8" font-weight="600" fill="#007aff" text-anchor="middle">Scan</text>
        <text x="180" y="232.5" font-family="${ui}" font-size="4.8" fill="#8e8e93" text-anchor="middle">History</text>
        <text x="218" y="232.5" font-family="${ui}" font-size="4.8" fill="#8e8e93" text-anchor="middle">Settings</text>
        <rect x="160" y="237" width="40" height="2.2" rx="1.1" fill="#000"/>
      </g>
    </g>`;
  }
  const draw = [laptop, phone, dossier, notes][index];
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${view}" viewBox="0 0 360 252" aria-hidden="true" focusable="false">
    <g fill="none" stroke="none" stroke-linecap="round" stroke-linejoin="round" font-family="Arial, sans-serif">${draw()}</g>
  </svg>`;
}

if (typeof module !== 'undefined' && module.exports) module.exports = { studies, illustration };
