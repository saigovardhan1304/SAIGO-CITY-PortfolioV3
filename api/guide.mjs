// Optional Vercel function. The model may select an existing exhibit ID only.
const catalogue = {
  about: "Biography, Pune and professional overview",
  education: "Computer science at VIT Chennai and CGPA",
  experience: "Connex AI and ThinkSmart internships",
  cloud: "Cloud platforms AWS and Azure AI",
  ai: "Artificial intelligence projects",
  python: "Python projects",
  backend: "Backend example",
  contact: "Email and LinkedIn",
  github: "GitHub profile",
  certs: "Credentials courses and job simulation",
  projects: "All projects",
  skills: "Programming and data skills",
  actionlens:
    "Local AI agent security simulation, policy decisions, human approvals and audit trail",
  nitpick:
    "Offline code review, diffs, CLI, GitHub pull requests, planned automation",
  cloudquest: "AWS SAA-C03 study academy, Vercel guest demo and local accounts",
  mtea: "C implementation of a modified Tiny Encryption Algorithm",
  security: "Cybersecurity projects",
  "traffic-ai": "TrafficAI: motorcycle violations, OCR and challans",
  "clarity-coach": "ClarityCoach: speech transcription, fluency and grammar",
  "whatsapp-analyzer": "WhatsApp chat sentiment and engagement analytics",
  "tuition-classes": "Tuition Classes Management System, REST APIs, SQL Server",
  ...Object.fromEntries(
    ["ai", "cloud", "dev", "cyber", "knowledge", "career"].map((id) => [
      "district-" + id,
      "Navigate to " + id + " district",
    ]),
  ),
};
const windows = new Map();
const minute = 60_000;
export function takeBudget(key, now = Date.now()) {
  for (const [k, entry] of windows) {
    if (entry.until <= now) windows.delete(k);
  }
  if (!windows.has(key) && windows.size >= 2048) return false;
  const entry = windows.get(key) ?? { n: 0, until: now + minute };
  if (entry.n >= 8) return false;
  entry.n++;
  windows.set(key, entry);
  return true;
}
export function validate(body) {
  return body &&
    typeof body.question === "string" &&
    body.question.trim().length > 0 &&
    body.question.length <= 360
    ? body.question.trim()
    : null;
}
export function safeId(value) {
  return typeof value === "string" && Object.hasOwn(catalogue, value.trim())
    ? value.trim()
    : "unknown";
}
async function readPayload(req) {
  if (req.body !== undefined) {
    const val = req.body;
    if (typeof val !== "string" && !Buffer.isBuffer(val)) return val;
    if (Buffer.byteLength(val) > 2048) throw Error();
    return JSON.parse(val.toString());
  }
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 2048) throw Error();
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}
export default async function handler(req, res) {
  const send = (status, value) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(JSON.stringify(value));
  };
  if (req.method !== "POST") return send(405, { error: "POST required" });
  if (!process.env.GUIDE_API_KEY || !process.env.GUIDE_MODEL)
    return send(503, { error: "Local guide available" });
  if (!String(req.headers["content-type"] || "").startsWith("application/json"))
    return send(415, { error: "JSON required" });
  if (Number(req.headers["content-length"] ?? 0) > 2048)
    return send(413, { error: "Request too large" });
  let origin;
  try {
    origin = new URL(req.headers.origin || "http://" + req.headers.host);
  } catch {
    return send(403, { error: "Invalid origin" });
  }
  if (
    origin.host !== req.headers.host &&
    origin.origin !== process.env.GUIDE_ALLOWED_ORIGIN
  )
    return send(403, { error: "Origin mismatch" });
  let question;
  try {
    question = validate(await readPayload(req));
  } catch {
    return send(400, { error: "Invalid JSON" });
  }
  if (!question)
    return send(400, { error: "Question must contain 1–360 characters" });
  const source = process.env.VERCEL
    ? String(
        req.headers["x-vercel-forwarded-for"] ||
          req.socket?.remoteAddress ||
          "shared",
      ).split(",")[0]
    : String(req.socket?.remoteAddress || "shared");
  if (!takeBudget(source)) return send(429, { error: "Try later" });
  try {
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(5000),
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + process.env.GUIDE_API_KEY,
      },
      body: JSON.stringify({
        model: process.env.GUIDE_MODEL,
        messages: [
          {
            role: "system",
            content:
              "Choose one exact catalogue id for the portfolio question. Return unknown when the facts are outside the catalogue. Return only the id. " +
              JSON.stringify(catalogue),
          },
          { role: "user", content: question },
        ],
        max_completion_tokens: 40,
      }),
    });
    if (!resp.ok) return send(503, { error: "Use offline guide" });
    return send(200, {
      id: safeId((await resp.json()).choices?.[0]?.message?.content),
    });
  } catch {
    return send(503, { error: "Use offline guide" });
  }
}
