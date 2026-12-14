import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const manifest = JSON.parse(fs.readFileSync("plugin.json", "utf8"));
const skillDirectories = fs.readdirSync("skills", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const skillPaths = skillDirectories.map((name) =>
  path.join("skills", name, "SKILL.md"));

test("every discovered skill exists", () => {
  assert.ok(skillPaths.length > 0);
  for (const skillPath of skillPaths) {
    assert.ok(fs.existsSync(skillPath), `Missing ${skillPath}`);
  }
});

test("backend API framework skills are discovered", () => {
  const skillNames = new Set(
    skillPaths.map((skillPath) => {
      const source = fs.readFileSync(skillPath, "utf8");
      return source.match(/^name:\s*(\S+)\s*$/m)?.[1];
    }),
  );

  for (const name of ["express-api", "fastapi-api", "graphql-trpc-api", "spring-boot-api"]) {
    assert.ok(skillNames.has(name), `Missing discovered skill: ${name}`);
  }
});

test("plugin manifest uses the Agent Plugins 1.0 schema", () => {
  assert.equal(
    manifest.$schema,
    "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  );
  assert.equal(manifest.name, "aro-skills");
  assert.equal(manifest.description, "Reusable workflow skills for GitHub Copilot.");
});
