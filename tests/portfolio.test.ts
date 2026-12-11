import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import * as THREE from "three";
import { command, answerQuestion, knowledge } from "../src/guide";
import { links, projects, credentials } from "../src/content";
import { districts, phases, resume } from "../src/atlas";
import { makeWorld } from "../src/world";
test("Terminal routes every allowed district and dossier", () => {
  for (const d of districts)
    assert.equal(command("goto " + d.id).path, "/districts/" + d.id);
  for (const p of projects)
    assert.equal(command("inspect " + p.id).path, "/projects/" + p.id);
});
test("Terminal only runs predefined actions", () => {
  for (const value of [
    "goto ../../outside",
    "inspect thing",
    "projects --category bad",
    "rm test",
    "https://example.org",
    "theme unexpected",
  ])
    assert.equal(command(value).path, undefined);
  assert.equal(command("theme night").theme, "night");
  assert.equal(command("sound off").sound, "off");
  assert.equal(command("clear").clear, true);
  assert.equal(command("projects --category ai").path, "/projects?category=ai");
});
test("Offline guide retrieves specific questions and abstains on missing information", () => {
  for (const [q, id] of [
    ["Who is Saigovardhan?", "about"],
    ["What did he build during his internships?", "experience"],
    ["Show me his best AI projects", "ai"],
    ["Explain the architecture of TrafficAI", "traffic-ai"],
    ["Show projects using Python", "python"],
    ["Where is his GitHub?", "github"],
    ["Please visit Cloud Citadel", "district-cloud"],
    ["Which project demonstrates backend engineering?", "backend"],
  ])
    assert.equal(answerQuestion(q)?.id, id, q);
  for (const q of [
    "",
    "Who is his favorite actor?",
    "What is his salary?",
    "Saturn moons?",
  ])
    assert.equal(answerQuestion(q), undefined);
});
test("Guide references resolve to portfolio routes or supplied profiles", () => {
  for (const a of knowledge)
    assert.ok(a.href.startsWith("/") || Object.values(links).includes(a.href));
  assert.equal(new Set(knowledge.map((a) => a.id)).size, knowledge.length);
});
test("Public assets and résumé destinations are present", () => {
  const pdf = readFileSync("public" + resume);
  assert.equal(pdf.subarray(0, 4).toString(), "%PDF");
  assert.equal(projects.length, 8);
  assert.equal(districts.length, 6);
  for (const d of districts)
    assert.ok(existsSync("public/art/" + d.id + ".webp"));
  for (const img of ["city", "city-0", "city-1", "city-2"])
    assert.ok(existsSync("public/art/" + img + ".webp"));
  for (const u of [
    ...Object.values(links),
    ...credentials.map((c) => c.url),
    ...projects.flatMap((p) => [p.live, p.repo].filter(Boolean) as string[]),
  ])
    assert.ok(["https:", "mailto:"].includes(new URL(u).protocol));
});
test("Model exposes six landmarks and only active phase picking targets", () => {
  const scene = new THREE.Scene(),
    w = makeWorld(scene);
  assert.deepEqual(
    Object.keys(w.landmarks).sort(),
    districts.map((d) => d.id).sort(),
  );
  phases.forEach((p, i) => {
    w.setPhase(i);
    assert.deepEqual(
      [...new Set(w.targets.map((m) => m.userData.district))].sort(),
      [...p.open].sort(),
    );
  });
  w.setTheme("night");
  w.tick(4, 0.016);
  w.dispose();
  assert.equal(scene.children.length, 0);
});

test("New exhibits are discoverable through the guide, category commands and guest demo", () => {
  for (const [question, id] of [
    ["How are AI agent tool calls reviewed?", "actionlens"],
    ["How does the code-review dashboard work?", "nitpick"],
    ["Show me the AWS SAA-C03 academy", "cloudquest"],
    ["Which project uses symmetric encryption?", "mtea"],
  ])
    assert.equal(answerQuestion(question)?.href, "/projects/" + id);
  for (const category of ["cloud", "cyber", "dev"]) {
    const result = command("projects --category " + category);
    for (const project of projects.filter((p) => p.district === category))
      assert.ok(result.text.includes(project.name));
  }
  const academy = projects.find((p) => p.id === "cloudquest");
  assert.equal(academy?.live, "https://cloudquest-aws-saa-c03.vercel.app/");
  assert.equal(academy?.liveLabel, "Open guest demo");
  assert.deepEqual(
    projects.filter((p) => p.featured).map((p) => p.id),
    ["actionlens"],
  );
  assert.deepEqual(projects.find((p) => p.id === "nitpick")?.planned, [
    "GitHub App automation",
    "Live AI reviews",
  ]);
});
