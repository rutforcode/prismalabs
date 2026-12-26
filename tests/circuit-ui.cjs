// Optional browser smoke test. Run from the repository root with Playwright and Chromium installed.
const { chromium } = require("playwright"),
  path = require("path"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 1360, height: 1020 },
      hasTouch: true,
    });
    p.setDefaultTimeout(60000);
    const errors = [];
    p.on("pageerror", (x) => {
      errors.push(x.message);
      console.error(x.message);
    });
    const loc = (q) => p.locator(q),
      click = (q) => loc(q).click(),
      sel = (q, v) => loc(q).selectOption(v),
      get = (q) => loc(q).textContent();
    const expect = async (text) => assert.equal(await get("#dcReading"), text);

    await p.goto(
      require("node:url").pathToFileURL(path.resolve("index.html")).href +
        "#divider",
    );
    await click("#play");
    await expect("5 V");
    await click("#dcSwitches button");
    await expect("3.333 V");
    await click("#boardMode");
    await expect("3.333 V");
    await p.waitForFunction(() => !dirty);
    await click("#diagramMode");
    await click("#undoDC");
    await expect("5 V");
    await click("#redoDC");
    await expect("3.333 V");
    const [dl] = await Promise.all([
      p.waitForEvent("download"),
      click("#export"),
    ]);
    const csv = require("fs").readFileSync(await dl.path(), "utf8");
    assert.match(csv, /BE,1 kΩ,3.333/);
    await click("#saveDC");
    await click("#blankDC");
    await expect("— V");
    await click("#loadDC");
    await expect("3.333 V");
    await sel("#dcMode", "I");
    await expect("3.333 mA");
    await sel("#dcBranch", "AD");
    await expect("-6.667 mA");
    await click("#defaults");
    await expect("5 V");
    await p.setViewportSize({ width: 390, height: 870 });

    assert.ok((await loc("#dcDiagram").boundingBox()).width > 300);
    await loc('[data-dc-key="BC"]').tap();
    await click("#dcToggle");
    await expect("3.333 V");
    await loc('[data-dc-key="A"]').tap();
    await expect("10 V");
    await sel("#dcBlack", "B");
    await expect("6.667 V");
    await click("#blankDC");
    for (const [edge, type] of [
      ["AD", "V"],
      ["BE", "R"],
    ]) {
      await loc('[data-dc-key="' + edge + '"]').tap();
      await sel("#dcType", type);
    }
    await click("#wireDC");
    for (const t of ["A", "B", "D", "E"])
      await loc('[data-dc-key="' + t + '"]').tap();
    await click("#wireDC");
    await sel("#dcRed", "B");
    await sel("#dcBlack", "E");
    await expect("10 V");
    await sel("#dcSlot", "BE");
    await sel("#dcType", "W");
    await expect("— V");
    assert.match(await get("#dcNotice"), /Short circuit/);
    await click("#undoDC");
    await expect("10 V");
    await loc("#dcNumber").fill("2000");
    await loc("#dcNumber").press("Enter");
    await sel("#dcMode", "I");
    await sel("#dcBranch", "BE");
    await expect("5 mA");
    await click("#browse");
    await loc("#search").fill("electronics");
    assert.equal(await loc("#list button").count(), 6);
    await click("#close");
    for (const id of [
      "ohm",
      "series",
      "parallel",
      "divider",
      "kcl",
      "kvl",
      "optics",
      "helix",
    ]) {
      await p.evaluate((id) => (location.hash = id), id);
      await p.waitForFunction((id) => current.id === id, id);
      console.log(id, await get("#values"));
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        390,
      );
    }
    assert.ok(await loc("#dcTools").isHidden());
    assert.ok(await loc("canvas").isVisible());
    assert.deepEqual(errors, []);
    console.log("UI tests passed");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
