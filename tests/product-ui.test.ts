import { afterEach, describe, expect, it, vi } from "vitest";
import { Box3, Vector3 } from "three";
import { fitViewDistance } from "../src/render/fit";
import { validationMessage } from "../src/ui/i18n/validation";
import { createApi } from "../src/api";
import { studioProject } from "../src/interaction/carcass";
import { generateParts } from "../src/engine";
import {
  actionsFor,
  contextActions,
  makeContextAddition,
} from "../src/ui/studio/context-registry";
import {
  localeDefinitions,
  resources,
  translate,
  resolveLocale,
  setLocale,
  formatNumber,
  formatLength,
  parseDimension,
  pluralKey,
} from "../src/ui/i18n/index";
import { studioPl } from "../src/ui/studio/labels";
import { technicalText } from "../src/ui/i18n/technology";

afterEach(() => setLocale("pl"));
describe("Product UI presentation registry", () => {
  it("only advertises existing operations, with unique IDs, graphics and translated labels", () => {
    expect(new Set(contextActions.map((a) => a.id)).size).toBe(
      contextActions.length,
    );
    for (const kind of [
      "project",
      "cabinet",
      "space",
      "shelf",
      "partition",
      "front",
      "part",
      "drawer",
    ] as const) {
      expect(actionsFor(kind).length).toBeLessThanOrEqual(6);
      for (const a of actionsFor(kind)) {
        expect(resources.pl[a.titleKey]).toBeTruthy();
        expect(resources.en[a.titleKey]).toBeTruthy();
        expect(a.graphic).toBeTruthy();
      }
    }
    expect(contextActions.map((a) => a.id)).toContain("drawer");
    expect(contextActions.map((a) => a.id).join(" ")).not.toMatch(
      /rail|ai|light/,
    );
  });
  it.each(["shelf", "partition", "door", "drawer"] as const)(
    "%s click/drop uses one existing command and preserves IDs after undo",
    (kind) => {
      const api = createApi(studioProject()),
        before = api.serializeProject();
      const candidate = makeContextAddition(
        api.getSnapshot().project,
        "corpus-1",
        "root",
        kind,
      );
      const preview = api.preview(candidate.command);
      expect(preview.ok).toBe(true);
      expect(api.serializeProject()).toBe(before);
      expect(api.execute(candidate.command, { expectedRevision: 0 }).ok).toBe(
        true,
      );
      const ids = generateParts(api.getSnapshot().project).map((p) => p.id);
      expect(api.getSnapshot().revision).toBe(1);
      api.execute({ op: "undo", payload: {} });
      expect(api.serializeProject()).toBe(before);
      api.execute({ op: "redo", payload: {} });
      expect(generateParts(api.getSnapshot().project).map((p) => p.id)).toEqual(
        ids,
      );
      expect(api.execute(candidate.command, { expectedRevision: 0 }).ok).toBe(
        false,
      );
    },
  );
});
describe("PL/EN presentation without contract changes", () => {
  it("falls back to Polish for an absent locale entry and preserves raw public errors", () => {
    const writable = resources.en as Record<string, string | undefined>;
    const original = writable["context.shelf"];
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    delete writable["context.shelf"];
    try {
      expect(translate("context.shelf", {}, "en")).toBe("Półka");
    } finally {
      expect(translate("constructor" as never, {}, "en")).toBe("constructor");
      writable["context.shelf"] = original;
      warning.mockRestore();
    }
    const raw = {
      code: "too_big",
      path: "objects.0.params.width",
      message: "Original diagnostic",
    };
    setLocale("en");
    expect(validationMessage(raw)).toBe("Width: the value is too large.");
    expect(raw.message).toBe("Original diagnostic");
  });
  it("keeps key and placeholder parity", () => {
    expect(localeDefinitions.map((d) => d.id).sort()).toEqual(
      Object.keys(resources).sort(),
    );
    for (const definition of localeDefinitions) {
      for (const [source, target] of definition.technology.patterns)
        expect(target.match(/\{p\d+\}/g)?.sort() ?? []).toEqual(
          source.match(/\{p\d+\}/g)?.sort() ?? [],
        );
    }
    for (const definition of localeDefinitions) {
      const messages = resources[definition.id];
      expect(Object.keys(messages).sort()).toEqual(
        Object.keys(resources.pl).sort(),
      );
      for (const key of Object.keys(
        resources.pl,
      ) as (keyof typeof resources.pl)[]) {
        expect(messages[key].match(/\{\w+\}/g)?.sort() ?? []).toEqual(
          resources.pl[key].match(/\{\w+\}/g)?.sort() ?? [],
        );
      }
    }
  });
  it("resolves browser preference, persisted preference and Polish fallback", () => {
    expect(resolveLocale(null, "en-US")).toBe("en");
    expect(resolveLocale("pl", "en-GB")).toBe("pl");
    expect(resolveLocale(null, "de-DE")).toBe("pl");
    expect(resolveLocale("constructor", "xx")).toBe("pl");
    expect(resolveLocale("__proto__", "en-US")).toBe("en");
    expect(translate("context.shelf", {}, "en")).toBe("Shelf");
  });
  it("uses Intl for values and plural categories, accepts decimal separators but not code", () => {
    expect(formatNumber(18.5, "pl")).toBe("18,5");
    expect(formatNumber(18.5, "en")).toBe("18.5");
    expect(formatLength(18.5, "pl")).toMatch(/18,5\smm/);
    expect(formatLength(18.5, "en")).toMatch(/18.5\smm/);
    expect(parseDimension("18,5")).toBe(18.5);
    expect(parseDimension("18.5")).toBe(18.5);
    expect(parseDimension("1+2")).toBeNaN();
    expect(pluralKey(1, "pl")).toBe("one");
    expect(pluralKey(2, "pl")).toBe("few");
    expect(pluralKey(5, "pl")).toBe("many");
    expect(pluralKey(2, "en")).toBe("other");
  });
  it("updates existing labels and technical messages without changing a project or history", () => {
    const api = createApi(studioProject()),
      before = api.getSnapshot();
    setLocale("pl");
    expect(studioPl.width).toBe("Szerokość");
    setLocale("en");
    expect(studioPl.width).toBe("Width");
    expect(technicalText("constructor")).toBe("constructor");
    expect(technicalText("Niezgodna grubość płyty.")).toBe(
      "Incompatible board thickness.",
    );
    expect(
      technicalText("Tryb generic: brak fizycznego łącznika i wierceń."),
    ).toBe("Mode generic: no physical fastener or drilling.");
    expect(api.getSnapshot()).toBe(before);
  });
});

describe("adaptive live preview framing", () => {
  it.each([0.3, 1, 2.4])(
    "keeps all box corners inside the perspective view at aspect %s",
    (aspect) => {
      const bounds = new Box3(
        new Vector3(-0.4, 0, -0.275),
        new Vector3(0.4, 1.8, 0.275),
      );
      const centre = bounds.getCenter(new Vector3()),
        direction = new Vector3(1.3, 0.8, 1.8).normalize();
      const right = new Vector3()
        .crossVectors(new Vector3(0, 1, 0), direction)
        .normalize();
      const up = new Vector3().crossVectors(direction, right).normalize(),
        tangent = Math.tan((38 * Math.PI) / 360);
      const distance = fitViewDistance(
        bounds,
        direction,
        new Vector3(0, 1, 0),
        (38 * Math.PI) / 180,
        aspect,
      );
      for (const x of [bounds.min.x, bounds.max.x])
        for (const y of [bounds.min.y, bounds.max.y])
          for (const z of [bounds.min.z, bounds.max.z]) {
            const corner = new Vector3(x, y, z).sub(centre),
              depth = distance - corner.dot(direction);
            expect(Math.abs(corner.dot(right)) / depth).toBeLessThan(
              tangent * aspect,
            );
            expect(Math.abs(corner.dot(up)) / depth).toBeLessThan(tangent);
          }
    },
  );
});
