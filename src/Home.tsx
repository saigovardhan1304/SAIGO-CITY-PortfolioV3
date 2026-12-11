import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  ChevronRight,
  Compass,
  Download,
  FileText,
  Focus,
  Layers3,
  Map,
  MapPin,
  Minus,
  MousePointer2,
  Orbit,
  Plus,
  RotateCcw,
  ScanLine,
  Sparkles,
  Volume2,
  VolumeX,
  Waypoints,
  X,
} from "lucide-react";
import { districts, resume } from "./atlas";
import AtlasPlate from "./AtlasPlate";
import { Link, useNavigate } from "./router";
import { DistrictExhibit, ProjectCards, styleColor } from "./profile";
import { Drone, Stars } from "./visuals";
import { read, save, type Settings } from "./prefs";
import { Evolution, type Panel } from "./Panels";
const Canvas = lazy(() => import("./CityCanvas"));
class SceneBoundary extends Component<
  { children: ReactNode; fail: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function DistrictCards() {
  return (
    <section id="districts" className="wrap district-section">
      <div className="section-heading">
        <div>
          <div className="eyebrow">
            <span className="section-dash" /> CITY DIRECTORY
          </div>
          <h2>
            Explore the districts<span>.</span>
          </h2>
        </div>
        <span className="district-count">
          <Layers3 size={15} /> 06 districts
        </span>
      </div>
      <div className="district-grid">
        {districts.map((d, i) => (
          <Link
            className="district-card"
            href={"/districts/" + d.id}
            style={styleColor(d.color)}
            key={d.id}
          >
            <img
              aria-hidden="true"
              alt=""
              src={"/art/" + d.id + ".webp"}
              width="760"
              height="420"
              loading="lazy"
            />
            <div className="district-main">
              <div className="district-meta">
                <span className="station-index">D / 0{i + 1}</span>
                <span>{d.category}</span>
              </div>
              <h3>{d.name}</h3>
            </div>
            <div className="district-open">
              <d.icon size={18} />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
export function Home({
  focus,
  s,
  setPanel,
}: {
  focus: string;
  s: Settings;
  setPanel: (p: Panel) => void;
}) {
  const navigate = useNavigate(),
    district = districts.find((d) => d.id === focus);
  const [mounted, setMounted] = useState(false),
    [failed, setRendererFailed] = useState(false),
    [ready, setSceneReady] = useState(false),
    [intro, setArrival] = useState(false),
    [reset, resetCam] = useState(0),
    [zoom, setZoom] = useState({ seq: 0, dir: 0 }),
    [evolution, showEvolution] = useState(false),
    [phase, setPhase] = useState(3),
    [playing, setPlaying] = useState(false);
  const flat = s.quality === "2d",
    scene = mounted && !flat && !failed,
    turntable = failed && !flat;
  useEffect(() => {
    setMounted(true);
    if (
      !read("arrival") &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setArrival(true);
      save("arrival", "1");
      const id = window.setTimeout(() => setArrival(false), 1800);
      return () => clearTimeout(id);
    }
  }, []);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setPhase((v) => (v + 1) % 4), 2800);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(() => {
    if (s.reduce || s.paused) setPlaying(false);
  }, [s.reduce, s.paused]);
  useEffect(() => {
    setRendererFailed(false);
    if (s.quality === "2d") setSceneReady(false);
  }, [s.quality]);
  useEffect(() => {
    showEvolution(false);
    setPhase(3);
    setPlaying(false);
  }, [focus]);
  function turnEvolution() {
    if (evolution) {
      setPhase(3);
      setPlaying(false);
    }
    showEvolution(!evolution);
  }
  const hasCanvas = scene && ready;
  return (
    <>
      <section
        className={
          "hero " +
          (district ? "focused " : "") +
          (hasCanvas ? "live" : "flat") +
          (intro ? " arriving" : "")
        }
        aria-label="Saigo City explorer"
      >
        <div className="world-sky" aria-hidden="true" />
        <Stars />
        <div className="horizon" aria-hidden="true" />
        <div className="terrain-grid" aria-hidden="true" />
        <div className="hero-inner wrap">
          <div className="hero-copy">
            {district ? (
              <>
                <Link className="back-city" href="/">
                  <RotateCcw size={14} /> City overview
                </Link>
                <div className="eyebrow">{district.category.toUpperCase()}</div>
                <h1
                  className="district-title"
                  style={styleColor(district.color)}
                >
                  {district.name}
                  <span>.</span>
                </h1>
                <p className="district-desc">{district.detail}</p>
                <Link
                  href={"/districts/" + focus + "#exhibit"}
                  className="btn primary"
                >
                  <ScanLine />
                  Open exhibit
                </Link>
              </>
            ) : (
              <>
                <div className="atlas-tag">
                  <span className="small-grid">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>{" "}
                  SAIGO CITY · ENGINEERING PORTFOLIO
                </div>
                <h1 className="hero-title owner-title">
                  <span>Saigovardhan</span>
                  <span>
                    Sasanapuri<i>.</i>
                  </span>
                </h1>
                <div className="hero-tagline">
                  Welcome to the city I’ve built with code.
                </div>
                <p className="hero-bio">
                  Explore my work in AI, cloud learning, developer tools and
                  security, one district at a time.
                </p>
                <div className="hero-actions">
                  <Link href="/#districts" className="btn primary">
                    <Compass />
                    Explore city
                  </Link>
                  <Link className="btn secondary" href="/projects">
                    <Layers3 />
                    View projects
                  </Link>
                </div>
                <div className="hero-quick">
                  <a href={resume} download>
                    <Download size={13} />
                    Résumé
                  </a>
                  <span />
                  <Link href="/profile#contact">Contact me</Link>
                </div>
              </>
            )}
          </div>
          <div className="atlas-stage">
            <div className="viewer-badge">
              <span className="pilot-light" />
              {flat
                ? "2D CITY ATLAS"
                : turntable
                  ? "360° CITY ATLAS"
                  : "3D CITY ATLAS"}
            </div>
            <div className="city-area">
              <AtlasPlate
                orbitable={turntable}
                phase={phase}
                hidden={hasCanvas}
                zoom={zoom}
                reset={reset}
                focus={focus}
                reduce={s.reduce}
                onSelect={(id) => navigate("/districts/" + id)}
              />
              {scene && (
                <SceneBoundary fail={() => setRendererFailed(true)}>
                  <Suspense fallback={null}>
                    <Canvas
                      focus={focus}
                      quality={s.quality}
                      theme={s.theme}
                      phase={phase}
                      paused={s.paused}
                      reduce={s.reduce}
                      intro={intro}
                      reset={reset}
                      zoom={zoom}
                      onSelect={(id) => navigate("/districts/" + id)}
                      onFail={() => {
                        setRendererFailed(true);
                        setSceneReady(false);
                      }}
                      onReady={() => setSceneReady(true)}
                    />
                  </Suspense>
                </SceneBoundary>
              )}
            </div>
            <div className="world-tools">
              {intro && (
                <button
                  className="skip-intro"
                  onClick={() => setArrival(false)}
                >
                  Skip arrival
                </button>
              )}
              {!flat && (
                <>
                  <button
                    title="Zoom in"
                    aria-label="Zoom in"
                    onClick={() => setZoom((v) => ({ seq: v.seq + 1, dir: 1 }))}
                  >
                    <Plus />
                  </button>
                  <button
                    title="Zoom out"
                    aria-label="Zoom out"
                    onClick={() =>
                      setZoom((v) => ({ seq: v.seq + 1, dir: -1 }))
                    }
                  >
                    <Minus />
                  </button>
                  <button
                    title="Reset camera"
                    aria-label="Reset camera"
                    onClick={() => resetCam((v) => v + 1)}
                  >
                    <Focus />
                  </button>
                </>
              )}
              <button
                title="District map"
                aria-label="Open district map"
                onClick={() => setPanel("map")}
              >
                <Map />
              </button>
            </div>

            {evolution && (
              <div className="evolution-float">
                <button
                  className="evo-close icon-button"
                  onClick={turnEvolution}
                  aria-label="Close timeline"
                >
                  <X size={17} />
                </button>
                <Evolution
                  phase={phase}
                  setPhase={setPhase}
                  playing={playing}
                  setPlaying={(v) => {
                    if (v && phase === 3) setPhase(0);
                    setPlaying(v);
                  }}
                />
              </div>
            )}
          </div>
        </div>
        <div className="hero-rail wrap">
          <div className="location">
            <MapPin size={14} /> PUNE, INDIA
          </div>
          <span className="rail-sep" />
          <button onClick={turnEvolution} aria-pressed={evolution}>
            <Waypoints size={15} /> City evolution
          </button>
          <div className="rail-hint">
            {flat ? <MousePointer2 size={14} /> : <Orbit size={16} />}{" "}
            {flat || (turntable && phase < 3)
              ? "Select a landmark"
              : "Drag to orbit"}{" "}
            <i />{" "}
            {flat
              ? "Explore the districts"
              : turntable && phase < 3
                ? "Choose a year"
                : "Scroll to zoom"}
          </div>
          <button
            className="sound-toggle"
            aria-label={s.sound ? "Mute city audio" : "Enable city audio"}
            onClick={() => void s.setSound(!s.sound)}
          >
            {s.sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>Sound {s.sound ? "on" : "off"}</span>
          </button>
        </div>
      </section>
      {district && <DistrictExhibit id={district.id} />}
      <DistrictCards />
      <section className="wrap home-projects">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span className="section-dash" /> PROJECT MUSEUM
            </div>
            <h2>
              Inside the exhibits<span>.</span>
            </h2>
          </div>
          <Link className="text-action" href="/projects">
            All projects <ChevronRight size={16} />
          </Link>
        </div>
        <ProjectCards />
      </section>
      <section className="wrap stopover">
        <div className="drone-frame">
          <Drone />
        </div>
        <div>
          <h2>Ask the city guide.</h2>
          <p>Find the project, technology or internship you’re looking for.</p>
        </div>
        <button className="btn" onClick={() => setPanel("guide")}>
          <Sparkles />
          Meet Pixel
        </button>
      </section>
      <section className="wrap recruiter-line">
        <div>
          <strong>Here for the résumé?</strong>
          <p>Education, experience and contact details in one view.</p>
        </div>
        <Link href="/profile" className="btn">
          <FileText />
          Recruiter view
        </Link>
        <a href={resume} download className="btn">
          <Download />
          Download résumé
        </a>
      </section>
    </>
  );
}
