import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apply_card_mod, ModdedElement } from "../src/helpers/apply_card_mod";
import { patch_object } from "../src/helpers/patch_function";
import { refresh_theme_index } from "../src/helpers/theme_index";

// A theme set with no card-mod-* key, so the fast path skips unconfigured elements.
function setThemes(themes: Record<string, any> | undefined) {
  document.querySelector("home-assistant")?.remove();
  if (themes !== undefined) {
    const el: any = document.createElement("home-assistant");
    el.hass = { themes: { themes } };
    document.body.appendChild(el);
  }
  refresh_theme_index();
}

function stub() {
  const el: any = document.createElement("div");
  el.origSetConfig = vi.fn();
  el.setConfig = (config: any) => el.origSetConfig(config);
  el.updated = () => {};
  el.updateComplete = Promise.resolve(true);
  patch_object(el, ModdedElement);
  return el;
}

describe("ModdedElement on an element the fast path skipped", () => {
  const rejections: unknown[] = [];
  const onRejection = (reason: unknown) => rejections.push(reason);

  beforeEach(() => {
    rejections.length = 0;
    process.on("unhandledRejection", onRejection);
    setThemes({ plain: { "primary-color": "red" } });
  });
  afterEach(() => {
    process.off("unhandledRejection", onRejection);
    setThemes(undefined);
  });

  it("updated() and setConfig() tolerate an undefined _cardMod", async () => {
    const el = stub();
    expect(el._cardMod).toBeUndefined();

    el.updated(new Map());
    el.setConfig({ type: "x" });
    await new Promise((resolve) => setTimeout(resolve, 10));

    expect(rejections).toEqual([]);
    expect(el.origSetConfig).toHaveBeenCalledTimes(1);
  });

  it("the fast path leaves _cardMod initialised", async () => {
    const el = stub();
    const cm = await apply_card_mod(el, "row", undefined);

    expect(cm).toBeUndefined();
    expect(el._cardMod).toEqual([]);
  });
});
