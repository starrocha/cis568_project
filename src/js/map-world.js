import * as topojson from "topojson-client";
import * as d3 from "d3";

export const drawWorldMap = (tracks, world) => {
    console.log("Drawing world map...");

    // extract features from topojson
    let countries = topojson.feature(world, world.objects.countries).features;
    let borders = topojson.mesh(world, world.objects.countries);

    // define constant for highlight location
    const gannet_islands = {
        "longitude": -56.505,
        "latitude": 53.934
    }

    // set up projection parameters
    const width = 1200;
    const height = 600;
    const scale = 1750;
    const widthFactor = 1.75;
    const heightFactor = 4.0;

    // create projection
    const projection = d3.geoMercator()
        .center([gannet_islands.longitude, gannet_islands.latitude])
        .scale(scale);

    // create geoPath using given projection
    const geoPathGenerator = d3.geoPath()
        .projection(projection);

    // set up gridlines
    const graticuleGenerator = d3.geoGraticule();

    // create svg to hold the map
    const svg = d3.select("#map")
        .append("svg")
        .attr("viewBox", `0 0 ${width} ${height}`);

    // create gridilnes
    const graticules = svg.append("g")
        .attr("fill", "transparent")
        .attr("stroke", "#09131b")
        .attr("stroke-opacity", 0.2);

    graticules.append("path")
        .datum(graticuleGenerator)
        // begin datum
        .attr("d", geoPathGenerator);
        // end datum

    graticules.append("path")
        .datum(graticuleGenerator.outline)
        // begin datum
        .attr("d", geoPathGenerator);
        // end datum

    // create path for each country
    const pathCountries = svg.selectAll(".country")
        .data(countries)
        .join("path")
        // begin path
        .attr("class", "country")
        .attr("d", d => geoPathGenerator(d))
        .attr("fill", "#f8fcff");
        // end path

    // create path for each country border
    const pathBorders = svg.append("path")
        .attr("class", "country-borders")
        .attr("d", geoPathGenerator(borders))
        .attr("fill", "none")
        .attr("stroke", "#09131b")
        .attr("stroke-opacity", 0.4)
        .attr("stroke-width", "2px");

    // add a highlight marker for the gannet islands
    const highlight = svg.append("circle")
        .attr("class", "highlight-marker")
        .attr("cx", projection([gannet_islands.longitude, gannet_islands.latitude])[0])
        .attr("cy", projection([gannet_islands.longitude, gannet_islands.latitude])[1])
        .attr("r", 5)
        .attr("stroke-width", "2px");

    const label = svg.append("text")
        .attr("x", projection([gannet_islands.longitude, gannet_islands.latitude])[0] + 5)
        .attr("y", projection([gannet_islands.longitude, gannet_islands.latitude])[1] - 5)
        .text("Gannet Islands");

    // set up zoom handler
    const zoomHandler = d3.zoom()
        .scaleExtent([1, 5])
        .translateExtent([
            [-width * widthFactor / 2, -height * heightFactor],
            [width * widthFactor, height * heightFactor]
        ])
        .on("zoom", (e) => {
            console.log(e);
            // move svg frame by transform
            svg.attr("transform", e.transform)

            // update stroke widths based on zoom factor
            pathBorders.attr("stroke-width", `${1 / e.transform.k * 2}px`)

            highlight.attr("r", 5 / e.transform.k)
                .attr("stroke-width", `${1 / e.transform.k * 2}px`);
        });

    d3.select(".map-container")
        .call(zoomHandler);

    console.log("Finished drawing world map!")
}