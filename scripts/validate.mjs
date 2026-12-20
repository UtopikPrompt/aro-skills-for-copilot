import fs from "node:fs";
import path from "node:path";

const pluginSchema = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
const manifest = JSON.parse(fs.readFileSync("plugin.json", "utf8"));
const packageManifest = JSON.parse(fs.readFileSync("package.json", "utf8"));
const packageLock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
const failures = [];
const copilotIcon = manifest.extensions?.["com.github.copilot"]?.icon;
const catalog = JSON.parse(fs.readFileSync("aro.catalog.json", "utf8"));
const semverPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;

if (!semverPattern.test(manifest.version ?? "")) failures.push("plugin.json version must be exact SemVer.");
if (!semverPattern.test(packageManifest.version ?? "")) failures.push("package.json version must be exact SemVer.");
if (manifest.version !== packageManifest.version) {
  failures.push(`plugin.json version ${manifest.version} does not match package.json version ${packageManifest.version}.`);
}
if (packageLock.version !== packageManifest.version) {
  failures.push(`package-lock.json version ${packageLock.version} does not match package.json version ${packageManifest.version}.`);
}
if (packageLock.packages?.[""]?.version !== packageManifest.version) {
  failures.push("package-lock.json root package version does not match package.json version.");
}

if (process.env.RELEASE_TAG) {
  const expectedTag = `v${manifest.version}`;
  if (!/^v/.test(process.env.RELEASE_TAG) || process.env.RELEASE_TAG !== expectedTag) {
    failures.push(`Release tag ${process.env.RELEASE_TAG} must exactly match ${expectedTag}.`);
  }
}
const allowedManifestKeys = new Set([
  "$schema",
  "name",
  "version",
  "description",
  "author",
  "homepage",
  "repository",
  "license",
  "keywords",
  "extensions",
]);

if (manifest.$schema !== pluginSchema) {
  failures.push(`plugin.json must use ${pluginSchema}`);
}
if (!/^(?!.*(?:--|\.\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(manifest.name ?? "")) {
  failures.push("plugin.json name does not satisfy Agent Plugins 1.0 constraints");
}
for (const key of Object.keys(manifest)) {
  if (!allowedManifestKeys.has(key)) {
    failures.push(`Unsupported plugin.json field: ${key}`);
  }
}
if (typeof copilotIcon !== "string" || !copilotIcon.startsWith("./")) {
  failures.push("Copilot extension icon must be a plugin-relative path");
} else {
  const iconPath = path.resolve(copilotIcon);
  if (
    iconPath !== path.resolve("com.github.copilot/icon.png") ||
    !fs.existsSync(iconPath) ||
    !fs.statSync(iconPath).isFile()
  ) {
    failures.push("Copilot extension icon is missing or does not use the standard Aro path");
  }
}

const skills = fs.readdirSync("skills", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => path.join("skills", entry.name));

for (const skillDirectory of skills) {
  const skillPath = path.join(skillDirectory, "SKILL.md");
  if (!fs.existsSync(skillPath)) {
    failures.push(`Missing ${skillPath}`);
    continue;
  }
  const source = fs.readFileSync(skillPath, "utf8");
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const declaredName = frontmatter.match(/^name:\s*(\S+)\s*$/m)?.[1];
  if (!declaredName) failures.push(`Missing name frontmatter in ${skillPath}`);
  if (declaredName && declaredName !== path.basename(skillDirectory)) {
    failures.push(`Skill name ${declaredName} does not match directory ${skillDirectory}`);
  }
  if (!/^description:\s*\S/m.test(frontmatter)) {
    failures.push(`Missing description frontmatter in ${skillPath}`);
  }
}

if (skills.length === 0) failures.push("No skills found in skills/");
if (catalog.schemaVersion !== "1.0.0") failures.push("Catalog schemaVersion must be 1.0.0");
if (catalog.resourceType !== "skill") failures.push("Catalog resourceType must be skill");
if (catalog.topK !== 5 || catalog.lazyLoad !== true) failures.push("Catalog discovery must use lazy top-k=5");
if (catalog.activation !== "discovery-only") failures.push("Catalog activation must remain discovery-only");
if (catalog.contractLifecycle?.state !== "compatible"
  || catalog.contractLifecycle?.compatibility !== "preserved"
  || catalog.contractLifecycle?.legacyTopK !== "read-warn-clamp"
  || JSON.stringify(catalog.contractLifecycle?.states)
    !== JSON.stringify(["announced", "compatible", "restricted", "retired", "withdrawn"])) {
  failures.push("Catalog contract lifecycle metadata must be exact and compatibility-preserving");
}
if (!Array.isArray(catalog.tools) || catalog.tools.length !== 0) {
  failures.push("Skill catalog discovery metadata must remain tool-free");
}
if (catalog.migration?.automaticActivation !== "removed"
  || catalog.migration?.directMutation !== "removed"
  || catalog.migration?.proposalApplication !== "requires-explicit-human-and-release-gates"
  || catalog.migration?.compatibilityWindow !== "current-supported-contract"
  || catalog.migration?.newActivation !== "restricted"
  || catalog.migration?.retirementStatus !== "pending"
  || catalog.migration?.retirementApproval !== "required"
  || catalog.migration?.withdrawal !== "old-artifacts-withdrawn-only-after-retirement-approval"
  || catalog.migration?.monitoring !== "required") {
  failures.push("Catalog migration metadata must remove automatic/direct activation and preserve retirement controls");
}
if (!Array.isArray(catalog.resources) || catalog.resources.length !== skills.length) {
  failures.push("Catalog resources must cover every skill manifest");
}

if (failures.length > 0) {
  for (const failure of failures) console.error(failure);
  process.exit(1);
}

console.log(`Validated plugin manifest and ${skills.length} Agent Skills.`);
