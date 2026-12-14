import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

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
  const arrowRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    const size = 320;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(2.6, 1.6, 2.6);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(size, size);
    mount.appendChild(renderer.domElement);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0x4fd1c5, wireframe: true, transparent: true, opacity: 0.15 })
    );
    scene.add(sphere);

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
    arrowRef.current = arrow;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;

    let frameId;
    function animate() {
      frameId = requestAnimationFrame(animate);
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
    const arrow = arrowRef.current;
    if (!arrow) return;
    const x = vec.x;
    const y = vec.z;
    const z = -vec.y;
    const len = Math.sqrt(x * x + y * y + z * z);
    if (len < 0.001) {
      arrow.visible = false;
      return;
    }
    arrow.visible = true;
    arrow.setDirection(new THREE.Vector3(x / len, y / len, z / len));
    arrow.setLength(len, Math.min(0.2, len * 0.6), 0.12);
  }, [vec.x, vec.y, vec.z]);

  return <div ref={mountRef} style={{ width: 320, height: 320 }} />;
}

export default BlochSphere;