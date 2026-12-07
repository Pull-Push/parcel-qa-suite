import type { LngLat } from "./sources/parcelSource";

const GEOCODE_URL = "https://api.mapbox.com/search/geocode/v6/forward";

export type Confidence = "exact" | "high" | "medium" | "low";

export type LookupDecision = "run" | "warn" | "confirm";

export type GeocodeMatch = {
	point: LngLat;
	matchedAddress: string;
	accuracy: string | null;
	confidence: Confidence | null;
	county: string | null;
	stateCode: string| null;
};

type GeocodeResponse = {
	features?: Array<{
		geometry: { coordinates: [number, number] };
		properties: {
			context?:{
				district?:{name?: string},
				region?:{region_code?: string, region_code_full?: string},
				place?:{name?: string},
				country?:{country_code?: string}
			};
			full_address?: string;
			coordinates?: { accuracy?: string };
			match_code?: { confidence?: Confidence };
		};
	}>;
};

export function decideLookup(confidence: Confidence | null): LookupDecision {
	if (confidence === "exact" || confidence === "high") return "run";
	if (confidence === "medium") return "warn";
	return "confirm";
}

export function toGeocodeMatch(body: unknown): GeocodeMatch | null {
	const feature = (body as GeocodeResponse).features?.[0];
	if (!feature) return null;

	const [lng, lat] = feature.geometry.coordinates;
	const props = feature.properties;
	
	const isPuertoRico:boolean = props.context?.country?.country_code === "PR"
	
	return {
		point: { lng, lat },
		matchedAddress: props.full_address ?? "unknown address",
		accuracy: props.coordinates?.accuracy ?? null,
		confidence: props.match_code?.confidence ?? null,
		county: isPuertoRico? props.context?.place?.name ?? null :props.context?.district?.name ?? null,
		stateCode: isPuertoRico? 'PR' :props.context?.region?.region_code ?? null,
	};
}

export async function geocodeAddress(
	address: string,
	signal?: AbortSignal,
): Promise<GeocodeMatch | null> {
	const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
	if (!token) throw new Error("NEXT_PUBLIC_MAPBOX_TOKEN is not set");

	const params = new URLSearchParams({
		q: address,
		country: "us",
		types: "address",
		limit: "1",
		autocomplete: "false",
		access_token: token,
	});
	const response = await fetch(`${GEOCODE_URL}?${params}`, { signal });
	if (!response.ok) {
		throw new Error(`Geocoding failed: HTTP ${response.status}`);
	}
	return toGeocodeMatch(await response.json());
}
