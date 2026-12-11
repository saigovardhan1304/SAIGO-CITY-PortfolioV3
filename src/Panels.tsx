import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  Bot,
  CornerDownLeft,
  Map,
  Send,
  Settings2,
  Terminal,
  Volume2,
  X,
  Sun,
  Moon,
  Pause,
  Play,
  Waypoints,
} from "lucide-react";
import { districts, phases, type Quality } from "./atlas";
import {
  answerQuestion,
  command,
  commandNames,
  knowledge,
  type Answer,
} from "./guide";
import { useNavigate, Link, External } from "./router";
import { Drone } from "./visuals";
import type { Settings } from "./prefs";
export type Panel =
  "guide" | "terminal" | "settings" | "map" | "evolution" | null;
export function Dialog({
  title,
  icon,
  children,
  onClose,
  kind,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  onClose: () => void;
  kind: string;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    const prev = document.activeElement as HTMLElement | null;
    dlg.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dlg.close();
      document.body.style.overflow = old;
      if (prev?.isConnected) prev.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      className={"dialog dialog-" + kind}
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        close.current();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const r = ref.current.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <div className="dialog-head">
        <h2 id="dialog-title">
          {icon}
          {title}
        </h2>
        <button
          className="icon-button"
          aria-label="Close panel"
          onClick={onClose}
        >
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Preferences({ s }: { s: Settings }) {
  return (
    <div className="panel-body">
      <fieldset>
        <legend>Rendering quality</legend>
        <div className="filters">
          {(["high", "balanced", "low", "2d"] as Quality[]).map((q) => (
            <button
              key={q}
              aria-pressed={s.quality === q}
              className={s.quality === q ? "selected" : ""}
              onClick={() => s.setQuality(q)}
            >
              {q === "2d" ? "2D atlas" : q}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>City lighting</legend>
        <div className="filters">
          {(["dusk", "night"] as const).map((t) => (
            <button
              key={t}
              aria-pressed={t === s.theme}
              className={t === s.theme ? "selected" : ""}
              onClick={() => s.setTheme(t)}
            >
              {t === "dusk" ? <Sun size={16} /> : <Moon size={16} />} {t}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="setting-row">
        <span>
          City animation
          {s.reduce && <small>Reduced motion is enabled on this device.</small>}
        </span>
        <button
          className="btn"
          disabled={s.reduce}
          onClick={() => s.setPaused(!s.paused)}
        >
          {s.paused || s.reduce ? <Play /> : <Pause />}
          {s.reduce ? "Paused" : s.paused ? "Resume" : "Pause"}
        </button>
      </div>
      <fieldset>
        <legend>Original ambient sound</legend>
        <div className="setting-row">
          <button
            className="btn"
            aria-pressed={s.sound}
            onClick={() => void s.setSound(!s.sound)}
          >
            <Volume2 />
            {s.sound ? "Mute" : "Enable sound"}
          </button>
          <label>
            Volume{" "}
            <input
              aria-label="Ambient volume"
              type="range"
              min="0"
              max="1"
              step=".01"
              value={s.volume}
              onChange={(e) => s.setVolume(+e.target.value)}
            />
          </label>
        </div>
      </fieldset>
    </div>
  );
}
interface Turn {
  q: string;
  text: string;
  href?: string;
  label?: string;
}
const prompts = [
  "Show me his AI projects",
  "What does ActionLens demonstrate?",
  "Show projects using Python",
];
export function Guide() {
  const [query, setQuery] = useState(""),
    [turns, log] = useState<Turn[]>([]),
    [busy, setBusy] = useState(false),
    [live, setLive] = useState(false);
  const enabled = import.meta.env.VITE_LIVE_GUIDE === "true",
    end = useRef<HTMLDivElement>(null),
    active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (turns.length) end.current?.scrollIntoView({ block: "nearest" });
  }, [turns]);
  async function ask(raw: string) {
    const q = raw.trim().slice(0, 360);
    if (!q || busy) return;
    setQuery("");
    let a: Answer | undefined = answerQuestion(q),
      status = "";
    if (live && enabled) {
      setBusy(true);
      const ctrl = new AbortController();
      active.current = ctrl;
      const t = setTimeout(() => ctrl.abort(), 6000);
      try {
        const res = await fetch("/api/guide", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: q }),
          signal: ctrl.signal,
        });
        if (!res.ok) throw Error();
        const data = await res.json();
        if (data.id === "unknown") a = undefined;
        else {
          const local = knowledge.find((k) => k.id === data.id);
          if (local) a = local;
          else throw Error();
        }
      } catch {
        status = "Live matching unavailable. Using the local index. ";
      } finally {
        clearTimeout(t);
        setBusy(false);
      }
    }
    log((v) =>
      [
        ...v,
        {
          q,
          text:
            status +
            (a?.text ??
              "I couldn’t find that in the portfolio. Try a project name, a technology, an internship, or a contact question."),
          href: a?.href,
          label: a?.label,
        },
      ].slice(-24),
    );
  }
  return (
    <div className="guide-body">
      <div className="guide-intro">
        <div className="drone-frame">
          <Drone />
        </div>
        <div>
          <span className="eyebrow">ATLAS COMPANION</span>
          <h3>Meet Pixel.</h3>
          <p>Ask me about Saigovardhan’s work. I’ll find the exhibit.</p>
        </div>
      </div>
      <div className="chat-history" role="log" aria-live="polite">
        {turns.length === 0 ? (
          <div className="suggestions">
            {prompts.map((p) => (
              <button key={p} onClick={() => void ask(p)}>
                {p}
                <CornerDownLeft size={15} />
              </button>
            ))}
          </div>
        ) : (
          turns.map((t, i) => (
            <div className="chat-turn" key={i}>
              <strong>{t.q}</strong>
              <p>{t.text}</p>
              {t.href &&
                (t.href.startsWith("/") ? (
                  <Link className="text-action" href={t.href}>
                    {t.label}
                  </Link>
                ) : (
                  <External className="text-action" href={t.href}>
                    {t.label}
                  </External>
                ))}
            </div>
          ))
        )}
        <div ref={end} />
      </div>
      {enabled && (
        <label className="live-opt">
          <input
            type="checkbox"
            checked={live}
            onChange={(e) => setLive(e.target.checked)}
          />
          Send my questions to the optional live matcher
        </label>
      )}
      <form
        className="input-line"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(query);
        }}
      >
        <input
          maxLength={360}
          aria-label="Ask the city guide"
          placeholder="Ask about a project or skill…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button aria-label="Send question" disabled={!query.trim() || busy}>
          <Send size={18} />
        </button>
      </form>
      <small className="footnote">
        {busy
          ? "Matching your question…"
          : live
            ? "Live matching · portfolio answers"
            : "Offline guide · answers from the portfolio"}
      </small>
    </div>
  );
}
export function Console({ s }: { s: Settings }) {
  const [input, setInput] = useState(""),
    [lines, setLines] = useState<
      { cmd: string; text: string; link?: string }[]
    >([]),
    history = useRef<string[]>([]),
    pos = useRef(0),
    draft = useRef(""),
    last = useRef<HTMLDivElement>(null),
    nav = useNavigate();
  useEffect(() => {
    last.current?.scrollIntoView({ block: "nearest" });
  }, [lines]);
  function run(e: FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    const r = command(input);
    history.current = [...history.current, input].slice(-80);
    pos.current = history.current.length;
    draft.current = "";
    setInput("");
    if (r.clear) setLines([]);
    else
      setLines((v) =>
        [...v, { cmd: input, text: r.text, link: r.link }].slice(-80),
      );
    if (r.theme) s.setTheme(r.theme);
    if (r.sound) void s.setSound(r.sound === "on");
    if (r.path) nav(r.path);
  }
  return (
    <div className="console-body">
      <p>
        Saigo City terminal <span>/ local session</span>
      </p>
      <p className="terminal-hint">
        Type <b>help</b> to list commands. Try <b>goto ai</b>.
      </p>
      <div className="console-log" role="log">
        {lines.map((l, i) => (
          <div key={i}>
            <b>› {l.cmd}</b>
            <pre>{l.text}</pre>
            {l.link && (
              <a
                className="text-action"
                href={l.link}
                target={l.link.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                download={l.link.endsWith(".pdf") || undefined}
              >
                Open destination
              </a>
            )}
          </div>
        ))}
        <div ref={last} />
      </div>
      <form className="input-line" onSubmit={run}>
        <span aria-hidden="true">›</span>
        <input
          autoFocus
          autoComplete="off"
          spellCheck="false"
          maxLength={240}
          value={input}
          aria-label="Terminal command"
          placeholder="Enter command"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              if (pos.current === history.current.length) draft.current = input;
              pos.current = Math.max(
                0,
                Math.min(
                  history.current.length,
                  pos.current + (e.key === "ArrowUp" ? -1 : 1),
                ),
              );
              setInput(history.current[pos.current] ?? draft.current);
            }
            if (e.key === "Tab" && input) {
              const hits = commandNames.filter((x) => x.startsWith(input));
              if (hits.length === 1 && hits[0] !== input) {
                e.preventDefault();
                setInput(hits[0] + " ");
              }
            }
          }}
        />
        <button aria-label="Run command">
          <CornerDownLeft size={18} />
        </button>
      </form>
      <small className="footnote">↑ ↓ History · Tab Complete · Esc Close</small>
    </div>
  );
}
export function MapPanel({ focus }: { focus: string }) {
  return (
    <div className="panel-body">
      <div className="transit-map" aria-label="District transit map">
        <svg viewBox="0 0 400 150" aria-hidden="true">
          <path
            d="M44 49H260L356 100H143L44 49Z"
            fill="none"
            stroke="#73b8b0"
            strokeWidth="4"
          />
          <path
            d="M142 49V100M251 49V100"
            fill="none"
            stroke="#756d97"
            strokeWidth="3"
          />
        </svg>
        {[
          districts[1],
          districts[0],
          districts[3],
          districts[2],
          districts[4],
          districts[5],
        ].map((d, i) => (
          <Link
            key={d.id}
            href={"/districts/" + d.id}
            aria-label={"Visit " + d.name}
            title={d.name}
            style={{
              left: [11, 38, 65, 36, 62, 89][i] + "%",
              top: (i < 3 ? 33 : 67) + "%",
              background: d.color,
            }}
            className={d.id === focus ? "selected" : ""}
          >
            <d.icon size={15} />
          </Link>
        ))}
      </div>
      <div className="map-list">
        {districts.map((d) => (
          <Link
            href={"/districts/" + d.id}
            key={d.id}
            aria-current={focus === d.id ? "location" : undefined}
          >
            <d.icon size={18} color={d.color} />
            {d.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
export const panelIcons = {
  guide: <Bot />,
  terminal: <Terminal />,
  settings: <Settings2 />,
  map: <Map />,
  evolution: <Waypoints />,
};
export function Evolution({
  phase,
  setPhase,
  playing,
  setPlaying,
}: {
  phase: number;
  setPhase: (n: number) => void;
  playing: boolean;
  setPlaying: (b: boolean) => void;
}) {
  return (
    <div className="evolution">
      <div className="evo-head">
        <Waypoints size={16} /> City evolution
      </div>
      <div className="evo-years">
        {phases.map((p, i) => (
          <button
            key={p.year}
            className={phase === i ? "active" : ""}
            onClick={() => {
              setPlaying(false);
              setPhase(i);
            }}
          >
            {p.year}
          </button>
        ))}
      </div>
      <div className="evo-copy" role="status">
        <strong>{phases[phase].title}</strong>
        <p>{phases[phase].note}</p>
      </div>
      <button className="text-action" onClick={() => setPlaying(!playing)}>
        {playing ? <Pause size={14} /> : <Play size={14} />}{" "}
        {playing ? "Pause timeline" : "Play timeline"}
      </button>
    </div>
  );
}
