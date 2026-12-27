import test, { after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const repositoryRoot = fileURLToPath(new URL("../", import.meta.url));
const validatorPath = path.join(repositoryRoot, "scripts", "validate.mjs");
const temporaryDirectories = [];

after(() => {
  for (const directory of temporaryDirectories) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

function runValidator(cwd) {
  return spawnSync(process.execPath, [validatorPath], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, RELEASE_TAG: "" },
  });
}

function createWorkspace(skillSource) {
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), "aro-skills-validator-"));
  temporaryDirectories.push(workspace);
  for (const file of ["plugin.json", "package.json", "package-lock.json"]) {
    fs.copyFileSync(path.join(repositoryRoot, file), path.join(workspace, file));
  }
  fs.mkdirSync(path.join(workspace, "com.github.copilot"), { recursive: true });
  fs.copyFileSync(
    path.join(repositoryRoot, "com.github.copilot", "icon.png"),
    path.join(workspace, "com.github.copilot", "icon.png"),
  );
  const skillDirectory = path.join(workspace, "skills", "example-skill");
  fs.mkdirSync(skillDirectory, { recursive: true });
  fs.writeFileSync(path.join(skillDirectory, "SKILL.md"), skillSource);
  return workspace;
}

test("the repository skill inventory passes structural validation", () => {
  const skillCount = fs.readdirSync(path.join(repositoryRoot, "skills"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory()).length;
  const result = runValidator(repositoryRoot);

  assert.ok(skillCount > 0);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, new RegExp(`Validated plugin manifest and ${skillCount} Agent Skills\\.`));
});

test("the validator accepts a valid isolated skill", () => {
  const workspace = createWorkspace(`---
name: example-skill
description: A valid skill fixture for structural validation.
---

# Example Skill

Follow the fixture instructions.
`);
  const result = runValidator(workspace);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Validated plugin manifest and 1 Agent Skills\./);
});

test("the validator rejects missing description, mismatched name, and missing heading", () => {
  const workspace = createWorkspace(`---
name: different-skill
description:
---

This body has no level-one heading.
`);
  const result = runValidator(workspace);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Skill name different-skill does not match directory skills\/example-skill/);
  assert.match(result.stderr, /Missing description frontmatter/);
  assert.match(result.stderr, /Missing level-one heading after frontmatter/);
});

test("the validator rejects unterminated frontmatter", () => {
  const workspace = createWorkspace(`---
name: example-skill
description: The closing delimiter is missing.

# Example Skill
`);
  const result = runValidator(workspace);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Invalid frontmatter delimiters/);
});
