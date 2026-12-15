async function initMap() {

    const response = await fetch("../data/mortuary_roll.json");

    const monasteries = await response.json();

    const rochester = monasteries[0];

    // Create the map

    const map = new google.maps.Map(document.getElementById("map"), {

        center: {
            lat: rochester.latitude,
            lng: rochester.longitude
        },

        zoom: 7,

        mapTypeControl: true,

        streetViewControl: false,

        fullscreenControl: true

    });

// Create shared map objects

    const markers = [];

    const prayerList = document.getElementById("prayer-list");

    const infoWindow = new google.maps.InfoWindow();

    let selectedPrayerItem = null;

function selectPrayer(prayerItem) {
    if (selectedPrayerItem !== null) {
        selectedPrayerItem.classList.remove("selected");
    }

    prayerItem.classList.add("selected");
    selectedPrayerItem = prayerItem;
}

    function openPrayer(monastery, marker) {

        infoWindow.setContent(`
            <div>
    
                <h3>Prayer ${monastery.number}</h3>
    
                <strong>${monastery.title}</strong>
    
                <p>
    
                    <em>Modern identification</em><br>
    
                    ${monastery.house}
    
                </p>
    
            </div>
        `);
    
        infoWindow.open(map, marker);
    
    }

    for (const monastery of monasteries) {

        // Create the sidebar entry for every prayer
        const prayerItem = document.createElement("button");
        prayerItem.className = "prayer-item";
        prayerItem.innerHTML = `
            <strong>Prayer ${monastery.number}</strong><br>
            ${monastery.house}
        `;
    
        prayerList.appendChild(prayerItem);
    
        // Check whether this prayer has coordinates
        if (monastery.latitude == null || monastery.longitude == null) {
    
            // Allow prayers without coordinates to be selected
            prayerItem.addEventListener("click", () => {
                selectPrayer(prayerItem);
            });
    
            continue;
        }
    
        // Create a map marker for prayers with coordinates
        const marker = new google.maps.Marker({
            position: {
                lat: monastery.latitude,
                lng: monastery.longitude
            },
            map,
            title: `Prayer ${monastery.number}`,
            label: `${monastery.number}`
        });
    
        marker.addListener("click", () => {
            selectPrayer(prayerItem);
            openPrayer(monastery, marker);
        });
    
        // Keep track of the prayer, its marker, and its sidebar entry
        markers.push({
            monastery,
            marker,
            prayerItem
        });
    
        // Clicking the sidebar entry selects its map marker
        prayerItem.addEventListener("click", () => {
            selectPrayer(prayerItem);
            map.panTo(marker.getPosition());
            openPrayer(monastery, marker);
        });
    }

// Create the map marker

        const marker = new google.maps.Marker({
    
            position: {
                lat: monastery.latitude,
                lng: monastery.longitude
            },
    
            map,
    
            title: `Prayer ${monastery.number}`,

            label: `${monastery.number}`
    
        });

// Marker click behaviour

    marker.addListener("click", () => {
        selectPrayer(prayerItem);
        openPrayer(monastery, marker);
        });

        // Create the sidebar entries

        const prayerItem = document.createElement("button");

        prayerItem.className = "prayer-item";                    

        prayerItem.innerHTML = `                                    
            <strong>Prayer ${monastery.number}</strong><br>
            ${monastery.house}                                      
        `;
         prayerList.appendChild(prayerItem);     

         markers.push({
            monastery,
            marker,
            prayerItem
        });

        prayerItem.addEventListener("click", () => {
            selectPrayer(prayerItem);
        
            if (marker) {
                map.panTo(marker.getPosition());
                openPrayer(monastery, marker);
            }
        });
    
    }