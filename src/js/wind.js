import {arc, max, scaleBand, scaleLinear, scaleOrdinal, scaleQuantize, schemeBuPu, select, stack} from "d3";
import {Control, DomUtil, DomEvent} from "leaflet/src";
import {windCategories, windDirections} from "./wind-constants.js";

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
    windCounts = null,
    divName = "wind"
) => {
    console.log("Drawing wind rose with D3.js...");

    // set up margins
    const margin = {
        top: 25,
        right: 25,
        bottom: 25,
        left: 25
    }

    // calculate widths for inner chart
    const width = 150;
    const height = 150;

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const innerRadius = 0;
    const outerRadius = innerWidth / 2;

    // extract bin names
    const binNames = Object.keys(windCounts[0]);
    binNames.pop();
    binNames.pop();
    console.log(binNames);

    const stackGenerator = stack()
        .keys(windCategories);

    const stackDirection = stackGenerator(windCounts);

    console.log(stackDirection);

    // select wind rose container
    const windRose = select(".wind-rose");

    // create svg to hold chart
    const svg = windRose.append("svg")
        .attr("viewBox", `0, 0, ${width}, ${height}`);

    // set up inner chart
    const innerChart = svg.append("g")
        .attr("transform", `translate(${width / 2}, ${height / 2})`);

    // set up scales
    const colorScale = scaleQuantize()
        .domain([0, 10])
        .range(schemeBuPu[9]);

    const angleScale = scaleBand()
        .domain(windDirections)
        .range([0, 2 * Math.PI])
        .align(0);

    const radiusScale = scaleLinear()
        .domain([0, max(windCounts, d => d.total)])
        .range([innerRadius, outerRadius]);

    const arcGenerator = arc()
        .innerRadius(d => radiusScale(d[0]))
        .outerRadius(d => radiusScale(d[1]))
        .startAngle(d => angleScale(d.data.angle))
        .endAngle(d => angleScale(d.data.angle) + angleScale.bandwidth())
        .padRadius(innerRadius);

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