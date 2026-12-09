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

test("backend API framework skills are contributed", () => {
  const skills = manifest.contributes?.chatSkills ?? [];
  const skillNames = new Set(
    skills.map((skill) => {
      const source = fs.readFileSync(path.resolve(skill.path), "utf8");
      return source.match(/^name:\s*(\S+)\s*$/m)?.[1];
    }),
  );

  for (const name of ["express-api", "fastapi-api", "graphql-trpc-api", "spring-boot-api"]) {
    assert.ok(skillNames.has(name), `Missing contributed backend skill: ${name}`);
  }
});

test("skills package declares Copilot Chat dependency", () => {
  assert.ok(
    manifest.extensionDependencies?.includes("GitHub.copilot-chat")
  );
});
