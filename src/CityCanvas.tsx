import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { makeWorld } from "./world";
import { districts, type Quality, type Theme } from "./atlas";
interface Props {
  focus: string;
  quality: Quality;
  phase: number;
  theme: Theme;
  paused: boolean;
  reduce: boolean;
  intro: boolean;
  reset: number;
  zoom: { seq: number; dir: number };
  onSelect: (id: string) => void;
  onReady: () => void;
  onFail: () => void;
}
export default function CityCanvas(props: Props) {
  const host = useRef<HTMLDivElement>(null),
    label = useRef<HTMLSpanElement>(null),
    latest = useRef(props);
  latest.current = props;
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      const surface = document.createElement("canvas");
      const context = surface.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      if (!context) {
        latest.current.onFail();
        return;
      }
      renderer = new THREE.WebGLRenderer({
        canvas: surface,
        context,
        alpha: true,
        antialias: true,
      });
    } catch {
      latest.current.onFail();
      return;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    let world: ReturnType<typeof makeWorld>;
    try {
      world = makeWorld(scene);
    } catch (e) {
      console.error("City model could not load", e);
      renderer.dispose();
      latest.current.onFail();
      return;
    }
    const camera = new THREE.OrthographicCamera(-14, 14, 10, -10, 0.1, 160);
    const canvas = renderer.domElement;
    canvas.setAttribute(
      "aria-label",
      "Interactive 3D city. Drag to orbit, scroll to zoom or choose a district below.",
    );
    canvas.setAttribute("role", "img");
    el.prepend(canvas);
    const orbit = new OrbitControls(camera, canvas);
    orbit.enablePan = false;
    orbit.enableDamping = false;
    orbit.rotateSpeed = 0.72;
    orbit.zoomSpeed = 0.78;
    orbit.minZoom = 0.66;
    orbit.maxZoom = 2.15;
    orbit.minPolarAngle = 0.36;
    orbit.maxPolarAngle = 1.24;
    const home = new THREE.Vector3(0, 1.85, 0);
    const offset = new THREE.Vector3(23, 19, 28).normalize().multiplyScalar(42);
    orbit.target.copy(home);
    camera.position.copy(home).add(offset);
    camera.lookAt(home);
    const ray = new THREE.Raycaster(),
      coords = new THREE.Vector2(),
      screen = new THREE.Vector3();
    let travel = true,
      focus = "",
      reset = -1,
      zoomSeq = -1,
      phase = -1,
      theme = "",
      quality = "",
      lastIntro = latest.current.intro,
      hover = "",
      elapsed = 0,
      last = 0,
      draw = 0,
      raf = 0,
      visible = true,
      finished = false,
      slowFrames = 0,
      autoScale = 1;
    let destination = home.clone(),
      eye = home.clone().add(offset),
      magnify = 1;
    if (lastIntro) {
      camera.zoom = 0.84;
      camera.position.x -= 3;
    }
    const resize = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      const aspect = width / height,
        h = Math.max(16.5, 27.4 / aspect);
      camera.left = (-h * aspect) / 2;
      camera.right = -camera.left;
      camera.top = h / 2;
      camera.bottom = -h / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const pixelRatio = () => {
      const q = latest.current.quality;
      renderer.setPixelRatio(
        Math.min(
          window.devicePixelRatio || 1,
          q === "high" ? 1.85 : q === "low" ? 1 : 1.45,
        ) * autoScale,
      );
      resize();
    };
    pixelRatio();
    const sizeWatch = new ResizeObserver(resize);
    sizeWatch.observe(el);
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    observer.observe(el);
    function pick(x: number, y: number) {
      const r = el!.getBoundingClientRect();
      coords.set(
        ((x - r.left) / r.width) * 2 - 1,
        (-(y - r.top) / r.height) * 2 + 1,
      );
      ray.setFromCamera(coords, camera);
      const hits = ray.intersectObjects(world.targets, true);
      for (const hit of hits) {
        let obj: THREE.Object3D | null = hit.object;
        while (obj) {
          if (obj.userData.district) {
            return String(obj.userData.district);
          }
          obj = obj.parent;
        }
      }
      return "";
    }
    let downX = 0,
      downY = 0,
      dragged = false,
      pointers = 0;
    const down = (e: PointerEvent) => {
      pointers++;
      if (pointers > 1) dragged = true;
      else {
        downX = e.clientX;
        downY = e.clientY;
        dragged = false;
      }
      travel = false;
    };
    const move = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5 && pointers)
        dragged = true;
      if (!pointers && e.pointerType === "mouse") {
        hover = pick(e.clientX, e.clientY);
        canvas.style.cursor = hover ? "pointer" : "grab";
      }
    };
    const up = (e: PointerEvent) => {
      pointers = Math.max(0, pointers - 1);
      if (dragged || e.button !== 0) return;
      const id = pick(e.clientX, e.clientY);
      if (id) latest.current.onSelect(id);
    };
    const cancel = () => {
      pointers = 0;
      dragged = true;
      hover = "";
    };
    const leave = () => {
      hover = "";
    };
    const manual = () => {
      travel = false;
    };
    const lost = (e: Event) => {
      e.preventDefault();
      latest.current.onFail();
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", cancel);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("wheel", manual, { passive: true });
    canvas.addEventListener("webglcontextlost", lost);
    const frame = (time: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) {
        last = time;
        return;
      }
      const p = latest.current;
      const minTime = p.quality === "low" ? 1000 / 30 : 1000 / 60;
      if (time - draw < minTime - 1) return;
      const gap = last ? time - last : 17,
        dt = Math.min(0.1, gap / 1000);
      last = time;
      draw = time;
      if (p.quality === "balanced" && gap > 45 && ++slowFrames === 40) {
        autoScale = 0.78;
        pixelRatio();
      }
      if (p.quality !== quality) {
        quality = p.quality;
        slowFrames = 0;
        autoScale = 1;
        pixelRatio();
      }
      if (p.theme !== theme) {
        world.setTheme(p.theme);
        theme = p.theme;
      }
      if (p.phase !== phase) {
        world.setPhase(p.phase);
        phase = p.phase;
      }
      if (focus !== p.focus || reset !== p.reset || lastIntro !== p.intro) {
        focus = p.focus;
        reset = p.reset;
        lastIntro = p.intro;
        const m = world.landmarks[focus];
        destination = m
          ? new THREE.Vector3(m.x * 0.66, Math.max(1.8, m.y * 0.42), m.z * 0.66)
          : home.clone();
        eye = destination.clone().add(offset);
        magnify = m ? 1.32 : 1;
        travel = true;
      }
      if (zoomSeq !== p.zoom.seq) {
        if (zoomSeq !== -1) {
          camera.zoom = THREE.MathUtils.clamp(
            camera.zoom * Math.pow(1.17, p.zoom.dir),
            orbit.minZoom,
            orbit.maxZoom,
          );
          camera.updateProjectionMatrix();
          travel = false;
        }
        zoomSeq = p.zoom.seq;
      }
      if (travel) {
        const k = p.reduce || p.paused ? 1 : 1 - Math.exp(-dt * 5.4);
        orbit.target.lerp(destination, k);
        camera.position.lerp(eye, k);
        camera.zoom = THREE.MathUtils.lerp(camera.zoom, magnify, k);
        camera.updateProjectionMatrix();
        orbit.update();
        if (
          camera.position.distanceToSquared(eye) < 0.0001 &&
          Math.abs(camera.zoom - magnify) < 0.001
        )
          travel = false;
      }
      if (!p.paused && !p.reduce) {
        elapsed += dt;
        world.tick(elapsed, dt);
      }
      renderer.render(scene, camera);
      if (label.current) {
        const id = hover || focus || "ai",
          point = world.landmarks[id];
        if (point) {
          screen.copy(point).project(camera);
          label.current.style.left = (screen.x * 0.5 + 0.5) * 100 + "%";
          label.current.style.top = (-screen.y * 0.5 + 0.5) * 100 + "%";
          label.current.style.opacity =
            screen.x < -0.78 ||
            screen.x > 0.76 ||
            screen.y > 0.8 ||
            screen.y < -0.65 ||
            (!hover && !focus && phase !== 3)
              ? "0"
              : "1";
          label.current.textContent =
            districts.find((d) => d.id === id)?.short ?? id;
        }
      }
      if (!finished) {
        finished = true;
        latest.current.onReady();
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      sizeWatch.disconnect();
      orbit.dispose();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", cancel);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("wheel", manual);
      canvas.removeEventListener("webglcontextlost", lost);
      world.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, []);
  return (
    <div className="canvas-mount" ref={host}>
      <span className="station-label" ref={label} aria-hidden="true" />
    </div>
  );
}
