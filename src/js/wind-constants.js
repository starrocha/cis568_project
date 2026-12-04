// the data documentation notes that 0 should be calm wind
// the way this got entered is typically as none, so we use it as unknown
// the rest of the directions are in the order that documentation says they are encoded
// north is encoded as 360, and we move clockwise
// so we start with NNE, NE, and so on
export const windDirections = [
    "NNE", "NE", "ENE", "E",
    "ESE", "SE", "SSE", "S",
    "SSW", "SW", "WSW", "W",
    "WNW", "NW", "NNW", "N"
]

export const tensDegrees = [
    "0°", "10°", "20°", "30°", "40°", "50°", "60°", "70°", "80°",
    "90°", "100°", "110°", "120°", "130°", "140°", "150°", "160°", "170°",
    "180°", "190°", "200°", "210°", "220°", "230°", "240°", "250°", "260°",
    "270°", "280°", "290°", "300°", "310°", "320°", "330°", "340°", "350°"
]

export const cardinalTens = [
    tensDegrees[0], tensDegrees[8], tensDegrees[16], tensDegrees[24]
]

export const cardinalNames = [
    "N", "E", "S", "W"
]

// set a name for calm wind
export const calmCategory = "Calm Wind";

// concatenate calm wind with the directions to get all the categories
export const windCategories = [calmCategory].concat(windDirections);

// set up some constants to make accessing the fields easier
export const windDirField = "Wind Dir (10s deg)";
export const windSpeedField = "Wind Spd (km/h)";