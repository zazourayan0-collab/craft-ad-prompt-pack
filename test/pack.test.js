// Run with: node --test
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const PB = require("../src/pack.js");

const base = {
  product: "Snowman Hat crochet pattern",
  item: "snowman beanie",
  craft: "crochet",
  look: "white yarn, carrot nose",
  realSize: "22 cm wide",
  scaleRef: "two hands side by side",
  holdPose: "both hands at the brim",
  toolchain: "chatgpt-runway",
  clipsPerVideo: 4,
  seconds: 15,
  videos: 3,
};

test("timing adds up to the requested length", () => {
  for (const [total, clips] of [[15, 3], [15, 4], [15, 5], [20, 4], [30, 5]]) {
    const t = PB.splitTiming(total, clips);
    assert.strictEqual(t.length, clips);
    assert.strictEqual(t.reduce((a, b) => a + b, 0), total);
    assert.ok(t.every((s) => s >= 2));
  }
});

test("every angle has four complete beats", () => {
  assert.strictEqual(PB.ANGLES.length, 10);
  const ids = new Set();
  for (const a of PB.ANGLES) {
    assert.ok(!ids.has(a.id), "duplicate id " + a.id);
    ids.add(a.id);
    assert.ok(a.emotion && a.hook && a.name);
    assert.strictEqual(a.beats.length, 4, a.id);
    for (const b of a.beats) {
      assert.ok(b.set && b.motion && b.text && Array.isArray(b.sfx), a.id);
    }
  }
});

test("builds the requested number of videos and clips", () => {
  for (const clips of [3, 4, 5]) {
    const pack = PB.buildPack({ ...base, clipsPerVideo: clips, videos: 10 });
    assert.strictEqual(pack.videos.length, 10);
    for (const v of pack.videos) assert.strictEqual(v.clips.length, clips);
  }
});

test("no placeholders are left in the output", () => {
  for (const tc of Object.keys(PB.TOOLCHAINS)) {
    for (const craft of Object.keys(PB.CRAFTS)) {
      const md = PB.toMarkdown(PB.buildPack({ ...base, toolchain: tc, craft, clipsPerVideo: 5, videos: 10 }));
      assert.ok(!/\{\w+\}/.test(md), "placeholder left for " + tc + "/" + craft);
      assert.ok(!/undefined|null/.test(md), "undefined in output for " + tc + "/" + craft);
    }
  }
});

test("clips that show the item carry its real size", () => {
  const pack = PB.buildPack(base);
  const withItem = pack.videos.flatMap((v) => v.clips).filter((c) => c.imagePrompt.includes("Real size"));
  assert.ok(withItem.length > 0);
  for (const c of withItem) assert.ok(c.motionPrompt.includes("22 cm wide"));
});

test("generated prompts pass the checker's hard rules", () => {
  const pack = PB.buildPack({ ...base, videos: 10, clipsPerVideo: 5 });
  for (const v of pack.videos) {
    for (const c of v.clips) {
      const hard = PB.checkPrompt(c.motionPrompt).filter((r) => ["zoom-only", "frozen", "risky-tools", "risky-body"].includes(r.id));
      assert.deepStrictEqual(hard, [], c.code + " " + v.title);
      const img = PB.checkPrompt(c.imagePrompt).filter((r) => ["risky-tools", "risky-body", "text-in-image"].includes(r.id));
      assert.deepStrictEqual(img, [], c.code + " " + v.title);
    }
  }
});

test("no-people mode keeps people out of stills", () => {
  const pack = PB.buildPack({ ...base, noPeopleInStills: true, videos: 10 });
  for (const c of pack.videos.flatMap((v) => v.clips)) {
    assert.ok(!/Faces clearly show|Natural, unposed expressions/.test(c.imagePrompt), c.code);
  }
});

test("Flow toolchain adds attach lines", () => {
  const pack = PB.buildPack({ ...base, toolchain: "nano-omni" });
  for (const c of pack.videos[0].clips) assert.ok(c.attach);
});

test("missing size produces a warning", () => {
  const pack = PB.buildPack({ item: "hat" });
  assert.ok(pack.warnings.some((w) => /real size/i.test(w)));
});

test("checker flags zoom-only and sharp tools", () => {
  const ids = PB.checkPrompt("Slow zoom in on a hat next to scissors.").map((r) => r.id);
  assert.ok(ids.includes("zoom-only"));
  assert.ok(ids.includes("risky-tools"));
  assert.ok(ids.includes("no-size"));
  assert.deepStrictEqual(PB.checkPrompt("   "), []);
});

test("checker passes a good prompt", () => {
  const res = PB.checkPrompt("She picks up the 22 cm hat and laughs, handheld phone camera.");
  assert.deepStrictEqual(res.filter((r) => r.level === "warn"), []);
});
