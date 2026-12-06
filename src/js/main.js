import world from "../data/countries-50m.json";
import tracks from "../data/puffin_tracks_gannet_islands.json";
import weather from "../data/en_climate_hourly_NL_8501106_08-2015_P1H.json";
import {drawMap} from "./map.js";
import {splitTracks} from "./track-helper.js";
import {binDirection, computeCounts, binSpeed} from "./wind-helper.js";
import {drawWind} from "./wind.js";

console.log("Loading data...");
console.log("world (TopoJSON)", world);
console.log("tracks (JSON)", tracks);
console.log("weather (JSON)", weather);
console.log("Finished loading data!");

console.log("Processing track data...");
const processedTracks = splitTracks(tracks);
console.log("Finished processing track data!");

console.log("Processing weather data...");
// const groupDirections = binDirection(weather);
const [windSpeeds, windBins] = binSpeed(weather);
const [windCounts, calmCount] = computeCounts(windSpeeds);
const numMeasurements = weather.length;
console.log("Finished processing weather data!");

drawMap(processedTracks, windCounts, windBins, calmCount, numMeasurements);
drawWind(windCounts, windBins, calmCount, numMeasurements);