import { durhamSource } from "./durhamArcgis";
import type { ParcelSource } from "./parcelSource";
import { combiner } from "../coverage";

type County =
	| "Durham County, NC"
	| "Marion County, IN"
	| "Dallas County, TX"
	| "Wilson County, TN"
	| "Fillmore County, NE"
	| "Clark County, WI"
	| "Gurabo, PR";

const countyTable: Record<County, ParcelSource | null> = {
	"Durham County, NC": durhamSource,
	"Marion County, IN": null,
	"Dallas County, TX": null,
	"Wilson County, TN": null,
	"Fillmore County, NE": null,
	"Clark County, WI": null,
	"Gurabo, PR": null,
};

export function countySourceFor(county: string | null, stateCode: string | null): ParcelSource | null {
	if (!county || !stateCode) return null;
	const combined = combiner(county, stateCode);
	return countyTable[combined as County] ?? null;
}
