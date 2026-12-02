import type {
	Feature,
	FeatureCollection,
	MultiPolygon,
	Polygon,
} from "geojson";
import { revalidateTag } from "next/cache";
import { numberOrNull, textOrNull } from "./normalize";
import type { LngLat, Parcel, ParcelSource } from "./parcelSource";

const POINT_URL = "https://app.regrid.com/api/v2/parcels/point";

export const REGRID_LIMIT = 5;

type RegridProperties = {
	headline?: string;
	path?: string;
	ll_uuid?: string;
	fields?: Record<string, unknown>;
};

type RegridFeature = Feature<Polygon | MultiPolygon, RegridProperties>;

export function toParcel(feature: RegridFeature): Parcel {
	const props = feature.properties ?? {};
	const fields = props.fields ?? {};
	return {
		source: "regrid",
		sourceId: String(props.ll_uuid ?? fields.ll_uuid ?? feature.id),
		pin: textOrNull(fields.parcelnumb),
		address: textOrNull(fields.address),
		owner: textOrNull(fields.owner),
		statedAcres: numberOrNull(fields.gisacre),
		geometry: feature.geometry,
		raw: fields,
	};
}

export const regridSource: ParcelSource = {
	name: "regrid",

	async getParcelsAtPoint(point: LngLat): Promise<Parcel[]> {
		if (process.env.REGRID_ENABLED !== "true") {
			throw new Error(
				"Regrid lookups are turned off. Set REGRID_ENABLED = 'true' ",
			);
		}
		const token = process.env.REGRID_API_TOKEN;
		if (!token) throw new Error("REGRID_API_TOKEN is not set");

		const lat = point.lat.toFixed(6);
		const lon = point.lng.toFixed(6);
		const cacheTag = `regrid:${lat},${lon}`;

		const params = new URLSearchParams({
			lat,
			lon,
			limit: String(REGRID_LIMIT),
			return_matched_buildings: "false",
			return_matched_addresses: "false",
			return_enhanced_ownership: "false",
			return_zoning: "false",
			token,
		});

		const response = await fetch(`${POINT_URL}?${params}`, {
			cache: "force-cache",
			next: { tags: [cacheTag] },
		});
		const body = await response.json().catch(() => null);

		if (!response.ok || !body || body.status === "error") {
			if (response.ok) revalidateTag(cacheTag, { expire: 0 });
			throw new Error(
				`Regrid request failed: ${body?.message ?? `HTTP ${response.status}`}`,
			);
		}

		const collection = body.parcels as
			| FeatureCollection<Polygon | MultiPolygon>
			| undefined;
		if (!collection)
			throw new Error("Regrid response has no parcels collection");
		return collection.features.map((feature) =>
			toParcel(feature as RegridFeature),
		);
	},
};
