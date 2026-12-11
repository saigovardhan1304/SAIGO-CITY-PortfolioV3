import { useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  Award,
  BriefcaseBusiness,
  Download,
  Mail,
  BookOpen,
  Layers3,
  ScanLine,
  Network,
  Server,
  Database,
  Cloud,
  ShieldCheck,
  MapPin,
  ChevronRight,
  GitBranch,
  GitPullRequest,
  KeyRound,
  FileText,
  Braces,
  AudioLines,
  MessageSquare,
  CarFront,
} from "lucide-react";
import { projects, credentials, links, type Project } from "./content";
import { districts, resume, skills } from "./atlas";
import { Link, External } from "./router";
export const styleColor = (color: string) =>
  ({ "--accent": color }) as CSSProperties;
export function ProjectArt({ p }: { p: Project }) {
  const icons = {
    "traffic-ai": CarFront,
    "clarity-coach": AudioLines,
    "whatsapp-analyzer": MessageSquare,
    "tuition-classes": Braces,
    nitpick: GitPullRequest,
    actionlens: ShieldCheck,
    cloudquest: Cloud,
    mtea: KeyRound,
  };
  const Icon = icons[p.id as keyof typeof icons] ?? Braces;
  return (
    <div className={"project-art art-" + p.id} aria-hidden="true">
      <div className="art-grid" />
      <div className="project-glyph">
        <Icon />
      </div>
      <div className="art-scope" />
      <span>{p.kicker}</span>
    </div>
  );
}
export function ProjectCards({ items = projects }: { items?: Project[] }) {
  return (
    <div className="project-cards">
      {items.map((p) => (
        <Link className="project-card" href={"/projects/" + p.id} key={p.id}>
          <ProjectArt p={p} />
          <div className="project-card-text">
            {p.featured && (
              <span className="featured-label">Featured project</span>
            )}
            <h3>{p.name}</h3>
            <p>{p.summary}</p>
            <div className="tags">
              {p.stack.slice(0, 3).map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
export function ProjectsPage({ search = "" }: { search?: string }) {
  const params = new URLSearchParams(search),
    category = params.get("category"),
    tech = params.get("tech");
  const filtered = projects.filter(
    (p) =>
      (!category || p.district === category) &&
      (!tech ||
        p.stack.some(
          (s) =>
            s.toLowerCase() === tech.toLowerCase() ||
            (tech === "Python" && s.startsWith("Python ")),
        )),
  );
  const options = [
    ["All projects", "/projects", !category && !tech],
    ["AI & ML", "/projects?category=ai", category === "ai"],
    ["Development", "/projects?category=dev", category === "dev"],
    ["Cybersecurity", "/projects?category=cyber", category === "cyber"],
    ["Cloud", "/projects?category=cloud", category === "cloud"],
    ["Python", "/projects?tech=Python", tech === "Python"],
  ] as const;
  return (
    <div className="reading-page wrap">
      <div className="crumb">
        <Link href="/">City atlas</Link>
        <ChevronRight size={13} />
        Project index
      </div>
      <div className="eyebrow">
        <Layers3 /> ENGINEERING WORK
      </div>
      <h1>
        Project exhibits<span>.</span>
      </h1>
      <p className="lede">
        Explore what I built, how each system works, and where to find the code.
      </p>
      <div className="filters" aria-label="Filter projects">
        {options.map(([label, href, on]) => (
          <Link
            key={href}
            aria-current={on ? "page" : undefined}
            className={on ? "selected" : ""}
            href={href}
          >
            {label}
          </Link>
        ))}
      </div>
      <ProjectCards items={filtered} />
      {!filtered.length && (
        <p>
          No projects match these filters.{" "}
          <Link href="/projects">View all projects</Link>
        </p>
      )}
    </div>
  );
}
export function ProjectDossier({ p }: { p: Project }) {
  return (
    <article className="reading-page wrap dossier">
      <div className="crumb">
        <Link href="/projects">Project exhibits</Link>
        <ChevronRight size={13} />
        {p.name}
      </div>
      <div className="eyebrow">
        <ScanLine />
        {p.kicker.toUpperCase()}
      </div>
      <h1>
        {p.name}
        <span>.</span>
      </h1>
      <p className="lede">{p.summary}</p>
      <div className="actions">
        {p.repo && (
          <External className="btn primary" href={p.repo}>
            <GitBranch />
            Project repository
          </External>
        )}
        {p.live && (
          <External className="btn primary" href={p.live}>
            <ArrowUpRight />
            {p.liveLabel ?? "Open live demo"}
          </External>
        )}
        <Link className="btn" href={"/districts/" + p.district}>
          Visit district
        </Link>
      </div>
      <div className="reading-layout">
        <div>
          <section>
            <h2>The problem</h2>
            <p>{p.problem}</p>
          </section>
          <section>
            <h2>How it works</h2>
            <ol className="flow">
              {p.flow.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <ul className="body-list">
              {p.decisions.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2>What it delivers</h2>
            {p.outcomes.map((v) => (
              <p key={v}>{v}</p>
            ))}
          </section>
          <section>
            <h2>Engineering considerations</h2>
            {p.limits.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </section>
          {p.planned?.length ? (
            <section>
              <h2>Planned features</h2>
              <ul className="body-list">
                {p.planned.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </section>
          ) : null}
          {p.image && (
            <img
              className="case-image"
              alt={p.name + " interface"}
              src={p.image}
            />
          )}
        </div>
        <aside className="case-aside">
          <ProjectArt p={p} />
          <div className="pad">
            <h3>Technology stack</h3>
            <div className="tags">
              {p.stack.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>

            <a className="text-action" href={resume} download>
              <FileText size={16} />
              Download résumé
            </a>
          </div>
        </aside>
      </div>
    </article>
  );
}
export function Experience() {
  return (
    <div className="timeline-list">
      <article>
        <small>STARTING JANUARY 2027 · CHENNAI, INDIA</small>
        <h3>Prodapt Solutions</h3>
        <strong>Incoming Software Engineer Intern</strong>
        <p>
          Joining the software engineering training program in January 2027.
          The internship is a pathway toward a Software Engineer P1 role,
          subject to assessment and business requirements.
        </p>
      </article>
      <article>
        <small>SEPT 2025 – DEC 2026 · REMOTE, USA</small>
        <h3>Connex AI</h3>
        <strong>AI Product Designer & Frontend Developer Intern</strong>
        <p>
          Designed 50+ screens, wireframes and interactive prototypes for
          healthcare web and mobile apps. Delivered Figma specifications and
          reusable UI components to frontend developers.
        </p>
      </article>
      <article>
        <small>MAY – JUNE 2025 · PUNE, INDIA</small>
        <h3>ThinkSmart Systems</h3>
        <strong>Software Developer Intern</strong>
        <p>
          Built REST APIs in ASP.NET Core using C# and MVC. Designed normalized
          SQL Server schemas, optimized queries, and helped debug, test and
          deploy backend features.
        </p>
      </article>
    </div>
  );
}
export function Education() {
  return (
    <div>
      <h3>Vellore Institute of Technology, Chennai</h3>
      <p>B.Tech in Computer Science · September 2022 – July 2026</p>
      <strong className="highlight">9.02 / 10 CGPA</strong>
      <p>
        Coursework included machine learning, artificial intelligence, database
        systems, probability and statistics, operating systems and software
        engineering.
      </p>
    </div>
  );
}
export function Credentials() {
  return (
    <div className="credential-list">
      {credentials.map((c, i) => (
        <External href={c.url} key={c.url}>
          <Award />
          <span>
            <small>
              {
                [
                  "PROFESSIONAL CERTIFICATION",
                  "COURSE COMPLETION",
                  "JOB SIMULATION",
                ][i]
              }
            </small>
            <strong>{c.name}</strong>
          </span>
          <ArrowUpRight size={16} />
        </External>
      ))}
    </div>
  );
}
export function Contact() {
  return (
    <div>
      <a className="email-link" href={links.email}>
        <Mail />
        {links.email.replace("mailto:", "")}
      </a>
      <div className="profile-links">
        {Object.entries({
          GitHub: links.github,
          LinkedIn: links.linkedin,
          LeetCode: links.leetcode,
          Codeforces: links.codeforces,
          CodeChef: links.codechef,
          Kaggle: links.kaggle,
          "Previous portfolio": links.portfolio,
        }).map(([s, url]) => (
          <External href={url} key={url}>
            {s}
            <ArrowUpRight size={14} />
          </External>
        ))}
      </div>
    </div>
  );
}
export function Awards() {
  return (
    <ul className="body-list">
      <li>
        Top five among 70+ teams at Mission: Data Impossible, an IEEE Society ML
        and cryptography hackathon.
      </li>
      <li>
        Fourth among 30+ teams in a UI/UX Designathon for a Figma
        bus-reservation design.
      </li>
      <li>
        Built and deployed an encrypted hospital file-transfer system at
        Medi-Thon 2024.
      </li>
    </ul>
  );
}
export function Profile() {
  return (
    <div className="reading-page wrap">
      <div className="crumb">
        <Link href="/">City atlas</Link>
        <ChevronRight size={13} />
        Recruiter view
      </div>
      <div className="eyebrow">
        <MapPin /> PUNE, INDIA
      </div>
      <h1>
        Saigovardhan
        <br />
        Sasanapuri<span>.</span>
      </h1>
      <p className="lede">
        I’m a computer science graduate in Pune. My projects span AI, developer
        tools, cloud learning and cybersecurity.
      </p>
      <div className="actions">
        <a className="btn primary" href={resume} download>
          <Download />
          Download résumé
        </a>
        <Link href="/profile#contact" className="btn">
          <Mail />
          Contact me
        </Link>
      </div>
      <div className="reading-layout">
        <div>
          <section id="work">
            <h2>
              <Layers3 />
              Selected work
            </h2>
            {projects.map((p) => (
              <Link className="work-row" href={"/projects/" + p.id} key={p.id}>
                <strong>{p.name}</strong>
                <span>{p.kicker}</span>
                <ChevronRight size={16} />
              </Link>
            ))}
          </section>
          <section id="experience">
            <h2>
              <BriefcaseBusiness />
              Experience
            </h2>
            <Experience />
          </section>
          <section id="skills">
            <h2>
              <Braces />
              Technical skills
            </h2>
            {Object.entries(skills).map(([k, v]) => (
              <div className="skill-group" key={k}>
                <h3>{k}</h3>
                <div className="tags">
                  {v.map((s) =>
                    s === "Python" ? (
                      <Link href="/projects?tech=Python" key={s}>
                        {s}
                      </Link>
                    ) : (
                      <span key={s}>{s}</span>
                    ),
                  )}
                </div>
              </div>
            ))}
          </section>
          <section id="education">
            <h2>
              <BookOpen />
              Education
            </h2>
            <Education />
          </section>
          <section id="certifications">
            <h2>
              <Award />
              Credentials & achievements
            </h2>
            <Credentials />
            <Awards />
          </section>
          <section id="contact">
            <h2>
              <Mail />
              Contact tower
            </h2>
            <Contact />
          </section>
        </div>
        <aside className="directory">
          <h3>Quick access</h3>
          {[
            "work",
            "experience",
            "skills",
            "education",
            "certifications",
            "contact",
          ].map((k) => (
            <Link key={k} href={"/profile#" + k}>
              {k}
              <ChevronRight size={15} />
            </Link>
          ))}
          <a href={resume} download>
            Résumé PDF
            <Download size={15} />
          </a>
        </aside>
      </div>
    </div>
  );
}
const nodes = [
  {
    name: "Ingress",
    Icon: Cloud,
    info: "An HTTPS request reaches the public application endpoint.",
  },
  {
    name: "Load balancer",
    Icon: Network,
    info: "The load balancer chooses a healthy application instance using its configured routing policy.",
  },
  {
    name: "Application",
    Icon: Server,
    info: "An application instance runs business logic and requests the data it needs.",
  },
  {
    name: "Database",
    Icon: Database,
    info: "The database returns a result to the application, which constructs the response.",
  },
];
function CloudExhibit() {
  const [step, setStep] = useState(0);
  return (
    <div>
      <div className="demo inset">
        <small>INTERACTIVE ARCHITECTURE MODEL</small>
        <h3>Follow a request</h3>
        <div className="node-path">
          {nodes.map(({ name, Icon }, i) => (
            <button
              className={step === i ? "active" : ""}
              key={name}
              onClick={() => setStep(i)}
            >
              <Icon />
              {name}
            </button>
          ))}
        </div>
        <p aria-live="polite">{nodes[step].info}</p>
      </div>
      <h3>Cloud credential</h3>
      <External className="text-action" href={credentials[0].url}>
        {credentials[0].name}
        <ArrowUpRight size={16} />
      </External>
    </div>
  );
}
function CyberExhibit() {
  const [choice, setChoice] = useState("");
  return (
    <div>
      <h3>Medi-Thon 2024</h3>
      <p>
        Built and deployed a secure hospital file-transfer system with
        encryption and decryption.
      </p>
      <div className="demo inset">
        <small>ILLUSTRATIVE ACCESS-CONTROL SIMULATION</small>
        <h3>Who may open this file?</h3>
        <p>
          The example policy allows a verified member of the care team to read a
          case file.
        </p>
        <div className="filters">
          {["Care team member", "Unassigned visitor"].map((s) => (
            <button
              className={choice === s ? "selected" : ""}
              key={s}
              onClick={() => setChoice(s)}
            >
              {s}
            </button>
          ))}
        </div>
        {choice && (
          <p role="status">
            <ShieldCheck size={17} />{" "}
            {choice === "Care team member"
              ? "Allowed. The care-team role matches the example policy."
              : "Blocked. The visitor has no case assignment."}
          </p>
        )}
      </div>
    </div>
  );
}
export function DistrictExhibit({ id }: { id: string }) {
  const d = districts.find((d) => d.id === id)!;
  return (
    <section className="wrap exhibit" id="exhibit" style={styleColor(d.color)}>
      <div className="eyebrow">
        <d.icon /> DISTRICT EXHIBIT
      </div>
      <h2>{d.name}</h2>
      {projects.some((p) => p.district === id) && (
        <ProjectCards items={projects.filter((p) => p.district === id)} />
      )}
      {id === "cloud" ? (
        <CloudExhibit />
      ) : id === "cyber" ? (
        <CyberExhibit />
      ) : id === "career" ? (
        <>
          <Experience />
          <h3>Contact tower</h3>
          <Contact />
        </>
      ) : id === "knowledge" ? (
        <>
          <Education />
          <Credentials />
          <Awards />
        </>
      ) : null}
    </section>
  );
}
