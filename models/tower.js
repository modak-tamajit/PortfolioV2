// Beetel Cherry. Dimensions are in desk coordinates. In local space the
// nominal front plane is z=0. Features are built outward from that face.
export function buildTower(THREE, parent, kit) {
  const body = new THREE.Group();
  body.name = 'Beetel Cherry';
  body.position.set(3.40, 0, -0.16);
  parent.add(body);

  // Batch fixed components by finish. None of the panel fasteners, switch
  // parts or socket inserts needs an independent scene node.
  const batches = new Map();
  function place(mat, geometry, x, y, z, yaw = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    if (yaw) g.rotateY(yaw);
    g.translate(x, y, z);
    if (!batches.has(mat)) batches.set(mat, []);
    batches.get(mat).push(g);
  }
  function box(mat, x, y, z, width, height, depth, radius = 0) {
    const shape = radius
      ? kit.round(width, height, depth, radius)
      : new THREE.BoxGeometry(width, height, depth);
    place(mat, shape, x, y, z);
  }
  function panel(mat, x, y, face, width, height, depth, radius) {
    box(mat, x, y, face - depth / 2, width, height, depth, radius);
  }
  function disc(mat, x, y, face, radius, depth, sides = 28) {
    const g = new THREE.CylinderGeometry(radius, radius, depth, sides);
    place(mat, g.rotateX(Math.PI / 2), x, y, face - depth / 2);
  }
  function ring(mat, x, y, z, radius, wire, sides = 48) {
    place(mat, new THREE.TorusGeometry(radius, wire, 7, sides), x, y, z);
  }
  function paint(color, roughness, metalness = 0) {
    return new THREE.MeshStandardMaterial({ color, roughness, metalness });
  }
  const shell = paint(0x252933, .61, .33);
  const trim = paint(0x777d84, .29, .67);
  const nickel = paint(0xb9b8b2, .32, .59);
  const black = paint(0x0a0b0d, .68);
  const gunmetal = paint(0x414249, .33, .39);
  const drive = paint(0x34353a, .54, .08);
  const inset = paint(0x292a30, .53, .13);
  const satin = paint(0x212227, .32, .18);
  const control = paint(0x585960, .39, .28);
  const green = paint(0xb7d334, .42);
  const pink = paint(0xf06382, .43);
  const ivory = paint(0xcac8c0, .53);
  const pilot = paint(0x2da9ff, .27, .1);
  const readLED = paint(0x91d252, .33);

  // Powder-coated shell and side access panels.
  box(shell, 0, 2.05, -1.995, 1.944, 3.924, 3.62, .044);
  for (const side of [-1, 1]) {
    box(satin, side * .971, 2.04, -1.995, .032, 3.82, 3.536, .012);
    box(gunmetal, side * .978, 3.972, -1.996, .011, .016, 3.545);
    box(black, side * .971, .118, -1.996, .009, .015, 3.49);
    for (const z of [-.31, -3.535]) {
      box(black, side * .788, .065, z, .287, .13, .297, .025);
    }
    for (const y of [.238, 3.843]) {
      const screw = new THREE.CylinderGeometry(.031, .031, .013, 12);
      place(trim, screw.rotateZ(Math.PI / 2), side * .988, y, -3.64);
      box(black, side * .995, y, -3.64, .002, .039, .006);
    }
  }

  // Round intake and the horizontal bank of vents below the expansion bays.
  // A punched steel grille uses one repeating, hand-drawn hexagonal pattern.
  const grilleCanvas = document.createElement('canvas');
  grilleCanvas.width = grilleCanvas.height = 256;
  const gc = grilleCanvas.getContext('2d');
  gc.fillStyle = '#464851';
  gc.fillRect(0, 0, 256, 256);
  for (let j = -1; j < 24; j++) {
    for (let i = -1; i < 20; i++) {
      const u = i * 14 + (j & 1) * 7, v = j * 12;
      gc.beginPath();
      for (let k = 0; k <= 6; k++) {
        gc.lineTo(u + Math.sin(k * Math.PI / 3) * 6.7, v + Math.cos(k * Math.PI / 3) * 6.7);
      }
      gc.fillStyle = '#040509';
      gc.fill();
    }
  }
  const meshMap = new THREE.CanvasTexture(grilleCanvas);
  meshMap.colorSpace = THREE.SRGBColorSpace;
  const steelMesh = paint(0xcccccc, .48, .32);
  steelMesh.map = meshMap;
  place(steelMesh, new THREE.CircleGeometry(.54, 48), -.992, 2.499, -2.462, -Math.PI / 2);
  place(gunmetal, new THREE.TorusGeometry(.548, .016, 6, 48), -.992, 2.499, -2.462, -Math.PI / 2);
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 14; col++) {
      const z = -3.197 + col * .116;
      box(black, -.989, 1.025 + row * .08, z, .007, .039, .082);
      box(gunmetal, -.991, 1.002 + row * .08, z, .006, .009, .079);
    }
  }

  // Rear service panel, PSU, motherboard shield and expansion slots.
  box(trim, 0, 2.05, -3.81, 1.855, 3.768, .025);
  box(gunmetal, .01, 3.45, -3.83, 1.727, .774, .018);
  place(steelMesh, new THREE.PlaneGeometry(1.073, .687), .284, 3.45, -3.84, Math.PI);
  box(black, -.503, 3.481, -3.83, .373, .255, .02);
  box(nickel, -.556, 2.315, -3.828, .56, 1.278, .016);
  for (let i = 0; i < 5; i++) {
    box(black, -.556, 1.85 + i * .228, -3.831, .43, .104, .017);
    box(gunmetal, .004, .38 + i * .24, -3.83, 1.604, .163, .018);
  }
  place(steelMesh, new THREE.CircleGeometry(.504, 36), .346, 2.297, -3.832, Math.PI);

  // Rolled front edge, bright return lip, deep lower fascia and sunken bays.
  panel(gunmetal, 0, 2.043, -.047, 2, 3.994, .258, .09);
  panel(trim, 0, 2.05, -.029, 1.991, 3.967, .184, .084);
  panel(satin, 0, 2.05, 0, 1.978, 3.947, .184, .083);
  panel(black, 0, .128, .003, 1.828, .022, .012);
  panel(black, 0, 3.06, .011, 1.876, 1.805, .15, .068);
  panel(gunmetal, 0, 3.053, .019, 1.845, 1.787, .138, .064);
  panel(inset, 0, 3.065, .027, 1.824, 1.758, .133, .06);
  // LG optical drive (ejectable tray at y=3.713) and lower blanking plates.
  panel(black, 0, 3.609, .035, 1.681, .519, .044, .018);
  panel(drive, 0, 3.61, .047, 1.647, .483, .041, .014);
  panel(black, 0, 3.713, .053, 1.539, .24, .034, .014);
  const trayGroup = new THREE.Group();
  const drawerBezel = new THREE.Mesh(kit.round(1.504, .211, .033, .014), drive);
  drawerBezel.position.set(0, 3.713, .047);
  const trayDeck = new THREE.Mesh(kit.round(1.38, .036, .82, .008), satin);
  trayDeck.position.set(0, 3.635, -.38);
  const discWell = new THREE.Mesh(new THREE.CylinderGeometry(.52, .52, .016, 36), black);
  discWell.position.set(0, 3.658, -.39);
  trayGroup.add(drawerBezel, trayDeck, discWell);
  body.add(trayGroup);
  panel(black, 0, 3.487, .05, 1.617, .009, .008);
  panel(black, .642, 3.448, .056, .164, .079, .041, .019);
  panel(control, .642, 3.45, .068, .124, .046, .031, .014);
  disc(black, .378, 3.525, .051, .012, .008, 12);
  disc(black, .347, 3.428, .053, .034, .012, 16);
  disc(readLED, .347, 3.428, .057, .014, .008, 16);
  for (const [x, y, w, h] of [[0, 3.084, 1.67, .51], [-.246, 2.614, 1.178, .325]]) {
    panel(black, x, y, .034, w, h, .024, .01);
    panel(drive, x, y, .048, w - .032, h - .032, .042, .015);
  }

  // The front I/O bank has separate sockets, metal shells, tongue inserts
  // and exposed contacts, in the same order as the original machine.
  panel(gunmetal, 0, 2.032, .008, 1.024, .24, .045, .019);
  panel(black, 0, 2.032, .019, .978, .214, .042, .02);
  for (const side of [-1, 1]) {
    const x = side * .312;
    panel(ivory, x, 2.032, .029, .286, .174, .025, .008);
    panel(trim, x, 2.048, .036, .187, .079, .021);
    panel(black, x, 2.048, .039, .165, .063, .021);
    panel(ivory, x, 2.058, .043, .144, .025, .018);
    for (let i = 0; i < 4; i++) {
      panel(nickel, x + (i - 1.5) * .031, 2.05, .046, .015, .014, .012);
    }
    const jackX = side * .081;
    panel(side === -1 ? green : pink, jackX, 2.032, .03, .147, .174, .023, .006);
    disc(trim, jackX, 2.049, .04, .052, .021);
    disc(black, jackX, 2.049, .043, .036, .012);
  }

  // Compact tactile power button and small status LED beside it.
  const py = 1.38;
  disc(black, 0, py, .018, .175, .022, 48);
  ring(nickel, 0, py, .024, .156, .009, 48);
  disc(control, 0, py, .042, .136, .026, 48);
  ring(gunmetal, 0, py, .043, .128, .005, 48);
  place(black, new THREE.TorusGeometry(.052, .0065, 6, 36, Math.PI * 1.62)
    .rotateZ(.69 * Math.PI), 0, py, .045);
  box(black, 0, py + .038, .045, .013, .064, .008);
  disc(black, -.31, py, .014, .022, .012, 24);
  disc(pilot, -.31, py, .019, .012, .010, 24);
  for (const y of [1.333, 1.05, .87]) {
    panel(black, .717, y, .004, .488, .019, .01);
    panel(trim, .712, y - .007, .007, .46, .006, .011);
    disc(black, .477, y, .009, .055, .019);
    ring(control, .477, y, .01, .041, .006, 24);
    disc(gunmetal, .477, y, .018, .033, .016);
  }

  // A single original decal atlas keeps the screen-printed legends crisp
  // while close to the cabinet, without spending a draw call per inscription.
  const atlas = document.createElement('canvas');
  atlas.width = 1024;
  atlas.height = 512;
  const ink = atlas.getContext('2d');
  const decal = new THREE.CanvasTexture(atlas);
  decal.colorSpace = THREE.SRGBColorSpace;
  decal.anisotropy = 4;
  const labels = new THREE.MeshBasicMaterial({
    map: decal, color: 0xeee7dc, transparent: true, depthWrite: false, toneMapped: false
  });
  function imprint(x, y, z, w, h, u, v, tw, th) {
    const g = new THREE.PlaneGeometry(w, h);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (u + uv.getX(i) * tw) / atlas.width, 1 - (v + (1 - uv.getY(i)) * th) / atlas.height);
    }
    place(labels, g, x, y, z);
  }
  function text(label, font, x, y, color = '#fffaf0') {
    ink.fillStyle = color;
    ink.font = font;
    ink.textBaseline = 'middle';
    ink.textAlign = 'center';
    ink.fillText(label, x, y);
  }
  ink.fillStyle = '#e82d52';
  ink.beginPath();
  ink.arc(100, 76, 55, 0, 2 * Math.PI);
  ink.fill();
  ink.strokeStyle = '#fffef6';
  ink.lineWidth = 6;
  ink.beginPath();
  ink.arc(100, 76, 43, 0, Math.PI * 1.77);
  ink.lineTo(130, 76);
  ink.lineTo(145, 76);
  ink.moveTo(100, 43);
  ink.lineTo(100, 100);
  ink.lineTo(112, 100);
  ink.stroke();
  ink.fillStyle = ink.strokeStyle;
  ink.beginPath();
  ink.arc(82, 59, 6, 0, Math.PI * 2);
  ink.fill();
  text('LG', '900 90px Arial', 229, 81);
  imprint(0, 3.714, .065, .273, .127, 0, 0, 327, 150);
  text('DVD', 'italic 900 73px Arial', 451, 62);
  ink.beginPath();
  ink.ellipse(451, 102, 79, 10, 0, 0, Math.PI * 2);
  ink.fill();
  text('MULTI RECORDER', 'bold 16px Arial', 451, 129);
  imprint(-.603, 3.716, .065, .184, .112, 337, 0, 228, 150);
  text('beetel', '110px Georgia, serif', 198, 235);
  text('Cherry', 'bold 94px Arial', 605, 235);
  imprint(-.595, 1.785, .0025, .456, .159, 0, 156, 395, 157);
  imprint(.616, .338, .0025, .422, .144, 408, 156, 393, 157);

  const foil = ink.createLinearGradient(0, 329, 145, 478);
  foil.addColorStop(0, '#043284');
  foil.addColorStop(.43, '#187bd6');
  foil.addColorStop(.48, '#1254a5');
  foil.addColorStop(1, '#002a7a');
  ink.fillStyle = foil;
  ink.fillRect(18, 331, 147, 147);
  ink.strokeStyle = '#a2dfff';
  ink.lineWidth = 3;
  ink.beginPath();
  ink.ellipse(91, 394, 68, 43, -.32, 0, Math.PI * 2);
  ink.stroke();
  text('intel', 'italic bold 52px Arial', 91, 387);
  text('inside', 'italic 24px Arial', 94, 418);
  ink.fillStyle = '#fff';
  ink.fillRect(18, 450, 147, 18);
  ink.fillStyle = '#e28335';
  ink.fillRect(139, 450, 26, 18);
  panel(nickel, .648, 2.028, .012, .225, .225, .029, .012);
  imprint(.648, 2.028, .014, .218, .218, 18, 331, 147, 147);

  text('USB', 'bold 73px Arial', 306, 405, '#28232a');
  for (const x of [-.312, .312]) imprint(x, 1.978, .035, .085, .039, 205, 354, 202, 103);
  ink.strokeStyle = '#171720';
  ink.lineWidth = 9;
  ink.beginPath();
  ink.arc(500, 407, 39, Math.PI, Math.PI * 2);
  ink.stroke();
  ink.fillStyle = ink.strokeStyle;
  ink.fillRect(456, 407, 19, 30);
  ink.fillRect(525, 407, 19, 30);
  ink.beginPath();
  ink.arc(639, 408, 29, 0, Math.PI);
  ink.moveTo(639, 437);
  ink.lineTo(639, 451);
  ink.moveTo(621, 451);
  ink.lineTo(657, 451);
  ink.stroke();
  ink.fillRect(623, 370, 32, 52);
  imprint(-.081, 1.976, .036, .042, .039, 443, 351, 114, 108);
  imprint(.081, 1.976, .036, .042, .039, 582, 351, 114, 110);

  for (const [finish, pieces] of batches) {
    const geometry = pieces.length === 1 ? pieces[0] : kit.merge(pieces);
    const mesh = new THREE.Mesh(geometry, finish);
    mesh.castShadow = finish === shell || finish === satin || finish === gunmetal;
    mesh.receiveShadow = finish !== labels;
    body.add(mesh);
  }

  function setPower(on) {
    pilot.color.setHex(on ? 0x67d8ff : 0x1e242c);
    pilot.emissive.setHex(on ? 0x2f8fff : 0);
    pilot.emissiveIntensity = on ? .95 : 0;
    readLED.color.setHex(on ? 0x99e754 : 0x263023);
    readLED.emissive.setHex(on ? 0x78c33b : 0);
  }
  setPower(true);
  const power = new THREE.Vector3(0, py, .05).add(body.position);
  const eject = new THREE.Vector3(.642, 3.45, .07).add(body.position);
  const jack = new THREE.Vector3(-.081, 2.032, .05).add(body.position);
  return { power, eject, jack, setPower, setTray(t) { trayGroup.position.z = t * .76; } };
}
