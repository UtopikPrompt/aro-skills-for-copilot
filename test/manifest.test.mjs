import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const manifest = JSON.parse(fs.readFileSync("package.json", "utf8"));

test("every contributed skill exists", () => {
  const skills = manifest.contributes?.chatSkills ?? [];
  assert.ok(skills.length > 0);

  for (const skill of skills) {
    assert.ok(fs.existsSync(path.resolve(skill.path)), `Missing ${skill.path}`);
  }
});

test("skills package declares Copilot Chat dependency", () => {
  assert.ok(
    manifest.extensionDependencies?.includes("GitHub.copilot-chat")
  );
});
