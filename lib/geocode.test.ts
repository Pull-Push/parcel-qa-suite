import { test, expect } from "vitest";
import { toGeocodeMatch } from "./geocode";

test("Durham address from Mapbox", () => {
	const response = {
		features: [
			{
				geometry: { coordinates: [-78.915892, 36.006919] },
				properties: {
					context: {
						district: { name: "Durham County" },
						region: { region_code: "NC" },
						country: { country_code: "US" },
					},
				},
			},
		],
	};
	const match = toGeocodeMatch(response);
	expect(match?.county).toBe("Durham County");
    expect(match?.stateCode).toBe("NC")
});

test("Guarbo address from Mapbox", () => {
	const response = {
		features: [
            {
                geometry: {coordinates: [-65.97871, 18.25809]},
                properties:{
                    context:{
                        place: {name: "Gurabo"},
                        country: {country_code: 'PR'},

                    }
                }
            }
        ]
	};
	const match = toGeocodeMatch(response);
	expect(match?.county).toBe("Gurabo");
    expect(match?.stateCode).toBe("PR")
});
