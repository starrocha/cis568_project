import {arc, max, range, scaleBand, scaleLinear, scaleOrdinal, scaleQuantize, schemeBuPu, select, stack} from "d3";
import {Control, DomUtil, DomEvent} from "leaflet/src";
import {
    calmCategory,
    cardinalNames,
    cardinalTens,
    tensDegrees,
    windCategories,
    windDirections
} from "./wind-constants.js";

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
        top: 20,
        right: 40,
        bottom: 60,
        left: 40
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
    const angleOffset = -angleStep / 2;
    const labelPadding = 10;
    const cardinalPadding = labelPadding + 15;

    // store calm wind + bin names
    const allCategories = [calmCategory].concat(binNames);

    // color to set calm wind to
    const calmColor = "#ffffff";
    const calmSize = Math.ceil(calmCount / 36); // divide it roughly by the number of directions

    // set tick count for axes
    const tickCount = 6;

    // create stack generate: access keys based on name of each bin
    const stackGenerator = stack()
        .keys(binNames);

    // stack directional wind
    const stackedWind = stackGenerator(windCounts);

    // add key information to each individual record
    stackedWind.forEach(bin => {
        bin.forEach(record => {
            record.key = bin.key;
        })
    })

    console.log(stackedWind);

    // select tooltip from DOM
    const tooltip = select("#tooltip")

    // select wind rose container
    const windRose = select(".wind-rose");

    // add label to container
    const label = windRose.append("div")
        .attr("id", "wind-label")
        .html("<span><b>Wind at Cartwright A Weather Station From 2015-08-15 to 2015-08-18</b></span>");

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
        .range(schemeBuPu[binNames.length])
        .unknown(calmColor)

    // angle scale: map wind direction -> angle
    const angleScale = scaleBand()
        .domain(tensDegrees)
        .range([0, 2 * Math.PI])
        .align(0);

    // use windDirections instead if working with the binned directions

    // radius scale: map stack values -> radius bounds
    const radiusScale = scaleLinear()
        .domain([0, maxCount + calmSize])
        .range([innerRadius, outerRadius]);

    // arc generator: creates arc shapes based on the stacked data
    const arcGenerator = arc()
        .innerRadius(d => radiusScale(d[0] + calmSize))
        .outerRadius(d => radiusScale(d[1] + calmSize))
        .startAngle(d => angleScale(d.data.direction))
        .endAngle(d => angleScale(d.data.direction) + angleScale.bandwidth())
        .padRadius(innerRadius);

    // create group to hold calm wind
    const calmCircle = innerChart.append("g")
        .attr("class", "calm-wind")

    // add circle for interactions
    calmCircle.append("circle")
        .attr("class", "calm-circle")
        .attr("r", radiusScale(calmSize));

    // handle mouse events and show/hide tooltip
    calmCircle
        .on("mouseenter", (e, d) => {
            tooltip
                .style("opacity", 1)
                .style("left", e.pageX + 10 + "px")
                .style("top", e.pageY + "px")
                .html(`<p><b>Direction:</b> Calm Wind</p>
                                    <p><b>Speed:</b> N/A</p>
                                    <p><b>Frequency:</b> ${((calmCount) / numMeasurements).toFixed(2)}%</p>`
                );
        })
        .on("mouseleave", (e, d) => {
            tooltip
                .style("opacity", 0);
        })

    // create group to hold each of the angle axis lines
    const angleAxes = innerChart.append("g")
        .attr("class", "axes-angle");

    // create lines for each axes
    angleAxes.selectAll(".axis-angle")
        .data(range(0, 360, angleStep))
        .join("g")
        // begin g
        .attr("class", "axis-angle")
        .attr("transform", d => `rotate(${d - 90})`) // rotate with 90deg offset
        .append("line")
        // begin line
        .attr("x1", radiusScale(calmSize))
        .attr("x2", radiusScale(radiusScale.ticks(tickCount).reverse()[0]));
        // end line, g

    const radiusAxes = innerChart.append("g")
        .attr("class", "axes-radius");

    // create circles for each tick
    radiusAxes.selectAll(".axis-radius")
        .data(radiusScale.ticks(tickCount).slice(1))
        .join("g")
        // begin g
        .attr("class", "axis-radius")
        .append("circle")
        // begin circle
        .attr("r", radiusScale);
        // end circle, g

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

    // create larger labels for cardinal directions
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

    // create a ring for each speed bin, then create arc paths for each item
    rings.selectAll(".ring")
        .data(stackedWind)
        .join(
            enter => enter.append("g")
                .attr("class", d => `ring ${d.key.replace(" ", "-")}`)
                .attr("fill", d => colorScale(d.key)) // apply bin color
                .selectAll("path")
                // begin path
                .data(d => d) // bind to the current datum
                .join("path")
                // begin join
                .attr("class", "arc")
                .attr("d", arcGenerator) // call arc generator to create path data
                .attr("transform", `rotate(${angleOffset})`)
                // handle mouse events and show/hide tooltip
                .on("mouseenter", (e, d) => {
                    tooltip
                        .style("left", e.pageX + 10 + "px")
                        .style("top", e.pageY + "px")
                        .html(`<p><b>Direction:</b> ${d.data.direction}</p>
                                    <p><b>Speed:</b> ${d.key}</p>
                                    <p><b>Frequency:</b> ${((d[1] - d[0]) / numMeasurements).toFixed(2)}%</p>`
                        )
                        .style("opacity", 1);
                })
                .on("mouseleave", (e, d) => {
                    tooltip
                        .style("opacity", 0);
                })
                // end join
                // end path
        );

    // create legend
    const legend = svg.append("g")
        .attr("class", "legend")
        .attr("transform", `translate(${0}, ${innerHeight + margin.bottom * 1.15})`)

    // add each legend item
    legend.selectAll(".legend-item")
        .data(allCategories)
        .join("g")
        // begin g
        .attr("class", "legend-item")
        .attr("transform", (d, i) => `translate(${(i) * (innerWidth / allCategories.length * 1.45)}, 0)`)
        .append("rect")
        // begin rect
        .attr("class", "legend-rect")
        .attr("width", 10)
        .attr("height", 10)
        .attr("fill", colorScale)
        // end rect, g

    legend.selectAll(".legend-item")
        .append("text")
        // begin text
        .attr("class", "legend-text")
        .attr("transform", `translate(${12}, ${7})`)
        .text(d => d)
        // end text

    return svg;
}