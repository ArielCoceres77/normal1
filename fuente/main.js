// Recorrido de las residentes · presentación académica 3D con humanas digitales que conversan
// Ocho postas: siete residentes (una por posta, cada una con su camino) y la última, todas juntas (multiagente).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Conversation } from '@elevenlabs/client';
import { LOGO_ENSRP } from './imagenes.js';

const $ = (id) => document.getElementById(id);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
let semilla = 7; const rnd = (a = 0, b = 1) => { semilla = (semilla * 16807) % 2147483647; return a + (b - a) * ((semilla - 1) / 2147483646); };
const esperar = (s) => new Promise((r) => setTimeout(r, s * 1000));

// ---------------- elenco ----------------
const PJ = {
  noelia: { nombre: 'Noelia', creadora: 'Noelia Bordón', agente: 'agent_7801m8d7n5q8fktv93h4jx9v6kj5', color: '#F5B82E', rx: /\b(noelia|noe)\b/,
    fig: { piel: '#e9c09e', pelo: '#5a3620', peinado: 'lacio', corbata: 'corbatin', colorCorbata: '#2f8f4e', labios: '#c4566a', ojos: '#5a3a1a', accesorio: 'carpeta' } },
  silvia: { nombre: 'Silvia', creadora: 'Silvia N. S. Sezella', agente: 'agent_6201m8d7prmhf0zahae2ypm8pm7z', color: '#F472B6', rx: /\b(silvia|silvi|sezella)\b/,
    fig: { piel: '#f2d2ba', pelo: '#d8b25a', peinado: 'ondas', labios: '#e48aa0', ojos: '#b07a2a', ceja: '#9a7432', accesorio: 'tablilla' } },
  eli: { nombre: 'Eli', creadora: 'Elizabeth Ramírez', agente: 'agent_5001m8d7nbgpfy3a7bkxw10v9kph', color: '#EF4444', rx: /\b(eli|ely|elizabeth|ramirez)\b/,
    fig: { piel: '#f4d8c5', pelo: '#2e1d14', peinado: 'lacio', corbata: 'corbatin', colorCorbata: '#2f8f4e', labios: '#b3121f', ojos: '#3a2416', ceja: '#22160f', pin: true, altura: 1.07 } },
  anamaria: { nombre: 'Ana María', creadora: 'Ana María Ferreyra', agente: 'agent_1801m8d7ndeyf4wtf998ezvq46bm', color: '#34D399', rx: /\b(ana maria|anamaria|ana|anita|ferreyra)\b/,
    fig: { piel: '#f2d2bc', pelo: '#d6b06c', peinado: 'lacio', labios: '#c0505a', ojos: '#4a6a3a', ceja: '#9a7432', accesorio: 'cv' } },
  margarita: { nombre: 'Margarita', creadora: 'Esther Margarita González', agente: 'agent_9701m8d7py0cfmtam5nq0ad3bpdj', color: '#84CC16', rx: /\b(margarita|marga|esther|gonzalez)\b/,
    fig: { piel: '#c99572', pelo: '#3e2414', peinado: 'lacio', corbata: 'corbata', colorCorbata: '#7ccf8a', labios: '#a8505a', ojos: '#151010', ceja: '#22140c', accesorio: 'libro' } },
  mabi: { nombre: 'Mabi', creadora: 'Yenni Mabel Servín', agente: 'agent_5901m8d7nm98fh890gphat5hrzaj', color: '#60A5FA', rx: /\b(mabi|mabel|yenni|servin)\b/,
    fig: { piel: '#f7dac7', pelo: '#e2b34a', peinado: 'ondas', labios: '#d9202f', ojos: '#4f9fd6', delineado: '#1f5fd0', ceja: '#a07a32', accesorio: 'linterna' } },
  romina: { nombre: 'Romina', creadora: 'Romina Paola Díaz', agente: 'agent_3901m8d7nrr6favbjr7wqve91crv', color: '#A78BFA', rx: /\b(romina|romi|pandora)\b/,
    fig: { piel: '#e5bb98', pelo: '#5b3a24', peinado: 'melena', labios: '#e08fa3', ojos: '#4a2c18', accesorio: 'caja' } },
  regente: { nombre: 'Juan Carlos', creadora: null, agente: null, color: '#E5E7EB', rx: /\b(juan carlos|regente)\b/,
    fig: { piel: '#b98262', pelo: '#9c9c9a', peinado: 'canoso', corbata: 'corbata', colorCorbata: '#141416', lunares: true, traje: '#2b2e37', ojos: '#3a2416', ancho: 1.18, accesorio: 'canasta', hombre: true } },
};
for (const k in PJ) Object.assign(PJ[k].fig, { nombre: PJ[k].nombre, color: PJ[k].color });
const AGENTES = ['noelia', 'silvia', 'eli', 'anamaria', 'margarita', 'mabi', 'romina'];

// ---------------- las postas ----------------
// tema: estilo del camino que lleva a la posta (la clase o la historia de cada una)
const POSTAS = [
  { key: 'noelia', tema: 'diario', titulo: 'De lectores a periodistas', curso: '2.º año F · la noticia',
    tarjetas: [['La propuesta', 'Diez clases sobre la noticia: paratextos, pirámide invertida, noticias digitales y noticias falsas. Los chicos iban a escribir las suyas.'],
      ['La libreta', '«La libreta del periodista»: seis preguntas básicas para armar una noticia. Un ejemplo de transposición didáctica.'],
      ['El logro', 'El producto final fue un diario con las noticias de los estudiantes. Volvió a la residencia en 2026 y la terminó.']] },
  { key: 'silvia', tema: 'cotejo', titulo: 'Planificar para que piensen', curso: '3.º y 5.º año · textos argumentativos',
    tarjetas: [['Su recorrido', 'De la observación en primer año a dos etapas de residencia en cuarto: tercer año y quinto año del Ciclo Orientado.'],
      ['Camilloni', '«Una clase que invita a pensar a los alumnos es una buena clase»: coherencia entre objetivos, medios y estrategias.'],
      ['Evaluar', 'Lista de cotejo para registrar evidencias de aprendizaje y una autoevaluación sobre textos argumentativos.']] },
  { key: 'eli', tema: 'mitos', titulo: 'Mitos en un lapbook', curso: '1.º año D · mitos clásicos',
    tarjetas: [['Primero D', 'Diez clases sobre mitos clásicos con estrategias lúdicas. La producción final fue un lapbook.'],
      ['Sexto A', 'Textos académicos y funcionales que terminaron en videocurrículums.'],
      ['Lo aprendido', 'La planificación como hipótesis de trabajo, la evaluación formativa y vínculos con respeto, empatía y escucha.']] },
  { key: 'anamaria', tema: 'camara', titulo: 'Cartas, currículum y cámara', curso: '6.º año · el ámbito laboral',
    tarjetas: [['Sexto año', 'Avisos clasificados, currículum vitae, carta de presentación, videocurrículum y entrevista laboral.'],
      ['La anécdota', 'Un alumno dijo que no es lo mismo filmarse para los amigos que para postularse a un trabajo: cambia el propósito.'],
      ['Escribir', 'Planificar, textualizar, revisar y reescribir, respetando los tiempos de cada uno. Algunos le agradecieron el currículum.']] },
  { key: 'margarita', tema: 'pampa', titulo: 'Fierro sigue cabalgando', curso: 'Literatura gauchesca · denuncia social',
    tarjetas: [['Martín Fierro', 'La primera parte de «El gaucho Martín Fierro», de José Hernández, con cantos seleccionados e imágenes ampliadas.'],
      ['Intertextualidad', 'El Martín Fierro como hipotexto; «El fin», de Borges, entre sus hipertextos.'],
      ['Antes', '«Colgado de los tobillos», de Orlando Van Bredam: quién cuenta y desde dónde.']] },
  { key: 'mabi', tema: 'misterio', titulo: 'Cuentos que dan miedo', curso: '3.º año · fantástico y terror',
    tarjetas: [['La clase', 'Características del cuento fantástico y del cuento de terror, con imágenes, audios y sonidos.'],
      ['Si volviera', 'Mantendría contenidos y recursos, pero pediría comparar ambos tipos de cuento y justificar con ejemplos.'],
      ['Con IA', 'Le dio movimiento a una escena de «El desentierro de la angelita».']] },
  { key: 'romina', tema: 'pandora', titulo: 'La caja de Pandora', curso: '5.º año · núcleos narrativos',
    tarjetas: [['La clase', 'Núcleos narrativos y la transformación del protagonista en los cantos VI, VII y VIII de «La ida».'],
      ['El reloj', 'La dificultad fue el tiempo: pausas para el vocabulario gauchesco. Hoy prepararía un glosario.'],
      ['Pandora', 'Representó sus cuatro años con Pandora: la caja guarda descubrimientos, dificultades y aprendizajes.']] },
  { key: 'todas', tema: 'escuela', titulo: 'Todas juntas', curso: 'Residencia IV · ENS «República del Paraguay»',
    tarjetas: [['La charla', 'Ahora conversan todas: preguntale a cualquiera por su nombre y las demás se suman.'],
      ['Cohorte', 'Profesorado de Educación Secundaria en Lengua y Literatura, cohorte 2023-2026.'],
      ['Acompañaron', 'Prof. generalista Emilia Claes · Equipo de práctica: Beatriz Mendoza y Ariel Cóceres.']] },
];

// ---------------- escena ----------------
const lienzo = $('lienzo');
const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 600);
scene.fog = new THREE.Fog('#bfe3f2', 40, 170);
scene.background = new THREE.Color('#bfe3f2');
const hemi = new THREE.HemisphereLight('#ffffff', '#8a7a5a', 1.15); scene.add(hemi);
const sol = new THREE.DirectionalLight('#fff3dc', 2.1); sol.position.set(30, 50, 20); sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 140 });
scene.add(sol, sol.target);
function ajustar() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 1 ? 70 : 50; camera.updateProjectionMatrix(); }
addEventListener('resize', ajustar); ajustar();

const MAT = {}; const mat = (c, r = 0.5, m = 0, extra = {}) => { const k = c + r + m + JSON.stringify(extra); return MAT[k] || (MAT[k] = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...extra })); };
function malla(geo, m, x = 0, y = 0, z = 0, padre = scene, sombra = true) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = sombra; o.receiveShadow = true; padre.add(o); return o; }

// lienzos de texto
function lienzoTxt(w, h, dibujar) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); dibujar(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function ajustarFuente(g, txt, max, px, fam) { let p = px; do { g.font = `${fam.replace('{p}', p)}`; p -= 4; } while (g.measureText(txt).width > max && p > 20); }
function cartelNombre(nombre, color) {
  const tex = lienzoTxt(2048, 512, (g, w, h) => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; ajustarFuente(g, nombre.toUpperCase(), w - 120, 380, '{p}px "EMA Titulo"');
    g.lineJoin = 'round'; g.lineWidth = 46; g.strokeStyle = '#1a1420'; g.strokeText(nombre.toUpperCase(), w / 2, h / 2 + 16);
    g.fillStyle = color; g.fillText(nombre.toUpperCase(), w / 2, h / 2 + 16);
    g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.55)'; g.strokeText(nombre.toUpperCase(), w / 2 - 4, h / 2 + 10);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.25), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
  m.renderOrder = 5; return m;
}

// ---------------- figuras: muñecas 3D de animación (cabeza grande, ojos grandes con color, sonrisa) ----------------
function figuraPop(f) {
  const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
  const piel = mat(f.piel, 0.62), traje = mat(f.traje || '#1b1b20', 0.62), solapa = mat(f.traje ? '#3a3e4a' : '#2a2a31', 0.5), camisa = mat('#f7f6f1', 0.55), pelo = mat(f.pelo, 0.5, 0.02), zapato = mat('#0d0d10', 0.22, 0.1);
  const W = f.ancho || 1, H = f.altura || 1;
  // piernas con pantalón negro y zapatos (con taco las chicas)
  for (const s of [-1, 1]) {
    malla(new THREE.CylinderGeometry(0.058 * W, 0.05, 0.4 * H, 14), traje, s * 0.065 * W, 0.24 * H, 0, cuerpo);
    malla(new RoundedBoxGeometry(0.1, 0.06, 0.16, 3, 0.025), zapato, s * 0.065 * W, 0.04, 0.025, cuerpo);
    if (!f.hombre) malla(new THREE.CylinderGeometry(0.012, 0.015, 0.05, 8), zapato, s * 0.065 * W, 0.03, -0.045, cuerpo);
  }
  const yC = 0.44 * H; // cintura
  // saco: torso y faldón
  malla(new THREE.CapsuleGeometry(0.115 * W, 0.16, 6, 18), traje, 0, yC + 0.15, 0, cuerpo).scale.set(1, 1, 0.72);
  if (f.hombre) malla(new THREE.SphereGeometry(0.13 * W, 20, 14), traje, 0, yC + 0.07, 0.03, cuerpo).scale.set(1, 0.85, 0.85);
  malla(new THREE.CylinderGeometry(0.118 * W, 0.128 * W, 0.12, 18, 1, true), traje, 0, yC - 0.01, 0, cuerpo).scale.z = 0.74;
  // camisa blanca, cuello y solapas
  const v = new THREE.Shape(); v.moveTo(-0.055, 0); v.lineTo(0.055, 0); v.lineTo(0, -0.16); v.closePath();
  malla(new THREE.ShapeGeometry(v), camisa, 0, yC + 0.29, 0.086, cuerpo, false);
  for (const s of [-1, 1]) { const c = new THREE.Shape(); c.moveTo(0, 0); c.lineTo(s * 0.05, 0.005); c.lineTo(s * 0.035, -0.04); c.closePath(); malla(new THREE.ShapeGeometry(c), camisa, 0, yC + 0.292, 0.09, cuerpo, false);
    const l = new THREE.Shape(); l.moveTo(s * 0.055, 0); l.lineTo(s * 0.085, -0.02); l.lineTo(s * 0.012, -0.17); l.lineTo(0, -0.16); l.closePath(); malla(new THREE.ShapeGeometry(l), solapa, 0, yC + 0.29, 0.088, cuerpo, false); }
  for (const y of [0.09, 0.03]) malla(new THREE.SphereGeometry(0.009, 8, 6), mat('#0a0a0a', 0.2), 0.012, yC + y, 0.088, cuerpo, false);
  if (f.corbata === 'corbatin') { const cm = mat(f.colorCorbata, 0.4); for (const s of [-1, 1]) { const o = malla(new THREE.ConeGeometry(0.022, 0.045, 4), cm, s * 0.022, yC + 0.28, 0.093, cuerpo, false); o.rotation.z = s * Math.PI / 2; } malla(new THREE.SphereGeometry(0.012, 10, 8), cm, 0, yC + 0.28, 0.096, cuerpo, false); }
  if (f.corbata === 'corbata') { let cm = mat(f.colorCorbata, 0.4);
    if (f.lunares) { const t = lienzoTxt(32, 96, (g2, w, h) => { g2.fillStyle = '#121214'; g2.fillRect(0, 0, w, h); g2.fillStyle = '#eee'; for (let y = 4; y < h; y += 9) for (let x = (y / 9) % 2 ? 4 : 9; x < w; x += 10) { g2.beginPath(); g2.arc(x, y, 1.6, 0, 7); g2.fill(); } }); cm = new THREE.MeshStandardMaterial({ map: t, roughness: 0.45 }); }
    malla(new THREE.BoxGeometry(0.026, 0.14, 0.006), cm, 0, yC + 0.2, 0.092, cuerpo, false); malla(new THREE.BoxGeometry(0.03, 0.022, 0.012), cm, 0, yC + 0.28, 0.094, cuerpo, false); }
  if (f.pin) malla(new THREE.CylinderGeometry(0.012, 0.012, 0.005, 14), mat('#d9b44a', 0.25, 0.7), -0.062, yC + 0.235, 0.09, cuerpo, false).rotation.x = Math.PI / 2;
  // el nombre bordado en el saco
  const nombre = f.nombre || '';
  const tn = lienzoTxt(512, 160, (g2, w, h) => { g2.fillStyle = f.color || '#fbbf24'; g2.beginPath(); g2.roundRect(4, 4, w - 8, h - 8, 34); g2.fill(); g2.strokeStyle = '#ffffff'; g2.setLineDash([12, 9]); g2.lineWidth = 7; g2.beginPath(); g2.roundRect(18, 18, w - 36, h - 36, 24); g2.stroke(); g2.setLineDash([]); g2.fillStyle = '#16121c'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; let p = 104; do { g2.font = `900 ${p}px "EMA Grito"`; p -= 4; } while (g2.measureText(nombre).width > w - 70 && p > 30); g2.fillText(nombre, w / 2, h / 2 + 4); });
  const placa = malla(new THREE.PlaneGeometry(0.19, 0.06), new THREE.MeshStandardMaterial({ map: tn, roughness: 0.75 }), 0.03 * W + 0.03, yC + 0.13, 0.087, cuerpo, false); placa.rotation.y = 0.1;
  // brazos (hombro como pivote) con puño de camisa
  const brazos = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.125 * W, yC + 0.27, 0); cuerpo.add(p); malla(new THREE.CapsuleGeometry(0.036, 0.2, 4, 12), traje, 0, -0.13, 0, p); malla(new THREE.CylinderGeometry(0.035, 0.035, 0.025, 12), camisa, 0, -0.255, 0, p, false); malla(new THREE.SphereGeometry(0.036, 14, 10), piel, 0, -0.29, 0.005, p).scale.set(0.9, 1.1, 0.8); p.rotation.z = s * 0.1; return p; });
  const mano = new THREE.Group(); mano.position.set(0, -0.29, 0.05); brazos[0].add(mano);
  const acc = f.accesorio;
  if (acc === 'carpeta') malla(new RoundedBoxGeometry(0.13, 0.17, 0.02, 2, 0.006), mat('#f2c21b', 0.5), 0, 0.01, 0, mano);
  if (acc === 'tablilla') { malla(new RoundedBoxGeometry(0.13, 0.17, 0.015, 2, 0.005), mat('#a8774a', 0.6), 0, 0.01, 0, mano); const t = lienzoTxt(100, 130, (g2, w, h) => { g2.fillStyle = '#fbfaf5'; g2.fillRect(0, 0, w, h); g2.strokeStyle = '#16a34a'; g2.lineWidth = 6; for (let i = 0; i < 4; i++) { g2.strokeRect(8, 10 + i * 30, 16, 16); g2.beginPath(); g2.moveTo(10, 18 + i * 30); g2.lineTo(16, 24 + i * 30); g2.lineTo(26, 8 + i * 30); g2.stroke(); g2.fillStyle = '#9ca3af'; g2.fillRect(32, 16 + i * 30, 56, 5); } }); malla(new THREE.PlaneGeometry(0.1, 0.13), new THREE.MeshStandardMaterial({ map: t }), 0, 0, 0.009, mano, false); }
  if (acc === 'cv') { const t = lienzoTxt(128, 160, (g2, w, h) => { g2.fillStyle = '#fbfaf5'; g2.fillRect(0, 0, w, h); g2.fillStyle = '#1f2937'; g2.font = '900 46px "EMA Grito"'; g2.fillText('CV', 14, 52); g2.fillStyle = '#9ca3af'; for (let i = 0; i < 7; i++) g2.fillRect(14, 72 + i * 12, 96 - (i % 3) * 18, 6); }); malla(new THREE.PlaneGeometry(0.13, 0.165), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide }), 0, 0.01, 0.005, mano, false); }
  if (acc === 'libro') { malla(new RoundedBoxGeometry(0.12, 0.16, 0.035, 2, 0.008), mat('#7a2e1e', 0.6), 0, 0.01, 0, mano); malla(new THREE.BoxGeometry(0.11, 0.15, 0.026), mat('#f3ead2', 0.8), 0.006, 0.01, 0, mano); }
  if (acc === 'linterna') { const o = malla(new THREE.CylinderGeometry(0.022, 0.03, 0.12, 12), mat('#2b2b30', 0.3, 0.5), 0, 0.01, 0, mano); o.rotation.x = Math.PI / 2; malla(new THREE.CircleGeometry(0.025, 14), new THREE.MeshBasicMaterial({ color: '#fff3b0' }), 0, 0.01, 0.062, mano, false); }
  if (acc === 'caja') { malla(new RoundedBoxGeometry(0.15, 0.11, 0.12, 2, 0.01), mat('#a5622a', 0.55), 0, 0.01, 0, mano); malla(new THREE.BoxGeometry(0.16, 0.025, 0.13), mat('#e2b13c', 0.35, 0.5), 0, 0.075, 0, mano); }
  let canasta = null;
  if (acc === 'canasta') { canasta = new THREE.Group(); mano.add(canasta); malla(new THREE.CylinderGeometry(0.1, 0.075, 0.08, 16, 1, true), mat('#b5874a', 0.8, 0, { side: THREE.DoubleSide }), 0, -0.02, 0.03, canasta); const asa = malla(new THREE.TorusGeometry(0.085, 0.008, 6, 20, Math.PI), mat('#8a5f2e', 0.8), 0, 0.01, 0.03, canasta); asa.rotation.y = Math.PI / 2;
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; malla(new THREE.SphereGeometry(0.03, 10, 8), mat('#e0aa52', 0.6), Math.cos(a) * 0.05, 0.02 + (i % 2) * 0.01, 0.03 + Math.sin(a) * 0.05, canasta).scale.set(1, 0.75, 1); } }
  // cuello y cabeza grande
  malla(new THREE.CylinderGeometry(0.03, 0.034, 0.06, 12), piel, 0, yC + 0.31, 0, cuerpo);
  const cabeza = new THREE.Group(); cabeza.position.y = yC + 0.33; cuerpo.add(cabeza);
  const R = 0.165; const cy = R * 0.95;
  malla(new THREE.SphereGeometry(R, 40, 30), piel, 0, cy, 0, cabeza).scale.set(1, 1.04, 0.96);
  malla(new THREE.SphereGeometry(R * 0.72, 30, 20), piel, 0, cy - R * 0.38, R * 0.18, cabeza).scale.set(1, 0.8, 0.9); // mejillas y mentón
  for (const s of [-1, 1]) malla(new THREE.SphereGeometry(0.03, 12, 10), piel, s * R * 0.98, cy - 0.01, 0, cabeza).scale.set(0.5, 1, 0.8);
  malla(new THREE.SphereGeometry(0.017, 12, 10), mat(f.piel, 0.4), 0, cy - 0.025, R * 0.97, cabeza).scale.set(1.1, 0.8, 0.9); // nariz
  const ojos = [], parpados = [];
  for (const s of [-1, 1]) {
    const ojo = new THREE.Group(); ojo.position.set(s * 0.066, cy + 0.008, R * 0.8); cabeza.add(ojo);
    malla(new THREE.SphereGeometry(0.05, 24, 18), mat('#ffffff', 0.12), 0, 0, 0, ojo, false).scale.set(0.95, 1.15, 0.6);
    malla(new THREE.SphereGeometry(0.036, 22, 16), mat(f.ojos || '#5a3a1a', 0.15), 0, -0.003, 0.018, ojo, false).scale.set(1, 1.08, 0.45);
    malla(new THREE.SphereGeometry(0.017, 14, 10), mat('#050505', 0.1), 0, -0.003, 0.029, ojo, false).scale.set(1, 1.1, 0.4);
    malla(new THREE.SphereGeometry(0.007, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0.012, 0.013, 0.034, ojo, false);
    // delineado y pestañas
    const del = malla(new THREE.TorusGeometry(0.05, 0.005, 6, 22, Math.PI), mat(f.delineado || '#121212', 0.3), 0, 0.002, 0.012, ojo, false); del.scale.set(0.95, 1.12, 1);
    if (!f.hombre) for (const k of [-1, 0, 1]) { const p = malla(new THREE.BoxGeometry(0.004, 0.016, 0.003), mat('#121212', 0.3), s * (0.03 + k * 0.006) * 1 + k * 0.004, 0.044 - Math.abs(k) * 0.004, 0.014, ojo, false); p.rotation.z = -s * (0.6 + k * 0.25); }
    const par = malla(new THREE.SphereGeometry(0.052, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), piel, 0, 0, 0, ojo, false); par.scale.set(0.98, 0.05, 0.64); parpados.push(par);
    ojos.push(ojo);
    const ceja = malla(new THREE.CapsuleGeometry(0.006, 0.045, 4, 8), mat(f.ceja || (f.hombre ? '#8b8b88' : '#4a2e1c'), 0.6), s * 0.066, cy + 0.08, R * 0.86, cabeza, false); ceja.rotation.z = Math.PI / 2 + s * 0.12;
    malla(new THREE.CircleGeometry(0.022, 16), new THREE.MeshBasicMaterial({ color: '#f29b9b', transparent: true, opacity: 0.35 }), s * 0.095, cy - 0.04, R * 0.86 + 0.012, cabeza, false).lookAt(s * 0.5, cy - 0.04, 2);
  }
  // boca: sonrisa y boca abierta al hablar
  const sonrisa = malla(new THREE.TorusGeometry(0.03, 0.0055, 8, 20, Math.PI), mat(f.hombre ? '#8a4a3a' : f.labios, 0.35), 0, cy - 0.055, R * 0.9, cabeza, false); sonrisa.rotation.z = Math.PI;
  const boca = malla(new THREE.SphereGeometry(0.024, 16, 10), mat('#5a1a1f', 0.5), 0, cy - 0.062, R * 0.86, cabeza, false); boca.scale.set(1, 0.05, 0.5);
  // pelo
  const P = f.peinado;
  const casco = malla(new THREE.SphereGeometry(R * 1.07, 36, 22, 0, Math.PI * 2, 0, Math.PI * 0.56), pelo, 0, cy + 0.005, -0.012, cabeza); casco.rotation.x = -0.32;
  if (P === 'lacio' || P === 'ondas' || P === 'melena') {
    const largo = P === 'melena' ? 0.2 : 0.36;
    const atras = malla(new THREE.CapsuleGeometry(R * 0.92, largo, 6, 18), pelo, 0, cy - largo / 2 + 0.02, -0.07, cabeza); atras.scale.set(1.05, 1, 0.55);
    for (const s of [-1, 1]) { const m = malla(new THREE.CapsuleGeometry(0.04, largo * 0.85, 4, 10), pelo, s * R * 0.98, cy - largo * 0.42, 0.025, cabeza); m.rotation.z = s * 0.06; }
    // flequillo de costado
    const fl = malla(new THREE.SphereGeometry(R * 0.75, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), pelo, -0.03, cy + 0.075, 0.055, cabeza); fl.scale.set(1.15, 0.42, 0.85); fl.rotation.set(0.5, 0, 0.32);
    if (P === 'ondas') for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, y = cy - Math.floor(i / 2) * 0.06; malla(new THREE.SphereGeometry(0.045, 12, 10), pelo, s * R * (1 + (i % 4 === 0 ? 0.08 : 0)), y, -0.02 - (i % 3) * 0.04, cabeza); }
  }
  if (P === 'canoso') { const canas = mat('#d4d3cf', 0.6); for (const [x, y, z, r, c] of [[-0.09, 0.14, 0.06, 0.06, 1], [-0.02, 0.16, 0.07, 0.065, 0], [0.06, 0.15, 0.06, 0.06, 1], [0.12, 0.1, 0.03, 0.055, 0], [-0.13, 0.08, 0, 0.05, 0], [0, 0.13, -0.08, 0.07, 1], [0.13, 0.05, -0.05, 0.05, 1], [-0.13, 0.03, -0.06, 0.05, 1]]) malla(new THREE.SphereGeometry(r, 14, 10), c ? canas : pelo, x, cy + y - 0.02, z, cabeza); }
  g.scale.setScalar(3.2);
  const estado = { habla: 0, mira: null, gesto: 0, t0: Math.random() * 10, parpadeo: 2 + Math.random() * 3 };
  function actualizar(t, dt, nivel) {
    estado.habla = lerp(estado.habla, nivel, 0.45);
    const k = estado.habla, tt = t + estado.t0;
    boca.scale.set(1 - k * 0.15, 0.05 + k * 0.9, 0.5); sonrisa.scale.set(1 - k * 0.2, 1 - k * 0.3, 1);
    cuerpo.position.y = Math.sin(tt * 1.6) * 0.002;
    cuerpo.rotation.y = Math.sin(tt * 0.5) * 0.04;
    cabeza.rotation.z = Math.sin(tt * 0.9) * 0.05 + k * Math.sin(tt * 6) * 0.06;
    cabeza.rotation.x = -0.04 + k * Math.sin(tt * 4.3) * 0.06;
    let objetivo = 0; if (estado.mira) { const p = g.worldToLocal(estado.mira.clone()); objetivo = clamp(Math.atan2(p.x, p.z), -0.7, 0.7); }
    cabeza.rotation.y = lerp(cabeza.rotation.y, objetivo, 0.08);
    estado.parpadeo -= dt; const cerrado = estado.parpadeo < 0.13 && estado.parpadeo > 0; if (estado.parpadeo < 0) estado.parpadeo = 2.5 + Math.random() * 3.5;
    for (const p of parpados) { p.scale.y = cerrado ? 1.1 : 0.05; p.rotation.x = cerrado ? 0 : -0.2; }
    const saludo = estado.gesto > t ? 1 : 0;
    brazos[1].rotation.z = lerp(brazos[1].rotation.z, saludo ? 2.6 + Math.sin(t * 12) * 0.35 : 0.1 + k * (0.35 + Math.sin(tt * 3) * 0.25), 0.15);
    brazos[1].rotation.x = lerp(brazos[1].rotation.x, saludo ? 0 : -k * 0.5, 0.15);
    brazos[0].rotation.x = -0.7; brazos[0].rotation.z = -0.12;
  }
  return { g, cabeza, estado, actualizar, canasta, saludar: (t, d = 1.6) => { estado.gesto = t + d; } };
}

// ---------------- texturas de cada camino ----------------
const TEMAS = {
  diario: { suelo: '#e9e4d6', borde: '#2b2b2b', cielo: '#cfe6f2', piso: '#cfd8b5', tile: (g, w, h) => { g.fillStyle = '#f3efe3'; g.fillRect(0, 0, w, h); g.fillStyle = '#222'; g.font = '900 54px "EMA Titulo"'; g.fillText('EL DIARIO DE 2.º F', 22, 70); g.fillRect(20, 88, w - 40, 5); g.fillStyle = '#9b9b9b'; for (let c = 0; c < 3; c++) for (let i = 0; i < 20; i++) g.fillRect(22 + c * 160, 112 + i * 19, 140 - ((i * 7 + c) % 5) * 12, 8); g.fillStyle = '#c9c2b2'; g.fillRect(340, 112, 150, 110); } },
  cotejo: { suelo: '#fdf2f8', borde: '#db2777', cielo: '#fbe3ef', piso: '#d9e8c6', tile: (g, w, h) => { g.fillStyle = '#fff7fb'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f9a8d4'; g.lineWidth = 3; for (let y = 40; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let i = 0; i < 8; i++) { const y = 20 + i * 64; g.strokeStyle = '#be185d'; g.lineWidth = 6; g.strokeRect(30, y + 6, 40, 40); if (i % 3 !== 2) { g.strokeStyle = '#16a34a'; g.lineWidth = 10; g.beginPath(); g.moveTo(36, y + 26); g.lineTo(50, y + 40); g.lineTo(80, y); g.stroke(); } g.fillStyle = '#9d174d55'; g.fillRect(100, y + 20, 280 - (i % 3) * 60, 10); } } },
  mitos: { suelo: '#f5ecd7', borde: '#b45309', cielo: '#f7e7c4', piso: '#d8d39f', tile: (g, w, h) => { g.fillStyle = '#efe2c2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b45309'; g.lineWidth = 12; for (const y of [30, h - 30]) { g.beginPath(); for (let x = 0; x <= w; x += 64) { g.moveTo(x, y + 16); g.lineTo(x, y - 16); g.lineTo(x + 40, y - 16); g.lineTo(x + 40, y + 4); g.lineTo(x + 20, y + 4); g.lineTo(x + 20, y - 4); } g.stroke(); } g.fillStyle = '#f59e0b'; g.font = '200px serif'; g.textAlign = 'center'; g.fillText('☼', w / 2, h / 2 + 70); } },
  camara: { suelo: '#1f2937', borde: '#10b981', cielo: '#d6efe6', piso: '#c6dcc2', tile: (g, w, h) => { g.fillStyle = '#111827'; g.fillRect(0, 0, w, h); g.fillStyle = '#f9fafb'; for (let y = 10; y < h; y += 52) { g.fillRect(14, y, 34, 30); g.fillRect(w - 48, y, 34, 30); } g.fillStyle = '#374151'; g.fillRect(70, 20, w - 140, h - 40); g.fillStyle = '#34d399'; g.font = '900 70px "EMA Titulo"'; g.textAlign = 'center'; g.fillText('CV', w / 2, h / 2 - 30); g.fillStyle = '#ef4444'; g.beginPath(); g.arc(w / 2 - 60, h / 2 + 60, 18, 0, 7); g.fill(); g.fillStyle = '#f9fafb'; g.font = '800 44px "EMA Grito"'; g.fillText('REC', w / 2 + 20, h / 2 + 76); } },
  pampa: { suelo: '#c9a964', borde: '#6b4a2b', cielo: '#f6d9a8', piso: '#c3b36a', tile: (g, w, h) => { g.fillStyle = '#c8a45c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { const x = rnd(0, w), y = rnd(0, h); g.strokeStyle = ['#a8853f', '#d8bb72', '#8f7a3a'][i % 3]; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-6, 6), y - rnd(12, 26)); g.stroke(); } } },
  misterio: { suelo: '#2a2540', borde: '#60a5fa', cielo: '#2c3354', piso: '#3d4560', tile: (g, w, h) => { g.fillStyle = '#25213a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(150,170,230,${rnd(0.08, 0.2)})`; g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(30, 60), rnd(20, 40), rnd(0, 3), 0, 7); g.fill(); } g.fillStyle = '#93c5fd'; g.font = '120px serif'; g.textAlign = 'center'; g.fillText('☾', w / 2, h / 2 + 40); } },
  pandora: { suelo: '#3b2a5a', borde: '#fbbf24', cielo: '#e4dcf7', piso: '#c9c2df', tile: (g, w, h) => { g.fillStyle = '#3b2a5a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fbbf24'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h / 2, 120, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillStyle = '#fde68a'; g.fillRect(w / 2 + Math.cos(a) * 100 - 4, h / 2 + Math.sin(a) * 100 - 4, 8, 8); } g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 60, h / 2 - 50); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h / 2 + 80); g.stroke(); g.fillStyle = '#fde68a'; for (let i = 0; i < 30; i++) g.fillRect(rnd(0, w), rnd(0, h), 4, 4); } },
  escuela: { suelo: '#f3e6c4', borde: '#2f6b45', cielo: '#bfe3f2', piso: '#9fc98a', tile: (g, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#f3e6c4' : '#2f6b45'; g.fillRect(i * w / 8, j * h / 8, w / 8, h / 8); } } },
};
const TEX = {};
function texTema(k) { if (TEX[k]) return TEX[k]; semilla = 99; const t = lienzoTxt(512, 512, TEMAS[k].tile); t.wrapS = t.wrapT = THREE.RepeatWrapping; return (TEX[k] = t); }

// ---------------- el recorrido ----------------
const PASO = 44;
const C = []; // puntos del camino: 0 = portada, 1..8 = postas
for (let i = 0; i <= 8; i++) C.push(V(Math.sin(i * 0.85) * 16, 0, -i * PASO));
const curva = new THREE.CatmullRomCurve3([V(0, 0, 30), ...C, V(Math.sin(9 * 0.85) * 16, 0, -9 * PASO)], false, 'catmullrom', 0.5);
const NPTS = C.length + 2;
const tDe = (i) => (i + 1) / (NPTS - 1); // parámetro de la curva para el punto C[i]
const LADO = [0, 1, -1, 1, -1, 1, -1, 1, 0]; // de qué lado del camino está cada exhibición
function marco(t) { const p = curva.getPoint(t), tan = curva.getTangent(t).setY(0).normalize(); const n = V(-tan.z, 0, tan.x); return { p, tan, n }; }
const FIG = {}; // posición de cada exhibición
const posta = [];

// suelo general
{ const s = malla(new THREE.PlaneGeometry(900, 900), mat('#cfe0b6', 1), 0, -0.02, -170, scene, false); s.rotation.x = -Math.PI / 2; }

// tramos de camino: cada tramo i (de C[i-1] a C[i]) lleva el estilo de la posta i
function cinta(t0, t1, ancho, tex, y, color) {
  const N = 80, pos = [], uv = [], idx = []; let largo = 0, prev = null;
  for (let i = 0; i <= N; i++) {
    const t = lerp(t0, t1, i / N), { p, n } = marco(t); if (prev) largo += p.distanceTo(prev); prev = p;
    pos.push(p.x + n.x * ancho / 2, y, p.z + n.z * ancho / 2, p.x - n.x * ancho / 2, y, p.z - n.z * ancho / 2);
    uv.push(0, largo / ancho, 1, largo / ancho);
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex || null, color: color || '#ffffff', roughness: 0.85 })); m.receiveShadow = true; scene.add(m); return m;
}

function textoPlano(txt, w, h, { fondo = '#fffef8', tinta = '#1f2937', fuente = '"EMA Grito"', peso = 900, px = 120, borde = null } = {}) {
  const ar = w / h, cw = 1024, ch = Math.round(1024 / ar);
  const tex = lienzoTxt(cw, ch, (g, W, H) => { if (fondo) { g.fillStyle = fondo; g.fillRect(0, 0, W, H); } if (borde) { g.strokeStyle = borde; g.lineWidth = 18; g.strokeRect(9, 9, W - 18, H - 18); } g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lineas = txt.split('\n'); let p = px; g.font = `${peso} ${p}px ${fuente}`; while (lineas.some((l) => g.measureText(l).width > W - 60) && p > 20) { p -= 4; g.font = `${peso} ${p}px ${fuente}`; }
    lineas.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lineas.length - 1) / 2) * p * 1.15)); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, transparent: !fondo, side: THREE.DoubleSide }));
}
function aLado(t, lado, dist, y = 0) { const { p, n, tan } = marco(t); return { p: p.clone().addScaledVector(n, lado * dist).setY(y), n, tan }; }
function mirarCamino(o, t) { const { p } = marco(t); o.lookAt(p.x, o.position.y, p.z); }

// utilería de cada camino
const animados = [];
const PROPS = {
  diario(t, lado, i) {
    const qs = ['¿QUÉ?', '¿QUIÉN?', '¿CUÁNDO?', '¿DÓNDE?', '¿CÓMO?', '¿POR QUÉ?'];
    if (i < 6) { const { p } = aLado(t, lado, 4.2, 0); const m = textoPlano(qs[i], 2.6, 1.1, { fondo: '#fffef8', borde: '#111', px: 150 }); m.position.copy(p).setY(1.9); mirarCamino(m, t); scene.add(m); malla(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8), mat('#333'), p.x, 0.7, p.z); animados.push((tt) => { m.rotation.z = Math.sin(tt * 1.3 + i) * 0.05; }); }
    else { const { p } = aLado(t, lado, 5, 0); const pir = malla(new THREE.ConeGeometry(1.2, 2.2, 4), mat('#f59e0b', 0.5), p.x, 1.6, p.z); pir.rotation.x = Math.PI; animados.push((tt) => { pir.rotation.y = tt * 0.4; }); }
  },
  cotejo(t, lado, i) { const { p } = aLado(t, lado, 4.4, 0); const g = new THREE.Group(); g.position.copy(p); scene.add(g); mirarCamino(g, t);
    malla(new RoundedBoxGeometry(1.6, 2.1, 0.12, 2, 0.05), mat('#a8774a', 0.6), 0, 1.5, 0, g); const hoja = textoPlano(i % 2 ? '☑ participa\n☑ entrega\n☐ asistencia' : '☑ piensa\n☑ argumenta\n☑ revisa', 1.3, 1.6, { tinta: '#9d174d', px: 120, peso: 800, fuente: '"EMA Texto"' }); hoja.position.set(0, 1.42, 0.07); g.add(hoja); malla(new THREE.BoxGeometry(0.5, 0.15, 0.1), mat('#9aa0a6', 0.3, 0.7), 0, 2.5, 0.06, g); malla(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8), mat('#555'), 0, 0.25, 0, g); },
  mitos(t, lado, i) { const { p } = aLado(t, lado, 4.3, 0); const col = new THREE.Group(); col.position.copy(p); scene.add(col);
    malla(new THREE.BoxGeometry(1.1, 0.3, 1.1), mat('#efe6d0', 0.7), 0, 0.15, 0, col); malla(new THREE.CylinderGeometry(0.36, 0.42, 3.6, 18), mat('#f6efdc', 0.6), 0, 2.1, 0, col); malla(new THREE.BoxGeometry(1.1, 0.3, 1.1), mat('#efe6d0', 0.7), 0, 4.05, 0, col);
    if (i % 2 === 0) { const sym = ['☼', 'ϟ', '♣', '☾'][(i / 2) % 4]; const m = textoPlano(sym, 1.2, 1.2, { fondo: null, tinta: ['#f59e0b', '#2563eb', '#16a34a', '#7c3aed'][(i / 2) % 4], px: 600, fuente: 'serif', peso: 400 }); m.position.set(p.x, 5.2, p.z); scene.add(m); animados.push((tt) => { m.rotation.y = tt; m.position.y = 5.2 + Math.sin(tt * 2 + i) * 0.15; }); } },
  camara(t, lado, i) { const { p } = aLado(t, lado, 4.4, 0);
    if (i % 2 === 0) { const g = new THREE.Group(); g.position.copy(p); scene.add(g); mirarCamino(g, t); for (const a of [0, 2.1, 4.2]) { const l = malla(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 6), mat('#222'), Math.sin(a) * 0.35, 0.85, Math.cos(a) * 0.35, g); l.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); } malla(new RoundedBoxGeometry(0.5, 0.9, 0.08, 2, 0.06), mat('#111', 0.3), 0, 2.1, 0, g); const pant = malla(new THREE.PlaneGeometry(0.4, 0.75), new THREE.MeshBasicMaterial({ color: '#7dd3fc' }), 0, 2.1, 0.045, g, false); const rec = malla(new THREE.CircleGeometry(0.04, 12), new THREE.MeshBasicMaterial({ color: '#ef4444' }), -0.12, 2.4, 0.05, g, false); animados.push((tt) => { rec.visible = Math.floor(tt * 2) % 2 === 0; }); }
    else { const m = textoPlano('CURRÍCULUM VITAE\n────\nDatos personales\nEstudios\nExperiencia', 1.6, 2.1, { tinta: '#065f46', px: 70, peso: 800, fuente: '"EMA Texto"', borde: '#10b981' }); m.position.copy(p).setY(1.6); mirarCamino(m, t); m.rotation.z = (i % 3 - 1) * 0.08; scene.add(m); } },
  pampa(t, lado, i) { const { p } = aLado(t, lado, i % 3 === 0 ? 7 : 4.5, 0);
    if (i % 3 === 0) { malla(new THREE.CylinderGeometry(0.5, 0.8, 3, 10), mat('#5a3d24', 0.9), p.x, 1.5, p.z); for (const [dx, dy, dz, r] of [[0, 4.2, 0, 2.4], [-1.6, 3.6, 0.4, 1.6], [1.7, 3.7, -0.3, 1.7]]) malla(new THREE.SphereGeometry(r, 14, 10), mat('#5e7c39', 0.9), p.x + dx, dy, p.z + dz); }
    else if (i % 3 === 1) { const libro = new THREE.Group(); libro.position.copy(p).setY(0.9); scene.add(libro); mirarCamino(libro, t); for (const s of [-1, 1]) { const h = malla(new THREE.BoxGeometry(1.2, 0.06, 1.6), mat('#fbf6e6', 0.8), s * 0.62, 0, 0, libro); h.rotation.z = s * 0.15; } const tt = textoPlano(i % 2 ? 'MARTÍN FIERRO\nJ. Hernández' : 'EL FIN\nJ. L. Borges', 2.2, 0.9, { tinta: '#7a2e1e', px: 110 }); tt.position.set(0, 1.0, 0); libro.add(tt); }
    else { const s = new THREE.Shape(); s.moveTo(-1, 0); s.lineTo(1.1, 0); s.lineTo(1.2, 0.9); s.lineTo(1.6, 1.4); s.lineTo(1.3, 1.5); s.lineTo(0.9, 1.0); s.lineTo(-0.9, 1.0); s.lineTo(-1.2, 1.4); s.lineTo(-1.1, 0.8); s.closePath(); const cab = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }), mat('#2a1a12', 0.8)); cab.position.copy(p).setY(1.0); mirarCamino(cab, t); cab.rotateY(Math.PI / 2); scene.add(cab); for (const dx of [-0.8, -0.5, 0.6, 0.9]) malla(new THREE.BoxGeometry(0.1, 1, 0.1), mat('#2a1a12'), 0, 0, 0, cab).position.set(dx, -0.5, 0.06); const jin = malla(new THREE.CapsuleGeometry(0.22, 0.6, 4, 8), mat('#2a1a12'), 0, 1.6, 0.06, cab); jin.position.set(0, 1.55, 0.06); malla(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 14), mat('#2a1a12'), 0, 2.15, 0.06, cab); } },
  misterio(t, lado, i) { const { p } = aLado(t, lado, 4.6, 0);
    if (i % 2 === 0) { malla(new THREE.CylinderGeometry(0.06, 0.08, 2.6, 8), mat('#1f1f26', 0.4, 0.5), p.x, 1.3, p.z); const f = malla(new RoundedBoxGeometry(0.4, 0.5, 0.4, 2, 0.06), new THREE.MeshStandardMaterial({ color: '#fde68a', emissive: '#fbbf24', emissiveIntensity: 1.6 }), p.x, 2.8, p.z, scene, false); const l = new THREE.PointLight('#ffcf70', 6, 9, 1.6); l.position.set(p.x, 2.8, p.z); scene.add(l); animados.push((tt) => { l.intensity = 5 + Math.sin(tt * 13 + i) * 1.2 + Math.sin(tt * 7.1 + i) * 0.8; }); }
    else { for (let k = 0; k < 3; k++) { const tr = malla(new THREE.CylinderGeometry(0.05, 0.22, 4.5, 6), mat('#1b1a24', 0.9), p.x + k * 1.2, 2.25, p.z + k * 0.8); tr.rotation.z = (k - 1) * 0.12; for (let r = 0; r < 3; r++) { const b = malla(new THREE.CylinderGeometry(0.02, 0.05, 1.3, 5), mat('#1b1a24', 0.9), 0, 0, 0, tr); b.position.set(0.4 * (r % 2 ? 1 : -1), 0.6 + r * 0.5, 0); b.rotation.z = (r % 2 ? -1 : 1) * 0.9; } } } },
  pandora(t, lado, i) { const { p } = aLado(t, lado, 4.4, 0);
    if (i % 2 === 0) { const g = new THREE.Group(); g.position.copy(p).setY(1.6); scene.add(g); malla(new RoundedBoxGeometry(1.1, 0.8, 0.9, 2, 0.06), mat('#a5622a', 0.5), 0, 0, 0, g); const tapa = new THREE.Group(); tapa.position.set(0, 0.42, -0.45); g.add(tapa); malla(new THREE.BoxGeometry(1.18, 0.12, 0.96), mat('#e2b13c', 0.35, 0.5), 0, 0, 0.45, tapa); const luz = malla(new THREE.SphereGeometry(0.25, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff3b0' }), 0, 0.3, 0, g, false); animados.push((tt) => { g.position.y = 1.6 + Math.sin(tt * 1.4 + i) * 0.2; g.rotation.y = tt * 0.3 + i; const a = 0.4 + 0.4 * Math.max(0, Math.sin(tt * 0.8 + i)); tapa.rotation.x = -a; luz.scale.setScalar(a * 2); }); }
    else { const g = new THREE.Group(); g.position.copy(p).setY(2.4); scene.add(g); mirarCamino(g, t); malla(new THREE.CylinderGeometry(0.75, 0.75, 0.15, 28), mat('#f4f2ea', 0.5), 0, 0, 0, g).rotation.x = Math.PI / 2; const ar = malla(new THREE.TorusGeometry(0.75, 0.06, 8, 28), mat('#e2b13c', 0.3, 0.6), 0, 0, 0, g); const ag1 = new THREE.Group(), ag2 = new THREE.Group(); g.add(ag1, ag2); malla(new THREE.BoxGeometry(0.05, 0.55, 0.03), mat('#222'), 0, 0.27, 0.09, ag1); malla(new THREE.BoxGeometry(0.06, 0.38, 0.03), mat('#222'), 0, 0.19, 0.09, ag2); animados.push((tt) => { ag1.rotation.z = -tt * 3; ag2.rotation.z = -tt * 0.25; }); malla(new THREE.CylinderGeometry(0.04, 0.04, 2.4, 6), mat('#444'), 0, -1.2, -0.05, g); } },
  escuela(t, lado, i) { const { p } = aLado(t, lado, 4.6, 0); malla(new THREE.CylinderGeometry(0.08, 0.1, 4.2, 6), mat('#8a6a45'), p.x, 2.1, p.z); for (let k = 0; k < 7; k++) { const h = malla(new THREE.SphereGeometry(0.9, 6, 4), mat(k % 2 ? '#3f7d34' : '#4f9440', 0.8), p.x, 4.3, p.z); h.scale.set(1.3, 0.25, 0.4); h.rotation.y = (k / 7) * Math.PI; h.rotation.z = 0.35; } },
};

// construir tramos, utilería y exhibiciones
const POS_CAM = []; // dónde se para la cámara en cada parada y adónde mira
for (let i = 1; i <= 8; i++) {
  const P = POSTAS[i - 1], tema = TEMAS[P.tema], t0 = tDe(i - 1), t1 = tDe(i);
  const tx = texTema(P.tema);
  cinta(t0 + 0.004, t1 - 0.012, 3.4, tx, 0.03);
  cinta(t0 + 0.004, t1 - 0.012, 4.0, null, 0.015, tema.borde);
  semilla = 31 * i;
  const n = 7; for (let k = 0; k < n; k++) { const t = lerp(t0 + 0.02, t1 - 0.03, (k + 0.5) / n); PROPS[P.tema](t, k % 2 ? 1 : -1, k); }
}
// portada
{
  const { p, n, tan } = marco(tDe(0));
  const arco = new THREE.Group(); arco.position.copy(p).addScaledVector(tan, 6); scene.add(arco); arco.lookAt(arco.position.clone().sub(tan));
  for (const s of [-1, 1]) malla(new RoundedBoxGeometry(0.9, 6.2, 0.9, 3, 0.12), mat('#a9473a', 0.7), s * 4.2, 3.1, 0, arco);
  malla(new RoundedBoxGeometry(9.6, 1.6, 1.0, 3, 0.15), mat('#2f6b45', 0.6), 0, 6.6, 0, arco);
  const tit = textoPlano('RECORRIDO DE LAS RESIDENTES', 9.2, 1.2, { fondo: null, tinta: '#fef3c7', px: 130, fuente: '"EMA Titulo"', peso: 400 }); tit.position.set(0, 6.6, 0.52); arco.add(tit);
  const img = new Image(); img.src = LOGO_ENSRP; const ltex = new THREE.Texture(img); ltex.colorSpace = THREE.SRGBColorSpace; img.onload = () => { ltex.needsUpdate = true; };
  const logo = malla(new THREE.PlaneGeometry(1.5, 2.08), new THREE.MeshStandardMaterial({ map: ltex, transparent: true, roughness: 0.7 }), 0, 8.6, 0.2, arco, false);
  const sub = textoPlano('Escuela Normal Superior «República del Paraguay» · Formosa\nPráctica Docente y Residencia IV · Lengua y Literatura · 2026', 8.6, 1.3, { fondo: '#fffef8', tinta: '#1f2937', px: 64, peso: 800, fuente: '"EMA Texto"', borde: '#2f6b45' });
  sub.position.set(0, 1.4, 1.6); arco.add(sub); malla(new THREE.BoxGeometry(0.1, 0.8, 0.1), mat('#333'), 0, 0.4, 1.55, arco);
  POS_CAM[0] = { pos: p.clone().addScaledVector(tan, -6).setY(3.0), mira: arco.position.clone().setY(4.2) };
}

const figuras = {};
function plataforma(centro, color, radio = 4.4) {
  malla(new THREE.CylinderGeometry(radio, radio + 0.2, 0.3, 48), mat('#fbfaf5', 0.6), centro.x, 0.15, centro.z);
  malla(new THREE.TorusGeometry(radio + 0.05, 0.08, 8, 64), mat(color, 0.4), centro.x, 0.3, centro.z).rotation.x = Math.PI / 2;
}
const etiquetas = []; // carteles que miran a la cámara
for (let i = 1; i <= 7; i++) {
  const P = POSTAS[i - 1], pj = PJ[P.key], lado = LADO[i];
  const { p, n, tan } = marco(tDe(i));
  const centro = p.clone().addScaledVector(n, lado * 8.5);
  plataforma(centro, pj.color);
  // la vitrina: caja de colección con ventana
  const caja = new THREE.Group(); caja.position.copy(centro); scene.add(caja); caja.lookAt(p.x, 0, p.z);
  const fondoTex = lienzoTxt(1024, 1280, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, pj.color); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalAlpha = 0.18; g.fillStyle = '#ffffff'; for (let k = 0; k < 18; k++) { g.beginPath(); g.arc((k * 173) % w, (k * 311) % h, 40 + (k % 4) * 30, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = '#1a1420'; g.fillRect(0, 0, w, 150); g.fillStyle = '#ffffff'; g.font = '400 92px "EMA Titulo"'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(`#0${i}`, 40, 78);
    g.textAlign = 'right'; g.font = '800 46px "EMA Texto"'; g.fillText('RESIDENTES · ENS RdP', w - 40, 78);
    g.textAlign = 'center'; g.fillStyle = '#1a1420'; g.font = '900 64px "EMA Grito"'; g.fillText(P.curso.toUpperCase(), w / 2, h - 90);
  });
  malla(new THREE.BoxGeometry(5.2, 6.6, 0.25), new THREE.MeshStandardMaterial({ map: fondoTex, roughness: 0.6 }), 0, 3.3, -1.6, caja);
  for (const s of [-1, 1]) malla(new THREE.BoxGeometry(0.25, 6.6, 3.2), mat(pj.color, 0.5), s * 2.6, 3.3, -0.1, caja);
  malla(new THREE.BoxGeometry(5.45, 0.3, 3.2), mat('#1a1420', 0.5), 0, 6.6, -0.1, caja);
  malla(new THREE.BoxGeometry(5.45, 0.5, 3.2), mat('#1a1420', 0.5), 0, 0.55, -0.1, caja);
  const fig = figuraPop(pj.fig); fig.g.position.set(0, 0.8, 0.4); caja.add(fig.g); figuras[P.key] = fig;
  const nom = cartelNombre(pj.nombre, pj.color); nom.position.set(0, 8.2, 0); caja.add(nom); etiquetas.push(nom);
  const cre = textoPlano(`creada por ${pj.creadora}`, 4.2, 0.5, { fondo: '#1a1420', tinta: '#ffffff', px: 90, peso: 800, fuente: '"EMA Texto"' }); cre.position.set(0, 7.15, 0.2); caja.add(cre);
  const tit = textoPlano(P.titulo, 5.4, 0.85, { fondo: '#fffef8', tinta: '#1a1420', px: 110, borde: pj.color }); tit.position.set(0, 0.55, 1.62); tit.scale.set(0.9, 0.9, 1); caja.add(tit);
  const foco = new THREE.SpotLight('#fff7e6', 30, 18, 0.5, 0.6, 1.2); foco.position.set(centro.x - n.x * lado * 4, 7, centro.z - n.z * lado * 4); foco.target.position.set(centro.x, 1.8, centro.z); scene.add(foco, foco.target);
  const cabeza = centro.clone().setY(3.6);
  POS_CAM[i] = { pos: p.clone().addScaledVector(n, -lado * 3.2).addScaledVector(tan, -3).setY(4.6), mira: cabeza.clone().setY(4.6) };
  FIG[P.key] = centro;
  posta[i] = { centro, caja };
}
// la última posta: la plaza de la Escuela Normal, con todas
const ARCO_FINAL = {};
{
  const { p, n, tan } = marco(tDe(8)); const centro = p.clone().addScaledVector(tan, 9);
  plataforma(centro, '#2f6b45', 11);
  const fondo = new THREE.Group(); fondo.position.copy(centro).addScaledVector(tan, 8); scene.add(fondo); fondo.lookAt(centro.x, 0, centro.z);
  malla(new THREE.BoxGeometry(22, 7, 1), mat('#f3e6c4', 0.8), 0, 3.5, 0, fondo); malla(new THREE.BoxGeometry(23, 0.8, 1.6), mat('#2f6b45', 0.6), 0, 7.2, 0, fondo);
  for (const x of [-8, -4.5, 4.5, 8]) { malla(new THREE.BoxGeometry(1.8, 2.4, 0.1), mat('#cfe0e6', 0.2), x, 3.8, 0.52, fondo); }
  malla(new THREE.BoxGeometry(3, 4.2, 0.12), mat('#5e3d22', 0.6), 0, 2.1, 0.52, fondo);
  const cart = textoPlano('ESCUELA NORMAL SUPERIOR\n«REPÚBLICA DEL PARAGUAY»', 9, 1.6, { fondo: '#e6d6b0', tinta: '#4b4a45', px: 100 }); cart.position.set(0, 5.6, 0.56); fondo.add(cart);
  const img = new Image(); img.src = LOGO_ENSRP; const lt = new THREE.Texture(img); lt.colorSpace = THREE.SRGBColorSpace; img.onload = () => { lt.needsUpdate = true; };
  malla(new THREE.PlaneGeometry(1.6, 2.2), new THREE.MeshStandardMaterial({ map: lt, transparent: true }), -10.2, 9, 0.2, fondo, false);
  const nom = cartelNombre('TODAS JUNTAS', '#fbbf24'); nom.scale.setScalar(1.3); nom.position.set(0, 10.4, 0); fondo.add(nom); etiquetas.push(nom);
  AGENTES.forEach((k, j) => {
    const a = (j - 3) * 0.4, r = 5.6; const pos = centro.clone().addScaledVector(tan, Math.cos(a) * r - 2.5).addScaledVector(n, Math.sin(a) * r * 0.82);
    const f = figuraPop(PJ[k].fig); f.g.position.copy(pos).setY(0.3); f.g.lookAt(p.x, 0.3, p.z); scene.add(f.g);
    const ped = malla(new THREE.CylinderGeometry(0.75, 0.85, 0.3, 24), mat(PJ[k].color, 0.5), pos.x, 0.15, pos.z);
    const nm = cartelNombre(PJ[k].nombre, PJ[k].color); nm.scale.setScalar(0.2); nm.position.copy(pos).setY(4.35); nm.userData.mira = true; scene.add(nm); etiquetas.push(nm);
    ARCO_FINAL[k] = { f, pos, nm, ped };
  });
  const jc = figuraPop(PJ.regente.fig); jc.g.visible = false; scene.add(jc.g); ARCO_FINAL.regente = { f: jc };
  POS_CAM[8] = { pos: p.clone().addScaledVector(tan, -11).setY(6.2), mira: centro.clone().addScaledVector(tan, 2.5).setY(3.2) };
  FIG.todas = centro; posta[8] = { centro, tan, n };
}
// cielo y nubes
const nubes = [];
for (let i = 0; i < 40; i++) { const g = new THREE.Group(); for (let k = 0; k < 4; k++) malla(new THREE.SphereGeometry(rnd(2, 3.5), 10, 8), mat('#ffffff', 1), k * 2.6 - 4, rnd(-0.5, 0.8), rnd(-1, 1), g, false); g.position.set(rnd(-120, 120), rnd(50, 70), rnd(30, -420)); scene.add(g); nubes.push(g); }

// ---------------- navegación ----------------
const nav = { i: 0, viaje: null };
const camPos = POS_CAM[0].pos.clone(), camMira = POS_CAM[0].mira.clone();
camera.position.copy(camPos); camera.lookAt(camMira);
function cielo(i) { const P = i === 0 ? { tema: 'escuela' } : POSTAS[i - 1]; return TEMAS[P.tema]; }
const colCielo = new THREE.Color('#bfe3f2');
function irA(i) {
  i = clamp(Math.round(i), 0, 8); if (i === nav.i && !nav.viaje) { mostrarPanel(i); return; }
  cortarCharla();
  const desde = nav.viaje ? nav.viaje.desdeIdx : nav.i;
  nav.viaje = { de: camera.position.clone(), miraDe: camMira.clone(), a: i, desdeIdx: nav.i, t0: reloj.elapsedTime, dur: Math.abs(i - nav.i) > 1 ? 3.2 : 4.2, salto: Math.abs(i - nav.i) > 1 };
  nav.i = i; ocultarPanel(); pintarMapa(); efecto('paso');
}
function actualizarViaje() {
  const v = nav.viaje; if (!v) return;
  const k = clamp((reloj.elapsedTime - v.t0) / v.dur), e = ease(k), dest = POS_CAM[v.a];
  if (!v.salto && Math.abs(v.a - v.desdeIdx) === 1) {
    // caminar por el camino: la cámara sigue la curva entre las dos paradas
    const ta = tDe(v.desdeIdx), tb = tDe(v.a) - 0.008, t = lerp(ta, tb, e), { p, tan } = marco(t);
    const enCamino = p.clone().setY(3.0 + Math.sin(k * Math.PI * 9) * 0.04);
    const pos = k < 0.15 ? v.de.clone().lerp(enCamino, k / 0.15) : k > 0.82 ? enCamino.lerp(dest.pos, (k - 0.82) / 0.18) : enCamino;
    const adelante = p.clone().addScaledVector(tan, 12).setY(2.6);
    const mira = k < 0.25 ? v.miraDe.clone().lerp(adelante, ease(k / 0.25)) : k > 0.7 ? adelante.lerp(dest.mira, ease((k - 0.7) / 0.3)) : adelante;
    camPos.copy(pos); camMira.copy(mira);
  } else {
    const arriba = v.de.clone().lerp(dest.pos, e); arriba.y += Math.sin(e * Math.PI) * 14; camPos.copy(arriba); camMira.copy(v.miraDe.clone().lerp(dest.mira, e));
  }
  if (k >= 1) { nav.viaje = null; camPos.copy(dest.pos); camMira.copy(dest.mira); llegar(v.a); }
}
function llegar(i) {
  mostrarPanel(i); efecto('llega');
  if (i >= 1 && i <= 7) figuras[POSTAS[i - 1].key].saludar(reloj.elapsedTime, 2);
  if (i === 8) { AGENTES.forEach((k, j) => setTimeout(() => ARCO_FINAL[k].f.saludar(reloj.elapsedTime, 1.4), j * 160)); programarRegente(); }
}

// ---------------- panel, mapa, subtítulos ----------------
function mostrarPanel(i) {
  const pan = $('panel'); const charla = $('charla');
  if (i === 0) { pan.hidden = true; charla.hidden = true; $('portadaTxt').hidden = false; return; }
  $('portadaTxt').hidden = true;
  const P = POSTAS[i - 1], pj = PJ[P.key];
  pan.style.setProperty('--c', pj ? pj.color : '#fbbf24');
  $('pNum').textContent = `Posta ${i} de 8`;
  $('pNombre').textContent = pj ? pj.nombre : 'Todas juntas';
  $('pTitulo').textContent = P.titulo; $('pCurso').textContent = P.curso;
  $('pTarjetas').innerHTML = '';
  P.tarjetas.forEach(([r, txt], k) => { const d = document.createElement('div'); d.className = 'tarj'; d.style.animationDelay = `${0.25 + k * 0.35}s`; d.innerHTML = `<b></b><p></p>`; d.querySelector('b').textContent = r; d.querySelector('p').textContent = txt; $('pTarjetas').append(d); });
  pan.hidden = false; pan.classList.remove('entra'); void pan.offsetWidth; pan.classList.add('entra');
  charla.hidden = false; charla.style.setProperty('--c', pj ? pj.color : '#fbbf24');
  $('btnHablar').textContent = pj ? `🎙 Hablar con ${pj.nombre}` : '🎙 Hablar con todas';
  $('rondaCaja').hidden = !!pj; $('elegidas').hidden = !!pj;
  if (!pj) pintarElegidas();
  estadoCharla(pj ? `Tocá «Hablar» y conversá con ${pj.nombre}. También podés escribirle.` : 'Nombrá a una para hablarle; las demás se suman a la charla.');
}
function ocultarPanel() { $('panel').hidden = true; $('charla').hidden = true; $('portadaTxt').hidden = true; }
function pintarMapa() { document.querySelectorAll('#mapa button').forEach((b) => b.classList.toggle('on', +b.dataset.i === nav.i)); }
const sub = { t: 0 };
function subtitular(quien, texto, dur) {
  const el = $('subt'); const pj = PJ[quien]; el.innerHTML = '';
  if (quien !== 'vos') { const b = document.createElement('b'); b.textContent = (pj ? pj.nombre : 'Vos') + ': '; b.style.color = pj ? pj.color : '#fff'; el.append(b); } else { const b = document.createElement('b'); b.textContent = 'Vos: '; el.append(b); }
  el.append(document.createTextNode(texto.replace(/\[[^\]]*\]\s*/g, ''))); el.classList.add('on'); clearTimeout(sub.t); sub.t = setTimeout(() => el.classList.remove('on'), Math.max(3, dur) * 1000);
}
function aviso(t) { const a = $('aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove('on'), 6000); }
const estadoCharla = (t) => { $('estado').textContent = t; };

// ---------------- sonido (sintetizado, sin archivos) ----------------
let actx = null;
function efecto(tipo) {
  if (!$('sonido').checked) return; try { actx = actx || new AudioContext(); } catch { return; }
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.connect(g).connect(actx.destination);
  if (tipo === 'paso') { o.type = 'sine'; o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(640, t + 0.25); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.start(t); o.stop(t + 0.4); }
  if (tipo === 'llega') { for (const [k, f] of [[0, 523], [0.09, 659], [0.18, 784]]) { const o2 = actx.createOscillator(), g2 = actx.createGain(); o2.type = 'triangle'; o2.frequency.value = f; o2.connect(g2).connect(actx.destination); g2.gain.setValueAtTime(0.0001, t + k); g2.gain.exponentialRampToValueAtTime(0.07, t + k + 0.02); g2.gain.exponentialRampToValueAtTime(0.0001, t + k + 0.5); o2.start(t + k); o2.stop(t + k + 0.55); } o.start(t); o.stop(t + 0.01); }
}

// ---------------- conversación con las humanas digitales ----------------
const vivo = { conv: null, activo: null, token: 0, modo: 'listening', hablando: null, ultimoAI: null, reac: 0, reactores: new Set(), internos: new Set(), ultUsuario: 0, ultVoz: 0, finT: null, interrumpido: false };
const historia = [];
const ahora = () => performance.now();
const enFinal = () => nav.i === 8 && !nav.viaje;
function otras(k) { return enFinal() ? AGENTES.filter((x) => x !== k) : []; }
function contexto(k) {
  const pj = PJ[k];
  const h = historia.slice(-10).map((x) => `${x.quien === 'vos' ? 'Persona' : PJ[x.quien].nombre}: ${x.texto.slice(0, 220)}`).join('\n') || '(todavía no se dijo nada)';
  const lugar = enFinal() ? `la última posta, la plaza de la Escuela Normal, donde están todas juntas: ${otras(k).map((x) => PJ[x].nombre).join(', ')}` : `tu posta (la número ${nav.i} de 8), «${POSTAS[nav.i - 1].titulo}», al final de un camino decorado con tu clase: ${POSTAS[nav.i - 1].curso}`;
  return `ESCENA: Ahora no estás en el set de cine: sos un muñequito 3D de colección, cabezón, dentro de una presentación académica 3D llamada «Recorrido de las residentes». La persona camina por ocho postas y conversa con cada humana digital. Estás en ${lugar}. Hablás en vivo con la persona por micrófono. Respondé breve: una o dos oraciones cortas (máximo 30 palabras), con tu personalidad. Lo último que se dijo:\n${h}`;
}
function anotar(quien, texto) { const u = historia[historia.length - 1]; if (u && u.quien === quien && u.texto === texto) return; historia.push({ quien, texto }); }
function quienNombrada(texto, actual) { if (!enFinal()) return null; const n = norm(texto); let mejor = null, pos = 1e9; for (const k of AGENTES) { const m = PJ[k].rx.exec(n); if (m && m.index < pos) { pos = m.index; mejor = k; } } return mejor && mejor !== actual ? mejor : null; }
async function abrir(k, { mensaje = null } = {}) {
  await cerrar();
  const tok = ++vivo.token; vivo.activo = k; estadoCharla(`Conectando con ${PJ[k].nombre}…`); pintarElegidas();
  const cb = {
    onDisconnect: () => { if (tok !== vivo.token) return; vivo.conv = null; vivo.hablando = null; estadoCharla('Se cortó la charla. Tocá «Hablar» para seguir.'); $('btnHablar').classList.remove('rojo'); },
    onError: (m) => { if (tok !== vivo.token) return; console.error(m); aviso(`La conexión con ${PJ[k].nombre} falló.`); },
    onMessage: (msg) => { if (tok !== vivo.token) return; mensaje_(k, msg); },
    onVadScore: ({ vadScore }) => { if (tok === vivo.token && vadScore > 0.5) vivo.ultVoz = ahora(); },
    onInterruption: () => { if (tok !== vivo.token) return; vivo.interrumpido = true; vivo.ultVoz = ahora(); cancelarRelevo(); },
    onModeChange: ({ mode }) => {
      if (tok !== vivo.token) return; vivo.modo = mode;
      if (mode === 'speaking') { vivo.interrumpido = false; cancelarRelevo(); vivo.hablando = k; estadoCharla(`Habla ${PJ[k].nombre}`); }
      else { if (vivo.hablando === k) vivo.hablando = null; estadoCharla(enFinal() ? `Te escucha ${PJ[k].nombre}. Hablale o nombrá a otra.` : `Te escucha ${PJ[k].nombre}.`); finTurno(k, tok); }
    },
  };
  let conv = null;
  try { conv = await Conversation.startSession({ agentId: PJ[k].agente, connectionType: 'websocket', overrides: { agent: { firstMessage: '' } }, ...cb }); }
  catch (e) {
    console.warn(e); if (tok !== vivo.token) return null;
    const permiso = /permission|denied|NotAllowed/i.test(String(e?.name || e?.message || e));
    aviso(permiso ? 'El navegador no dejó usar el micrófono. Permitilo desde el candado de la barra de direcciones.' : 'No se pudo conectar con la humana digital. Hace falta internet (y la página abierta desde https o como archivo en Chrome).');
    estadoCharla('Sin conexión'); $('btnHablar').classList.remove('rojo'); return null;
  }
  if (tok !== vivo.token) { try { await conv.endSession(); } catch {} return null; }
  vivo.conv = conv; $('btnHablar').classList.add('rojo'); $('btnHablar').textContent = '■ Terminar la charla';
  try { conv.sendContextualUpdate(contexto(k)); } catch {}
  if (mensaje) { vivo.internos.add(norm(mensaje)); try { conv.sendUserMessage(mensaje); } catch {} }
  return conv;
}
async function cerrar() { cancelarRelevo(); const c = vivo.conv; vivo.conv = null; vivo.token++; vivo.hablando = null; if (c) { try { c.setVolume({ volume: 0 }); } catch {} try { await c.endSession(); } catch {} } }
function cortarCharla() { if (vivo.conv) cerrar(); vivo.activo = null; $('btnHablar').classList.remove('rojo'); clearTimeout(regente.t); }
function mensaje_(k, msg) {
  const fuente = msg.source || msg.role, texto = (msg.message || '').trim(); if (!texto) return;
  if (fuente === 'user') {
    if (vivo.internos.has(norm(texto))) return;
    vivo.ultUsuario = ahora(); vivo.ultVoz = ahora(); cancelarRelevo(); vivo.reac = 0; vivo.reactores = new Set([k]);
    subtitular('vos', texto, texto.length / 15); anotar('vos', texto);
    if (/\b(regente|juan carlos|chipa)\b/.test(norm(texto))) irrumpeRegente();
    const otra = quienNombrada(texto, k);
    if (otra) { try { vivo.conv?.setVolume({ volume: 0 }); } catch {} vivo.reactores = new Set([otra]); abrir(otra, { mensaje: texto }); }
  } else { vivo.ultimoAI = { k, texto }; subtitular(k, texto, texto.length / 14); anotar(k, texto); }
}
function cancelarRelevo() { clearInterval(vivo.finT); vivo.finT = null; }
function finTurno(k, tok) {
  cancelarRelevo(); const ronda = +$('ronda').value;
  if (!enFinal() || ronda === 0 || !vivo.ultimoAI || vivo.ultimoAI.k !== k || vivo.reac >= ronda || vivo.interrumpido) return;
  const fin = ahora();
  vivo.finT = setInterval(() => {
    const t = ahora();
    if (tok !== vivo.token || vivo.modo !== 'listening' || vivo.interrumpido || vivo.ultUsuario > fin) return cancelarRelevo();
    let vol = 0; try { vol = vivo.conv?.getInputVolume?.() || 0; } catch {}
    if (vol > 0.06) vivo.ultVoz = t; if (vivo.ultVoz > fin) return cancelarRelevo();
    if (t - fin < 2600) return; cancelarRelevo();
    const libres = otras(k).filter((x) => !vivo.reactores.has(x)); if (!libres.length) return;
    const otra = libres[Math.floor(Math.random() * libres.length)]; vivo.reac++; vivo.reactores.add(otra); const prev = vivo.ultimoAI;
    abrir(otra, { mensaje: `(${PJ[otra].nombre}, sumate a la charla: ${PJ[prev.k].nombre} acaba de decir «${prev.texto.slice(0, 300)}». Respondele en UNA oración corta (máximo 15 palabras), en tu personaje.)` });
  }, 150);
}
function claveActual() { if (nav.i >= 1 && nav.i <= 7) return POSTAS[nav.i - 1].key; if (nav.i === 8) return vivo.activo && AGENTES.includes(vivo.activo) ? vivo.activo : $('elegidas').dataset.k || 'noelia'; return null; }
async function botonHablar() {
  if (vivo.conv) { cortarCharla(); mostrarPanel(nav.i); return; }
  const k = claveActual(); if (!k) return;
  vivo.reac = 0; vivo.reactores = new Set([k]);
  const otrasN = otras(k).map((x) => PJ[x].nombre).join(', ');
  await abrir(k, { mensaje: enFinal() ? `(Llega la persona a la última posta, donde están todas: ${otrasN}. Saludá en UNA oración corta y contá que están todas juntas.)` : `(Llega la persona a tu posta. Saludá en UNA oración corta y contá en otra de qué trató tu clase.)` });
  if (enFinal()) programarRegente();
}
async function escribir(texto) {
  if (!texto) return; const k0 = claveActual(); if (!k0) return;
  subtitular('vos', texto, texto.length / 15); anotar('vos', texto); vivo.reac = 0; vivo.ultUsuario = ahora(); cancelarRelevo();
  if (/\b(regente|juan carlos|chipa)\b/.test(norm(texto))) irrumpeRegente();
  const otra = quienNombrada(texto, vivo.activo || k0);
  if (otra || !vivo.conv) { vivo.reactores = new Set([otra || k0]); await abrir(otra || k0, { mensaje: texto }); return; }
  vivo.reactores = new Set([vivo.activo]); vivo.internos.add(norm(texto)); try { vivo.conv.sendUserMessage(texto); } catch {}
}
function pintarElegidas() {
  const cont = $('elegidas'); if (!cont.children.length) AGENTES.forEach((k) => { const b = document.createElement('button'); b.textContent = PJ[k].nombre; b.style.setProperty('--c', PJ[k].color); b.onclick = () => { cont.dataset.k = k; pintarElegidas(); if (vivo.conv) { vivo.reac = 0; vivo.reactores = new Set([k]); abrir(k, { mensaje: `(La persona te eligió a vos, ${PJ[k].nombre}. Decí algo en UNA oración corta.)` }); } }; b.dataset.k = k; cont.append(b); });
  const act = vivo.activo || cont.dataset.k || 'noelia'; [...cont.children].forEach((b) => b.classList.toggle('on', b.dataset.k === act));
}

// ---------------- Juan Carlos, el regente ----------------
const CHIPAS = [
  '¡Permiso, permiso! Disculpen que interrumpa… ¿alguien trajo chipá?',
  '¡Buenas, chicas! Un segundito nomás: ¿no les sobró un chipacito para el regente?',
  'Perdón, sigan con lo suyo… pero desde la regencia se siente olor a chipá.',
  'Atención, residentes: consulta institucional urgente. ¿Hay chipá o no hay chipá?',
  '¡Qué linda presentación! Y con unas chipitas estaría mejor todavía…',
];
const regente = { t: null, activo: false, hablaHasta: 0 };
function programarRegente() { clearTimeout(regente.t); if (!$('regenteAuto').checked || !enFinal()) return; regente.t = setTimeout(() => irrumpeRegente(), (70 + Math.random() * 80) * 1000); }
function vozRegente(frase) {
  return new Promise((res) => {
    const s = window.speechSynthesis; if (!s) { regente.hablaHasta = reloj.elapsedTime + frase.length / 14; setTimeout(res, frase.length / 14 * 1000); return; }
    const u = new SpeechSynthesisUtterance(frase); u.lang = 'es-AR'; u.pitch = 0.75; u.rate = 1.02;
    const v = s.getVoices().find((x) => /es(-|_)(AR|US|MX|419)/i.test(x.lang) && /male|hombre|jorge|diego|tomas|juan|pablo|carlos/i.test(x.name)) || s.getVoices().find((x) => /^es/i.test(x.lang)); if (v) u.voice = v;
    regente.hablaHasta = reloj.elapsedTime + 30; u.onend = u.onerror = () => { regente.hablaHasta = 0; res(); }; s.cancel(); s.speak(u);
    setTimeout(() => { regente.hablaHasta = 0; res(); }, 12000);
  });
}
async function irrumpeRegente() {
  if (regente.activo || nav.viaje) return; regente.activo = true; clearTimeout(regente.t);
  const R = ARCO_FINAL.regente.f; const i = nav.i;
  try {
    for (let n = 0; n < 40 && vivo.hablando; n++) await esperar(0.25);
    // entra corriendo desde el costado hasta delante de la cámara
    const cam = POS_CAM[i]; const dir = cam.mira.clone().sub(cam.pos).setY(0).normalize(); const lat = V(-dir.z, 0, dir.x);
    const meta = cam.pos.clone().addScaledVector(dir, i === 8 ? 8.5 : 6.5).addScaledVector(lat, i === 8 ? -0.8 : 1.6).setY(i === 8 ? 0 : 0.3); const inicio = meta.clone().addScaledVector(lat, -10);
    R.g.visible = true; R.g.position.copy(inicio); R.canasta.visible = false;
    regente.anim = { de: inicio, a: meta, t0: reloj.elapsedTime, dur: 1.6, mira: cam.pos };
    await esperar(1.7); R.saludar(reloj.elapsedTime, 1.5);
    const frase = CHIPAS[Math.floor(Math.random() * CHIPAS.length)];
    subtitular('regente', frase, frase.length / 13); anotar('regente', frase);
    await vozRegente(frase);
    const k = vivo.activo; if (vivo.conv && k) { const msg = `(Juan Carlos, el regente de la Escuela Normal, acaba de aparecer de golpe en la presentación y dijo: «${frase}». Respondele vos, ${PJ[k].nombre}, en UNA oración corta y con humor.)`; vivo.internos.add(norm(msg)); vivo.reac = 0; try { vivo.conv.sendUserMessage(msg); } catch {} }
    await esperar(3);
    regente.anim = { de: meta.clone(), a: inicio, t0: reloj.elapsedTime, dur: 1.8, mira: inicio.clone().addScaledVector(lat, 5) };
    await esperar(1.9); R.g.visible = false; regente.anim = null;
  } finally { regente.activo = false; programarRegente(); }
}
function actualizarRegente(t, dt) {
  const R = ARCO_FINAL.regente.f; if (!R.g.visible) return; const a = regente.anim;
  if (a) { const k = clamp((t - a.t0) / a.dur); R.g.position.lerpVectors(a.de, a.a, ease(k)); R.g.position.y = Math.abs(Math.sin(k * Math.PI * 6)) * 0.12 * (k < 1 ? 1 : 0); R.g.lookAt(k < 1 ? a.a.x : a.mira.x, 0, k < 1 ? a.a.z : a.mira.z); if (k >= 1) R.g.lookAt(a.mira.x, 0, a.mira.z); }
  const habla = regente.hablaHasta > t ? 0.35 + 0.35 * Math.abs(Math.sin(t * 11)) : 0;
  R.actualizar(t, dt, habla);
}

// ---------------- bucle ----------------
const reloj = new THREE.Clock();
function nivelVoz() { try { return vivo.conv ? clamp(vivo.conv.getOutputVolume() * 2.8, 0, 1) : 0; } catch { return 0; } }
function animar() {
  requestAnimationFrame(animar);
  const dt = Math.min(0.05, reloj.getDelta()), t = reloj.elapsedTime;
  actualizarViaje();
  // cámara: suave, con un leve balanceo cuando está quieta y arrastre del mouse
  camera.position.lerp(camPos, nav.viaje ? 1 : 0.08);
  const m = camMira.clone(); if (!nav.viaje) { m.x += Math.sin(t * 0.35) * 0.15 + mouse.x * 3; m.y += mouse.y * 1.5; }
  camera.lookAt(m);
  // cielo según el camino
  const iCielo = nav.viaje ? nav.viaje.a : nav.i; colCielo.lerp(new THREE.Color(cielo(iCielo).cielo), 0.02); scene.background.copy(colCielo); scene.fog.color.copy(colCielo);
  const oscuro = iCielo === 6 ? 1 : 0; hemi.intensity = lerp(hemi.intensity, oscuro ? 0.45 : 1.15, 0.03); sol.intensity = lerp(sol.intensity, oscuro ? 0.35 : 2.1, 0.03);
  sol.position.set(camera.position.x + 30, 50, camera.position.z + 20); sol.target.position.set(camera.position.x, 0, camera.position.z - 20);
  // figuras
  const nivel = nivelVoz(), quien = vivo.hablando;
  for (const k of AGENTES) {
    const f = figuras[k]; f.estado.mira = camera.position; f.actualizar(t, dt, quien === k && !enFinal() ? nivel : 0);
    const F = ARCO_FINAL[k]; const habla = quien === k && enFinal();
    F.f.estado.mira = quien && quien !== k && enFinal() ? ARCO_FINAL[quien].pos.clone().setY(4) : camera.position;
    F.f.actualizar(t, dt, habla ? nivel : 0);
    F.ped.material = habla ? mat('#fff3b0', 0.3, 0, { emissive: '#fde68a', emissiveIntensity: 0.8 }) : mat(PJ[k].color, 0.5);
    F.nm.scale.setScalar(lerp(F.nm.scale.x, habla ? 0.28 : 0.2, 0.15)); F.nm.lookAt(camera.position);
  }
  actualizarRegente(t, dt);
  for (const e of etiquetas) { e.position.y += Math.sin(t * 1.5 + e.id) * 0.002; }
  for (const a of animados) a(t);
  for (const n of nubes) { n.position.x += dt * 0.6; if (n.position.x > 100) n.position.x = -100; }
  renderer.render(scene, camera);
}
const mouse = { x: 0, y: 0 };
lienzo.addEventListener('pointermove', (e) => { if (e.buttons) { mouse.x = clamp(mouse.x + e.movementX * 0.004, -1, 1); mouse.y = clamp(mouse.y - e.movementY * 0.004, -1, 1); } });
lienzo.addEventListener('pointerup', () => { const v = { ...mouse }; const t0 = performance.now(); const vuelta = () => { const k = clamp((performance.now() - t0) / 900); mouse.x = v.x * (1 - k); mouse.y = v.y * (1 - k); if (k < 1) requestAnimationFrame(vuelta); }; setTimeout(vuelta, 2500); });

// ---------------- controles ----------------
document.querySelectorAll('#mapa button').forEach((b) => (b.onclick = () => irA(+b.dataset.i)));
$('btnSig').onclick = () => irA(nav.i + 1); $('btnAnt').onclick = () => irA(nav.i - 1);
$('btnHablar').onclick = botonHablar;
function alternarVista(forzar) { const on = document.body.classList.toggle('limpio', forzar); $('btnVista').textContent = on ? '📋 Ver paneles' : '👁 Ver escena'; pintarMini(); }
function pintarMini() { const b = $('btnMini'); const k = nav.i >= 1 && nav.i <= 7 ? PJ[POSTAS[nav.i - 1].key] : null; b.classList.toggle('disp', nav.i > 0 && !nav.viaje); b.classList.toggle('rojo', !!vivo.conv); b.textContent = vivo.conv ? '■ Terminar' : `🎙 ${k ? k.nombre : 'Hablar'}`; }
setInterval(pintarMini, 400);
$('btnVista').onclick = () => alternarVista();
$('btnSubt').onclick = () => { const off = document.body.classList.toggle('sinsubt'); $('btnSubt').style.opacity = off ? 0.45 : 1; $('btnSubt').textContent = off ? 'CC ✕' : 'CC'; };
$('btnMini').onclick = botonHablar;
if (innerWidth < 760) { const tj = () => {}; }
$('btnRegente').onclick = () => irrumpeRegente();
$('formTxt').onsubmit = (e) => { e.preventDefault(); const v = $('txt').value.trim(); $('txt').value = ''; escribir(v); };
$('regenteAuto').onchange = programarRegente;
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (['ArrowRight', 'PageDown', 'Enter'].includes(e.key)) { e.preventDefault(); irA(nav.i + 1); }
  else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); irA(nav.i - 1); }
  else if (e.key === 'Home' || e.key === '0') irA(0); else if (e.key === 'End') irA(8);
  else if (/^[1-8]$/.test(e.key)) irA(+e.key);
  else if (e.key === 'f' || e.key === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(); }
  else if (e.key === 'h' || e.key === 'H') alternarVista();
  else if (e.key === 'm' || e.key === 'M' || e.key === ' ') { e.preventDefault(); if (nav.i > 0 && !nav.viaje) botonHablar(); }
});
$('btnEmpezar').onclick = () => { $('inicio').classList.add('fuera'); setTimeout(() => $('inicio').remove(), 700); try { actx = actx || new AudioContext(); actx.resume(); } catch {} mostrarPanel(0); };

$('logoInicio').src = LOGO_ENSRP;
window.__pres = { camera, subtitular, irA, nav, figuras, ARCO_FINAL, irrumpeRegente, terminar: () => { if (nav.viaje) { nav.viaje.t0 = -99; actualizarViaje(); } camera.position.copy(camPos); } };
document.fonts.ready.then(() => { animar(); mostrarPanel(0); });
