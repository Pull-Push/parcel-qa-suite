import type { NextRequest } from "next/server";
import { regridSource } from "@/lib/sources/regridApi";
import { runSource, LookupResponse } from "@/lib/sources/runSource";
import { countySourceFor } from "@/lib/sources/countySources";

function parseCoordinates(
	value: string | null,
	min: number,
	max: number,
): number | null {
	if (value === null || value.trim() === "") return null;
	const n = Number(value);
	return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

export async function GET(request: NextRequest) {
	const params = request.nextUrl.searchParams;
	const countyName = params.get("county");
	const stateCode = params.get("state");
	const lng = parseCoordinates(params.get("lng"), -180, 180);
	const lat = parseCoordinates(params.get("lat"), -90, 90);

	if (lng === null || lat === null) {
		return Response.json(
			{
				error: "lng (-180 to 180) and lat (-90 to 90) are both required numbers",
			},
			{ status: 400 },
		);
	}

	const countySource = countySourceFor(countyName, stateCode);

	const [regrid, county] = await Promise.all([
		runSource(regridSource, { lng, lat }),
		countySource
			? runSource(countySource, { lng, lat })
			: Promise.resolve(null),
	]);
	const lookups: LookupResponse = {
		regrid,
		county,
	};
	return Response.json(lookups);
}
