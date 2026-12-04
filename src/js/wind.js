import {arc, max, range, scaleBand, scaleLinear, scaleOrdinal, scaleQuantize, schemeBuPu, select, stack} from "d3";
import {Control, DomUtil, DomEvent} from "leaflet/src";
import {cardinalNames, cardinalTens, tensDegrees, windCategories, windDirections} from "./wind-constants.js";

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
    windCounts,
    binNames,
    calmCount,
    numMeasurements,
    divName = "wind"
) => {
    console.log("Drawing wind rose with D3.js...");

    // set up margins
    const margin = {
        top: 35,
        right: 35,
        bottom: 35,
        left: 35
    }

    // calculate widths for inner chart
    const width = 250;
    const height = 250;

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // calculate inner and outer radii
    const innerRadius = 0;
    const outerRadius = innerWidth / 2;

    // calculate max counts for scaling
    const maxCount = max(windCounts, d => d.total);

    // set angle offset to line up arcs with intended direction
    const angleStep = 10;
    const angleOffset = angleStep / 2;
    const labelPadding = 10;
    const cardinalPadding = labelPadding + 15;

    // create stack generate: access keys based on name of each bin
    const stackGenerator = stack()
        .keys(binNames);

    // stack directional wind
    const stackedWind = stackGenerator(windCounts);

    console.log(stackedWind);

    // select wind rose container
    const windRose = select(".wind-rose");

    // create svg to hold chart
    const svg = windRose.append("svg")
        .attr("viewBox", `0, 0, ${width}, ${height}`);

    // set up inner chart
    const innerChart = svg.append("g")
        .attr("transform", `translate(${width / 2}, ${height / 2})`);

    // set up scales

    // ordinal scale: map bin name -> sequential scale
    const colorScale = scaleOrdinal()
        .domain(binNames)
        .range(schemeBuPu[binNames.length]);

    // angle scale: map wind direction -> angle
    const angleScale = scaleBand()
        .domain(tensDegrees)
        .range([0, 2 * Math.PI])
        .align(0);

    // use windDirections instead if working with the binned directions

    // radius scale: map stack values -> radius bounds
    const radiusScale = scaleLinear()
        .domain([0, maxCount + calmCount])
        .range([innerRadius, outerRadius]);

    // arc generator: creates arc shapes based on the stacked data
    const arcGenerator = arc()
        .innerRadius(d => radiusScale(d[0] + calmCount))
        .outerRadius(d => radiusScale(d[1] + calmCount))
        .startAngle(d => angleScale(d.data.direction))
        .endAngle(d => angleScale(d.data.direction) + angleScale.bandwidth())
        .padRadius(innerRadius);

    // create group to hold calm wind
    const calmCircle = innerChart.append("g")
        .attr("class", "calm-wind")

    // add circle for interactions
    calmCircle.append("circle")
        .attr("class", "calm-circle")
        .attr("r", radiusScale(calmCount));

    // add text label
    calmCircle.append("text")
        .attr("class", "calm-label")
        .text(`${(calmCount / numMeasurements).toFixed(2)}% Calm Wind`);


    // create group to hold each of the axes
    const axes = innerChart.append("g")
        .attr("class", "axes");

    // create lines for each axes
    axes.selectAll(".axis")
        .data(range(0, 360, angleStep))
        .join("g")
        // begin g
        .attr("class", "axis")
        .attr("transform", d => `rotate(${d - 90})`) // rotate with 90deg offset
        .append("line")
        // begin line
        .attr("x1", radiusScale(calmCount))
        .attr("x2", radiusScale(radiusScale.ticks(5).reverse()[0]))
        .attr("fill", "none")
        .attr("stroke", "gray")
        .attr("stroke-dasharray", "1,4");
        // end line, g

    // create group to hold each of the direction labels
    const directionLabels = innerChart.append("g")
        .attr("class", "direction-labels");

    // create labels for each direction
    directionLabels.selectAll("g")
        .data(tensDegrees)
        .join("g")
        // begin g
        .attr("class", "tick-label")
        .attr("transform", d => `translate(${Math.cos(angleScale(d) - Math.PI / 2) * (outerRadius + labelPadding)}, ${Math.sin(angleScale(d)  - Math.PI / 2) * (outerRadius + labelPadding)})`)
        .append("text")
        // begin text
        .text(d => d);
        // end text, g

    // create big labels for cardinal directions

    const cardinalScale = scaleOrdinal()
        .domain(cardinalNames)
        .range(cardinalTens);

    const cardinalLabels = innerChart.append("g")
        .attr("class", "cardinal-labels");

    cardinalLabels.selectAll("g")
        .data(cardinalNames)
        .join("g")
        // begin g
        .attr("class", "cardinal-label")
        .attr("transform", d => `translate(${Math.cos(angleScale(cardinalScale(d)) - Math.PI / 2) * (outerRadius + cardinalPadding)}, ${Math.sin(angleScale(cardinalScale(d))  - Math.PI / 2) * (outerRadius + cardinalPadding)})`)
        .append("text")
        // begin text
        .text(d => d);
        // end text, g

    // create group to hold each ring
    const rings = innerChart.append("g")
        .attr("class", "rings");

    // create a ring for each bin, then create arc paths for each item
    rings.selectAll(".ring")
        .data(stackedWind)
        .join(
            enter => enter.append("g")
                .attr("class", "ring")
                .attr("fill", d => colorScale(d.key)) // apply bin color
                .selectAll("path")
                // begin path
                .data(d => d) // bind to the current datum
                .join("path")
                // begin join
                .attr("d", arcGenerator) // call arc generator to create path data
                .attr("transform", `rotate(${angleOffset})`)
                // end join
                // end path
        );

    // add label to container
    const label = windRose.append("div")
        .attr("id", "wind-label")
        .html("<span>Wind at Cartwright A Weather Station</span></br><span>From 2015-08-15 to 2015-08-18</span>");

    return svg;
}