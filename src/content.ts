/** Public profile and case-study content. Evidence and editing notes are in CONTENT-SOURCES.md. */
export interface Project {
  id: string;
  name: string;
  kicker: string;
  summary: string;
  problem: string;
  stack: string[];
  flow: string[];
  decisions: string[];
  limits: string[];
  outcomes: string[];
  district: "ai" | "dev" | "cloud" | "cyber";
  featured?: boolean;
  planned?: string[];
  liveLabel?: string;
  repo?: string;
  live?: string;
  image?: string;
}

export const links: Record<string, string> = {
  github: "https://github.com/saigovardhan1304",
  linkedin: "https://www.linkedin.com/in/saigovardhan-sasanapuri-8ab02b256/",
  email: "mailto:saigovardhan1304@gmail.com",
  leetcode: "https://leetcode.com/u/saigovardhan2004/",
  codeforces: "https://codeforces.com/profile/saigovardhan_1304",
  codechef: "https://www.codechef.com/users/saigovardhan13",
  portfolio: "https://saigovardhanportfolio.vercel.app/",
  kaggle: "https://www.kaggle.com/saigovardhan123",
};

export const credentials = [
  {
    name: "Microsoft Certified: Azure AI Engineer Associate (AI-102)",
    url: "https://drive.google.com/file/d/1D_EAa0eXWX1fYXBqVHByxvOJs_G8vGz1/view?usp=drive_link",
  },
  {
    name: "Full-Stack Web Development Bootcamp · Udemy",
    url: "https://drive.google.com/file/d/1RkSOm466l3WVUhMmeW1XEr_xwv5IM0AK/view?usp=sharing",
  },
  {
    name: "Software Engineering Job Simulation · JPMorgan Chase / Forage",
    url: "https://drive.google.com/file/d/11wRPDHc2VX7GIjCBW23s0o_iPkFWDj2i/view?usp=sharing",
  },
];

export const projects: Project[] = [
  {
    id: "actionlens",
    name: "ActionLens",
    kicker: "AI agent security",
    featured: true,
    summary:
      "A local cybersecurity prototype that lets an operator inspect a simulated AI agent’s next tool call before it runs.",
    problem:
      "A tool request can look routine until an operator sees what the agent wants to read, change or send. ActionLens makes the proposed action, policy decision and approval history visible together.",
    stack: [
      "JavaScript",
      "Node.js",
      "HTML",
      "CSS",
      "SQLite",
      "JSON/YAML policies",
    ],
    flow: [
      "Simulated tool call",
      "Policy and risk check",
      "Human approval when required",
      "Case history and audit trail",
    ],
    decisions: [
      "Check each proposed tool call against editable JSON or YAML policies before simulated execution.",
      "Simulate six tools covering file read, file write, shell, HTTP, database query and email.",
      "Show risk findings and human approvals in an operator dashboard. Keep a case history with a verifiable audit trail.",
    ],
    outcomes: [
      "An operator can follow a simulated request from the initial policy check through approval and later audit.",
    ],
    limits: [
      "The prototype demonstrates the workflow locally with simulated tools. Protecting a real agent would require integration with its tool runtime.",
    ],
    repo: "https://github.com/saigovardhan1304/ActionLens-ICT",
    district: "cyber",
  },
  {
    id: "nitpick",
    name: "Nitpick",
    kicker: "Developer tools",
    summary:
      "A code-review dashboard and CLI that turn a unified diff or public GitHub pull request into offline findings attached to changed lines.",
    problem:
      "A review comment is easier to act on when it identifies the changed line, explains the concern and suggests a fix. A developer needs that same context in the terminal and in a browser.",
    stack: [
      "Python 3.12",
      "FastAPI",
      "httpx",
      "SQLite",
      "PyYAML",
      "HTML",
      "CSS",
      "JavaScript",
      "pytest",
      "Ruff",
    ],
    flow: [
      "Unified diff or public pull request",
      "Diff parsing",
      "Shared offline review engine",
      "Line findings and suggested fixes",
    ],
    decisions: [
      "Use one review engine for the dashboard and CLI so both interfaces work from the same findings.",
      "Parse the diff to map findings back to changed lines. Check for likely bugs, security risks, style issues, performance problems and missing test changes.",
      "Redact secrets and rate-limit the public demo.",
    ],
    outcomes: [
      "Reviewers can locate a flagged change, read the reason and consider a suggested fix in either interface.",
    ],
    limits: [
      "Offline checks flag patterns for a reviewer to assess in context.",
    ],
    planned: ["GitHub App automation", "Live AI reviews"],
    repo: "https://github.com/saigovardhan1304/Nitpick-A-github-bug-reviewer",
    district: "dev",
  },
  {
    id: "cloudquest",
    name: "CloudQuest — AWS SAA Academy",
    kicker: "Cloud computing education",
    summary:
      "An interactive study app for AWS Solutions Architect Associate (SAA-C03), with guided lessons, a networking lab, an architecture design canvas and timed practice exams.",
    problem:
      "Studying architecture involves more than recalling service names. Learners need somewhere to try a network design, practise under time pressure and pick up where they left off.",
    stack: ["JavaScript", "HTML", "CSS", "Node.js", "SQLite", "AWS SAA-C03"],
    flow: [
      "Guided lessons",
      "Networking lab and design canvas",
      "Timed practice exams",
      "Browser progress tracking",
    ],
    decisions: [
      "Pair guided lessons with a networking lab and architecture design canvas so learners can try the concepts they study.",
      "Support offline study and track progress in the browser.",
      "Offer guest access in the Vercel demo and use SQLite for accounts when the app runs locally.",
    ],
    outcomes: [
      "Learners can study a topic, try a design and practise with a timer in one application.",
    ],
    limits: [
      "Guest progress is browser-based. The account workflow belongs to the local version.",
    ],
    repo: "https://github.com/saigovardhan1304/AWS-SAA-C03-Interactive-learning-website",
    live: "https://cloudquest-aws-saa-c03.vercel.app/",
    liveLabel: "Open guest demo",
    district: "cloud",
  },
  {
    id: "mtea",
    name: "Modified Tiny Encryption Algorithm (MTEA)",
    kicker: "Lightweight cryptography",
    summary:
      "A C implementation of a customized Tiny Encryption Algorithm for symmetric encryption and decryption.",
    problem:
      "Symmetric cryptography is easier to understand when the same data can be followed through encryption and back through decryption.",
    stack: ["C", "Cryptography", "Symmetric Encryption"],
    flow: [
      "Plaintext",
      "Modified TEA encryption",
      "Ciphertext",
      "Modified TEA decryption",
    ],
    decisions: [
      "Customize TEA in C to explore how bitwise operations contribute to a lightweight cipher.",
      "Implement the encryption and decryption paths so the transformation can be examined in both directions.",
    ],
    outcomes: [
      "Demonstrates symmetric encryption, decryption and algorithm customization in a compact programming exercise.",
    ],
    limits: [
      "The project is an educational cipher implementation. Its security properties would require independent cryptanalysis.",
    ],
    repo: "https://github.com/saigovardhan1304/MPMC-Modified-TEA-Encryption-Algorithm-Project",
    district: "cyber",
  },
  {
    id: "traffic-ai",
    name: "TrafficAI",
    kicker: "Computer vision",
    summary:
      "From a moving motorcycle to a reviewable violation record. TrafficAI detects three rider violations and brings the results into an admin dashboard.",
    problem:
      "A rider can cross the frame in seconds. Reviewing footage by hand means spotting the event, identifying the vehicle and writing up the violation as separate tasks.",
    stack: ["Python", "YOLOv8", "OpenCV", "OCR"],
    flow: [
      "Traffic footage",
      "Rider and violation detection",
      "Plate text recognition",
      "Challan and admin dashboard",
    ],
    decisions: [
      "Use OpenCV and YOLOv8 to detect helmet absence, triple riding and mobile phone use in traffic footage.",
      "Pair visual detection with optical character recognition to read plate text.",
      "Use detection records for both automated challan generation and dashboard monitoring.",
    ],
    outcomes: [
      "Connects detection, record generation and an admin view in one workflow.",
      "Covers three specific motorcycle violations.",
    ],
    limits: [
      "A useful next evaluation would report false alarms for each violation and plate-reading accuracy under glare or occlusion.",
    ],
    repo: "https://github.com/saigovardhan1304/TrafficAI--Real-Time-AI-Traffic-Monitoring-Challan-System",
    district: "ai",
  },
  {
    id: "clarity-coach",
    name: "ClarityCoach",
    kicker: "Speech analytics",
    summary:
      "Speak, transcribe, review. ClarityCoach turns a spoken response into feedback on grammar and fluency.",
    problem:
      "Replaying a practice answer makes it easy to hear how it sounds, but hard to locate particular phrases that need work.",
    stack: ["Python", "Whisper", "spaCy", "NLP", "Flask"],
    flow: [
      "Spoken response",
      "Whisper transcript",
      "Grammar and fluency analysis",
      "Interactive feedback and speech playback",
    ],
    decisions: [
      "Transcribe speech before applying language analysis so the feedback can refer to the words a speaker used.",
      "Combine Whisper, a spaCy-based NLP workflow and a Flask application.",
      "Add text-to-speech to the interactive evaluation so the user can hear the feedback.",
    ],
    outcomes: [
      "Delivers transcription, grammar checking, fluency analysis and spoken feedback in one application.",
    ],
    limits: [
      "A transcription error can change the grammar feedback. Testing across accents and background noise would help distinguish recognition errors from speaking errors.",
    ],
    repo: "https://github.com/saigovardhan1304/Clarity-Coach/tree/main",
    district: "ai",
  },
  {
    id: "whatsapp-analyzer",
    name: "WhatsApp Conversation Analyzer",
    kicker: "Data analytics",
    summary:
      "An interactive Streamlit dashboard for exploring how a conversation’s tone and engagement change over time.",
    problem:
      "A long chat history is easy to search for a single message, but difficult to read as a pattern. The interesting questions concern activity and tone across the conversation.",
    stack: ["Python", "Streamlit"],
    flow: [
      "Conversation data",
      "Sentiment and engagement analysis",
      "Interactive charts",
    ],
    decisions: [
      "Measure engagement and sentiment separately so a reader can explore both activity and tone in the same conversation.",
      "Present trends in interactive Streamlit charts so a reader can explore them visually.",
    ],
    outcomes: [
      "Makes chat trends visible through a dashboard with sentiment and engagement views.",
    ],
    limits: [
      "A sentiment label offers only a partial reading of a message. Sarcasm and multilingual chat are useful cases for a future evaluation.",
    ],
    live: "https://whatsappconvoanalyser.streamlit.app/",
    district: "dev",
  },
  {
    id: "tuition-classes",
    name: "Tuition Classes Management System",
    kicker: "Full-stack engineering",
    summary:
      "A .NET application for the daily records of a tuition centre, from courses and attendance to fees.",
    problem:
      "Recording attendance or a fee payment requires knowing which student and course the entry belongs to. Keeping those records together is the central data-management problem.",
    stack: ["C#", ".NET", "SQL Server", "REST APIs"],
    flow: [
      "Student and course records",
      "REST API",
      "SQL Server",
      "Attendance and fee management",
    ],
    decisions: [
      "Build RESTful APIs for the application’s management workflows.",
      "Use SQL Server to store related student, course, attendance and fee records.",
    ],
    outcomes: [
      "Supports four administrative workflows in a single full-stack application.",
    ],
    limits: [
      "Duplicate attendance entries and retried fee submissions are useful scenarios for further reliability testing.",
    ],
    repo: "https://github.com/saigovardhan1304/Tuition-Classes",
    district: "dev",
  },
];
