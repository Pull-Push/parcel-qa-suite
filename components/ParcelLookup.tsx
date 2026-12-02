"use client";

import { useState, type FormEvent } from "react";
import ParcelMap from "@/components/ParcelMap";
import { decideLookup, geocodeAddress, type GeocodeMatch } from "@/lib/geocode";
import type { Parcel } from "@/lib/sources/parcelSource";
import type { SourceResult } from "@/lib/sources/runSource";

type Status =
	| { kind: "idle" }
	| { kind: "geocoding" }
	| { kind: "not-found" }
	| { kind: "confirm"; match: GeocodeMatch }
	| { kind: "loading"; match: GeocodeMatch; warned: boolean }
	| {
			kind: "done";
			match: GeocodeMatch;
			warned: boolean;
			result: SourceResult;
	  }
	| { kind: "error"; message: string };

const ESTIMATED_ACCURACY = ["interpolated", "approximate"];
const NO_PARCELS: Parcel[] = [];

function errorMessage(err: unknown): string {
	return err instanceof Error ? err.message : String(err);
}

export default function ParcelLookup() {
	const [address, setAddress] = useState("");
	const [status, setStatus] = useState<Status>({ kind: "idle" });

	const busy = status.kind === "geocoding" || status.kind === "loading";
	const match = "match" in status ? status.match : null;
	const parcels = status.kind === "done" ? status.result.parcels : NO_PARCELS;

	async function runLookup(found: GeocodeMatch, warned: boolean) {
		setStatus({ kind: "loading", match: found, warned });
		try {
			const { lng, lat } = found.point;
			const response = await fetch(`/api/parcels?lng=${lng}&lat=${lat}`);
			const body = await response.json();
			if (!response.ok)
				throw new Error(body.error ?? `HTTP ${response.status}`);
			setStatus({
				kind: "done",
				match: found,
				warned,
				result: body as SourceResult,
			});
		} catch (err) {
			setStatus({ kind: "error", message: errorMessage(err) });
		}
	}

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const query = address.trim();
		if (!query) return;

		setStatus({ kind: "geocoding" });
		try {
			const found = await geocodeAddress(query);
			if (!found) {
				setStatus({ kind: "not-found" });
				return;
			}

			const decision = decideLookup(found.confidence);
			if (decision === "confirm") {
				setStatus({ kind: "confirm", match: found });
				return;
			}
			await runLookup(found, decision === "warn");
		} catch (err) {
			setStatus({ kind: "error", message: errorMessage(err) });
		}
	}

	return (
		<div className="flex flex-col gap-4">
			<form onSubmit={handleSubmit} className="flex gap-2">
				<input
					value={address}
					onChange={(e) => setAddress(e.target.value)}
					placeholder="Enter an address, e.g. 1500 W Main St, Durham, NC"
					className="flex-1 rounded border px-3 py-2"
				/>
				<button
					type="submit"
					disabled={busy}
					className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
				>
					{busy ? "Looking up…" : "Look up"}
				</button>
			</form>

			{match && (
				<div className="rounded border p-3 text-sm">
					<p>
						<span className="font-semibold">Matched address:</span>{" "}
						{match.matchedAddress}
					</p>
					<p className="text-gray-600">
						Accuracy: {match.accuracy ?? "unknown"} · Confidence:{" "}
						{match.confidence ?? "unknown"}
					</p>
					{match.accuracy &&
						ESTIMATED_ACCURACY.includes(match.accuracy) && (
							<p className="mt-1 text-amber-700">
								This point is estimated, not exact. It may fall
								on a neighboring parcel.
							</p>
						)}
				</div>
			)}

			{status.kind === "geocoding" && <p>Finding that address…</p>}
			{status.kind === "loading" && <p>Looking up parcels…</p>}
			{status.kind === "not-found" && (
				<p>No address found. Check the spelling and try again.</p>
			)}
			{status.kind === "error" && (
				<p className="text-red-700">
					Something went wrong: {status.message}
				</p>
			)}

			{status.kind === "confirm" && (
				<div className="rounded border border-amber-400 bg-amber-50 p-3 text-sm">
					<p className="text-amber-700">
						Mapbox isn't confident this is the address you
						meant. Did you mean{" "}
						<span className="font-semibold">
							{status.match.matchedAddress}
						</span>
						?
					</p>
					<button
						onClick={() => runLookup(status.match, true)}
						className="mt-2 rounded bg-amber-600 px-3 py-1 text-white"
					>
						Yes, look it up
					</button>
					<span className="ml-2 text-gray-600">
						Or edit the address above.
					</span>
				</div>
			)}

			{(status.kind === "loading" || status.kind === "done") &&
				status.warned && (
					<p className="text-amber-700">
						Mapbox corrected part of your address. Make sure the
						matched address is the one you meant.
					</p>
				)}

			{status.kind === "done" && (
				<div className="rounded border p-3 text-sm">
					{status.result.error ? (
						<p className="text-red-700">
							{status.result.source} lookup failed:{" "}
							{status.result.error}
						</p>
					) : status.result.parcels.length === 0 ? (
						<p>Durham County has no parcel at this point.</p>
					) : (
						<>
							{status.result.parcels.length > 1 && (
								<p className="mb-2 font-semibold">
									{status.result.parcels.length} parcels at
									this point (stacked, e.g. condos)
								</p>
							)}
							{status.result.parcels.map((p) => (
								<div key={p.sourceId} className="mb-2">
									<p className="font-semibold">
										{p.owner ?? "Owner unknown"}
									</p>
									<p>{p.address ?? "No address on record"}</p>
									<p className="text-gray-600">
										PIN {p.pin ?? "none"} ·{" "}
										{p.statedAcres ?? "?"} acres
									</p>
								</div>
							))}
						</>
					)}
					<p className="mt-1 text-xs text-gray-500">
						Source: {status.result.source} ·{" "}
						{status.result.durationMs} ms
					</p>
				</div>
			)}

			<ParcelMap point={match?.point ?? null} parcels={parcels} />
		</div>
	);
}
