
 // ASU Internship Hub - Interactive Map

 // Initialize the map at ASU Tempe campus
 var map = L.map('map').setView([33.4178, -111.9344], 12);

 // Add OpenStreetMap basemap
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
     attribution: '&copy; OpenStreetMap contributors'
 }).addTo(map);

 // ASU Tempe campus marker
 L.marker([33.4178, -111.9344]).addTo(map)
     .bindPopup('ASU Tempe Campus');

 // 30-mile study area around ASU
 var studyArea = L.circle([33.4178, -111.9344], {
     radius: 48280,
     color: 'blue',
     fillOpacity: 0.05
 }).addTo(map);

 // Group for internship locations
 var internshipLocations = L.layerGroup().addTo(map);

 // First sample internship
 L.marker([33.4300, -111.9400])
     .addTo(internshipLocations)
     .bindPopup('Sample Internship 1 - Test only');

 // Second sample internship
 L.marker([33.4500, -111.9200])
     .addTo(internshipLocations)
     .bindPopup('Sample Internship 2 - Test only');

 // Control to show or hide map layers
 L.control.layers(null, {
     '30-mile study area': studyArea,
     'Internship Locations': internshipLocations
 }).addTo(map);

 // Reset the map to ASU Tempe campus
 document.getElementById('resetMap').addEventListener('click', function() {
     map.setView([33.4178, -111.9344], 12);
 });

 // Show the entire 30-mile study area
 document.getElementById('viewArea').addEventListener('click', function() {
     map.fitBounds(studyArea.getBounds());
 });
