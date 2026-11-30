import type { Feature, FeatureCollection, MultiPolygon, Polygon } from "geojson";
import type { LngLat, Parcel, ParcelSource } from "./parcelSource";

const QUERY_URL =   "https://services2.arcgis.com/G5vR3cOjh6g2Ed8E/ArcGIS/rest/services/Parcels_NEW/FeatureServer/0/query";

type DurhamFeature = Feature<Polygon | MultiPolygon>

function textOrNull(value: unknown): string | null {
    if(typeof value !== "string") return null;
    const trimmed = value.trim();
    return trimmed === "" ? null : trimmed;
}

function numberOrNull(value: unknown): number | null{
    return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function toParcel(feature: DurhamFeature): Parcel{
    const props = feature.properties ?? {};
    return {
        source: 'durham',
        sourceId: String(props.REID ?? feature.id),
        pin: textOrNull(props.PIN),
        address: textOrNull(props.LOCATION_ADDR),
        owner: textOrNull(props.PROPERTY_OWNER),
        statedAcres: numberOrNull(props.ACREAGE),
        geometry: feature.geometry,
        raw:props,
    };
}

export const  durhamSource: ParcelSource = {
    name: "durham",

    async getParcelsAtPoint(point: LngLat): Promise<Parcel[]> {
        const params = new URLSearchParams({
            geometry: `${point.lng},${point.lat}`,
            geometryType:'esriGeometryPoint',
            inSR: "4326",
            spatialRef: 'esriSpatialRelInterescts',
            outFields: "*",
            outSR: "4326",
            f: "geojson"
        });

        const response = await fetch(`${QUERY_URL}?${params}`);
        if(!response.ok){
            throw new Error(`Durham request failed: HTTP ${response.status}`)
        }

        const body = await response.json();
        if(body.error){
            throw new Error(`Durham returned an error: ${body.error.message}`);
        }

        const collection = body as FeatureCollection<Polygon | MultiPolygon>;
        return collection.features.map(toParcel)
    }
}