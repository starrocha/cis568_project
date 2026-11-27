import {select} from "d3";
import {Control, DomUtil, DomEvent} from "leaflet/src";

// create a custom control class in order to place the wind rose
// within the proper Leaflet document hierarchy
export class WindControl extends Control {
    onAdd(map) {
        // create wind rose element in the DOM
        const windRose = DomUtil.create("div");
        windRose.className = "wind-rose custom-control";

        DomEvent.disableClickPropagation(windRose);

        return windRose;
    }

    onRemove(map) {
        // do nothing
    }
}

export const drawWind = (
    wind_data = null,
    div_id = "wind"
) => {
    console.log("Drawing wind rose with D3.js...");

    const windRose = select(".wind-rose");

    const svg = windRose.append("svg")
        .attr("width", 100)
        .attr("height", 100);

    svg.append("circle")
        .attr("cx", "50px")
        .attr("cy", "50px")
        .attr("r", "50px")
        .attr("fill", "black")

    const label = windRose.append("div")
        .attr("id", "wind-label")
        .html("<span>Wind Rose</span></br><span>YYYY-MM-DD</span>");

    return svg;
}