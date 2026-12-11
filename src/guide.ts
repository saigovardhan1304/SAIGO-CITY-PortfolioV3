import { projects, links, credentials } from "./content";
import { districts, skills, resume } from "./atlas";
export interface Answer {
  id: string;
  terms: string;
  text: string;
  href: string;
  label: string;
}
export const knowledge: Answer[] = [
  {
    id: "about",
    terms: "who is saigovardhan about bio profile introduce yourself recruiter",
    text: "Saigovardhan Sasanapuri is a computer science graduate in Pune. His work spans computer vision, speech analytics, healthcare interface design and backend engineering.",
    href: "/profile",
    label: "Read profile",
  },
  {
    id: "education",
    terms:
      "education educational background college degree cgpa vit graduation marks studies",
    text: "He completed his B.Tech in Computer Science at Vellore Institute of Technology, Chennai, from September 2022 to July 2026 with a CGPA of 9.02.",
    href: "/profile#education",
    label: "View education",
  },
  {
    id: "experience",
    terms:
      "intern internship internships experience work connex thinksmart prodapt trainee software engineer sde responsibilities healthcare design screens",
    text: "Saigovardhan is scheduled to join Prodapt Solutions in Chennai as a Software Engineer Intern in January 2027, with a potential path to Software Engineer P1 subject to assessment and business requirements. Earlier, he worked on ASP.NET Core APIs at ThinkSmart Systems and healthcare product design at Connex AI.",
    href: "/profile#experience",
    label: "View internships",
  },
  {
    id: "cloud",
    terms:
      "cloud technologies aws azure infrastructure certification certified credential ai-102",
    text: "He built CloudQuest for AWS SAA-C03 study. His résumé also lists AWS and Azure AI. It also records the Microsoft Azure AI Engineer Associate (AI-102) certification.",
    href: "/districts/cloud",
    label: "Visit Cloud Citadel",
  },
  {
    id: "ai",
    terms:
      "ai machine learning best ai projects artificial intelligence ml portfolio",
    text: "TrafficAI applies computer vision to motorcycle violation detection. ClarityCoach turns spoken responses into grammar and fluency feedback.",
    href: "/projects?category=ai",
    label: "Browse AI projects",
  },
  {
    id: "python",
    terms: "python projects using python show python programming",
    text: "TrafficAI, ClarityCoach, WhatsApp Conversation Analyzer and Nitpick all use Python.",
    href: "/projects?tech=Python",
    label: "Browse Python projects",
  },
  {
    id: "backend",
    terms:
      "which project demonstrates backend engineering full stack database restful sql c# database",
    text: "The Tuition Classes Management System uses .NET, C#, REST APIs and SQL Server to manage students, courses, attendance and fees.",
    href: "/projects/tuition-classes",
    label: "Open tuition case study",
  },
  {
    id: "contact",
    terms: "how contact email reach get in touch hire address",
    text: "Email Saigovardhan at saigovardhan1304@gmail.com or reach him through LinkedIn.",
    href: "/profile#contact",
    label: "View contact",
  },
  {
    id: "github",
    terms: "where find his github repositories github profile",
    text: "His GitHub profile is saigovardhan1304. The case studies also link directly to the project repositories.",
    href: links.github,
    label: "Open GitHub",
  },
  {
    id: "certs",
    terms: "certifications certificates credentials bootcamp forage training",
    text: credentials.map((c) => c.name).join(" · "),
    href: "/profile#certifications",
    label: "View credentials",
  },
  {
    id: "projects",
    terms: "projects portfolio work exhibits project museum",
    text: projects.map((p) => p.name).join(" · "),
    href: "/projects",
    label: "Open project index",
  },
  {
    id: "skills",
    terms: "skills languages tech stack tools know",
    text: Object.values(skills).flat().join(" · "),
    href: "/profile#skills",
    label: "Explore skills",
  },
  {
    id: "security",
    terms: "cybersecurity security projects portfolio",
    text: "ActionLens simulates tool-call policy checks and human approvals. MTEA demonstrates symmetric encryption and decryption in C.",
    href: "/projects?category=cyber",
    label: "Browse security projects",
  },
  ...projects.map((p) => ({
    id: p.id,
    terms: [p.name, p.id, p.kicker, ...p.stack].join(" "),
    text: [
      p.summary,
      "Workflow: " + p.flow.join(" → ") + ".",
      ...(["actionlens", "cloudquest", "mtea"].includes(p.id)
        ? p.limits.slice(0, 1)
        : []),
      ...(p.planned?.length
        ? ["Planned: " + p.planned.join(" and ") + "."]
        : []),
    ].join(" "),
    href: "/projects/" + p.id,
    label: "Read " + p.name,
  })),
  ...districts.map((d) => ({
    id: "district-" + d.id,
    terms: "visit navigate go district " + d.name,
    text: d.detail,
    href: "/districts/" + d.id,
    label: "Visit " + d.name,
  })),
];
const irrelevant = new Set(
  "a an the of to me his he did does what where can i my show may please tell for in using about how projects is with and saigovardhan".split(
    " ",
  ),
);
const tokens = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9#+]+/g, " ")
    .trim()
    .split(/\s+/);
export function answerQuestion(input: string): Answer | undefined {
  const q = input.toLowerCase().trim().slice(0, 360);
  if (!q) return;
  const find = (id: string) => knowledge.find((a) => a.id === id);
  if (
    /\b(salary|age|married|birth|phone number|favorite|favourite|available for|availability|current employer|accuracy|latency|benchmark|rating)\b/.test(
      q,
    )
  )
    return;
  const project = projects.find((p) =>
    [p.name.toLowerCase(), p.id, p.name.split(" ")[0].toLowerCase()].some((s) =>
      q.includes(s),
    ),
  );
  if (project) return find(project.id);
  const district = districts.find(
    (d) =>
      q.includes(d.name.toLowerCase()) || q.includes(d.short.toLowerCase()),
  );
  if (district) return find("district-" + district.id);
  if (
    /who|introduce|yourself|profile overview/.test(q) &&
    !/github|linkedin/.test(q)
  )
    return find("about");
  if (/agent security|agent tool|agent approval|audit trail/.test(q))
    return find("actionlens");
  if (/cybersecurity|security projects/.test(q)) return find("security");
  if (/code review|code-review|unified diff|developer tool/.test(q))
    return find("nitpick");
  if (/saa-c03|aws academy|aws study/.test(q)) return find("cloudquest");
  if (/symmetric encryption|bitwise|tiny encryption/.test(q))
    return find("mtea");
  if (q.includes("python")) return find("python");
  if (/\bai\b|\bml\b/.test(q) && q.includes("project")) return find("ai");
  if (q.includes("backend")) return find("backend");
  if (q.includes("linkedin"))
    return {
      ...find("contact")!,
      href: links.linkedin,
      label: "Open LinkedIn",
    };
  const words = tokens(q).filter((t) => !irrelevant.has(t));
  if (!words.length) return /project/.test(q) ? find("projects") : undefined;
  const ranked = knowledge
    .map((a, i) => ({
      a,
      score: words.reduce(
        (n, w) => n + (tokens(a.terms).includes(w) ? 1 : 0),
        0,
      ),
      i,
    }))
    .sort((a, b) => b.score - a.score || a.i - b.i);
  return ranked[0]?.score ? ranked[0].a : undefined;
}
export const commandNames = [
  "help",
  "about",
  "projects",
  "skills",
  "experience",
  "education",
  "certifications",
  "resume",
  "github",
  "linkedin",
  "contact",
  "city",
  "goto",
  "inspect",
  "theme",
  "sound",
  "clear",
  "metro",
];
export interface Cmd {
  text: string;
  path?: string;
  link?: string;
  theme?: "night" | "dusk";
  sound?: "on" | "off";
  clear?: boolean;
}
export function command(line: string): Cmd {
  const [name, ...args] = line.trim().toLowerCase().slice(0, 240).split(/\s+/);
  const arg = args.join(" ");
  if (!name) return { text: "" };
  if (name === "help")
    return {
      text:
        "Commands\n" +
        commandNames.join("  ·  ") +
        "\n\nTry: goto cloud, inspect traffic-ai, projects --category ai, theme night, sound on.",
    };
  if (name === "clear") return { text: "", clear: true };
  if (
    [
      "about",
      "skills",
      "experience",
      "education",
      "certifications",
      "contact",
    ].includes(name)
  )
    return {
      text: "Opening " + name + ".",
      path: "/profile" + (name === "about" ? "" : "#" + name),
    };
  if (name === "resume")
    return { text: "Your résumé download is ready.", link: resume };
  if (name === "github" || name === "linkedin")
    return { text: "Open " + name + " profile", link: links[name] };
  if (name === "city")
    return { text: "Returning to city overview.", path: "/" };
  if (name === "projects") {
    if (arg && !/^--category (ai|dev|cloud|cyber)$/.test(arg))
      return { text: "Usage: projects [--category ai|dev|cloud|cyber]" };
    const category = args[1];
    return {
      text: projects
        .filter((p) => !category || p.district === category)
        .map((p) => p.name)
        .join("\n"),
      path: "/projects" + (category ? "?category=" + category : ""),
    };
  }
  if (name === "goto") {
    const d = districts.find(
      (d) => d.id === arg || d.name.toLowerCase() === arg,
    );
    return d
      ? { text: "Arriving at " + d.name + ".", path: "/districts/" + d.id }
      : {
          text: "Use goto with " + districts.map((d) => d.id).join(", ") + ".",
        };
  }
  if (name === "inspect") {
    const p = projects.find((p) => p.id === arg);
    return p
      ? { text: "Opening " + p.name + ".", path: "/projects/" + p.id }
      : {
          text:
            "Use inspect with " + projects.map((p) => p.id).join(", ") + ".",
        };
  }
  if (name === "theme")
    return arg === "dusk" || arg === "night"
      ? { text: "City lighting set to " + arg + ".", theme: arg }
      : { text: "Usage: theme dusk|night" };
  if (name === "sound")
    return arg === "on" || arg === "off"
      ? { text: "Audio " + arg + ".", sound: arg }
      : { text: "Usage: sound on|off" };
  if (name === "metro")
    return {
      text: "Last train to Cloud Citadel. All six districts are within walking distance.",
    };
  return { text: "Unknown command. Type help for the command list." };
}
