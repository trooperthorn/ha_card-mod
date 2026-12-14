import { afterEach, describe, expect, it } from "vitest";
import { merge_deep } from "../src/helpers/dict_functions";
import { yaml2json } from "../src/helpers/yaml2json";

describe("merge_deep", () => {
  afterEach(() => {
    delete (Object.prototype as any).cm_polluted;
  });

  it("merges nested mappings and prepends new string values", () => {
    const target = { a: { b: "1" }, c: "old" };
    merge_deep(target, { a: { d: "2" }, c: "new", e: "3" });
    expect(target).toEqual({ a: { b: "1", d: "2" }, c: "newold", e: "3" });
  });

  it("does not write a __proto__ mapping onto Object.prototype", () => {
    merge_deep({}, yaml2json("k", "__proto__:\n  cm_polluted: x"));
    expect(({} as any).cm_polluted).toBeUndefined();
  });

  it("does not follow constructor.prototype", () => {
    merge_deep(
      {},
      yaml2json("k", "constructor:\n  prototype:\n    cm_polluted: x"),
    );
    expect(({} as any).cm_polluted).toBeUndefined();
  });
});
