import {LeafletMap, TileLayer, Polyline, LayersControl, Marker} from "leaflet/src/";
import "leaflet/dist/leaflet.css";
import {extractCoordinates} from "./track-helper.js";
import {scaleOrdinal, schemeObservable10, schemeTableau10} from "d3";
import {drawWind, WindControl} from "./wind.js";
import {cartwrightA, gannetIslands} from "./markers.js";

export const drawMap = (
    track_data,
    map_id = "map"
) => {
    console.log("Drawing map with Leaflet...");

    // maintain a list of active layers
    const currentLayers = new Array();

    // maintain a list of track layers for selection
    const trackLayers = new Object();

    // set up the basemap
    console.log("Adding basemap...");
    const basemapTiles = new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        minZoom: 5,
        maxZoom: 20,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    });

    currentLayers.push(basemapTiles);

    // set up polyline for each track group
    console.log("Adding polylines...");

    // start by calling coordinate helper
    const coordinates = extractCoordinates(track_data);
    const tags = Object.keys(track_data);

    // set up a scale for the color of each track
    const colorScale = scaleOrdinal(tags, schemeTableau10)

    // iterate through list of coordinates and add a polyline for each
    tags.forEach(tag => {
        const line = coordinates[tag];

        const polyline = new Polyline(line, {
            color: colorScale(tag)
        });

        currentLayers.push(polyline);
        trackLayers[`Track ${tag}`] = polyline;
    });

    // set up the map
    console.log("Rendering map...");

    // create the map, including each layer and centered on our target location
    const map = new LeafletMap(map_id, {
            layers: currentLayers
        }
    )
        .setView(
            [gannetIslands.latitude, gannetIslands.longitude],
            9
        );

    // add a layer control to select/deselect individual tracks
    const layerControl = new LayersControl(null, trackLayers).addTo(map);

    // set up markers
    console.log("Adding additional markers...");

    const gannetMarker = new Marker([gannetIslands.latitude, gannetIslands.longitude], {
        title: "Gannet Islands Ecological Reserve, Newfoundland and Labrador, Canada"
    })
        .bindPopup("Gannet Islands Ecological Reserve<br/>Newfoundland and Labrador, Canada")
        .addTo(map);

    const cartwrightMarker = new Marker([cartwrightA.latitude, cartwrightA.longitude], {
        title: "Cartwright A Weather Station, Newfoundland and Labrador, Canada"
    })
        .bindPopup("Cartwright A Weather Station<br/>Newfoundland and Labrador, Canada")
        .addTo(map);

    const wind = new WindControl({position: "bottomleft"}).addTo(map);
    drawWind();

    console.log("Finished drawing map!");
}