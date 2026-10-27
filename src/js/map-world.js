import * as topojson from "topojson-client";
import * as d3 from "d3";

export const drawWorldMap = (tracks, world) => {
    console.log("Drawing world map...");

    let countries = topojson.feature(world, world.objects.countries).features;
    let borders = topojson.mesh(world, world.objects.countries);

    const width = 800;
    const height = 800;

    const projection = d3.geoOrthographic()
        .scale(300)
        .translate([width / 2, height / 2]);

    const geoPathGenerator = d3.geoPath()
        .projection(projection);

    const svg = d3.select("#map")
        .append("svg")
        .attr("viewBox", `0 0 ${width} ${height}`);

    svg.selectAll(".country")
        .data(countries)
        .join("path")
        // begin path
        .attr("class", "department")
        .attr("d", d => geoPathGenerator(d))
        .attr("fill", "#f8fcff");
        // end path

    svg.append("path")
        .attr("class", "country-borders")
        .attr("d", geoPathGenerator(borders))
        .attr("fill", "none")
        .attr("stroke", "#09131b")
        .attr("stroke-opacity", 0.4);
}