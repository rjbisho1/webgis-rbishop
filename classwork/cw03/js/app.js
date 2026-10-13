const segment1 = 1.5;
const segment2 = 1.5;
const segment3 = 1.5;

const total = segment1 + segment2 + segment3;

document.querySelector("#total").textContent =
    "The total distance is " + total + " miles.";

console.log(total);

const heatThreshold = 100;

const reportButton = document.querySelector("#report-button");

reportButton.addEventListener("click", function () {
    const site = document.querySelector("#site").value;
    const hours = Number(document.querySelector("#hours").value);
    const temperature = Number(document.querySelector("#temperature").value);

    // Convert the hours open into minutes.
    const minutesOpen = hours * 60;

    const report = document.querySelector("#report");

    if (temperature >= heatThreshold) {
        report.textContent =
            site + " is open for " + minutesOpen +
            " minutes and the temperature is " +
            temperature +
            " degrees, which is above the heat threshold.";
    } else {
        report.textContent =
            site + " is open for " + minutesOpen +
            " minutes and the temperature is " +
            temperature +
            " degrees, which is below the heat threshold.";
    }
});