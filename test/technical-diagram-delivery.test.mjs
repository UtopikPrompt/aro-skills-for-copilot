import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(
  "skills/technical-diagram-delivery/SKILL.md",
  "utf8",
);

test("technical diagram skill defines native Mermaid default", () => {
  assert.match(source, /With no explicit format, use a fenced Mermaid block/);
  assert.match(source, /needs no\s+renderer dependency to preview/);
});

test("technical diagram skill supports all explicit formats", () => {
  for (const format of ["Mermaid", "D2", "PlantUML", "SVG", "PNG", "HTML", "draw.io"]) {
    assert.match(source, new RegExp(format.replace(".", "\\.")));
  }
});

test("technical diagram skill separates rendering authorization", () => {
  assert.match(source, /user request authorizes normal execution of an already installed renderer/);
  assert.match(source, /Dependency installation or browser\/runtime download requires separate explicit/);
  assert.match(source, /Never silently substitute a\s+different format/);
});

test("technical diagram skill forbids hand-authored generated formats", () => {
  assert.match(source, /must not hand-author SVG, PNG bitmap data, HTML diagram geometry, or\s+draw\.io XML/);
  assert.match(source, /HTML may wrap generated SVG but must not load Mermaid, D2, PlantUML, or draw\.io\s+JavaScript/);
});
