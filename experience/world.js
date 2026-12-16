import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { tour } from "./ui.js";

const GAP = 36;
const IDS = ["door", "glasses", "hall", "founder", "travel", "lobby", "play", "lounge", "dirt", "pool", "hangar", "dinos", "motors", "helix"];
const anchor = {};
IDS.forEach((id, i) => { anchor[id] = i * GAP; });
anchor.end = anchor.helix;

const CAM = {
  door: { y: 0.4, z: 13.5, look: 0 },
  glasses: { y: 0.35, z: 4.6, look: -0.35 },
  hall: { y: 1.7, z: 12, look: 0.5 },
  founder: { y: 1.15, z: 7.2, look: 0.15 },
  travel: { y: 0.55, z: 6.4, look: -0.15 },
  lobby: { y: 1.9, z: 13, look: 0.4 },
  play: { y: 1.7, z: 11, look: 0.55 },
  lounge: { y: 1.55, z: 11, look: 0.35 },
  dirt: { y: 2.4, z: 12, look: 0.1 },
  pool: { y: 2.1, z: 12, look: 0.5 },
  hangar: { y: 2, z: 14, look: 0.35 },
  dinos: { y: 1.8, z: 13, look: 0.45 },
  motors: { y: 1.35, z: 8.5, look: 0.15 },
  helix: { y: 1.2, z: 9.5, look: 0.4 },
  end: { y: 1.2, z: 9.5, look: 0.4 },
};

function marbleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const g = canvas.getContext("2d");
  g.fillStyle = "#161310";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 48; i++) {
    g.strokeStyle = `rgba(230,220,200,${0.03 + Math.random() * 0.07})`;
    g.lineWidth = 1 + Math.random() * 2;
    g.beginPath();
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    g.moveTo(x, y);
    for (let k = 0; k < 7; k++) {
      x += (Math.random() - 0.5) * 140;
      y += (Math.random() - 0.5) * 90;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function cardTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 720;
  const g = canvas.getContext("2d");
  g.fillStyle = "#140406";
  g.fillRect(0, 0, 512, 720);
  g.strokeStyle = "#e3c374";
  g.lineWidth = 10;
  g.strokeRect(28, 28, 456, 664);
  g.fillStyle = "#f6f1e6";
  g.font = "600 40px sans-serif";
  g.fillText("BLOOD DIAMOND", 52, 130);
  g.fillStyle = "#e3c374";
  g.font = "600 26px sans-serif";
  g.fillText("1/1   CONCEPT SLAB", 52, 180);
  g.fillStyle = "#9b1c2e";
  g.beginPath();
  g.arc(256, 390, 100, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#f6f1e6";
  g.font = "22px sans-serif";
  g.fillText("Not a listing", 52, 640);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function panelTexture(title, sub, chart) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const g = canvas.getContext("2d");
  g.fillStyle = "rgba(10,12,16,0.82)";
  g.fillRect(0, 0, 512, 320);
  g.strokeStyle = "#e3c374";
  g.lineWidth = 6;
  g.strokeRect(10, 10, 492, 300);
  g.fillStyle = "#e3c374";
  g.font = "600 26px sans-serif";
  g.fillText(title, 32, 58);
  g.fillStyle = "#f4efe4";
  g.font = "22px sans-serif";
  g.fillText(sub, 32, 104);
  g.font = "18px sans-serif";
  g.fillStyle = "#c8c2b6";
  g.fillText("Preview — not live", 32, 280);
  if (chart) {
    g.beginPath();
    g.strokeStyle = "#8fd6c4";
    g.lineWidth = 4;
    const pts = [[40, 210], [110, 180], [180, 196], [250, 140], [330, 160], [430, 100]];
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeDbot(mats) {
  const group = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: 0x3a3428, metalness: 0.7, roughness: 0.32, envMap: mats.env });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xe3c374, emissive: 0xe3c374, emissiveIntensity: 0.9 });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.58, 0.3), body);
  torso.position.y = 1.15;
  group.add(torso);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.32), mats.gold);
  trim.position.y = 1.38;
  group.add(trim);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.3), body);
  head.position.y = 1.64;
  group.add(head);
  const eye = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.03), eyeMat);
  eye.position.set(0, 1.64, 0.16);
  group.add(eye);
  const limb = (x, y) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.08), body);
    mesh.position.y = -0.23;
    pivot.add(mesh);
    group.add(pivot);
    return pivot;
  };
  const armL = limb(-0.32, 1.22);
  const armR = limb(0.32, 1.22);
  const legL = limb(-0.12, 0.72);
  const legR = limb(0.12, 0.72);
  return {
    group,
    update(t, moving) {
      const swing = moving ? Math.sin(t * 8) : Math.sin(t * 1.6) * 0.2;
      armL.rotation.x = swing * 0.7;
      armR.rotation.x = -swing * 0.7;
      legL.rotation.x = -swing * 0.8;
      legR.rotation.x = swing * 0.8;
      if (!moving) group.position.y = -3.5 + Math.sin(t * 2) * 0.03;
    },
  };
}

function baseRoom(mats) {
  const group = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.CircleGeometry(9, 28), mats.floor);
  deck.rotation.x = -Math.PI / 2;
  deck.position.y = -3.2;
  group.add(deck);
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(20, 12), mats.black);
  backdrop.position.set(0, 1.4, -6);
  group.add(backdrop);
  return group;
}

function buildDoor(mats) {
  const group = baseRoom(mats);
  const frame = new THREE.Mesh(new THREE.TorusGeometry(4.15, 0.28, 12, 40), mats.bronze);
  group.add(frame);
  const hinge = new THREE.Group();
  hinge.position.x = -3.55;
  group.add(hinge);
  const slab = new THREE.Mesh(new THREE.CylinderGeometry(3.65, 3.65, 0.42, 40), mats.steel);
  slab.rotation.x = Math.PI / 2;
  slab.position.x = 3.55;
  hinge.add(slab);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.06, 8, 32), mats.gold);
  ring.position.set(3.55, 0, 0.24);
  hinge.add(ring);
  const bolts = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.55, 10), mats.bronze);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(3.55 + Math.cos(a) * 2.85, Math.sin(a) * 2.85, 0.32);
    bolt.userData.home = bolt.position.clone();
    bolt.userData.dir = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
    hinge.add(bolt);
    bolts.push(bolt);
  }
  const wheel = new THREE.Group();
  wheel.position.set(3.55, 0, 0.42);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.16, 24), mats.bronze);
  disc.rotation.x = Math.PI / 2;
  wheel.add(disc);
  for (let i = 0; i < 3; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.08), mats.gold);
    spoke.rotation.z = (i / 3) * Math.PI;
    wheel.add(spoke);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.22, 12), mats.gold);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);
  hinge.add(wheel);
  group.userData.setOpen = (p) => {
    const retract = Math.min(1, p / 0.72);
    const swing = Math.max(0, (p - 0.7) / 0.3);
    bolts.forEach((bolt) => {
      bolt.position.copy(bolt.userData.home).addScaledVector(bolt.userData.dir, -0.48 * retract);
    });
    wheel.rotation.z = -p * Math.PI * 2;
    hinge.rotation.y = -swing * 0.85;
  };
  return group;
}

function buildGlasses(mats) {
  const group = baseRoom(mats);
  const table = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.45, 0.2, 32), mats.marble);
  table.position.y = -1.05;
  group.add(table);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.9, 12), mats.bronze);
  pedestal.position.y = -2.1;
  group.add(pedestal);
  const glasses = new THREE.Group();
  glasses.position.set(0.85, -0.55, 0.35);
  glasses.scale.setScalar(1.45);
  glasses.rotation.set(-0.42, 0.2, 0.06);
  const lens = new THREE.Mesh(
    new THREE.SphereGeometry(0.7, 32, 18, Math.PI * 0.12, Math.PI * 0.76, Math.PI * 0.38, Math.PI * 0.28),
    mats.glass,
  );
  lens.scale.set(1.75, 0.7, 0.85);
  glasses.add(lens);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.055, 0.1), mats.steel);
  brow.position.set(0, 0.26, 0.12);
  glasses.add(brow);
  const temple = new THREE.BoxGeometry(0.055, 0.045, 0.8);
  const left = new THREE.Mesh(temple, mats.steel);
  left.position.set(-0.74, 0.1, -0.32);
  const right = left.clone();
  right.position.x = 0.74;
  glasses.add(left, right);
  group.add(glasses);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 14), mats.marble);
  head.position.set(-1.55, -0.15, -0.35);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.38, 10), mats.marble);
  neck.position.set(-1.55, -0.5, -0.35);
  group.add(head, neck);
  return group;
}

function buildHall(mats) {
  const group = baseRoom(mats);
  const archMat = mats.gold;
  for (const x of [-4.2, 4.2]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 6.2, 12), archMat);
    col.position.set(x, -0.1, -2);
    group.add(col);
  }
  const arch = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.12, 8, 24, Math.PI), mats.bronze);
  arch.position.set(0, 2.8, -2);
  arch.rotation.z = Math.PI;
  group.add(arch);
  const panels = new THREE.Group();
  const specs = [
    ["Friends", "Sample names hidden", false],
    ["Creators", "Sample shelf", false],
    ["Card market", "Sample line", true],
    ["House", "Sample room", false],
  ];
  specs.forEach((spec, i) => {
    const mat = new THREE.MeshStandardMaterial({
      map: panelTexture(spec[0], spec[1], spec[2]),
      transparent: true,
      roughness: 0.2,
      metalness: 0.05,
      envMap: mats.env,
    });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.45), mat);
    const col = i % 2;
    const row = Math.floor(i / 2);
    panel.position.set(1.2 + col * 2.7, 0.9 - row * 1.75, -0.2);
    const rim = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.6), mats.gold);
    rim.position.copy(panel.position);
    rim.position.z -= 0.03;
    panels.add(rim, panel);
  });
  panels.visible = false;
  group.add(panels);
  group.userData.panels = panels;
  return group;
}

function buildFounder(mats) {
  const group = baseRoom(mats);
  const chrome = new THREE.Mesh(new THREE.CircleGeometry(2.2, 28), mats.chrome);
  chrome.rotation.x = -Math.PI / 2;
  chrome.position.y = -3.15;
  group.add(chrome);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 1.1, 16), mats.steel);
  stand.position.y = -2.5;
  group.add(stand);
  const face = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 1.9, 0.06),
    new THREE.MeshStandardMaterial({ map: cardTexture(), roughness: 0.42, metalness: 0.08, envMap: mats.env }),
  );
  face.position.set(0, -1.15, 0.1);
  const acrylic = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.05, 0.12), mats.glass);
  acrylic.position.set(0, -1.15, 0);
  group.add(acrylic, face);
  for (let i = 0; i < 8; i++) {
    const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), mats.ruby);
    const a = (i / 8) * Math.PI * 2;
    gem.position.set(Math.cos(a) * 1.15, -3.05, Math.sin(a) * 1.15);
    group.add(gem);
  }
  return group;
}

function buildTravel(mats) {
  const group = baseRoom(mats);
  const ring = (color, x) => {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.08, 10, 28),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1, roughness: 0.3, metalness: 0.15 }),
    );
    mesh.position.set(x, -0.6, -1);
    group.add(mesh);
    return mesh;
  };
  group.userData.red = ring(0xb4232a, 0.5);
  group.userData.blue = ring(0x2f6adf, 2.9);
  return group;
}

function buildLobby() {
  const group = new THREE.Group();
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x10233a, metalness: 0.35, roughness: 0.45 });
  const deck = new THREE.Mesh(new THREE.CircleGeometry(9, 24), floorMat);
  deck.rotation.x = -Math.PI / 2;
  deck.position.y = -3.2;
  group.add(deck);
  const line = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 8), new THREE.MeshBasicMaterial({ color: 0xe3c374 }));
  line.rotation.x = -Math.PI / 2;
  line.position.y = -3.15;
  group.add(line);
  for (let side = 0; side < 2; side++) {
    for (let i = 0; i < 7; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x0e1218,
        emissive: i < 4 ? 0x8a6a28 : 0x1d3a32,
        emissiveIntensity: 0.85,
      });
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.15, 0.12), mat);
      slot.position.set(-2.2 + i * 1.15, -0.3, side === 0 ? 2.2 : -0.4);
      slot.userData.slot = true;
      group.add(slot);
    }
  }
  return group;
}

function silhouette(mats) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x14120f, roughness: 0.7, metalness: 0.05 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.7, 4, 8), mat);
  body.position.y = 0.7;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mat);
  head.position.y = 1.35;
  group.add(body, head);
  return group;
}

function buildPlay(mats) {
  const group = baseRoom(mats);
  const turf = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 7),
    new THREE.MeshStandardMaterial({ color: 0x1d3a28, roughness: 0.85 }),
  );
  turf.rotation.x = -Math.PI / 2;
  turf.position.y = -3.18;
  group.add(turf);
  const thrower = silhouette(mats);
  thrower.position.set(-2.4, -3.2, 0.2);
  const catcher = silhouette(mats);
  catcher.position.set(2.4, -3.2, 0.2);
  group.add(thrower, catcher);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 8, 20), mats.gold);
  ring.position.set(2.4, -1.7, 0.2);
  group.add(ring);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), mats.bronze);
  ball.position.set(-2.2, -2.1, 0.4);
  group.add(ball);
  group.userData.ball = ball;
  return group;
}

function buildLounge(mats) {
  const group = baseRoom(mats);
  const couch = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 1.1), mats.bronze);
  couch.position.set(0, -2.7, 0.4);
  group.add(couch);
  for (let i = 0; i < 5; i++) {
    const person = silhouette(mats);
    person.position.set(-2.2 + i * 1.1, -3.2, i % 2 ? 1.4 : -0.8);
    group.add(person);
  }
  return group;
}

function buildDirt(mats) {
  const group = baseRoom(mats);
  const dirt = new THREE.Mesh(
    new THREE.CircleGeometry(7, 24),
    new THREE.MeshStandardMaterial({ color: 0x6a4a32, roughness: 0.95 }),
  );
  dirt.rotation.x = -Math.PI / 2;
  dirt.position.y = -3.18;
  group.add(dirt);
  const curve = new THREE.EllipseCurve(0, 0, 4.2, 2.3, 0, Math.PI * 2, false, 0);
  const pts = curve.getPoints(48).map((p) => new THREE.Vector3(p.x, -3.05, p.y));
  const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xe3c374 }));
  group.add(line);
  const atv = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.28, 0.45), mats.bronze);
  const wheelGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.12, 10);
  const wL = new THREE.Mesh(wheelGeo, mats.steel);
  wL.rotation.z = Math.PI / 2;
  wL.position.set(-0.28, -0.12, 0.22);
  const wR = wL.clone();
  wR.position.z = -0.22;
  const rider = silhouette(mats);
  rider.scale.setScalar(0.55);
  rider.position.y = 0.15;
  atv.add(shell, wL, wR, rider);
  group.add(atv);
  group.userData.atv = atv;
  return group;
}

function buildPool(mats) {
  const group = baseRoom(mats);
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(2.4, 24),
    new THREE.MeshStandardMaterial({ color: 0x1c4c66, metalness: 0.2, roughness: 0.15, transparent: true, opacity: 0.9 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(2.6, -3.12, 0);
  group.add(water);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.2, 1.6, 0.2),
    new THREE.Vector3(-1.2, 0.7, 0.6),
    new THREE.Vector3(0.8, -0.6, 0.3),
    new THREE.Vector3(2.6, -2.4, 0),
  ]);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.28, 8, false), mats.gold);
  group.add(tube);
  const riders = [0, 0.33].map(() => {
    const rider = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), mats.steel);
    group.add(rider);
    return rider;
  });
  group.userData.curve = curve;
  group.userData.riders = riders;
  return group;
}

function buildHangar(mats) {
  const group = baseRoom(mats);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.7, 1.5), mats.steel);
  hull.position.set(-1.6, -2.5, 0);
  const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, 0.4, 12), mats.bronze);
  turret.position.set(-1.2, -2.0, 0);
  group.add(hull, turret);
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 0.7), mats.steel);
  body.position.set(2.2, -2.2, 0.4);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.28), mats.bronze);
  tail.position.set(3.3, -1.9, 0.4);
  const rotor = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.04, 0.12), mats.gold);
  rotor.position.set(2.2, -1.7, 0.4);
  const skid = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.5), mats.steel);
  skid.position.set(2.2, -2.6, 0.4);
  group.add(body, tail, rotor, skid);
  return group;
}

function dinosaur(scale, mats) {
  const group = new THREE.Group();
  const hide = new THREE.MeshStandardMaterial({ color: 0x6e5a3a, roughness: 0.8 });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.1 * scale, 0.55 * scale, 0.45 * scale), hide);
  torso.position.y = 0.7 * scale;
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.28 * scale, 0.7 * scale, 0.22 * scale), hide);
  neck.position.set(0.55 * scale, 1.15 * scale, 0);
  neck.rotation.z = -0.5;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.45 * scale, 0.22 * scale, 0.2 * scale), hide);
  head.position.set(0.9 * scale, 1.35 * scale, 0);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(1.1 * scale, 0.16 * scale, 0.16 * scale), hide);
  tail.position.set(-0.9 * scale, 0.75 * scale, 0);
  tail.rotation.z = 0.3;
  const legGeo = new THREE.BoxGeometry(0.16 * scale, 0.55 * scale, 0.16 * scale);
  const legL = new THREE.Mesh(legGeo, hide);
  legL.position.set(0.25 * scale, 0.28 * scale, 0.16 * scale);
  const legR = legL.clone();
  legR.position.z = -0.16 * scale;
  group.add(torso, neck, head, tail, legL, legR);
  return group;
}

function buildDinos(mats) {
  const group = baseRoom(mats);
  const rex = dinosaur(1.7, mats);
  rex.position.set(-0.4, -3.2, 0);
  const raptor = dinosaur(0.85, mats);
  raptor.position.set(2.4, -3.2, 1);
  raptor.rotation.y = -0.6;
  group.add(rex, raptor);
  group.userData.rex = rex;
  group.userData.raptor = raptor;
  return group;
}

function buildMotors(mats) {
  const group = baseRoom(mats);
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 0.12, 28), mats.steel);
  pad.position.y = -3.1;
  group.add(pad);
  const car = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.38, 1.05), mats.crystal);
  body.position.y = 0.35;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.32, 0.9), mats.crystal);
  cabin.position.set(-0.15, 0.65, 0);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.9), mats.crystal);
  nose.position.set(1.15, 0.28, 0);
  const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.16, 12);
  const wheels = [[-0.85, 0.55], [-0.85, -0.55], [0.9, 0.55], [0.9, -0.55]].map(([x, z]) => {
    const w = new THREE.Mesh(wheelGeo, mats.gold);
    w.rotation.z = Math.PI / 2;
    w.position.set(x, 0.28, z);
    return w;
  });
  car.add(body, cabin, nose, ...wheels);
  car.position.y = -3.05;
  group.add(car);
  group.userData.car = car;
  return group;
}

function buildHelix(mats, mobile) {
  const group = new THREE.Group();
  const curveFor = (phase) => {
    const pts = [];
    const steps = mobile ? 40 : 72;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = t * Math.PI * 8 + phase;
      pts.push(new THREE.Vector3(Math.cos(a) * 2.5, (t - 0.5) * 15, Math.sin(a) * 2.5));
    }
    return new THREE.CatmullRomCurve3(pts);
  };
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curveFor(0), mobile ? 48 : 90, 0.045, 5, false), mats.gold));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curveFor(Math.PI), mobile ? 48 : 90, 0.045, 5, false), mats.gold));
  const count = mobile ? 24 : 40;
  const capsules = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.12, 0.22, 3, 6), mats.gold, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const a = t * Math.PI * 8 + (i % 2) * Math.PI;
    dummy.position.set(Math.cos(a) * 2.5, (t - 0.5) * 15, Math.sin(a) * 2.5);
    dummy.lookAt(0, dummy.position.y, 0);
    dummy.updateMatrix();
    capsules.setMatrixAt(i, dummy.matrix);
  }
  group.add(capsules);
  const stars = mobile ? 280 : 700;
  const positions = new Float32Array(stars * 3);
  for (let i = 0; i < stars; i++) {
    const r = 7 + Math.random() * 16;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(ph) * Math.cos(th);
    positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  group.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xf3e6c0, size: 0.045, sizeAttenuation: true })));
  return group;
}

export function start() {
  const canvas = document.querySelector("#gl");
  if (!canvas) return;
  const mobile = matchMedia("(max-width: 800px)").matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: "high-performance" });
  } catch (err) {
    throw new Error("WebGL failed: " + (err && err.message ? err.message : "no context"));
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  let pixel = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(pixel);
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x100e0c, 22, 70);
  scene.background = new THREE.Color(0x070605);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  const map = marbleTexture();
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.04, transmission: 1, thickness: mobile ? 0.35 : 0.55,
    ior: 1.5, iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessRange: [100, 420],
    transparent: true, envMap: env, envMapIntensity: 1.4,
  });
  const crystal = new THREE.MeshPhysicalMaterial({
    color: 0xd7f6ff, metalness: 0.02, roughness: 0.06, transmission: 0.94, thickness: 0.6,
    ior: 1.45, iridescence: 0.9, transparent: true, envMap: env, envMapIntensity: 1.3,
  });
  const mats = {
    env,
    gold: new THREE.MeshStandardMaterial({ color: 0xd4b15a, metalness: 0.92, roughness: 0.28, envMap: env }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x8d5a32, metalness: 0.82, roughness: 0.36, envMap: env }),
    steel: new THREE.MeshStandardMaterial({ color: 0xb7c0c8, metalness: 0.9, roughness: 0.22, envMap: env }),
    black: new THREE.MeshStandardMaterial({ color: 0x100e0c, metalness: 0.4, roughness: 0.55, envMap: env }),
    floor: new THREE.MeshStandardMaterial({ color: 0x4a4036, metalness: 0.45, roughness: 0.28, envMap: env, map }),
    marble: new THREE.MeshStandardMaterial({ color: 0xd9d3c8, metalness: 0.15, roughness: 0.28, envMap: env, map }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xf2f6f8, metalness: 1, roughness: 0.06, envMap: env }),
    ruby: new THREE.MeshStandardMaterial({ color: 0x9b1c2e, metalness: 0.25, roughness: 0.18, emissive: 0x3a0610, emissiveIntensity: 0.45, envMap: env }),
    glass,
    crystal,
  };
  mats.gold.envMapIntensity = 1.45;
  mats.bronze.envMapIntensity = 1.25;
  mats.steel.envMapIntensity = 1.4;
  mats.chrome.envMapIntensity = 1.5;

  scene.add(new THREE.HemisphereLight(0xfff3dd, 0x2a2118, 1.35));
  const sun = new THREE.DirectionalLight(0xffe0b0, 1.8);
  sun.position.set(6, 10, 8);
  scene.add(sun);
  const lamp = new THREE.PointLight(0xe3c374, 14, 30);
  scene.add(lamp);

  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 80);
  const groups = new Map();
  const builders = {
    door: () => buildDoor(mats),
    glasses: () => buildGlasses(mats),
    hall: () => buildHall(mats),
    founder: () => buildFounder(mats),
    travel: () => buildTravel(mats),
    lobby: () => buildLobby(),
    play: () => buildPlay(mats),
    lounge: () => buildLounge(mats),
    dirt: () => buildDirt(mats),
    pool: () => buildPool(mats),
    hangar: () => buildHangar(mats),
    dinos: () => buildDinos(mats),
    motors: () => buildMotors(mats),
    helix: () => buildHelix(mats, mobile),
  };
  const ensure = (id) => {
    if (!builders[id] || groups.has(id)) return groups.get(id);
    const group = builders[id]();
    group.position.x = anchor[id];
    scene.add(group);
    groups.set(id, group);
    return group;
  };
  ensure("door");
  ensure("glasses");

  const dbot = makeDbot(mats);
  dbot.group.position.set(1.6, -3.5, 0.6);
  scene.add(dbot.group);

  let travelT = -1;
  let shownDoor = 0;
  let running = true;
  let idleFrames = 0;
  addEventListener("vault-travel", () => {
    travelT = 0;
    ensure("travel");
  });
  addEventListener("vault-assemble", () => {
    const lobby = groups.get("lobby");
    if (!lobby) return;
    lobby.traverse((obj) => {
      if (obj.userData && obj.userData.slot && obj.material && obj.material.emissive) {
        obj.material.emissive.set(0xc9a24a);
      }
    });
  });

  const nodes = () => [...document.querySelectorAll("main section[data-room]")];
  const scrollFloat = () => {
    const list = nodes();
    if (!list.length) return 0;
    const mid = window.innerHeight * 0.5;
    let idx = 0;
    for (let i = 0; i < list.length; i++) {
      const r = list[i].getBoundingClientRect();
      if (r.top + r.height * 0.5 < mid) idx = i;
    }
    const a = list[idx];
    const b = list[idx + 1];
    if (!b) return idx;
    const ac = a.getBoundingClientRect().top + a.getBoundingClientRect().height * 0.5;
    const bc = b.getBoundingClientRect().top + b.getBoundingClientRect().height * 0.5;
    const span = bc - ac || 1;
    return idx + Math.min(1, Math.max(0, (mid - ac) / span));
  };

  const camPos = new THREE.Vector3();
  const look = new THREE.Vector3();
  let slow = 0;
  let travelClock = 0;
  const loop = (ms) => {
    const t = ms * 0.001;
    const dt = Math.min(0.05, t - travelClock || 0.016);
    travelClock = t;
    const list = nodes();
    const f = scrollFloat();
    const i0 = Math.min(list.length - 1, Math.max(0, Math.floor(f)));
    const i1 = Math.min(list.length - 1, i0 + 1);
    const u = f - Math.floor(f);
    const id0 = list[i0] ? list[i0].dataset.room : "door";
    const id1 = list[i1] ? list[i1].dataset.room : id0;
    ensure(id0);
    ensure(id1);
    const near = IDS.indexOf(id0);
    if (near >= 0) {
      if (IDS[near + 1]) ensure(IDS[near + 1]);
      if (IDS[near - 1]) ensure(IDS[near - 1]);
    }
    const c0 = CAM[id0] || CAM.door;
    const c1 = CAM[id1] || c0;
    const x = anchor[id0] + (anchor[id1] - anchor[id0]) * u;
    const y = c0.y + (c1.y - c0.y) * u;
    let z = c0.z + (c1.z - c0.z) * u;
    const lookY = c0.look + (c1.look - c0.look) * u;
    if (id0 === "door") z += tour.door * 0.6;
    if (mobile && id0 === "door") z += 3.2;
    camPos.set(x, y, z);
    look.set(x, lookY, 0);
    const follow = 1 - Math.exp(-Math.max(dt, 0.016) * 3.4);
    camera.position.lerp(camPos, follow);
    camera.lookAt(look);
    lamp.position.set(x + 1.5, y + 1.2, 2);

    shownDoor += (tour.door - shownDoor) * (1 - Math.exp(-Math.max(dt, 0.016) * 7));
    const door = groups.get("door");
    if (door && door.userData.setOpen) door.userData.setOpen(shownDoor);
    const hall = groups.get("hall");
    if (hall && hall.userData.panels) hall.userData.panels.visible = tour.glasses;
    const portals = groups.get("travel");
    if (portals) {
      if (portals.userData.red) portals.userData.red.rotation.z = t * 0.8;
      if (portals.userData.blue) portals.userData.blue.rotation.z = -t * 0.8;
    }
    const play = groups.get("play");
    if (play && play.userData.ball) {
      const ball = play.userData.ball;
      const age = tour.snapAt > 0 ? (performance.now() - tour.snapAt) / 1000 : 99;
      if (age < 1.5) {
        const p = age / 1.5;
        ball.position.set(-2.2 + p * 4.6, -2.05 + Math.sin(p * Math.PI) * 1.5, 0.45);
      } else {
        ball.position.set(-2.2, -2.05, 0.45);
      }
    }
    const dirt = groups.get("dirt");
    if (dirt && dirt.userData.atv) {
      const p = (t * 0.12) % 1;
      const ang = p * Math.PI * 2;
      dirt.userData.atv.position.set(Math.cos(ang) * 4.2, -2.85, Math.sin(ang) * 2.3);
      dirt.userData.atv.rotation.y = -ang + Math.PI / 2;
    }
    const pool = groups.get("pool");
    if (pool && pool.userData.riders) {
      const speed = 0.05 * tour.slide;
      pool.userData.riders.forEach((rider, i) => {
        const p = pool.userData.curve.getPointAt((t * speed + i * 0.45) % 1);
        rider.position.copy(p);
      });
    }
    const dinos = groups.get("dinos");
    if (dinos && dinos.userData.rex) {
      dinos.userData.rex.rotation.y = Math.sin(t * 0.4) * 0.15;
      dinos.userData.raptor.position.y = -3.2 + Math.abs(Math.sin(t * 2)) * 0.05;
    }
    const motors = groups.get("motors");
    if (motors && motors.userData.car) motors.userData.car.rotation.y += dt * 0.25;
    const helix = groups.get("helix");
    if (helix) helix.rotation.y += dt * 0.12;

    if (travelT >= 0) {
      travelT += dt / 2.5;
      const u = Math.min(1, travelT);
      const base = anchor.travel;
      let px = base;
      let scale = 1;
      if (u < 0.35) px = base + 0.5;
      else if (u < 0.5) { px = base + 0.5; scale = 1 - (u - 0.35) / 0.15; }
      else if (u < 0.65) { px = base + 2.9; scale = (u - 0.5) / 0.15; }
      else px = base + 2.9 + ((u - 0.65) / 0.35) * 0.5;
      dbot.group.position.set(px, -3.5, 0.2);
      dbot.group.scale.setScalar(Math.max(0.05, scale) * 2.2);
      dbot.group.rotation.y = Math.PI / 2;
      dbot.update(t, true);
      if (travelT >= 1) travelT = -1;
    } else {
      const goal = id0 === "door" ? x + 4.6 : x + 1.5;
      const gap = goal - dbot.group.position.x;
      const moving = Math.abs(gap) > 0.08;
      dbot.group.scale.setScalar(2.2);
      if (Math.abs(gap) > 6) dbot.group.position.x = goal;
      else dbot.group.position.x += gap * Math.min(1, dt * 5);
      dbot.group.position.z += (0.6 - dbot.group.position.z) * Math.min(1, dt * 2);
      dbot.group.position.y = -3.5;
      dbot.group.rotation.y = moving ? (goal > dbot.group.position.x ? Math.PI / 2 : -Math.PI / 2) : 0.35;
      dbot.update(t, moving);
    }

    renderer.render(scene, camera);
    if (dt > 0.024) slow += 1;
    else slow = Math.max(0, slow - 1);
    if (slow > 40 && pixel > 0.8) {
      pixel = Math.max(0.8, pixel * 0.85);
      renderer.setPixelRatio(pixel);
      slow = 0;
    }
    const settled = camera.position.distanceTo(camPos) < 0.04 && Math.abs(shownDoor - tour.door) < 0.01 && travelT < 0;
    const ambient = id0 === "helix" || id0 === "dirt" || id0 === "pool" || id0 === "motors" || id0 === "travel";
    const snapping = tour.snapAt > 0 && performance.now() - tour.snapAt < 1700;
    if (settled && !ambient && !snapping) idleFrames += 1;
    else idleFrames = 0;
    if (idleFrames > 20) {
      running = false;
      renderer.setAnimationLoop(null);
    }
  };

  const wake = () => {
    if (document.hidden || running) return;
    running = true;
    idleFrames = 0;
    renderer.setAnimationLoop(loop);
  };
  renderer.setAnimationLoop(loop);
  addEventListener("scroll", wake, { passive: true });
  addEventListener("pointerdown", wake);
  addEventListener("keydown", wake);
  document.addEventListener("vault-travel", wake);
  document.addEventListener("vault-assemble", wake);
  addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    wake();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      running = false;
      renderer.setAnimationLoop(null);
    } else wake();
  });
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    document.documentElement.classList.add("no-gl");
    renderer.setAnimationLoop(null);
  });
}
