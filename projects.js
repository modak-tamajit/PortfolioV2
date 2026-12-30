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
    "example": "Start a round and lose the reply. Recover the saved deadline, then compare it with a deliberate pause.",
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

function illustration(index) {
  const repeat = (n, fn) => Array.from({length:n},(_,i)=>'<g style="animation-delay:-'+i*.12+'s">'+fn(i)+'</g>').join('');
  const graphics = [
    () => repeat(12,i=>'<path transform="translate('+i*31+' 0)" fill="currentColor" fill-opacity="'+([0,1,4,7,8,9].includes(i) ? .15 : .77)+'" d="M10 38l18-15 28 9-18 15zM10 38v48l28 10V47M38 96l18-15V32"/>'),
    () => repeat(48,i=>{const h=4+Math.abs(Math.sin(.24*i)*Math.sin(i*.48)*48);return '<path stroke-width="5" d="M'+(12+i*8)+' '+(60-h)+'v'+(2*h)+'"/>';}),
    () => repeat(12,i=>'<ellipse cx="200" cy="60" rx="158" ry="44" transform="rotate('+(i-6)*3+' 200 60)"/>')+'<circle cx="200" cy="60" r="18" fill="currentColor"/>',
    () => repeat(11,i=>'<rect x="'+(47+14*i)+'" y="'+(13+2*i)+'" width="172" height="75" rx="6" fill="#0d2935"/>')+'<path d="M204 52h112m-112 17h80m-80 17h95" stroke-width="4"/>'
  ];
  return '<svg class="graphic" viewBox="0 0 400 120" aria-hidden="true">'+graphics[index]()+'</svg>';
}

if (typeof module !== 'undefined' && module.exports) module.exports = { studies, illustration };
