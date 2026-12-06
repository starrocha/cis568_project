import {LeafletMap, TileLayer, Polyline, LayersControl, Marker, LayerGroup, AttributionControl} from "leaflet/src/";
import "leaflet/dist/leaflet.css";
import {extractCoordinates} from "./track-helper.js";
import {scaleOrdinal, schemeTableau10} from "d3";
import {drawWind, WindControl} from "./wind.js";
import {cartwrightA, gannetIslands, defaultZoom} from "./map-constants.js";
import {ResetControl} from "./map-helper.js";

export const drawMap = (
    tracks,
    weather,
    binNames,
    calmCount,
    numMeasurements,
    addWindControl = false,
    divName = "map"
) => {
    console.log("Drawing map with Leaflet...");

    // maintain a list of active layers
    const currentLayers = new Array();

    // maintain a list of track layers for selection
    const overlayLayers = new Object();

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
    const coordinates = extractCoordinates(tracks);
    const tags = Object.keys(tracks);

    // set up a scale for the color of each track
    const colorScale = scaleOrdinal(tags, schemeTableau10)

    // iterate through list of coordinates and add a polyline for each
    tags.forEach(tag => {
        const line = coordinates[tag];

        const polyline = new Polyline(line, {
            color: colorScale(tag),
            title: `Tag ${tag}`,
            weight: 3
        })
            .bindTooltip(`Tag ${tag}`);

        // set up tooltip open and close events
        polyline.on("pointerover pointermove click", (e) => {
            polyline.openTooltip(e.latlng);
        });

        polyline.on("pointerout", (e) => {
            polyline.closeTooltip(e.latlng);
        })

        currentLayers.push(polyline);
        overlayLayers[`Tag ${tag}`] = polyline;
    });

    // set up markers
    console.log("Adding additional markers...");

    const gannetMarker = new Marker([gannetIslands.latitude, gannetIslands.longitude], {
        title: "Gannet Islands Ecological Reserve, Newfoundland and Labrador, Canada"
    })
        .bindPopup("Gannet Islands Ecological Reserve<br/>Newfoundland and Labrador, Canada")

    const cartwrightMarker = new Marker([cartwrightA.latitude, cartwrightA.longitude], {
        title: "Cartwright A Weather Station, Newfoundland and Labrador, Canada"
    })
        .bindPopup("Cartwright A Weather Station<br/>Newfoundland and Labrador, Canada");

    const markers = new LayerGroup([gannetMarker, cartwrightMarker]);

    currentLayers.push(markers);
    overlayLayers[`Markers`] = markers;

    // set up the map
    console.log("Rendering map...");

    // create the map, including each layer and centered on our target location
    const map = new LeafletMap(divName, {
            layers: currentLayers,
            attributionControl: false
        }
    );

    map.setView(
        [gannetIslands.latitude, gannetIslands.longitude],
        defaultZoom
    );

    // adjust attribution location to make space for custom controls in the layout
    const attribution = new AttributionControl(
        {position: "bottomleft"}
    ).addTo(map);

    // add additional controls to the map
    console.log("Adding controls...");

    // add a layer control to select/deselect individual tracks
    const layerControl = new LayersControl(null, overlayLayers).addTo(map);

    const reset = new ResetControl({position: "topleft"}).addTo(map);

    if (addWindControl) {
        const wind = new WindControl({position: "bottomright"}).addTo(map);

        drawWind(weather, binNames, calmCount, numMeasurements);
    }

    console.log("Finished drawing map!");
}