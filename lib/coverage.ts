// TRIAL API COUNTIES
// Marion County, Indiana
// 202 Alabama St Indianapolis IN 46204
// - WORKS - https://api.mapbox.com/search/geocode/v6/forward?q=202%20Alabama%20St%20Indianapolis%20IN%2046204&country=us&types=address&limit=1&access_token={MAPBOX_PUBLIC_TOKEN}

// Dallas County, Texas
// 111 W Commerce St, Dallas, TX 75208
// - WORKS - https://api.mapbox.com/search/geocode/v6/forward?q=111%20W%20Commerce%20St,%20Dallas,%20TX%2075208&country=us&types=address&limit=1&access_token={MAPBOX_PUBLIC_TOKEN}

// Wilson County, Tennessee
// 90 Porterfield Hill Rd, Watertown, TN 37184
// - WORKS - https://api.mapbox.com/search/geocode/v6/forward?q=90%20Porterfield%20Hill%20Rd,%20Watertown,%20TN%2037184&country=us&types=address&limit=1&access_token={MAPBOX_PUBLIC_TOKEN}

// Durham County, North Carolina
// 8509 Stagville Rd, Bahama, NC 27503
// - WORKS - https://api.mapbox.com/search/geocode/v6/forward?q=8509%20Stagville%20Rd,%20Bahama,%20NC%2027503&country=us&types=address&limit=1&access_token={MAPBOX_PUBLIC_TOKEN}

// Fillmore County, Nebraska
// 1005 Rd K, Geneva, NE 68361
// - WORKS - https://api.mapbox.com/search/geocode/v6/forward?q=1005%20Rd%20K,%20Geneva,%20NE%2068361&country=us&types=address&limit=1&access_token={MAPBOX_PUBLIC_TOKEN}

// Clark County, Wisconsin
// W8011 Middle Rd, Neillsville, WI 54456
// - WORKS - https://api.mapbox.com/search/geocode/v6/forward?q=W8011%20Middle%20Rd,%20Neillsville,%20WI%2054456&country=us&types=address&limit=1&access_token={MAPBOX_PUBLIC_TOKEN}

// Gurabo Municipio, Puerto Rico
// 19 Calle E, Gurabo, 00778, Puerto Rico
// - WORKS - https://api.mapbox.com/search/geocode/v6/forward?q=19%20Calle%20E,%20Gurabo,%2000778,%20Puerto%20Rico&country=us&types=address&limit=1&access_token={MAPBOX_PUBLIC_TOKEN}

export const allowedLocations = [
	"Marion County, IN",
	"Dallas County, TX",
	"Wilson County, TN",
	"Durham County, NC",
	"Fillmore County, NE",
	"Clark County, WI",
    "Gurabo, PR"
];

type isCovered = "Covered" | "Not Covered" | "Unknown";

export function combiner(county:string, stateCode:string):string{
    const combined = ((county.trim()).concat(", ", stateCode.trim()))
    return combined
}


export function checkCoverage(
	county: string | null,
	stateCode: string | null,
): isCovered {
    if(!county || !stateCode) return "Unknown"
    const combined = combiner(county, stateCode)
    if(!allowedLocations.includes(combined)) return "Not Covered"
    return "Covered"
}
