import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { syncReleaseVersion } from "../scripts/sync-release-version.mjs";

const manifest = JSON.parse(fs.readFileSync("plugin.json", "utf8"));
const packageManifest = JSON.parse(fs.readFileSync("package.json", "utf8"));
const packageLock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
const readme = fs.readFileSync("README.md", "utf8");
const aroCatalog = JSON.parse(fs.readFileSync("aro.catalog.json", "utf8"));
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

test("progressive investigation uses coherent file reads", () => {
  const source = fs.readFileSync(
    path.join("skills", "progressive-investigation", "SKILL.md"),
    "utf8",
  ).replace(/\s+/g, " ");

  assert.match(source, /Read a small task-relevant file completely in one pass/);
  assert.match(source, /For large files, use search to locate relevant regions/);
  assert.match(source, /read broad, coherent ranges with enough surrounding context/);
  assert.match(source, /Batch independent reads when possible/);
  assert.match(source, /Avoid serial tiny reads and repeated rereading of the same fragment/);
});

test("every skill safely reassesses unexpected worktree changes", () => {
  for (const skillPath of skillPaths) {
    const source = fs.readFileSync(skillPath, "utf8").replace(/\s+/g, " ");
    assert.match(source, /Treat unexpected file\/worktree changes/i, `Missing unexpected-change diagnosis in ${skillPath}`);
    assert.match(source, /manual user changes or parallel-session changes/i, `Missing benign-cause guidance in ${skillPath}`);
    assert.match(source, /never infer agent error/i, `Missing agent-error prohibition in ${skillPath}`);
    assert.match(source, /Re-inspect current status and diffs and reassess the intended scope/i, `Missing scope reassessment in ${skillPath}`);
    assert.match(source, /Preserve unrelated work; never overwrite, revert, reset, restore, clean, or otherwise discard unknown work/i, `Missing preservation contract in ${skillPath}`);
    assert.match(source, /Continue only where intended edits remain non-overlapping and unambiguous/i, `Missing safe-continuation boundary in ${skillPath}`);
    assert.match(source, /stop and report the affected files plus the smallest decision needed/i, `Missing conflict stop in ${skillPath}`);
  }
});

test("governed catalog compatibility is lazy and bounded", () => {
  assert.equal(aroCatalog.resourceType, "skill");
  assert.equal(aroCatalog.topK, 5);
  assert.equal(aroCatalog.lazyLoad, true);
  assert.equal(aroCatalog.activation, "discovery-only");
  assert.equal(aroCatalog.contractLifecycle.state, "compatible");
  assert.deepEqual(aroCatalog.contractLifecycle.states, [
    "announced", "compatible", "restricted", "retired", "withdrawn",
  ]);
  assert.equal(aroCatalog.contractLifecycle.compatibility, "preserved");
  assert.deepEqual(aroCatalog.tools, []);
  assert.equal(aroCatalog.migration.automaticActivation, "removed");
  assert.equal(aroCatalog.migration.directMutation, "removed");
  assert.equal(aroCatalog.migration.proposalApplication, "requires-explicit-human-and-release-gates");
  assert.equal(aroCatalog.migration.compatibilityWindow, "current-supported-contract");
  assert.equal(aroCatalog.migration.newActivation, "restricted");
  assert.equal(aroCatalog.migration.retirementStatus, "pending");
  assert.equal(aroCatalog.migration.retirementApproval, "required");
  assert.equal(aroCatalog.migration.withdrawal, "old-artifacts-withdrawn-only-after-retirement-approval");
  assert.equal(aroCatalog.migration.monitoring, "required");
  assert.equal(aroCatalog.resources.length, skillPaths.length);
  for (const resource of aroCatalog.resources) {
    assert.equal(resource.version, manifest.version);
    assert.equal(resource.compatibility, "github-copilot-plugin-1.0");
    assert.match(resource.definitionUri, /^\.\/skills\/.+\/SKILL\.md$/);
  }
  const scale = Array.from({ length: 3000 }, (_, index) => ({
    id: `skill-${index}`,
    description: index === 2999 ? "security isolation evidence" : "workflow",
  }));
  const discovered = scale.filter((resource) => resource.description.includes("security")).slice(0, aroCatalog.topK);
  assert.equal(discovered.length, 1);
});

test("plugin manifest uses the Agent Plugins 1.0 schema", () => {
  assert.equal(
    manifest.$schema,
    "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  );
  assert.equal(manifest.name, "aro-skills");
  assert.equal(manifest.description, "Reusable workflow skills for GitHub Copilot.");
  assert.equal(packageManifest.version, manifest.version);
  assert.equal(
    manifest.extensions?.["com.github.copilot"]?.icon,
    "./com.github.copilot/icon.png",
  );
  assert.ok(fs.statSync("com.github.copilot/icon.png").isFile());
});

test("plugin, package, and lock versions are consistent", () => {
  assert.equal(packageManifest.version, manifest.version);
  assert.equal(packageLock.version, manifest.version);
  assert.equal(packageLock.packages[""].version, manifest.version);
});

test("release workflow synchronizes versions from the release tag", () => {
  const packageScripts = JSON.parse(fs.readFileSync("package.json", "utf8")).scripts;
  assert.equal(packageScripts["sync-release"], "node scripts/sync-release-version.mjs");
  assert.ok(fs.readFileSync(".github/workflows/release.yml", "utf8").includes("npm run sync-release"));
});

test("release tag synchronizes all package versions in a checkout", () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "aro-skills-release-"));
  try {
    fs.writeFileSync(path.join(cwd, "plugin.json"), JSON.stringify({ version: "0.0.0" }));
    fs.writeFileSync(path.join(cwd, "package.json"), JSON.stringify({ version: "0.0.0" }));
    fs.writeFileSync(
      path.join(cwd, "package-lock.json"),
      JSON.stringify({ version: "0.0.0", packages: { "": { version: "0.0.0" } } }),
    );

    assert.equal(syncReleaseVersion("v0.0.4", cwd), "0.0.4");
    assert.equal(JSON.parse(fs.readFileSync(path.join(cwd, "plugin.json"), "utf8")).version, "0.0.4");
    assert.equal(JSON.parse(fs.readFileSync(path.join(cwd, "package.json"), "utf8")).version, "0.0.4");
    const lock = JSON.parse(fs.readFileSync(path.join(cwd, "package-lock.json"), "utf8"));
    assert.equal(lock.version, "0.0.4");
    assert.equal(lock.packages[""].version, "0.0.4");
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

test("tooling does not restore VS Code extension or Marketplace publication", () => {
  assert.equal(packageManifest.private, true);
  assert.equal("publisher" in packageManifest, false);
  assert.equal("engines" in packageManifest, false);
  assert.equal("contributes" in packageManifest, false);
  assert.equal("devDependencies" in packageManifest, false);
  assert.equal(fs.existsSync(".github/workflows/publish.yml"), false);
});

test("README documents direct source installation and distinguishes Releases", () => {
  assert.match(readme, /Chat: Install Plugin from Source/);
  assert.match(readme, /\/plugin install UtopikPrompt\/aro-skills-for-copilot/);
  assert.match(readme, /copilot plugin install UtopikPrompt\/aro-skills-for-copilot/);
  assert.match(readme, /chat\.pluginLocations/);
  assert.match(readme, /The repository itself is the installable distribution/);
  assert.match(readme, /does not publish to a marketplace/);
});
