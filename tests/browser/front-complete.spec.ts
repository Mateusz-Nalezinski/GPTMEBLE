import { syntheticFrontSystem } from "../fixtures/front-system";
import { test, expect } from "@playwright/test";
import { enter, details } from "./product-ui-helpers";
import { mkdir } from "node:fs/promises";
const out = "docs/screenshots/front-complete";
async function create(page: import("@playwright/test").Page, variant: string) {
  await enter(page);
  await details(page, "doors");
  await page.locator(`[data-front-variant="${variant}"]`).click();
  await details(page, "more");
  const upgrade = page.getByRole("button", {
    name: "Włącz pełne ustawienia zespołu frontu",
    exact: true,
  });
  await expect(
    page.getByRole("region", { name: "Drzwi i ich mocowania", exact: true }),
  ).toHaveAttribute("data-door-ready", "true", { timeout: 45000 });
  if (await upgrade.count()) await upgrade.click();
}
const bounds = (page: import("@playwright/test").Page) =>
  page
    .locator(".studio-live-host .canvas-host")
    .getAttribute("data-door-bounds")
    .then(
      (t) =>
        JSON.parse(t ?? "{}") as Record<
          string,
          { min: number[]; max: number[] }
        >,
    );
test("folding front is two real panels with coupled live motion, thickness, history and JSON", async ({
  page,
}) => {
  await mkdir(out, { recursive: true });
  await create(page, "fold-up");
  const project = await page.evaluate(
    () => window.gptmeble.getSnapshot().project,
  );
  expect(project.schemaVersion).toBe(3);
  const ids = Object.keys(await bounds(page));
  expect(ids).toHaveLength(2);
  const panel = page.getByRole("region", {
    name: "Drzwi i ich mocowania",
    exact: true,
  });
  await expect(panel).toContainText("Ruch koncepcyjny");
  await page.screenshot({ path: out + "/hf-closed.png", fullPage: true });
  const slider = page.getByRole("slider", {
    name: "Otwieranie niezależne Otwórz cały zespół",
    exact: true,
  });
  await slider.fill("50");
  await expect
    .poll(async () => {
      const b = await bounds(page);
      return Math.max(...Object.values(b).map((v) => v.max[2]));
    })
    .toBeGreaterThan(0.7);
  await page.screenshot({ path: out + "/hf-mid.png", fullPage: true });
  const mid = await bounds(page);
  await slider.fill("100");
  await expect
    .poll(async () => JSON.stringify(await bounds(page)))
    .not.toBe(JSON.stringify(mid));
  await page.screenshot({ path: out + "/hf-open.png", fullPage: true });
  await panel.getByText("Wymiary, podział i masa", { exact: true }).click();
  const thickness = page.getByRole("spinbutton", {
    name: "Grubość frontu",
    exact: true,
  });
  await thickness.fill("22");
  await thickness.press("Enter");
  const r = await page.evaluate(() =>
    window.gptmeble.query({ op: "get_parts" }),
  );
  expect(
    r.ok &&
      r.data.filter((p) => p.role === "door").every((p) => p.thickness === 22),
  ).toBe(true);
  await page.getByRole("button", { name: "Cofnij", exact: true }).click();
  expect(
    await page.evaluate(() => {
      const r = window.gptmeble.query({ op: "get_parts" });
      return (
        r.ok &&
        r.data.filter((p) => p.role === "door").every((p) => p.thickness === 18)
      );
    }),
  ).toBe(true);
  const saved = await page.evaluate(() => window.gptmeble.serializeProject());
  expect(JSON.parse(saved).layouts[0].fronts[0]).toMatchObject({
    frontVersion: 3,
    mechanism: "fold-up",
  });
  await page.reload();
  await expect(page.locator(".studio-canvas > svg")).toHaveAttribute(
    "data-view-ready",
    "true",
  );
  expect(Object.keys(await bounds(page))).toEqual(ids);
});
test("double leaves open independently; parallel lift, up-over and fixed are distinct, also in English", async ({
  page,
}) => {
  await create(page, "double");
  const before = await bounds(page),
    ids = Object.keys(before);
  await page
    .getByRole("slider", { name: "Otwieranie niezależne Człon 1", exact: true })
    .fill("100");
  await expect
    .poll(async () => {
      const b = await bounds(page);
      return b[ids[0]].max[2];
    })
    .toBeGreaterThan(0.7);
  expect((await bounds(page))[ids[1]]).toEqual(before[ids[1]]);
  await page.getByLabel("Język", { exact: true }).selectOption("en");
  const mechanism = page.getByRole("combobox", {
    name: "Front mechanism",
    exact: true,
  });
  for (const variant of ["parallel-up", "up-over", "fixed"]) {
    await mechanism.selectOption(variant);
    await expect
      .poll(async () => Object.keys(await bounds(page)).length)
      .toBe(1);
    if (variant === "fixed") {
      await expect(
        page
          .locator(".studio-format-note")
          .filter({ hasText: "A fixed front has no motion." }),
      ).toBeVisible();
      continue;
    }
    const slider = page.getByRole("slider", {
      name: "Independent opening Panel 1",
      exact: true,
    });
    await slider.fill("100");
    await expect
      .poll(async () => {
        const b = Object.values(await bounds(page))[0];
        return b.max[1];
      })
      .toBeGreaterThan(1.8);
    await page.screenshot({ path: out + `/${variant}.png`, fullPage: true });
  }
});

test("runtime front set imports atomically from Studio and reopens without a local library", async ({
  page,
  browser,
}) => {
  await create(page, "fold-up");
  await page.getByText("Okucia zespołu", { exact: true }).click();
  const definition = syntheticFrontSystem(),
    json = page.getByRole("textbox", {
      name: "Definicja zestawu okuć JSON",
      exact: true,
    });
  await page
    .getByText("Importuj zestaw JSON", { exact: true })
    .filter({ hasNot: page.locator("input") })
    .click();
  await json.fill(JSON.stringify(definition));
  await page
    .getByRole("button", { name: "Sprawdź i przypisz do frontu", exact: true })
    .click();
  await expect(
    page.getByRole("combobox", { name: "Dobór zestawu", exact: true }),
  ).toHaveValue("SYNTHETIC/TEST-FOLD-SET@1");
  const saved = await page.evaluate(() => window.gptmeble.serializeProject());
  const resolved = await page.evaluate(async () => {
    const r = await window.gptmeble.resolveSectionDoors("corpus-1");
    if (!r.ok) throw Error(JSON.stringify(r.errors));
    return r.data;
  });
  expect(resolved.frontHardware[0].operations).toHaveLength(2);
  expect(
    resolved.technology.scene.visual.some(
      (v) => v.id.includes("/fastener/") && v.id.endsWith("/head"),
    ),
  ).toBe(true);
  const slider = page.getByRole("slider", {
    name: "Otwieranie niezależne Otwórz cały zespół",
    exact: true,
  });
  await slider.fill("65");
  await page.screenshot({
    path: out + "/runtime-authored-set.png",
    fullPage: true,
  });
  await json.fill('{"authoringVersion":999}');
  await page
    .getByRole("button", { name: "Sprawdź i przypisz do frontu", exact: true })
    .click();
  await expect(
    page.getByRole("alert").filter({ hasText: "authoringVersion" }),
  ).toBeVisible();
  expect(await page.evaluate(() => window.gptmeble.serializeProject())).toBe(
    saved,
  );
  const fresh = await browser.newContext({ locale: "en-GB" }),
    restored = await fresh.newPage();
  await restored.goto("/");
  expect(
    await restored.evaluate(() =>
      localStorage.getItem("gptmeble.front-systems.v2"),
    ),
  ).toBeNull();
  await restored.getByLabel("Project file", { exact: true }).setInputFiles({
    name: "front-system.json",
    mimeType: "application/json",
    buffer: Buffer.from(saved),
  });
  await restored
    .getByRole("button", { name: "Open this project", exact: true })
    .click();
  await expect(restored.locator(".canvas-host")).toHaveAttribute(
    "data-door-bounds",
    /fronts/,
  );
  expect(
    JSON.parse(
      await restored.evaluate(() => window.gptmeble.serializeProject()),
    ).layouts[0].fronts[0].hardwareSystem.definition,
  ).toEqual(definition);
  await fresh.close();
});

test("built-in AVENTOS presets are selectable in Studio without importing a file", async ({ page }) => {
  await create(page, "fold-up");
  const mechanism = page.getByRole("combobox", { name: "Mechanizm frontu", exact: true });
  await expect(page.locator('[data-front-auto-hardware="AVENTOS-BASIC-HF"]')).toBeVisible();
  for(const [variant,family] of [["lift-up","HK"],["up-over","HS"],["parallel-up","HL"],["fold-up","HF"]]){
    await mechanism.selectOption(variant);
    await expect(page.locator('[data-front-auto-hardware="AVENTOS-BASIC-'+family+'"]')).toBeVisible();
  }
  await page.getByText("Okucia zespołu",{exact:true}).click();
  const hardware = page.getByRole("combobox",{name:"Dobór zestawu",exact:true});
  const types = ["HF", "HS", "HL", "HK", "HKS", "HKXS", "HKI"];
  for (const type of types) {
    const version=["HF","HS","HL","HK","HKXS"].includes(type)?4:3;
    await hardware.selectOption("GPTMEBLE/AVENTOS-BASIC-" + type + "@" + version);
    await expect(hardware).toHaveValue("GPTMEBLE/AVENTOS-BASIC-" + type + "@" + version);
    const saved = JSON.parse(await page.evaluate(() => window.gptmeble.serializeProject()));
    expect(saved.layouts[0].fronts[0].hardwareSystem.definition.product.sku).toBe("AVENTOS-BASIC-" + type);
    const resolved = await page.evaluate(async () => {
      const r = await window.gptmeble.resolveSectionDoors("corpus-1");
      if (!r.ok) throw Error(JSON.stringify(r.errors));
      return r.data;
    });
    expect(resolved.frontHardware[0].selection.selected?.definition.product.sku).toBe("AVENTOS-BASIC-" + type);
    expect(resolved.technology.scene.visual.some(v=>v.id.includes("/solid/lift-arm-"))).toBe(true);
    expect(resolved.productionReady).toBe(false);
  }
  await hardware.selectOption("GPTMEBLE/AVENTOS-BASIC-HF@4");
  await expect.poll(async()=>Object.keys(await bounds(page)).length).toBe(2);
  const closed=await bounds(page);
  await page.getByRole("slider",{name:"Otwieranie niezależne Otwórz cały zespół",exact:true}).fill("75");
  await expect.poll(async()=>JSON.stringify(await bounds(page))).not.toBe(JSON.stringify(closed));
  await page.reload();
  await expect(page.locator(".studio-canvas > svg")).toHaveAttribute("data-view-ready","true");
  const restored=JSON.parse(await page.evaluate(()=>window.gptmeble.serializeProject()));
  expect(restored.layouts[0].fronts[0].hardwareSystem.definition.product.sku).toBe("AVENTOS-BASIC-HF");
});
test("AVENTOS HK top resolves its screw-on set, mounting BOM, drawings and live movement in Studio", async ({page}) => {
  await create(page,"lift-up");
  await page.evaluate(()=>{
    const r=window.gptmeble.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600,height:400,depth:350,thickness:18,backThickness:3}}});
    if(!r.ok)throw Error(JSON.stringify(r.errors));
  });
  await page.getByText("Wymiary, podział i masa",{exact:true}).click();
  const assemblyMass=page.getByLabel("Masa całego zespołu z akcesoriami (kg)",{exact:true});
  await assemblyMass.fill("3");
  await assemblyMass.press("Enter");
  const handleMass=page.getByLabel("Masa samego uchwytu (kg, dodatkowe wejście reguły HK)",{exact:true});
  await handleMass.fill("0.2");
  await handleMass.press("Enter");
  await page.getByText("Okucia zespołu",{exact:true}).click();
  const choice=page.getByRole("combobox",{name:"Dobór zestawu",exact:true});
  await choice.selectOption("GPTMEBLE/AVENTOS-BASIC-HK@4");
  const resolved=await page.evaluate(async()=>{
    const r=await window.gptmeble.resolveSectionDoors("corpus-1");
    if(!r.ok)throw Error(JSON.stringify(r.errors));
    return r.data;
  });
  const hardware=resolved.frontHardware[0], selected=hardware.selection.selected;
  expect(selected?.planning?.liftSku).toBe("22K2500");
  expect(selected?.components.filter(c=>c.role==="fastener").map(c=>[c.product?.sku,c.quantity]))
    .toEqual([["GP3517SBO",8],[undefined,8]]);
  expect(hardware.fastenings).toHaveLength(16);
  expect(resolved.technology.scene.visual.filter(v=>v.id.includes("/fastener-head/")).length).toBe(16);
  expect(resolved.drawings.some(d=>d.operations.some(o=>o.id.includes("hardware-system/op/left-screw-")))).toBe(true);
  expect(resolved.drawings.some(d=>d.operations.some(o=>o.id.includes("hardware-system/op/left-front-")))).toBe(true);
  expect(resolved.technology.scene.motions.some(m=>m.max===107)).toBe(true);
  expect(resolved.productionReady).toBe(false);
  const closed=await bounds(page);
  await page.locator("input[type=range]").first().fill("50");
  await expect.poll(async()=>JSON.stringify(await bounds(page))).not.toBe(JSON.stringify(closed));
  const saved=JSON.parse(await page.evaluate(()=>window.gptmeble.serializeProject()));
  expect(saved.layouts[0].fronts[0].hardwareSystem.definition.product.sku).toBe("AVENTOS-BASIC-HK");
  await page.reload();
  await expect(page.locator(".studio-canvas > svg")).toHaveAttribute("data-view-ready","true");
  expect(JSON.parse(await page.evaluate(()=>window.gptmeble.serializeProject()))
    .layouts[0].fronts[0].hardwareSystem.definition.product.sku).toBe("AVENTOS-BASIC-HK");
});

test("AVENTOS HF top resolves its screw-on side fixings, hinge BOM, drawings and coupled motion in Studio",async({page})=>{
  await create(page,"fold-up");
  await page.evaluate(()=>{const r=window.gptmeble.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600,height:600,depth:350,thickness:18,backThickness:3}}});if(!r.ok)throw Error(JSON.stringify(r.errors));});
  await page.getByText("Wymiary, podział i masa",{exact:true}).click();
  const mass=page.getByLabel("Masa całego zespołu z akcesoriami (kg)",{exact:true});await mass.fill("5");await mass.press("Enter");
  await page.getByText("Okucia zespołu",{exact:true}).click();
  await page.getByRole("combobox",{name:"Dobór zestawu",exact:true}).selectOption("GPTMEBLE/AVENTOS-BASIC-HF@4");
  const resolved=await page.evaluate(async()=>{const r=await window.gptmeble.resolveSectionDoors("corpus-1");if(!r.ok)throw Error(JSON.stringify(r.errors));return r.data});
  const h=resolved.frontHardware[0],selected=h.selection.selected;
  expect(selected?.planning?.blockers).toEqual([]);expect(selected?.components.find(c=>c.id==="mechanism-screws")).toMatchObject({quantity:8,role:"fastener"});
  expect(h.fastenings).toHaveLength(28);expect(resolved.technology.scene.visual.filter(v=>v.id.includes("/fastener-head/")).length).toBe(28);
  expect(resolved.drawings.some(d=>d.operations.some(o=>o.id.includes("hardware-system/op/left-screw-")))).toBe(true);
  const closed=await bounds(page);await page.getByRole("slider",{name:"Otwieranie niezależne Otwórz cały zespół",exact:true}).fill("60");
  await expect.poll(async()=>JSON.stringify(await bounds(page))).not.toBe(JSON.stringify(closed));expect(Object.keys(await bounds(page))).toHaveLength(2);
  const saved=JSON.parse(await page.evaluate(()=>window.gptmeble.serializeProject()));expect(saved.layouts[0].fronts[0].hardwareSystem.definition.product.sku).toBe("AVENTOS-BASIC-HF");
  await page.reload();await expect(page.locator(".studio-canvas > svg")).toHaveAttribute("data-view-ready","true");
});
test("AVENTOS HL top resolves its screw-on fixings, BOM, drawings and parallel live motion in Studio",async({page})=>{
  await create(page,"parallel-up");
  await page.evaluate(()=>{const r=window.gptmeble.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600,height:400,depth:350,thickness:18,backThickness:3}}});if(!r.ok)throw Error(JSON.stringify(r.errors));});
  await page.getByText("Wymiary, podział i masa",{exact:true}).click();
  const mass=page.getByLabel("Masa całego zespołu z akcesoriami (kg)",{exact:true});await mass.fill("4");await mass.press("Enter");
  await page.getByText("Okucia zespołu",{exact:true}).click();
  await page.getByRole("combobox",{name:"Dobór zestawu",exact:true}).selectOption("GPTMEBLE/AVENTOS-BASIC-HL@4");
  const resolved=await page.evaluate(async()=>{const r=await window.gptmeble.resolveSectionDoors("corpus-1");if(!r.ok)throw Error(JSON.stringify(r.errors));return r.data});
  const h=resolved.frontHardware[0],selected=h.selection.selected;
  expect(selected?.planning?.blockers).toEqual([]);expect(selected?.components.find(c=>c.id==="mechanism-screws")).toMatchObject({quantity:8,role:"fastener"});
  expect(h.fastenings).toHaveLength(16);expect(resolved.technology.scene.visual.filter(v=>v.id.includes("/fastener-head/")).length).toBe(16);
  expect(resolved.drawings.some(d=>d.operations.some(o=>o.id.includes("hardware-system/op/left-screw-")))).toBe(true);
  const closed=await bounds(page);await page.getByRole("slider",{name:"Otwieranie niezależne Człon 1",exact:true}).fill("60");
  await expect.poll(async()=>JSON.stringify(await bounds(page))).not.toBe(JSON.stringify(closed));
  const saved=JSON.parse(await page.evaluate(()=>window.gptmeble.serializeProject()));expect(saved.layouts[0].fronts[0].hardwareSystem.definition.product.sku).toBe("AVENTOS-BASIC-HL");
  await page.reload();await expect(page.locator(".studio-canvas > svg")).toHaveAttribute("data-view-ready","true");
});
test("AVENTOS HS top resolves its screw-on set and documented front fixings in Studio",async({page})=>{
  await create(page,"up-over");
  await page.evaluate(()=>{const r=window.gptmeble.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600,height:600,depth:350,thickness:18,backThickness:3}}});if(!r.ok)throw Error(JSON.stringify(r.errors));});
  await page.getByText("Wymiary, podział i masa",{exact:true}).click();
  const mass=page.getByLabel("Masa całego zespołu z akcesoriami (kg)",{exact:true});await mass.fill("5");await mass.press("Enter");
  await page.getByText("Okucia zespołu",{exact:true}).click();
  await page.getByRole("combobox",{name:"Dobór zestawu",exact:true}).selectOption("GPTMEBLE/AVENTOS-BASIC-HS@4");
  const resolved=await page.evaluate(async()=>{const r=await window.gptmeble.resolveSectionDoors("corpus-1");if(!r.ok)throw Error(JSON.stringify(r.errors));return r.data});
  const h=resolved.frontHardware[0],selected=h.selection.selected;
  expect(selected?.planning?.blockers).toEqual([]);expect(selected?.planning?.liftSku).toBe("22S2501");expect(selected?.planning?.armSku).toBe("22S3501");
  expect(selected?.components.find(c=>c.id==="mechanism-screws")).toMatchObject({quantity:8,role:"fastener"});
  expect(selected?.components.find(c=>c.id==="mechanism-screws")?.label).toContain("do potwierdzenia");
  expect(selected?.components.find(c=>c.id==="fastener-GP3517SBO")).toMatchObject({quantity:8,role:"fastener"});
  expect(h.fastenings).toHaveLength(16);expect(h.mountingMarks).toHaveLength(16);
  expect(resolved.technology.scene.visual.filter(v=>v.id.includes("/fastener-head/")).length).toBe(16);
  expect(resolved.technology.scene.motions.some(m=>m.max===105&&m.approximate)).toBe(true);
  const leftSide=resolved.drawings.find(d=>d.partId==="corpus-1/side-left/0");
  expect(leftSide?.operations).toHaveLength(0);expect(leftSide?.mountingMarks).toHaveLength(4);
  expect(leftSide?.mountingMarks?.every(mark=>mark.fastenerLabel.includes("Ø4 × 35 mm"))).toBe(true);
  const closed=await bounds(page);await page.locator("input[type=range]").first().fill("100");
  await expect.poll(async()=>JSON.stringify(await bounds(page))).not.toBe(JSON.stringify(closed));
  const saved=JSON.parse(await page.evaluate(()=>window.gptmeble.serializeProject()));expect(saved.layouts[0].fronts[0].hardwareSystem.definition.product.sku).toBe("AVENTOS-BASIC-HS");
  await page.reload();await expect(page.locator(".studio-canvas > svg")).toHaveAttribute("data-view-ready","true");
});
test("AVENTOS HK-XS resolves 2D fixing marks, BOM and 105-degree live motion in Studio",async({page})=>{
  await create(page,"lift-up");
  await page.evaluate(()=>{const r=window.gptmeble.execute({op:"update_params",payload:{id:"corpus-1",params:{width:600,height:300,depth:350,thickness:18,backThickness:3}}});if(!r.ok)throw Error(JSON.stringify(r.errors));});
  await page.getByText("Wymiary, podział i masa",{exact:true}).click();
  const mass=page.getByLabel("Masa całego zespołu z akcesoriami (kg)",{exact:true});await mass.fill("3");await mass.press("Enter");
  const handle=page.getByLabel("Masa samego uchwytu (kg, dodatkowe wejście reguły HK)",{exact:true});await handle.fill("0.2");await handle.press("Enter");
  await page.getByText("Okucia zespołu",{exact:true}).click();
  await page.getByRole("combobox",{name:"Dobór zestawu",exact:true}).selectOption("GPTMEBLE/AVENTOS-BASIC-HKXS@4");
  const resolved=await page.evaluate(async()=>{const r=await window.gptmeble.resolveSectionDoors("corpus-1");if(!r.ok)throw Error(JSON.stringify(r.errors));return r.data});
  const h=resolved.frontHardware[0],selected=h.selection.selected;
  expect(selected?.planning?.blockers).toEqual([]);expect(selected?.planning?.liftSku).toBe("20K1101");
  expect(selected?.components.find(c=>c.id==="fastener-GP3517SBO")).toMatchObject({quantity:12,role:"fastener"});
  expect(selected?.components.find(c=>c.id==="fastener-GP3516SBO")).toMatchObject({quantity:4,role:"fastener"});
  expect(h.operations.filter(op=>op.kind==="cup")).toHaveLength(2);
  expect(h.mountingMarks).toHaveLength(16);expect(h.fastenings).toHaveLength(16);
  expect(resolved.technology.scene.visual.filter(v=>v.id.includes("/solid/hkxs-hinge-cup-")).length).toBe(2);
  expect(resolved.technology.scene.visual.filter(v=>v.id.includes("/solid/hkxs-hinge-plate-")).length).toBe(2);
  expect(resolved.technology.scene.visual.filter(v=>v.id.includes("/fastener-head/")).length).toBe(16);
  expect(resolved.drawings.find(d=>d.partId==="corpus-1/side-left/0")?.mountingMarks).toHaveLength(2);
  expect(resolved.technology.scene.visual.filter(v=>v.id.includes("/solid/lift-arm-")).length).toBe(2);
  expect(resolved.technology.scene.motions.some(m=>m.max===105&&m.approximate)).toBe(true);
  const closed=await bounds(page);await page.locator("input[type=range]").first().fill("100");
  await expect.poll(async()=>JSON.stringify(await bounds(page))).not.toBe(JSON.stringify(closed));
  expect(resolved.productionReady).toBe(false);
  const saved=JSON.parse(await page.evaluate(()=>window.gptmeble.serializeProject()));
  expect(saved.layouts[0].fronts[0].hardwareSystem.definition.product.sku).toBe("AVENTOS-BASIC-HKXS");
  await page.reload();await expect(page.locator(".studio-canvas > svg")).toHaveAttribute("data-view-ready","true");
  expect(JSON.parse(await page.evaluate(()=>window.gptmeble.serializeProject())).layouts[0].fronts[0].hardwareSystem.definition.product.sku).toBe("AVENTOS-BASIC-HKXS");
});
test("Blum 71B3550 version 2 resolves the documented plate and screw BOM in Studio",async ({page})=>{
  await create(page,"left");
  await page.getByText("Okucia zespołu",{exact:true}).click();
  const choice=page.getByRole("combobox",{name:"Dobór zestawu",exact:true});
  await choice.selectOption("Blum/71B3550@2");
  await expect(choice).toHaveValue("Blum/71B3550@2");
  const resolved=await page.evaluate(async()=>{
    const r=await window.gptmeble.resolveSectionDoors("corpus-1");
    if(!r.ok)throw Error(JSON.stringify(r.errors));
    return r.data;
  });
  const hardware=resolved.frontHardware[0];
  expect(hardware.selection.selected?.definition.product.sku).toBe("71B3550");
  expect(hardware.selection.selected?.definition.product.version).toBe(2);
  expect(hardware.selection.selected?.components.find(c=>c.id==="plate")?.product?.sku).toBe("175H7100");
  expect(hardware.selection.selected?.components.filter(c=>c.role==="fastener").map(c=>c.product?.sku)).toEqual(["609.1700","609.1700"]);
  expect(hardware.operations.filter(o=>o.kind==="cup").length).toBeGreaterThan(0);
  expect(hardware.operations.filter(o=>o.kind==="pilot").every(o=>o.diameter.state==="unknown")).toBe(true);
  expect(resolved.productionReady).toBe(false);
  const saved=JSON.parse(await page.evaluate(()=>window.gptmeble.serializeProject()));
  expect(saved.layouts[0].fronts[0].hardwareSystem.definition.product).toMatchObject({sku:"71B3550",version:2});
  await page.reload();
  await expect(page.locator(".studio-canvas > svg")).toHaveAttribute("data-view-ready","true");
  expect(JSON.parse(await page.evaluate(()=>window.gptmeble.serializeProject()))
    .layouts[0].fronts[0].hardwareSystem.definition.product).toMatchObject({sku:"71B3550",version:2});
});

test("Blum 71B3550 version 3 uses MATRIX screws and survives project reopen",async ({page})=>{
  await create(page,"left");
  await page.getByText("Okucia zespołu",{exact:true}).click();
  const choice=page.getByRole("combobox",{name:"Dobór zestawu",exact:true});
  await choice.selectOption("Blum/71B3550@3");
  await expect(choice).toHaveValue("Blum/71B3550@3");
  const resolved=await page.evaluate(async()=>{
    const r=await window.gptmeble.resolveSectionDoors("corpus-1");
    if(!r.ok)throw Error(JSON.stringify(r.errors));
    return r.data;
  });
  const hardware=resolved.frontHardware[0];
  expect(hardware.selection.selected?.definition.product).toMatchObject({sku:"71B3550",version:3});
  expect(hardware.selection.selected?.components.filter(c=>c.role==="fastener").map(c=>c.product?.sku)).toEqual(["GP3516SBO","GP3517SBO"]);
  expect(resolved.technology.scene.visual.filter(v=>v.id.includes("/fastener/shaft")).map(v=>v.size[1]).sort()).toEqual([16,16,16,16,17,17,17,17].sort());
  expect(resolved.technology.scene.colliders.filter(c=>c.kind==="screw"&&c.id.includes("/fastener/body")).length).toBe(8);
  expect(hardware.operations.filter(o=>o.kind==="pilot").every(o=>o.diameter.state==="unknown")).toBe(true);
  expect(resolved.productionReady).toBe(false);
  const saved=JSON.parse(await page.evaluate(()=>window.gptmeble.serializeProject()));
  expect(saved.layouts[0].fronts[0].hardwareSystem.definition.product).toMatchObject({sku:"71B3550",version:3});
  await page.reload();
  await expect(page.locator(".studio-canvas > svg")).toHaveAttribute("data-view-ready","true");
  expect(JSON.parse(await page.evaluate(()=>window.gptmeble.serializeProject()))
    .layouts[0].fronts[0].hardwareSystem.definition.product).toMatchObject({sku:"71B3550",version:3});
});

test("GTV SILENTO PRO 155 resolves the exact H0/NF15/K5 set in Studio",async ({page})=>{
  await create(page,"left");
  await page.getByText("Okucia zespołu",{exact:true}).click();
  const choice=page.getByRole("combobox",{name:"Dobór zestawu",exact:true});
  await choice.selectOption("GTV/ZM-HCSLKT155-3DBEO@1");
  await expect(choice).toHaveValue("GTV/ZM-HCSLKT155-3DBEO@1");
  const resolved=await page.evaluate(async()=>{
    const r=await window.gptmeble.resolveSectionDoors("corpus-1");
    if(!r.ok)throw Error(JSON.stringify(r.errors));
    return r.data;
  });
  const hardware=resolved.frontHardware[0];
  expect(hardware.selection.selected?.definition.product).toMatchObject({sku:"ZM-HCSLKT155-3DBEO",version:1});
  expect(hardware.selection.selected?.components.find(c=>c.role==="plate")?.product?.sku).toBe("PZ-HCSL3D-H0-BE0");
  expect(hardware.selection.selected?.components.filter(c=>c.role==="fastener").map(c=>c.product?.sku)).toEqual(["GP3516SBO","GP3517SBO"]);
  expect(hardware.operations.filter(o=>o.kind==="cup").every(o=>o.diameter.state==="known"&&o.diameter.value===35&&o.depth.state==="known"&&o.depth.value===12)).toBe(true);
  expect(hardware.operations.filter(o=>o.templateKey.startsWith("plate-pilot"))).toHaveLength(4);
  expect(resolved.technology.scene.motions.some(m=>m.max===155)).toBe(true);
  expect(resolved.technology.scene.visual.filter(v=>v.id.includes("/fastener/shaft")).map(v=>v.size[1]).sort())
    .toEqual([16,16,16,16,17,17,17,17].sort());
  expect(resolved.productionReady).toBe(false);
  const closed=await bounds(page);
  const motion=page.getByRole("slider",{name:"Otwieranie niezależne Człon 1",exact:true});
  await motion.fill("100");
  await expect.poll(async()=>JSON.stringify(await bounds(page))).not.toBe(JSON.stringify(closed));
  await motion.fill("0");
  await expect.poll(async()=>JSON.stringify(await bounds(page))).toBe(JSON.stringify(closed));
  const saved=JSON.parse(await page.evaluate(()=>window.gptmeble.serializeProject()));
  expect(saved.layouts[0].fronts[0].hardwareSystem.definition.product).toMatchObject({sku:"ZM-HCSLKT155-3DBEO",version:1});
  await page.reload();
  await expect(page.locator(".studio-canvas > svg")).toHaveAttribute("data-view-ready","true");
  expect(JSON.parse(await page.evaluate(()=>window.gptmeble.serializeProject()))
    .layouts[0].fronts[0].hardwareSystem.definition.product).toMatchObject({sku:"ZM-HCSLKT155-3DBEO",version:1});
});
