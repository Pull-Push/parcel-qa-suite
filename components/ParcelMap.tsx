"use client";

import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import { bbox } from "@turf/bbox";
import type { FeatureCollection } from "geojson";
import type { LngLat, Parcel } from "@/lib/sources/parcelSource";
import "mapbox-gl/dist/mapbox-gl.css";

const DURHAM_CENTER: [number, number] = [-78.8986, 35.994];
const EMPTY: FeatureCollection = { type: "FeatureCollection", features: [] };

type ParcelMapProps = {
	point: LngLat | null;
	parcels: Parcel[];
};

export default function ParcelMap({ point, parcels }: ParcelMapProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const mapRef = useRef<mapboxgl.Map | null>(null);
	const markerRef = useRef<mapboxgl.Marker | null>(null);
	const [ready, setReady] = useState(false);

	// Create the map once, with an empty parcel layer ready to fill.
	useEffect(() => {
		if (!containerRef.current) return;

		const map = new mapboxgl.Map({
			container: containerRef.current,
			accessToken: process.env.NEXT_PUBLIC_MAPBOX_TOKEN,
			style: "mapbox://styles/mapbox/streets-v12",
			center: DURHAM_CENTER,
			zoom: 12,
		});

		map.on("load", () => {
			map.addSource("parcels", { type: "geojson", data: EMPTY });
			map.addLayer({
				id: "parcels-fill",
				type: "fill",
				source: "parcels",
				paint: { "fill-color": "#2563eb", "fill-opacity": 0.25 },
			});
			map.addLayer({
				id: "parcels-outline",
				type: "line",
				source: "parcels",
				paint: { "line-color": "#1d4ed8", "line-width": 2 },
			});
			setReady(true);
		});

		mapRef.current = map;
		return () => {
			map.remove();
			mapRef.current = null;
			markerRef.current = null;
			setReady(false);
		};
	}, []);

	// Redraw whenever the point or parcels change.
	useEffect(() => {
		const map = mapRef.current;
		if (!map || !ready) return;

		const data: FeatureCollection = {
			type: "FeatureCollection",
			features: parcels.map((parcel) => ({
				type: "Feature",
				geometry: parcel.geometry,
				properties: { pin: parcel.pin, owner: parcel.owner },
			})),
		};
		map.getSource<mapboxgl.GeoJSONSource>("parcels")?.setData(data);

		markerRef.current?.remove();
		markerRef.current = point
			? new mapboxgl.Marker().setLngLat([point.lng, point.lat]).addTo(map)
			: null;

		if (parcels.length > 0) {
			const [minLng, minLat, maxLng, maxLat] = bbox(data);
			map.fitBounds(
				[
					[minLng, minLat],
					[maxLng, maxLat],
				],
				{ padding: 40 },
			);
		} else if (point) {
			map.flyTo({ center: [point.lng, point.lat], zoom: 16 });
		}
	}, [ready, point, parcels]);

	return <div ref={containerRef} className="h-[600px] w-full rounded" />;
}
