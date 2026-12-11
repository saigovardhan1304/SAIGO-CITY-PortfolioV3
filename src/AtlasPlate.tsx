import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { districts, phases } from "./atlas";
type Anchors = Record<string, [number, number]>[];
const initialAnchors: Record<string, [number, number]> = {
  ai: [58.2, 20],
  cloud: [39.9, 27],
  dev: [22.7, 45],
  cyber: [76.1, 48],
  knowledge: [40.7, 55],
  career: [59.5, 55],
};
export default function AtlasPlate({
  orbitable,
  phase,
  hidden,
  zoom,
  reset,
  focus,
  onSelect,
  reduce,
}: {
  orbitable: boolean;
  phase: number;
  hidden: boolean;
  zoom: { seq: number; dir: number };
  reset: number;
  focus: string;
  onSelect: (id: string) => void;
  reduce: boolean;
}) {
  const [angle, setAngle] = useState(0),
    [scale, setScale] = useState(1),
    [anchors, setAnchors] = useState<Anchors>([]),
    [dragging, drag] = useState(false);
  const stage = useRef<HTMLDivElement>(null),
    pointers = useRef(new Map<number, { x: number; y: number }>()),
    origin = useRef({ x: 0, angle: 0, gap: 0, scale: 1 }),
    lastZoom = useRef(zoom.seq);
  const orbit = orbitable && phase === 3 && !hidden,
    frames = anchors.length || 24,
    f = orbit ? angle : 0;
  const points = anchors[f] ?? initialAnchors;
  const zoomTo = (v: number) => setScale(Math.min(1.75, Math.max(0.65, v)));
  useEffect(() => {
    if (!orbitable) return;
    const ctl = new AbortController();
    fetch("/art/orbit/anchors.json", { signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : []))
      .then(setAnchors)
      .catch(() => {});
    return () => ctl.abort();
  }, [orbitable]);
  useEffect(() => {
    setAngle(0);
    setScale(focus && orbitable ? 1.12 : 1);
  }, [reset, focus, orbitable, phase]);
  useEffect(() => {
    if (lastZoom.current !== zoom.seq) {
      lastZoom.current = zoom.seq;
      if (orbitable)
        setScale((s) =>
          Math.min(1.75, Math.max(0.65, s * Math.pow(1.17, zoom.dir))),
        );
    }
  }, [zoom, orbitable]);
  useEffect(() => {
    const node = stage.current;
    if (!orbit || !node) return;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      setScale((s) =>
        Math.min(1.75, Math.max(0.65, s * Math.exp(-e.deltaY * 0.001))),
      );
    };
    node.addEventListener("wheel", wheel, { passive: false });
    return () => node.removeEventListener("wheel", wheel);
  }, [orbit]);
  useEffect(() => {
    if (!orbit || anchors.length < 2) return;
    for (const next of [(f + 1) % frames, (f + frames - 1) % frames]) {
      if (next) {
        const pic = new Image();
        pic.src = "/art/orbit/" + String(next).padStart(2, "0") + ".webp";
      }
    }
  }, [orbit, f, frames, anchors.length]);
  function gap() {
    const [a, b] = pointers.current.values();
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }
  const end = (id: number) => {
    pointers.current.delete(id);
    const left = pointers.current.values().next().value;
    if (left) origin.current = { x: left.x, angle, gap: 0, scale };
    else drag(false);
  };
  const target = focus ? points[focus] : null;
  const src =
    phase < 3
      ? "/art/city-" + phase + ".webp"
      : f
        ? "/art/orbit/" + String(f).padStart(2, "0") + ".webp"
        : "/art/city.webp";
  return (
    <div
      ref={stage}
      className={
        "city-poster " +
        (hidden ? "concealed " : "") +
        (orbit ? "turntable " : "") +
        (dragging ? "dragging" : "")
      }
      onPointerDown={(e) => {
        if (!orbit || (e.target as Element).closest("button")) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        origin.current = { x: e.clientX, angle, gap: gap(), scale };
        drag(true);
      }}
      onPointerMove={(e) => {
        if (!orbit || !pointers.current.has(e.pointerId)) return;
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const start = origin.current;
        if (pointers.current.size === 2 && start.gap > 0) {
          zoomTo((start.scale * gap()) / start.gap);
          return;
        }
        const delta = Math.round(
          (e.clientX - start.x) /
            Math.max(12, (e.currentTarget.clientWidth / frames) * 0.65),
        );
        setAngle((((start.angle - delta) % frames) + frames) % frames);
      }}
      onPointerUp={(e) => end(e.pointerId)}
      onPointerCancel={(e) => end(e.pointerId)}
    >
      <div
        className="poster-inner"
        style={{
          transform: "scale(" + scale + ")",
          transformOrigin: target
            ? target[0] + "% " + target[1] + "%"
            : "50% 50%",
          transition: dragging || reduce ? "none" : undefined,
        }}
      >
        <img
          src={src}
          width="1350"
          height="871"
          alt="An isometric floating city with six engineering landmarks and an elevated railway."
          fetchPriority="high"
          draggable="false"
        />
        {!hidden &&
          districts.map(
            (d) =>
              phases[phase].open.includes(d.id) && (
                <button
                  key={d.id}
                  className={"poster-pin " + (focus === d.id ? "selected" : "")}
                  title={d.name}
                  aria-label={"Visit " + d.name}
                  style={{
                    left: points[d.id][0] + "%",
                    top: points[d.id][1] + "%",
                  }}
                  onClick={() => onSelect(d.id)}
                >
                  <MapPin size={14} />
                </button>
              ),
          )}
      </div>
    </div>
  );
}
