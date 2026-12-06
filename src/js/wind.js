import {
    arc,
    max,
    range,
    scaleBand,
    scaleLinear,
    scaleOrdinal,
    schemeBuPu,
    select,
    selectAll,
    stack
} from "d3";
import {Control, DomUtil, DomEvent} from "leaflet/src";
import {
    calmCategory,
    cardinalNames,
    cardinalTens,
    tensDegrees,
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
    enableCardinalLabelInteractions = false,
    addHeader = false,
    divName = "wind-rose"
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
    const height = 260;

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
    const windRose = select(`#${divName}`);

    // add label to container
    if (addHeader) {
        const label = windRose.append("div")
            .attr("id", "wind-label")
            .html("<h2>Wind at Cartwright A Weather Station From 2015-08-15 to 2015-08-18</h2>");
    }

    // create svg to hold chart
    const svg = windRose.append("svg")
        .attr("height", "800")
        .attr("viewBox", `0, 0, ${width}, ${height}`);

    // set up inner chart
    const innerChart = svg.append("g")
        .attr("transform", `translate(${width / 2}, ${(height / 2) - (margin.top / 2)})`);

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

    // cardinal scale: map N, S, E, W to numeric angle
    const cardinalScale = scaleOrdinal()
        .domain(cardinalNames)
        .range(cardinalTens);

    const cardinalScaleInverse = scaleOrdinal()
        .domain(cardinalTens)
        .range(cardinalNames);

    // arc generator: creates arc shapes based on the stacked data
    const arcGenerator = arc()
        .innerRadius(d => radiusScale(d[0] + calmSize))
        .outerRadius(d => radiusScale(d[1] + calmSize))
        .startAngle(d => angleScale(d.data.direction))
        .endAngle(d => angleScale(d.data.direction) + angleScale.bandwidth())
        .padAngle(0)
        .padRadius(radiusScale(calmSize));

    // create group to hold calm wind
    const calmGroup = innerChart.append("g")
        .attr("class", "calm-wind")

    // add circle for interactions
    const calmCircle = calmGroup.append("circle")
        .attr("class", "calm-circle arc")
        .attr("r", radiusScale(calmSize));

    // handle mouse event to show tooltip
    calmCircle.on("mouseenter", (e, d) => {
        calmCircle.classed("arc-selected", true);
        arcs.classed("arc-hidden", true);

        const frequency = formatFrequency(calmCount, numMeasurements,2);

        tooltip
            .style("opacity", 1)
            .style("left", e.pageX + 10 + "px")
            .style("top", e.pageY + "px")
            .html(formatTooltip("Calm Wind", "N/A", frequency));

    });

    // handle mouse event to hide tooltip
    calmCircle.on("mouseleave", (e, d) => {
        calmCircle.classed("arc-selected", false);
        arcs.classed("arc-hidden", false);

        tooltip
            .style("opacity", 0);
    });

    // create group to hold each of the radial axis lines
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

    // create group to hold each of the angle axis lines
    const angleAxes = innerChart.append("g")
        .attr("class", "axes-angle");

    // create lines for each axes
    const axisLines = angleAxes.selectAll(".axis-angle")
        .data(range(0, 360, angleStep))
        .join("g")
        // begin g
        .attr("class", "axis-angle")
        .attr("transform", d => `rotate(${d - 90})`) // rotate with 90deg offset
        .append("line")
        // begin line
        .attr("class", d => `axis-line direction-${d}°`)
        .attr("x1", radiusScale(calmSize))
        .attr("x2", radiusScale(radiusScale.ticks(tickCount).reverse()[0]));
        // end line, g

    // create group to hold each of the direction labels
    const directionLabelGroup = innerChart.append("g")
        .attr("class", "direction-labels");

    // create labels for each direction
    const directionLabels = directionLabelGroup.selectAll("g")
        .data(stackedWind[0])
        .join("g")
        // begin g
        .attr("class", d => `tick-label`)
        .attr("transform", d => `translate(${Math.cos(angleScale(d.data.direction) - Math.PI / 2) * (outerRadius + labelPadding)}, ${Math.sin(angleScale(d.data.direction)  - Math.PI / 2) * (outerRadius + labelPadding) + angleScale.bandwidth() * 10})`)
        .append("text")
        // begin text
        .attr("class", d => `axis-label direction-${d.data.direction}`)
        .text(d => d.data.direction);
        // end text
        // end g

    // handle mouse event for highlighting relevant items and showing tooltip
    directionLabels.on("mouseenter", (e, d) => {
        // select label to highlight
        const label = select(`.axis-label.${e.target.classList[1]}`)
        label.classed("tick-selected", true);

        // select line to highlight
        const line = select(`.axis-line.${e.target.classList[1]}`)
        line.classed("line-selected", true);

        // hide arcs
        arcs.classed("arc-hidden", true);

        // select all arcs to highlight
        const arcSelection = selectAll(`.arc.${e.target.classList[1]}`);
        arcSelection.classed("arc-selected", true);
        arcSelection.classed("arc-hidden", false);

        // get count from data
        let count = 0;
        // if there is data add it to the count
        if (d.data.hasOwnProperty("total")) {
            count = d.data.total;
        }

        const frequency = formatFrequency(count, numMeasurements, 2);

        tooltip
            .style("left", e.pageX + 10 + "px")
            .style("top", e.pageY + "px")
            .html(formatTooltip(d.data.direction, "Any", frequency))
            .style("opacity", 1);
    });

    // handle mouse event for removing highlights and hiding tooltip
    directionLabels.on("mouseleave", (e, d) => {
        directionLabels.classed("tick-selected", false);
        axisLines.classed("line-selected", false);
        arcs.classed("arc-selected", false);
        arcs.classed("arc-hidden", false);

        tooltip
            .style("opacity", 0);
    });

    // create group to hold all the cardinal labels
    const cardinalGroup = innerChart.append("g")
        .attr("class", "cardinal-labels");

    // create a text element for each of the labels
    const cardinalLabels = cardinalGroup.selectAll("g")
        .data([stackedWind[0][0], stackedWind[0][9], stackedWind[0][18], stackedWind[0][27]])
        .join("g")
        // begin g
        .attr("class", "cardinal-label")
        .attr("transform", d => `translate(${Math.cos(angleScale(d.data.direction) - Math.PI / 2) * (outerRadius + cardinalPadding)}, ${Math.sin(angleScale(d.data.direction)  - Math.PI / 2) * (outerRadius + cardinalPadding) + angleScale.bandwidth() * 16})`)
        .append("text")
        // begin text
        .text(d => cardinalScaleInverse(d.data.direction));
        // end text, g

    if (enableCardinalLabelInteractions) {
        // handle mouse event for highlighting relevant items and showing tooltip
        cardinalLabels.on("mouseenter", (e, d) => {
            // map cardinal direction to numeric label
            const direction = cardinalScale(e.target.innerHTML);

            // select label to highlight
            const label = select(`.axis-label.direction-${direction}`)
            label.classed("tick-selected", true);

            // select line to highlight
            const line = select(`.axis-line.direction-${direction}`)
            line.classed("line-selected", true);

            // hide arcs
            arcs.classed("arc-hidden", true);

            // select all arcs to highlight
            const arcSelection = selectAll(`.arc.direction-${direction}`);
            arcSelection.classed("arc-selected", true);
            arcSelection.classed("arc-hidden", false);

            const frequency = formatFrequency(d.data.total, numMeasurements, 2);

            tooltip
                .style("left", e.pageX + 10 + "px")
                .style("top", e.pageY + "px")
                .html(formatTooltip(d.data.direction, "Any", frequency))
                .style("opacity", 1);
        });

        // handle mouse event for removing highlights and hiding tooltip
        cardinalLabels.on("mouseleave", (e, d) => {
            directionLabels.classed("tick-selected", false);
            axisLines.classed("line-selected", false);
            arcs.classed("arc-selected", false);
            arcs.classed("arc-hidden", false);

            tooltip
                .style("opacity", 0);
        });
    }

    // create group to hold each ring
    const ringGroup = innerChart.append("g")
        .attr("class", "rings");

    // create a ring for each speed bin
    const rings = ringGroup.selectAll(".ring")
        .data(stackedWind)
        .join(
            enter => enter.append("g")
                .attr("class", d => `ring ${d.key}`)
                .attr("fill", d => colorScale(d.key)) // apply bin color
        );

    // then create arc paths for each item
    const arcs = rings.selectAll("path")
        .data(d => d) // bind to the current datum
        .join("path")
        // begin path
        .attr("class", d => `arc direction-${d.data.direction} key-${d.key}`)
        .attr("d", arcGenerator) // call arc generator to create path data
        .attr("transform", `rotate(${angleOffset})`);
        // end path

    // handle mouse event to show tooltip
    arcs.on("mouseenter", (e, d) => {
        // calculate arc length
        const arcLength = d[1] - d[0];

        // first check to make sure we have a valid arc length
        if (arcLength > 0) {
            // hide the rest of the arcs
            arcs.classed("arc-hidden", true);

            // select arc to highlight
            const arcSelection = select(`.arc.${e.target.classList[1]}.${e.target.classList[2]}`);
            arcSelection.classed("arc-selected", true);
            arcSelection.classed("arc-hidden", false);

            const frequency = formatFrequency(arcLength, numMeasurements, 2);

            tooltip
                .style("left", e.pageX + 10 + "px")
                .style("top", e.pageY + "px")
                .html(formatTooltip(d.data.direction, d.key, frequency))
                .style("opacity", 1);
        }
    });

    // handle mouse event to hide tooltip
    arcs.on("mouseleave", (e, d) => {
        arcs.classed("arc-selected", false);
        arcs.classed("arc-hidden", false);

        tooltip
            .style("opacity", 0);
    });

    // create legend
    const legend = svg.append("g")
        .attr("class", "legend")
        .attr("transform", `translate(${labelPadding / 4}, ${innerHeight + margin.bottom})`);

    // add each legend item
    const legendItems = legend.selectAll(".legend-item")
        .data(allCategories)
        .join("g")
        .attr("class", d => `legend-item key-${d.replace(" ", "-")}`)
        .attr("transform", (d, i) => `translate(${(i) * (innerWidth / allCategories.length * 1.45)}, 0)`);

    const legendRects = legendItems.append("rect")
        .attr("class", d => `legend-rect key-${d}`)
        .attr("width", 10)
        .attr("height", 10)
        .attr("fill", colorScale);

    // handle mouse event to show tooltip
    legendRects.on("mouseenter", (e, d) => {
        // hold count in variable
        let count = 0;
        let direction = "Any"

        // for calm wind, use the calm count, otherwise calculate the count
        if (d === calmCategory) {
            count = calmCount;
            direction = "N/A";
        } else {
            // calculate index
            const index = binNames.indexOf(d);

            // calculate total wind in this bin
            stackedWind[index].forEach( record => {
                // ignore non-numeric entries created by empty stacks
                if (!Number.isNaN(record[1])) {
                    count = count + (record[1] - record[0]);
                }
            });
        }

        // hide unselected arcs
        arcs.classed("arc-hidden", true);

        if (d === calmCategory) {
            calmCircle.classed("arc-selected", true);
        } else {
            // select arcs in this bin
            const arcSelection = selectAll(`.arc.key-${d.split(" ")[0]}`);
            arcSelection.classed("arc-selected", true);
            arcSelection.classed("arc-hidden", false);
        }

        const rectSelection = select(`.legend-rect.key-${d.split(" ")[0]}`);
        rectSelection.classed("legend-selected", true);

        const frequency = formatFrequency(count, numMeasurements, 2);

        tooltip
            .style("left", e.pageX + 10 + "px")
            .style("top", e.pageY + "px")
            .html(formatTooltip(direction, d, frequency))
            .style("opacity", 1);
    });

    // handle mouse event to hide tooltip
    legendRects.on("mouseleave", (e, d) => {
        arcs.classed("arc-selected", false);
        arcs.classed("arc-hidden", false);
        calmCircle.classed("arc-selected", false);
        legendRects.classed("legend-selected", false);

        tooltip
            .style("opacity", 0);
    });

    const legendLabels = legendItems.append("text")
        .attr("class", "legend-text")
        .attr("transform", `translate(${12}, ${7})`)
        .text(d => d);

    console.log("Finished drawing wind rose!");

    return svg;
}

const formatFrequency = (count, measurements, digits) => {
    // calculate frequency in percentage
    const frequency = (count / measurements) * 100;
    // trim to desired digits
    const fixedDigits = frequency.toFixed(digits);
    // add on the percent symbol
    const formattedFrequency = fixedDigits + "%";

    return formattedFrequency;
}

const formatTooltip = (direction, speed, frequency) => {
    const content = `
        <span><b>Direction:</b> ${direction}</span><br/>
        <span><b>Speed:</b> ${speed}</span><br/>
        <span><b>Frequency:</b> ${frequency}</span>`;

    return content;
}