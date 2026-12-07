import { test, expect } from "vitest";
import {checkCoverage} from "./coverage";


test("Marion County address passes", () => {
	expect(checkCoverage("Marion County", "IN")).toBe("Covered");
});

test("Dallas County address passes", () => {
	expect(checkCoverage("Dallas County", "TX")).toBe("Covered");
});

test("Clark County address passes", () => {
	expect(checkCoverage("Clark County", "WI")).toBe("Covered");
});

test("Durham County address passes", () => {
	expect(checkCoverage("Durham County", "NC")).toBe("Covered");
});

test("Fillmore County address passes", () => {
	expect(checkCoverage("Fillmore County", "NE")).toBe("Covered");
});

test("Guarbo, PR address passes", () => {
	expect(checkCoverage("Gurabo", "PR")).toBe("Covered");
});

test("Wilson County, TN address passes", () =>{
    expect(checkCoverage("Wilson County", "TN")).toBe("Covered")
});

test("Wilson County, NC address fails", () =>{
    expect(checkCoverage("Wilson County", "NC")).toBe("Not Covered")
});

test("Bergen County, NJ address fails", () =>{
    expect(checkCoverage("Bergen County", "NJ")).toBe("Not Covered")
})

test("Missing county returns Unknown", () =>{
    expect(checkCoverage(null, "NC")).toBe("Unknown")
})