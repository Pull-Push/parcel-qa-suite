"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import { bbox } from "@turf/bbox";
import type { FeatureCollection } from "geojson";
import type { SourceResult } from "@/lib/sources/runSource";
import "mapbox-gl/dist/mapbox-gl.css";

const DURHAM_CENTER: [number, number] = [-78.8986, 35.994];
const DUKE_POINT = { lng: -78.916, lat: 36.007 };

export default function ParcelMap() {
	const containerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!containerRef.current) return;

		const map = new mapboxgl.Map({
			container: containerRef.current,
			accessToken: process.env.NEXT_PUBLIC_MAPBOX_TOKEN,
			style: "mapbox://styles/mapbox/streets-v12",
			center: DURHAM_CENTER,
			zoom: 12,
		});
		const controller = new AbortController();

		map.on("load", async () => {
			try {
				const url = `/api/parcels?lng=${DUKE_POINT.lng}&lat=${DUKE_POINT.lat}`;
				const response = await fetch(url, {
					signal: controller.signal,
				});
				const result: SourceResult = await response.json();

				if (result.error) {
					console.error(
						`${result.source} lookup failed: ${result.error}`,
					);
					return;
				}

				const parcels: FeatureCollection = {
					type: "FeatureCollection",
					features: result.parcels.map((parcel) => ({
						type: "Feature",
						geometry: parcel.geometry,
						properties: { pin: parcel.pin, owner: parcel.owner },
					})),
				};

				map.addSource("parcels", { type: "geojson", data: parcels });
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

				if (parcels.features.length > 0) {
					const [minLng, minLat, maxLng, maxLat] = bbox(parcels);
					map.fitBounds(
						[
							[minLng, minLat],
							[maxLng, maxLat],
						],
						{ padding: 40 },
					);
				}
			} catch (err) {
				if (controller.signal.aborted) return;
				console.error("Parcel lookup failed:", err);
			}
		});

		return () => {
			controller.abort();
			map.remove();
		};
	}, []);

	return <div ref={containerRef} className="h-[600px] w-full" />;
}
