const apiKey = "5b3ce3597851110001cf62481961c0989052441bb89514e688dca347"; // ganti dengan API key dari https://openrouteservice.org

const map = L.map("map").setView([-0.7893, 113.9213], 5);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 18,
}).addTo(map);

let markers = [];
let routeLayer = null;

const profileSelect = document.getElementById("profile");
const resetButton = document.getElementById("reset");

map.on("click", async function (e) {
  if (markers.length >= 2) {
    resetRoute();
  }

  const marker = L.marker(e.latlng).addTo(map);
  markers.push(marker);

  if (markers.length === 2) {
    const start = markers[0].getLatLng();
    const end = markers[1].getLatLng();
    const profile = profileSelect.value;

    const url = `https://api.openrouteservice.org/v2/directions/${profile}/geojson`;

    const body = {
      coordinates: [
        [start.lng, start.lat],
        [end.lng, end.lat],
      ],
    };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const json = await response.json();
    const route = json.features[0];

    routeLayer = L.geoJSON(route.geometry, {
      style: { color: "green", weight: 4 },
    }).addTo(map);

    const distance = (route.properties.summary.distance / 1000).toFixed(2);
    const duration = (route.properties.summary.duration / 60).toFixed(1);

    let instructions = "<ol>";
    route.properties.segments[0].steps.forEach((step) => {
      instructions += `<li>${step.instruction} (${Math.round(step.distance)} m)</li>`;
    });
    instructions += "</ol>";

    document.getElementById("info").innerHTML = `
      <strong>Jarak:</strong> ${distance} km<br>
      <strong>Durasi:</strong> ${duration} menit<br>
      <strong>Instruksi:</strong>${instructions}
    `;
  }
});

resetButton.addEventListener("click", resetRoute);

function resetRoute() {
  markers.forEach((m) => map.removeLayer(m));
  markers = [];
  if (routeLayer) {
    map.removeLayer(routeLayer);
    routeLayer = null;
  }
  document.getElementById("info").innerHTML = "";
}
