import { durhamSource } from "./durhamArcgis";
import { countySourceFor } from "./countySources";
import { test, expect } from "vitest";

test("Durham County, NC should return durhamSource", () => {
    expect(countySourceFor("Durham County", "NC")).toBe(durhamSource);
});

test("Bergen County, NJ should return null", () => {
    expect(countySourceFor("Bergen County", "NJ")).toBe(null);
});