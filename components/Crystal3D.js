import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/scroll";

/**
 * The real 3D quartz crystal from the Sacred Vortex site (Higgsfield image →
 * 3D GLB), rendered with three.js. It turns slowly on its own, spins further
 * as you scroll past, tilts toward the pointer and can be dragged sideways.
 * three.js is only downloaded when the stage comes near the viewport, and the
 * render loop stops whenever it's off-screen.
 */
export default function Crystal3D({ src = "/media/sacred-vortex/quartz-crystal.glb", className = "", label = "A 3D quartz crystal you can drag to spin" }) {
  const stageRef = useRef(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let cleanup = () => {};
    let cancelled = false;

    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      mount().catch(() => stage.classList.add("is-failed"));
    }, { rootMargin: "100% 0px" });
    io.observe(stage);

    async function mount() {
      const [THREE, { GLTFLoader }, { RoomEnvironment }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/loaders/GLTFLoader.js"),
        import("three/examples/jsm/environments/RoomEnvironment.js"),
      ]);
      if (cancelled) return;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      const el = renderer.domElement;
      el.setAttribute("aria-hidden", "true");
      stage.prepend(el);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      const camera = new THREE.PerspectiveCamera(30, 3 / 4, 0.1, 100);
      camera.position.set(0, 0.15, 4.4);

      // Sedona light: warm sun from one side, a cool dusk rim from the other.
      const warm = new THREE.DirectionalLight(0xffc98a, 2.2);
      warm.position.set(3, 2, 2);
      const cool = new THREE.DirectionalLight(0xb9a2ff, 1.6);
      cool.position.set(-3, 1, -2);
      scene.add(warm, cool, new THREE.AmbientLight(0xfff4e8, 0.35));

      const gltf = await new GLTFLoader().loadAsync(src);
      if (cancelled) { renderer.dispose(); return; }
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      model.position.sub(box.getCenter(new THREE.Vector3()));
      const pivot = new THREE.Group();
      pivot.add(model);
      pivot.scale.setScalar(1.55 / Math.max(size.x, size.y, size.z));
      // glossy clearcoat + a soft rainbow iridescence, like light in real quartz
      model.traverse((o) => {
        if (!o.isMesh || !o.material) return;
        const m = o.material;
        o.material = new THREE.MeshPhysicalMaterial({
          map: m.map, normalMap: m.normalMap, roughnessMap: m.roughnessMap,
          emissiveMap: m.emissiveMap, emissive: m.emissive,
          roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06,
          iridescence: 0.6, iridescenceIOR: 1.55, envMapIntensity: 1.7,
        });
        m.dispose();
      });
      scene.add(pivot);
      stage.classList.add("is-ready");

      const resize = () => {
        const w = stage.clientWidth, h = stage.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(stage);

      let drag = 0, dragVel = 0, tiltX = 0, tiltY = 0, down = null;
      el.style.touchAction = "pan-y";
      const onDown = (e) => { down = e.clientX; el.setPointerCapture(e.pointerId); stage.classList.add("is-touched"); };
      const onUp = () => { down = null; };
      const onMove = (e) => {
        const r = el.getBoundingClientRect();
        tiltX = ((e.clientY - r.top) / r.height - 0.5) * 0.35;
        tiltY = ((e.clientX - r.left) / r.width - 0.5) * 0.5;
        if (down !== null) { dragVel = (e.clientX - down) * 0.01; drag += dragVel; down = e.clientX; }
      };
      const onLeave = () => { tiltX = 0; tiltY = 0; };
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);

      const still = prefersReducedMotion();
      let visible = true, raf = 0;
      const vis = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      });
      vis.observe(stage);

      const t0 = performance.now();
      function frame() {
        raf = 0;
        const t = (performance.now() - t0) / 1000;
        const r = stage.getBoundingClientRect();
        const scrollTurn = ((window.innerHeight - r.top) / (window.innerHeight + r.height)) * Math.PI * 2;
        if (down === null) { dragVel *= 0.94; drag += dragVel; }
        pivot.rotation.y = (still ? 0.6 : t * 0.25 + scrollTurn) + drag;
        pivot.rotation.x += (tiltX - pivot.rotation.x) * 0.06;
        pivot.rotation.z += (-tiltY * 0.3 - pivot.rotation.z) * 0.06;
        pivot.position.y = still ? 0 : Math.sin(t * 1.1) * 0.06;
        renderer.render(scene, camera);
        if (visible && (!still || down !== null || Math.abs(dragVel) > 0.001)) raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);

      cleanup = () => {
        cancelAnimationFrame(raf);
        vis.disconnect();
        ro.disconnect();
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
        pmrem.dispose();
        renderer.dispose();
        el.remove();
      };
    }

    return () => { cancelled = true; io.disconnect(); cleanup(); };
  }, [src]);

  return <div ref={stageRef} className={`crystal3d ${className}`} role="img" aria-label={label} />;
}
