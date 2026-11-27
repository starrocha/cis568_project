import {Control, DomUtil, DomEvent} from "leaflet/src";
import {defaultZoom, gannetIslands} from "./map-constants.js";

export class ResetControl extends Control {
    onAdd(map) {
        // create button in the DOM
        const resetButton = DomUtil.create("div");

        // use a link with an SVG overlay to indicate the action
        resetButton.innerHTML = `<a href="#" title="Reset view" role="button" aria-label="Reset view"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-house" viewBox="0 0 16 16">
            <path d="M8.707 1.5a1 1 0 0 0-1.414 0L.646 8.146a.5.5 0 0 0 .708.708L2 8.207V13.5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V8.207l.646.647a.5.5 0 0 0 .708-.708L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293zM13 7.207V13.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V7.207l5-5z\"/>
            </svg></a>`;

        // apply leaflet control styling
        resetButton.className = "leaflet-control-zoom leaflet-bar"

        // disallow pan operation over this button
        DomEvent.disableClickPropagation(resetButton);

        // bind click event to reset the map to the default view
        DomEvent.on(resetButton, "click", () => {
            map.setView(
                [gannetIslands.latitude, gannetIslands.longitude],
                defaultZoom
            );
        }, resetButton);

        return resetButton;
    }

    onRemove(map) {
        // do nothing
    }
}