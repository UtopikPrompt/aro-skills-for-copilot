import fs from "node:fs";
import path from "node:path";

const pluginSchema = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
const manifest = JSON.parse(fs.readFileSync("plugin.json", "utf8"));
const failures = [];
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

if (failures.length > 0) {
  for (const failure of failures) console.error(failure);
  process.exit(1);
}

console.log(`Validated plugin manifest and ${skills.length} Agent Skills.`);
