import fs from "node:fs";

const manifest = JSON.parse(fs.readFileSync("package.json", "utf8"));
const skills = manifest.contributes?.chatSkills ?? [];

for (const skill of skills) {
  if (!fs.existsSync(skill.path)) {
    console.error(`Missing skill: ${skill.path}`);
    process.exit(1);
  }
}

console.log(`Validated ${skills.length} contributed skills.`);
