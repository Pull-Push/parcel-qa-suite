import type { LngLat, Parcel, ParcelSource, SourceName } from "./parcelSource";

export type SourceResult = {
    source: SourceName;
    parcels: Parcel[];
    durationMs: number;
    error: string | null;
}
export type LookupResponse = {
    regrid: SourceResult;
    county: SourceResult | null;
}


export async function runSource(
    source: ParcelSource,
    point: LngLat,
): Promise<SourceResult>{
    const started = performance.now();
    const elapsed = () => Math.round(performance.now() - started);

    try {
        const parcels = await source.getParcelsAtPoint(point);
        return { source: source.name, parcels, durationMs: elapsed(), error: null};
    } catch(err) {
        const message = err instanceof Error ? err.message : String(err);
        return {source: source.name, parcels:[], durationMs: elapsed(), error: message }
    }
}
