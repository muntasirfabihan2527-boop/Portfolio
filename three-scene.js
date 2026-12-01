import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('#hero-scene');
const hero = document.querySelector('.hero');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width: 700px)').matches;

if (!canvas || reducedMotion || phone) {
  canvas?.setAttribute('hidden', '');
} else {
  const tablet = matchMedia('(max-width: 900px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !tablet, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, tablet ? 1.1 : 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 40);
  camera.position.set(0, 0, 6.2);
  const network = new THREE.Group();
  scene.add(network);

  const count = tablet ? 38 : 74;
  const points = [];
  let seed = 314159;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < count; i += 1) {
    const z = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const radius = 1.65 * Math.cbrt(random());
    const ring = Math.sqrt(1 - z * z) * radius;
    points.push([Math.cos(angle) * ring, Math.sin(angle) * ring, z * radius]);
  }

  const nodePositions = new Float32Array(points.flat());
  const nodeGeometry = new THREE.BufferGeometry();
  nodeGeometry.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
  const nodeMaterial = new THREE.PointsMaterial({ color: '#93f0da', size: tablet ? .045 : .052, transparent: true, opacity: .92, sizeAttenuation: true });
  network.add(new THREE.Points(nodeGeometry, nodeMaterial));

  const links = [];
  const maxDistance = tablet ? .88 : .79;
  for (let a = 0; a < points.length; a += 1) {
    for (let b = a + 1; b < points.length; b += 1) {
      const p = points[a], q = points[b];
      const distance = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      if (distance < maxDistance && random() > .16) links.push(...p, ...q);
    }
  }
  const linkGeometry = new THREE.BufferGeometry();
  linkGeometry.setAttribute('position', new THREE.Float32BufferAttribute(links, 3));
  const linkMaterial = new THREE.LineBasicMaterial({ color: '#93f0da', transparent: true, opacity: tablet ? .25 : .3 });
  network.add(new THREE.LineSegments(linkGeometry, linkMaterial));

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(.45, 1),
    new THREE.MeshBasicMaterial({ color: '#93f0da', wireframe: true, transparent: true, opacity: .14 })
  );
  network.add(core);

  const resize = () => {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();
  addEventListener('resize', resize, { passive: true });

  const pointer = new THREE.Vector2();
  let scrollProgress = 0;
  const updatePointer = (event) => {
    const rect = hero.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width - .5) * 2;
    pointer.y = -((event.clientY - rect.top) / rect.height - .5) * 2;
    hero.style.setProperty('--pointer-x', pointer.x.toFixed(3));
    hero.style.setProperty('--pointer-y', pointer.y.toFixed(3));
  };
  hero.addEventListener('pointermove', updatePointer, { passive: true });
  hero.addEventListener('pointerleave', () => { pointer.set(0, 0); hero.style.removeProperty('--pointer-x'); hero.style.removeProperty('--pointer-y'); }, { passive: true });
  const updateScroll = () => {
    const rect = hero.getBoundingClientRect();
    scrollProgress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height)));
  };
  addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  const setAccent = (color) => {
    nodeMaterial.color.set(color);
    linkMaterial.color.set(color);
    core.material.color.set(color);
  };
  addEventListener('portfolio-theme-change', (event) => setAccent(event.detail.accent));
  setAccent(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#93f0da');

  let visible = false;
  let frame = 0;
  let previousTime = 0;
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(animate);
    if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; }
  }, { rootMargin: '80px' });
  observer.observe(hero);

  function animate(time) {
    frame = 0;
    if (!visible || document.hidden) return;
    const delta = Math.min((time - (previousTime || time)) / 1000, .05);
    previousTime = time;
    network.rotation.y += delta * .11 + (pointer.x * .28 - network.rotation.y) * .035;
    network.rotation.x += (pointer.y * .17 - network.rotation.x) * .035;
    core.rotation.x += delta * .08;
    core.rotation.y -= delta * .12;
    camera.position.z = 6.2 - scrollProgress * .48;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(animate);
  }

  document.addEventListener('visibilitychange', () => {
    previousTime = 0;
    if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; }
    else if (visible && !frame) frame = requestAnimationFrame(animate);
  });
}
