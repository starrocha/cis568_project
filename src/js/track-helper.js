export const splitTracks = (rawTracks) => {
    // create a set to store each unique tag id
    const unique_tags = new Set();

    rawTracks.forEach(d => {
        unique_tags.add(d["individual-local-identifier"]);
    })

    // set up object to hold each track
    const processedTracks = new Object();

    // create first list entry
    unique_tags.forEach(tag => {
        processedTracks[tag] = new Array();
    });

    // iterate through each id and extract all records for that track
    unique_tags.forEach(tag => {
        // find all records with matching tags and add them
        rawTracks.forEach(d => {
            if (d[["individual-local-identifier"]] === tag) {
                processedTracks[tag].push(d);
            }
        });
    });

    return processedTracks;
}

export const extractCoordinates = (tracks) => {
    // get tags from the keys
    const tags = Object.keys(tracks);

    // set up object to hold each coordinate list
    const coordinates = new Object;

    // create first list entry
    tags.forEach(tag => {
        coordinates[tag] = new Array();
    });

    // iterate through each tag
    tags.forEach(tag => {
        // iterate through each record
        tracks[tag].forEach(d => {
            const longitude = d["location-long"];
            const latitude = d["location-lat"];

            // push to array (leaflet expects lat-lon order)
            coordinates[tag].push([latitude, longitude]);
        });
    });

    return coordinates;
}