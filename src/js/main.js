import world from "../data/countries-50m.json";
import tracks from "../data/puffin_tracks_gannet_islands.json";
import {drawMap} from "./map.js";
import {splitTracks} from "./track-helper.js";

console.log("Loading data...");
console.log("world (TopoJSON)", world);
console.log("tracks (JSON)", tracks);
console.log("Finished loading data!");

console.log("Processing track data...");
const processedTracks = splitTracks(tracks);
console.log("Finished processing track data!");

drawMap(processedTracks);