import { useCallback, useEffect, useRef, useState } from "react";
import { Compass, Download, Menu, Settings2, Terminal, X } from "lucide-react";
import { Home } from "./Home";
import { ProjectDossier, ProjectsPage, Profile } from "./profile";
import { districts, resume } from "./atlas";
import { projects, links } from "./content";
import {
  Console,
  Dialog,
  Guide,
  MapPanel,
  Preferences,
  panelIcons,
  type Panel,
} from "./Panels";
import { CityMark, Drone } from "./visuals";
import { Navigation, Link, External } from "./router";
import { useSettings } from "./prefs";
export function titleFor(path: string) {
  if (path.startsWith("/projects/"))
    return (
      (projects.find((p) => p.id === path.split("/")[2])?.name ?? "Exhibit") +
      " · Saigovardhan Sasanapuri"
    );
  if (path.startsWith("/districts/"))
    return (
      (districts.find((d) => d.id === path.split("/")[2])?.name ?? "District") +
      " · Saigovardhan Sasanapuri"
    );
  return path === "/projects"
    ? "Project exhibits · Saigovardhan Sasanapuri"
    : path === "/profile"
      ? "Saigovardhan Sasanapuri · Recruiter profile"
      : "Saigovardhan Sasanapuri · Saigo City";
}
const getUrl = () =>
  window.location.pathname + window.location.search + window.location.hash;
export default function App({ initialUrl = "/" }: { initialUrl?: string }) {
  const [url, setUrl] = useState(initialUrl),
    [panel, show] = useState<Panel>(null),
    [menu, setMenuOpen] = useState(false);
  const s = useSettings();
  const addr = new URL(url, "https://portfolio.invalid"),
    path = addr.pathname.replace(/\/$/, "") || "/",
    key = path.split("/").length === 3 ? path.split("/")[2] : "",
    district = districts.find((d) => d.id === key),
    proj = projects.find((p) => p.id === key),
    home = path === "/" || (path.startsWith("/districts/") && !!district);
  const previous = useRef(url);
  const go = useCallback((target: string) => {
    if (!target.startsWith("/") || target.startsWith("//")) return;
    show(null);
    setMenuOpen(false);
    if (target !== getUrl()) history.pushState({}, "", target);
    setUrl(getUrl());
    if (target === getUrl() && target.includes("#"))
      requestAnimationFrame(() =>
        document.getElementById(target.split("#")[1])?.scrollIntoView(),
      );
  }, []);
  useEffect(() => {
    const pop = () => {
      setUrl(getUrl());
      show(null);
      setMenuOpen(false);
    };
    window.addEventListener("popstate", pop);
    setUrl(getUrl());
    return () => window.removeEventListener("popstate", pop);
  }, []);
  useEffect(() => {
    document.title = titleFor(path);
    const hash = addr.hash.slice(1);
    if (hash) {
      requestAnimationFrame(() =>
        document.getElementById(hash)?.scrollIntoView(),
      );
    } else if (previous.current !== url) {
      window.scrollTo({ top: 0, behavior: "instant" });
      document.getElementById("main")?.focus({ preventScroll: true });
    }
    previous.current = url;
  }, [url, path, addr.hash]);
  useEffect(() => {
    const hot = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (
        ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) ||
        t.isContentEditable ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      )
        return;
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
      if (e.key === "\x60") {
        e.preventDefault();
        show((p) => (p === "terminal" ? null : "terminal"));
      }
    };
    window.addEventListener("keydown", hot);
    return () => window.removeEventListener("keydown", hot);
  }, []);
  const tab = (href: string, label: string, selected: boolean) => (
    <Link
      className={selected ? "active" : ""}
      aria-current={selected ? "page" : undefined}
      href={href}
    >
      {label}
    </Link>
  );
  return (
    <Navigation.Provider value={go}>
      <div
        className={
          "app theme-" + s.theme + (s.paused || s.reduce ? " motion-off" : "")
        }
      >
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <header className="topbar">
          <div className="wrap nav-inner">
            <Link href="/" className="brand" aria-label="Saigo City home">
              <CityMark />
              <b>
                Saigo-City
              </b>
            </Link>
            <nav className="nav-links" aria-label="Main navigation">
              {tab("/", "City atlas", home && !addr.hash)}
              {tab(
                "/#districts",
                "Districts",
                home && addr.hash === "#districts",
              )}
              {tab("/projects", "Projects", path.startsWith("/projects"))}
              {tab("/profile", "Profile", path === "/profile")}
            </nav>
            <div className="nav-tools">
              <button
                className="guide-nav"
                aria-label="City guide"
                onClick={() => show("guide")}
              >
                <Drone />
                <span>City guide</span>
              </button>
              <button
                className="header-icon terminal-trigger"
                title="Terminal (backtick)"
                aria-label="Open terminal"
                onClick={() => show("terminal")}
              >
                <Terminal />
              </button>
              <button
                className="header-icon"
                title="Settings"
                aria-label="Open settings"
                onClick={() => show("settings")}
              >
                <Settings2 />
              </button>
              <button
                className="header-icon mobile-menu"
                aria-label="Navigation menu"
                aria-expanded={menu}
                onClick={() => setMenuOpen(!menu)}
              >
                {menu ? <X /> : <Menu />}
              </button>
            </div>
          </div>
          {menu && (
            <nav className="mobile-links">
              <Link href="/">City atlas</Link>
              <Link href="/#districts">Districts</Link>
              <Link href="/projects">Projects</Link>
              <Link href="/profile">Profile</Link>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  show("terminal");
                }}
              >
                Terminal
              </button>
              <a href={resume} download>
                Résumé
              </a>
            </nav>
          )}
        </header>
        <main id="main" tabIndex={-1}>
          {home ? (
            <Home
              focus={path.startsWith("/districts/") ? key : ""}
              s={s}
              setPanel={show}
            />
          ) : path === "/profile" ? (
            <Profile />
          ) : path === "/projects" ? (
            <ProjectsPage search={addr.search} />
          ) : path.startsWith("/projects/") && proj ? (
            <ProjectDossier p={proj} />
          ) : (
            <section className="reading-page wrap">
              <div className="eyebrow">UNKNOWN DESTINATION</div>
              <h1>
                Off the map<span>.</span>
              </h1>
              <Link href="/" className="btn primary">
                <Compass />
                Return to the city
              </Link>
            </section>
          )}
        </main>
        <footer>
          <div className="wrap footer-inner">
            <Link href="/" className="foot-brand">
              <CityMark />
              Saigovardhan Sasanapuri
            </Link>
            <span>Saigo City · Pune, India</span>
            <div>
              <External href={links.github}>GitHub</External>
              <External href={links.linkedin}>LinkedIn</External>
              <a href={links.email}>Contact</a>
              <a href={resume} download>
                Résumé <Download size={13} />
              </a>
            </div>
          </div>
        </footer>
        {panel && panel !== "evolution" && (
          <Dialog
            kind={panel}
            title={
              {
                guide: "City guide",
                terminal: "City terminal",
                settings: "Atlas settings",
                map: "District map",
              }[panel]
            }
            icon={panelIcons[panel]}
            onClose={() => show(null)}
          >
            {panel === "guide" ? (
              <Guide />
            ) : panel === "terminal" ? (
              <Console s={s} />
            ) : panel === "settings" ? (
              <Preferences s={s} />
            ) : (
              <MapPanel focus={home ? key : ""} />
            )}
          </Dialog>
        )}
      </div>
    </Navigation.Provider>
  );
}
