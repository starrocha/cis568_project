import { drawWorldMap } from "./map-world.js";
import * as d3 from "d3";
import world from "../data/countries-50m.json";
import tracks from "../data/puffin_tracks_gannet_islands.json";

console.log("Loading data...");
console.log("world (TopoJSON)", world);
console.log("tracks (JSON)", tracks);
console.log("Finished loading data!");

drawWorldMap(tracks, world);
