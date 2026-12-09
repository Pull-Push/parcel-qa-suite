import type { SourceResult } from "@/lib/sources/runSource"

type ParcelListProps = {
    result: SourceResult
    name: string
    primary: boolean
}

export default function ParcelList({result, name, primary}:ParcelListProps){
    return(
        <div className={`rounded border p-3 text-sm ${primary ? 'border-2 border-blue-500 ': 'border-1 border-grey-200'}`}>
            <h2 className={`${primary ? 'text-xl font-bold' : 'text-sm font-light'}`}>{primary ? 'Primary Source': 'Secondary Source'} - {name}</h2>
        {result.error ? (
						<p className="text-red-700">
							Error searching {name}'s records:{" "}
							{result.error}
						</p>
					) : result.parcels.length === 0 ? (
						<p>No parcels found in {name}'s records.</p>
					) : (
						<>
							{result.parcels.length > 1 && (
								<p className="mb-2 font-semibold">
									{result.parcels.length} parcels at
									this point (stacked, e.g. condos)
								</p>
							)}
							{result.parcels.map((p) => (
								<div key={p.sourceId} className="mb-2">
									<p className="font-semibold">
										{p.owner ?? "Owner unknown"}
									</p>
									<p>{p.address ?? "No address on record"}</p>
									<p className="text-gray-600">
										Parcel # {p.pin ?? "none"} ·{" "}
										{p.statedAcres ?? "?"} acres
									</p>
								</div>
							))}
						</>
					)}
					<p className="mt-1 text-xs text-gray-500">
						Responded in {result.durationMs} ms
					</p>
                    </div>
    )
}