const WMS = "http://localhost:8080/geoserver/asu_webgis/wms";
const WFS = "http://localhost:8080/geoserver/asu_webgis/wfs";
const WCS = "http://localhost:8080/geoserver/asu_webgis/wcs";
const COV = "asu_webgis__phoenix_metro_dem_3dep_30m";
let stack = "asu_webgis:shade_finder";

async function getWMSCapabilities() {
    const response = await fetch(WMS + "?service=WMS&version=1.1.1&request=GetCapabilities");
    const text = await response.text();
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, "text/xml");
    const layers = xml.querySelectorAll("Layer > Name");

    layers.forEach(function(layer) {
        console.log(layer.textContent);
    });
}

getWMSCapabilities();

const map = L.map("map").setView([33.4242, -111.9281], 13);

const wmsLayer = L.tileLayer.wms(WMS, {
    layers: stack,
    styles: "",
    format: "image/png",
    transparent: true,
    version: "1.1.1"
}).addTo(map);

map.on("click", async function(e) {
    const bbox = map.getBounds().toBBoxString();
    const size = map.getSize();

    const url = WMS + "?service=WMS&version=1.1.1" +
        "&request=GetFeatureInfo" +
        "&layers=" + stack +
        "&query_layers=" + stack +
        "&styles=" +
        "&srs=EPSG:4326" +
        "&bbox=" + bbox +
        "&width=" + size.x +
        "&height=" + size.y +
        "&x=" + Math.round(e.containerPoint.x) +
        "&y=" + Math.round(e.containerPoint.y) +
        "&info_format=application/json" +
        "&feature_count=5" +
        "&buffer=10";

    const response = await fetch(url);
    const data = await response.json();
    const content = document.createElement("div");

    data.features.reverse().forEach(function(feature) {
        const table = document.createElement("table");

        for (const key in feature.properties) {
            const row = table.insertRow();
            row.insertCell().textContent = key;
            row.insertCell().textContent = feature.properties[key];
        }

        content.appendChild(table);
    });

    L.popup()
        .setLatLng(e.latlng)
        .setContent(content)
        .openOn(map);
});

async function describeLayer() {
    const response = await fetch(WMS + "?service=WMS&version=1.1.1&request=DescribeLayer&layers=" + stack);
    const text = await response.text();
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, "text/xml");
    const layers = xml.querySelectorAll("LayerDescription");

    layers.forEach(function(layer) {
        const query = layer.querySelector("Query");
        console.log(
            layer.getAttribute("name"),
            layer.getAttribute("owsType"),
            query.getAttribute("typeName"),
            layer.getAttribute("owsURL")
        );
    });
}

describeLayer();

const legend = L.control({ position: "bottomright" });

legend.onAdd = function() {
    const div = document.createElement("div");
    div.style.backgroundColor = "white";
    const img = document.createElement("img");

    img.src = WMS + "?service=WMS&version=1.1.1" +
        "&request=GetLegendGraphic" +
        "&layer=asu_webgis:shade_finder" +
        "&format=image/png";

    div.appendChild(img);
    return div;
};

legend.addTo(map);

async function getWFSCapabilities() {
    const response = await fetch(WFS + "?service=WFS&version=2.0.0&request=GetCapabilities");
    const text = await response.text();
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, "text/xml");
    const features = xml.getElementsByTagNameNS("*", "FeatureType");

    for (const feature of features) {
        const name = feature.getElementsByTagNameNS("*", "Name")[0];
        const crs = feature.getElementsByTagNameNS("*", "DefaultCRS")[0];
        console.log(name.textContent, crs.textContent);
    }

    const operations = xml.getElementsByTagNameNS("*", "Operation");

    for (const operation of operations) {
        console.log(operation.getAttribute("name"));
    }
}

getWFSCapabilities();

async function describeFeatureType() {
    const response = await fetch(WFS + "?service=WFS&version=2.0.0&request=DescribeFeatureType&typeNames=asu_webgis:cooling_centers");
    const text = await response.text();
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, "text/xml");
    const elements = xml.getElementsByTagNameNS("*", "element");

    for (const element of elements) {
        const name = element.getAttribute("name");
        const type = element.getAttribute("type");
        const nillable = element.getAttribute("nillable");
        let status = "required";

        if (nillable === "true") {
            status = "optional";
        }

        console.log(name, type, status);
    }
}

describeFeatureType();

const featureURL = WFS + "?service=WFS&version=2.0.0" +
    "&request=GetFeature" +
    "&typeNames=asu_webgis:cooling_centers" +
    "&srsName=EPSG:4326" +
    "&cql_filter=" + encodeURIComponent("kind = 'Cooling Center'");

const coolingLayer = L.geoJSON(null, {
    pointToLayer: function(feature, latlng) {
        return L.circleMarker(latlng);
    },
    onEachFeature: function(feature, layer) {
        const popup = document.createElement("div");
        popup.textContent = (feature.properties.name || feature.properties.organization || feature.id) +
            " - " + (feature.properties.city || "");
        layer.bindPopup(popup);
    }
}).addTo(map);

async function getFeatures() {
    const response = await fetch(featureURL + "&outputFormat=application/json");
    const data = await response.json();
    console.log("numberMatched", data.numberMatched);
    coolingLayer.clearLayers();
    coolingLayer.addData(data);
}

getFeatures();

function showWFSView() {
    wmsLayer.setParams({ layers: "asu_webgis:cities,asu_webgis:rail_lines" });
    wmsLayer.setOpacity(0.5);
}

function showShadeFinder() {
    wmsLayer.setParams({ layers: stack });
    wmsLayer.setOpacity(1);
}

async function transaction(xml, user, pass) {
    const headers = { "Content-Type": "text/xml" };

    if (user) {
        headers.Authorization = "Basic " + btoa(user + ":" + pass);
    }

    const response = await fetch(WFS, {
        method: "POST",
        headers: headers,
        body: xml
    });

    const text = await response.text();
    console.log(text);
}

const testXML = `
<wfs:Transaction service="WFS" version="1.1.0"
    xmlns:wfs="http://www.opengis.net/wfs"
    xmlns:gml="http://www.opengis.net/gml"
    xmlns:ogc="http://www.opengis.net/ogc"
    xmlns:asu_webgis="http://sgsup.asu.edu/webgis">
    <wfs:Insert>
        <asu_webgis:cooling_centers>
            <asu_webgis:name>CW06 Test Cooling Center</asu_webgis:name>
            <asu_webgis:city>Tempe</asu_webgis:city>
            <asu_webgis:kind>Cooling Center</asu_webgis:kind>
            <asu_webgis:geom>
                <gml:Point srsName="EPSG:4326">
                    <gml:pos>-111.9281 33.4242</gml:pos>
                </gml:Point>
            </asu_webgis:geom>
        </asu_webgis:cooling_centers>
    </wfs:Insert>
</wfs:Transaction>
`;

function insertTestFeature() {
    const user = prompt("Username");
    const pass = prompt("Password");
    if (user && pass) {
        return transaction(testXML, user, pass);
    }
}

document.getElementById("dl").onclick = async function() {
    const response = await fetch(featureURL + "&outputFormat=SHAPE-ZIP&format_options=filename:cooling_centers.zip");
    const blob = await response.blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "cooling_centers.zip";
    link.click();
};

async function getWCSCapabilities() {
    const response = await fetch(WCS + "?service=WCS&version=2.0.1&request=GetCapabilities");
    const text = await response.text();
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, "text/xml");
    const coverages = xml.getElementsByTagNameNS("*", "CoverageId");
    const formats = xml.getElementsByTagNameNS("*", "formatSupported");

    for (const coverage of coverages) {
        console.log("CoverageId", coverage.textContent);
    }

    for (const format of formats) {
        console.log("formatSupported", format.textContent);
    }
}

getWCSCapabilities();

async function describeCoverage() {
    const response = await fetch(WCS + "?service=WCS&version=2.0.1&request=DescribeCoverage&coverageId=" + COV);
    const text = await response.text();
    const parser = new DOMParser();
    const xml = parser.parseFromString(text, "text/xml");
    const envelope = xml.getElementsByTagNameNS("*", "Envelope")[0];
    const lower = xml.getElementsByTagNameNS("*", "lowerCorner")[0];
    const upper = xml.getElementsByTagNameNS("*", "upperCorner")[0];
    const high = xml.getElementsByTagNameNS("*", "high")[0];
    const field = xml.getElementsByTagNameNS("*", "field")[0];
    const nil = xml.getElementsByTagNameNS("*", "nilValue")[0];

    console.log("srsName", envelope.getAttribute("srsName"));
    console.log("axisLabels", envelope.getAttribute("axisLabels"));
    console.log("lowerCorner", lower.textContent);
    console.log("upperCorner", upper.textContent);
    console.log("grid high", high.textContent);
    console.log("field", field.getAttribute("name"));

    if (nil) {
        console.log("nilValue", nil.textContent);
    } else {
        console.log("nilValue not reported");
    }
}

describeCoverage();

document.getElementById("dem").onclick = function() {
    const bounds = map.getBounds();
    const southwest = L.CRS.EPSG3857.project(bounds.getSouthWest());
    const northeast = L.CRS.EPSG3857.project(bounds.getNorthEast());

    const url = WCS + "?service=WCS&version=2.0.1" +
        "&request=GetCoverage&coverageId=" + COV +
        "&subset=X(" + southwest.x + "," + northeast.x + ")" +
        "&subset=Y(" + southwest.y + "," + northeast.y + ")" +
        "&scaleFactor=0.25&format=image/tiff";

    console.log(url);
    window.location.href = url;
};
