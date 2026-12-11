import {
  BrainCircuit,
  Cloud,
  Code2,
  ShieldCheck,
  GraduationCap,
  Building2,
} from "lucide-react";
export const districts = [
  {
    id: "ai",
    name: "AI Research Tower",
    short: "AI Tower",
    category: "Artificial intelligence",
    detail:
      "Follow rider detection and speech analysis from raw input to useful feedback.",
    color: "#65eddc",
    icon: BrainCircuit,
  },
  {
    id: "cloud",
    name: "Cloud Citadel",
    short: "Cloud Citadel",
    category: "Cloud infrastructure",
    detail:
      "Study AWS architecture with CloudQuest, trace a request through a cloud network, and explore my Azure AI credential.",
    color: "#b89bff",
    icon: Cloud,
  },
  {
    id: "dev",
    name: "Development HQ",
    short: "Dev HQ",
    category: "Software engineering",
    detail:
      "Review changed lines with Nitpick, explore chat analytics, and see how I built a tuition management system.",
    color: "#80bfff",
    icon: Code2,
  },
  {
    id: "cyber",
    name: "Cyber Defense Fortress",
    short: "Cyber Fortress",
    category: "Security engineering",
    detail:
      "Explore ActionLens, my local agent-security prototype, and a C experiment in symmetric encryption. Then try the access-control exhibit.",
    color: "#ff92a4",
    icon: ShieldCheck,
  },
  {
    id: "knowledge",
    name: "Knowledge Campus",
    short: "Knowledge Campus",
    category: "Education & achievements",
    detail:
      "Visit the university campus, credential gallery and designathon exhibits.",
    color: "#f1bc75",
    icon: GraduationCap,
  },
  {
    id: "career",
    name: "Career Boulevard",
    short: "Career Blvd",
    category: "Experience & contact",
    detail:
      "Explore my internships in backend engineering and healthcare product design, plus my upcoming software engineering training at Prodapt.",
    color: "#a8d798",
    icon: Building2,
  },
] as const;
export type DistrictID = (typeof districts)[number]["id"];
export const phases = [
  {
    year: "2022",
    title: "The foundations",
    note: "Began the Computer Science B.Tech at VIT Chennai.",
    open: ["knowledge"],
  },
  {
    year: "2024",
    title: "Secure systems",
    note: "Built and deployed an encrypted hospital file-transfer system at Medi-Thon.",
    open: ["knowledge", "cyber"],
  },
  {
    year: "2025",
    title: "Industry experience",
    note: "Joined ThinkSmart Systems in May and Connex AI in September.",
    open: ["knowledge", "cyber", "career", "dev"],
  },
  {
    year: "2026",
    title: "The complete city",
    note: "Completed the B.Tech in Computer Science with a 9.02 CGPA.",
    open: districts.map((d) => d.id),
  },
];
export const skills: Record<string, string[]> = {
  Languages: ["SQL", "C++", "C", "Java", "JavaScript", "Python", "C#"],
  "Data analysis": [
    "Pandas",
    "NumPy",
    "Power BI",
    "Excel",
    "Matplotlib",
    "Seaborn",
    "Statistics",
  ],
  "Machine learning": [
    "Scikit-learn",
    "OpenCV",
    "YOLOv8",
    "NLP",
    "OCR",
    "Whisper",
    "spaCy",
  ],
  "Databases & platforms": [
    "SQL Server",
    "MongoDB",
    "SQLite",
    "Node.js",
    "FastAPI",
    "Jupyter Notebook",
    "ASP.NET",
    "AWS",
    "Flask",
    "Git",
    "Azure AI",
    "Figma",
  ],
};
export const resume = "/Saigovardhan-Sasanapuri-Resume.pdf";
export type Quality = "high" | "balanced" | "low" | "2d";
export type Theme = "dusk" | "night";
