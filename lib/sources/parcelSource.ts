import type { MultiPolygon, Polygon } from "geojson";


export type SourceName = 'durham' | 'regrid';

export type LngLat = {lng : number; lat: number};

export type Parcel = {
    source: SourceName;
    sourceId: string;
    pin: string | null;
    address: string | null;
    owner: string | null;
    statedAcres: number | null;
    geometry: Polygon | MultiPolygon;
    raw: Record<string, unknown>
}

export interface ParcelSource {
    name: SourceName;
    getParcelsAtPoint(point: LngLat):Promise<Parcel[]>;
}
