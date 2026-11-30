"use client"

import { useEffect, useRef } from "react"
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css"

const DURHAM_CENTER: [number, number] = [-78.8986, 35.994];

export default function ParcelMap(){
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() =>{
        if(!containerRef.current) return

        const map = new mapboxgl.Map({
            container: containerRef.current,
            accessToken: process.env.NEXT_PUBLIC_MAPBOX_TOKEN,
            style: "mapbox://styles/mapbox/streets-v12",
            center: DURHAM_CENTER,
            zoom:12,
        });
        return () => map.remove();
    }, []);

    return <div ref={containerRef} className="h-[600px] w-full" />
}