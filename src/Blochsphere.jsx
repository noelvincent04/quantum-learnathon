import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const SIZE = 340;

function makeLabel(text, color) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = color;
  ctx.font = "bold 36px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 64, 32);
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(0.6, 0.3, 1);
  return sprite;
}

// Bloch (x, y, z) maps to three.js (x, z, -y), so Bloch z points up.
function BlochSphere({ vec }) {
  const mountRef = useRef(null);
  const targetRef = useRef({ x: 0, y: 1, z: 0 });

  useEffect(() => {
    const mount = mountRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(2.6, 1.6, 2.6);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(SIZE, SIZE);
    mount.appendChild(renderer.domElement);

    // soft glassy inner sphere
    scene.add(new THREE.Mesh(
      new THREE.SphereGeometry(0.99, 32, 24),
      new THREE.MeshBasicMaterial({ color: 0x0e2a3a, transparent: true, opacity: 0.35 })
    ));
    // wireframe
    scene.add(new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0x4fd1c5, wireframe: true, transparent: true, opacity: 0.15 })
    ));
    // equator ring
    const ringPts = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)));
    }
    scene.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(ringPts),
      new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55 })
    ));

    function addAxis(x, y, z, color) {
      const points = [new THREE.Vector3(-x, -y, -z), new THREE.Vector3(x, y, z)];
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      scene.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: color })));
    }
    addAxis(1.2, 0, 0, 0xff6b6b);
    addAxis(0, 1.2, 0, 0x6b9bff);
    addAxis(0, 0, 1.2, 0x6bff9b);

    function addLabel(text, color, x, y, z) {
      const s = makeLabel(text, color);
      s.position.set(x, y, z);
      scene.add(s);
    }
    addLabel("|0>", "#6b9bff", 0, 1.45, 0);
    addLabel("|1>", "#6b9bff", 0, -1.45, 0);
    addLabel("|+>", "#ff6b6b", 1.5, 0, 0);
    addLabel("|->", "#ff6b6b", -1.5, 0, 0);
    addLabel("|+i>", "#6bff9b", 0, 0, -1.5);
    addLabel("|-i>", "#6bff9b", 0, 0, 1.5);

    const arrow = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0), 1, 0xffd166, 0.2, 0.12
    );
    scene.add(arrow);

    // small dot shown when the arrow shrinks to nothing (entangled qubit)
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xffd166 })
    );
    dot.visible = false;
    scene.add(dot);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.8;
    const stopSpin = () => { controls.autoRotate = false; };
    const startSpin = () => { controls.autoRotate = true; };
    renderer.domElement.addEventListener("pointerenter", stopSpin);
    renderer.domElement.addEventListener("pointerleave", startSpin);

    // the arrow glides toward its target instead of jumping
    const cur = new THREE.Vector3(0, 1, 0);
    let frameId;
    function animate() {
      frameId = requestAnimationFrame(animate);
      const t = targetRef.current;
      cur.x += (t.x - cur.x) * 0.18;
      cur.y += (t.y - cur.y) * 0.18;
      cur.z += (t.z - cur.z) * 0.18;
      const len = cur.length();
      if (len < 0.03) {
        arrow.visible = false;
        dot.visible = true;
      } else {
        arrow.visible = true;
        dot.visible = false;
        arrow.setDirection(cur.clone().normalize());
        arrow.setLength(len, Math.min(0.2, len * 0.6), 0.12);
      }
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      controls.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    targetRef.current = { x: vec.x, y: vec.z, z: -vec.y };
  }, [vec.x, vec.y, vec.z]);

  return <div ref={mountRef} style={{ width: SIZE, height: SIZE }} />;
}

export default BlochSphere;
