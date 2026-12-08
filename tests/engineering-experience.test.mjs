import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { blendPose, productIsVisible, unitProgress, verticalTravel } from "../src/features/engineering-experience/assembly.ts";
import { mouldParts, injectionCycle } from "../src/features/engineering-experience/config.ts";

const assembled = { separation: 0, open: 0, eject: 0, reveal: 0 };
const exploded = { ...assembled, separation: 1 };

test("separation stays normalized and returns the exact assembled pose after reversing", () => {
  assert.equal(unitProgress(-1), 0);
  assert.equal(unitProgress(2), 1);
  assert.equal(unitProgress(NaN), 0);
  assert.equal(blendPose(assembled, exploded, .4).separation, .4);
  assert.deepEqual(blendPose(exploded, assembled, 1), assembled);
  for (let repetition = 0; repetition < 10; repetition += 1) {
    for (const part of mouldParts) assert.equal(Math.abs(verticalTravel(part, assembled)), 0);
  }
});

test("opening moves one mould half and ejection starts after separation", () => {
  const open = { ...assembled, ...injectionCycle[3] };
  const ejected = { ...assembled, ...injectionCycle[4] };
  assert.ok(verticalTravel(mouldParts.find(part => part.id === "FixedClamp"), open) > 2);
  assert.equal(verticalTravel(mouldParts.find(part => part.id === "CorePlate"), open), 0);
  assert.equal(productIsVisible(assembled), false);
  assert.equal(productIsVisible({ ...ejected, open: .2 }), false);
  assert.equal(productIsVisible(ejected), true);
  assert.equal(productIsVisible({ ...ejected, separation: 1 }), false);
});

test("the local GLB supplies every independently controlled component", async () => {
  const file = await readFile(new URL("../public/engineering/tms-concept.glb", import.meta.url));
  assert.equal(file.toString("ascii", 0, 4), "glTF");
  assert.ok(file.byteLength < 5_000_000);
  const manifest = JSON.parse(file.toString("utf8", 20, 20 + file.readUInt32LE(12)));
  for (const { id } of mouldParts) {
    assert.ok(manifest.nodes.some(node => node.name === id), `Missing node ${id}`);
  }
});
