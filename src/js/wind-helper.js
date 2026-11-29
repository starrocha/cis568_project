import {bin, group, max, min, scaleQuantize} from "d3";
import {calmCategory, windDirections, windDirField, windCategories, windSpeedField} from "./wind-constants.js";

export const binDirection = (weather) => {
    // set up quantize scale for bins
    // numeric values map to discrete direction names
    // unknown entries map to calm wind
    const binScaler = scaleQuantize()
        .domain([0, 36])
        .range(windDirections)
        .unknown(calmCategory);

    // iterate through each entry
    weather.forEach(d => {
        const rawWind = d[windDirField];

        const binnedWind = binScaler(rawWind);

        d.windBin = binnedWind;
    })

    const groupedWeather = group(weather, d => d.windBin);

    console.log(groupedWeather);

    return groupedWeather;
}

export const getBinName = (bin, unit) => {
    const binName = `${bin.x0}–${bin.x1} ${unit}`;

    return binName;
}

export const binSpeed = (weather) => {
    // get the minimum and maximum from the data values
    const minWind = min(weather, d => d[windSpeedField]);
    const maxWind = max(weather, d => d[windSpeedField]);

    console.log(`Min: ${minWind} Max: ${maxWind}`);

    // set up a bin generator, accessing the wind speed
    const binGenerator = bin()
        .value(d => d[windSpeedField]);

    // bin data using bin generator
    const bins = binGenerator(weather);

    const binNames = new Array();

    bins.forEach(bin => {
        binNames.push(getBinName(bin, "km/h"));
    })

    console.log(bins);
    console.log(binNames);

    return [bins, binNames];
}

export const computeCounts = (windSpeeds) => {
    // set up a count grouped by direction, then speed
    const counts = new Object();

    // initialize each direction group
    windCategories.forEach(direction => {
        counts[direction] = new Object();

        counts[direction].direction = direction;

        windSpeeds.forEach(bin => {
            const binName = getBinName(bin, "km/h");

            counts[direction][binName] = 0;
        })

        counts[direction]["total"] = 0;
    });

    windSpeeds.forEach(bin => {
        const binName = getBinName(bin, "km/h");

        bin.forEach(record => {
            const currentDirection = record.windBin;

            counts[currentDirection][binName] += 1;
            counts[currentDirection]["total"] += 1;
        })
    });

    console.log(counts);

    // convert nested object to array of objects
    const countArray = new Array();

    Object.keys(counts).forEach(direction => {
        countArray.push(counts[direction]);
    });

    console.log(countArray);

    return countArray;
}