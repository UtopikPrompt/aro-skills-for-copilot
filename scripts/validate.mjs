import fs from "node:fs";
import path from "node:path";

const pluginSchema = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
const manifest = JSON.parse(fs.readFileSync("plugin.json", "utf8"));
const packageManifest = JSON.parse(fs.readFileSync("package.json", "utf8"));
const packageLock = JSON.parse(fs.readFileSync("package-lock.json", "utf8"));
const failures = [];
const copilotIcon = manifest.extensions?.["com.github.copilot"]?.icon;
const semverPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;

function parseSkillDocument(source) {
  const lines = source.split(/\r?\n/);
  if (lines[0] !== "---") return null;
  const closingIndex = lines.findIndex((line, index) => index > 0 && line === "---");
  if (closingIndex === -1) return null;
  return {
    frontmatter: lines.slice(1, closingIndex),
    body: lines.slice(closingIndex + 1).join("\n"),
  };
}

function readFrontmatterField(lines, field) {
  const matches = lines
    .map((line, index) => ({ line, index }))
    .filter(({ line }) => new RegExp(`^${field}:[\\t ]*(.*)$`).test(line));
  if (matches.length === 0) return { value: "", duplicate: false };

  const [{ line, index }] = matches;
  const values = [line.slice(field.length + 1).trim()];
  for (let lineIndex = index + 1; lineIndex < lines.length; lineIndex += 1) {
    if (!/^[\t ]/.test(lines[lineIndex])) break;
    values.push(lines[lineIndex].trim());
  }
  const value = values.filter(Boolean).join(" ").trim();
  const unquoted = value.length >= 2
    && ((value.startsWith("\"") && value.endsWith("\""))
      || (value.startsWith("'") && value.endsWith("'")))
    ? value.slice(1, -1).trim()
    : value;
  return { value: unquoted, duplicate: matches.length > 1 };
}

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
  if (!fs.existsSync(skillPath) || !fs.statSync(skillPath).isFile()) {
    failures.push(`Missing ${skillPath}`);
    continue;
  }
  const source = fs.readFileSync(skillPath, "utf8");
  const document = parseSkillDocument(source);
  if (!document) {
    failures.push(`Invalid frontmatter delimiters in ${skillPath}; expected opening and closing --- lines.`);
    continue;
  }

  const nameField = readFrontmatterField(document.frontmatter, "name");
  const descriptionField = readFrontmatterField(document.frontmatter, "description");
  const declaredName = nameField.value;
  if (nameField.duplicate) failures.push(`Duplicate name frontmatter in ${skillPath}`);
  if (!declaredName) failures.push(`Missing name frontmatter in ${skillPath}`);
  if (declaredName && declaredName !== path.basename(skillDirectory)) {
    failures.push(`Skill name ${declaredName} does not match directory ${skillDirectory}`);
  }
  if (descriptionField.duplicate) failures.push(`Duplicate description frontmatter in ${skillPath}`);
  if (!descriptionField.value) {
    failures.push(`Missing description frontmatter in ${skillPath}`);
  }

  const firstBodyLine = document.body.split(/\r?\n/).find((line) => line.trim() !== "") ?? "";
  if (!/^#[\t ]+\S/.test(firstBodyLine)) {
    failures.push(`Missing level-one heading after frontmatter in ${skillPath}`);
  }
}

if (skills.length === 0) failures.push("No skills found in skills/");

if (failures.length > 0) {
  for (const failure of failures) console.error(failure);
  process.exit(1);
}

console.log(`Validated plugin manifest and ${skills.length} Agent Skills.`);
