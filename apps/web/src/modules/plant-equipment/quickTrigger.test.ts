import { describe, expect, it } from "vitest";
import { plantEquipmentModule } from "./index";

function firstEntry(
  res: Awaited<ReturnType<NonNullable<typeof plantEquipmentModule.resolveCommand>>>,
) {
  return Array.isArray(res) ? res[0] : res;
}

describe("MOD-09 Ctrl+K quick trigger (NA-01 bare 5-digit bearings)", () => {
  it("resolves bare 5-digit spherical/tapered bearing codes directly without keyword prefix", async () => {
    const resolve = plantEquipmentModule.resolveCommand;
    expect(resolve).toBeDefined();

    const sph = firstEntry((await resolve?.("23224 CC/W33", "en")) ?? null);
    expect(sph).not.toBeNull();
    expect(sph?.moduleId).toBe("plant-equipment");
    expect(sph?.title.en).toContain("23224");

    const tapered = firstEntry((await resolve?.("32010 X", "en")) ?? null);
    expect(tapered).not.toBeNull();
    expect(tapered?.moduleId).toBe("plant-equipment");
    expect(tapered?.title.en).toContain("32010");
  });

  it("rejects RAL colors, UNS Nickel alloys, and foreign ISO standards without hijacking", async () => {
    const resolve = plantEquipmentModule.resolveCommand;
    expect(await resolve?.("RAL 6011", "en")).toBeNull();
    expect(await resolve?.("N06625", "en")).toBeNull();
    expect(await resolve?.("ISO 12944", "en")).toBeNull();
    expect(await resolve?.("25 bar to psi", "en")).toBeNull();
    expect(await resolve?.("316L", "en")).toBeNull();
  });
});
