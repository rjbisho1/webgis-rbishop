
const libraryLoop = {
    name: "Library Loop",
    miles: 1.4,
    shade: 62,
    description: "Tempe Transportation Center to Tempe Public Library along the Southern Avenue tree line."
};

console.table(libraryLoop);

const routes = [
    libraryLoop,
    {
        name: "Apache Line",
        miles: 1.1,
        shade: 38,
        description: "Streetcar stops on Apache Boulevard to Escalante Community Center. The long gap is by the car lots."
    },
    {
        name: "Mill Avenue Walk",
        miles: 0.9,
        shade: 71,
        description: "Tempe Beach Park to the downtown stops. Awnings do most of the work here."
    },
    {
        name: "McClintock Crossing",
        miles: 1.6,
        shade: 29,
        description: "The McClintock and Southern stop to Kiwanis Recreation Center. Our hottest route and the one we most want fixed."
    },
    {
        name: "Rio Salado Path",
        miles: 2.1,
        shade: 48,
        description: "Rio Salado Parkway path from the light rail bridge to the Tempe Marketplace cooling station."
    }
];

console.log(routes.length);
console.log(routes[0].name);
console.log(routes[4].name);

for (const route of routes) {
    console.log(route.name);
}

console.table(routes);

function minutesFor(miles, speed) {
    return Math.round((miles / speed) * 60);
}

function speedFor(mode) {
    if (mode === "walk") {
        return 3;
    } else if (mode === "bike") {
        return 10;
    } else if (mode === "drive") {
        return 25;
    }
}

function shadeRating(percentage) {
    if (percentage < 40) {
        return "Little shade";
    } else if (percentage < 60) {
        return "Some shade";
    } else if (percentage < 80) {
        return "Mostly shaded";
    } else {
        return "Very shaded";
    }
}

function routeCard(route, mode) {
    const minutes = minutesFor(route.miles, speedFor(mode));

    let modeName = "";

    if (mode === "walk") {
        modeName = "Walk";
    } else if (mode === "bike") {
        modeName = "Bike";
    } else if (mode === "drive") {
        modeName = "Drive";
    }

    return `
        <article class="card">
            <h3>${route.name}</h3>
            <p class="meta">
                ${route.miles} miles &middot;
                <span class="badge">${route.shade}% shaded (${shadeRating(route.shade)})</span>
            </p>
            <p>${route.description}</p>
            <p class="time">${modeName}: ${minutes} min</p>
        </article>
    `;
}

function drawRoutes(mode) {
    const container = document.querySelector(".routes");

    container.innerHTML = "";

    for (const route of routes) {
        container.innerHTML += routeCard(route, mode);
    }
}

const buttons = document.querySelectorAll(".travel-modes button");

for (const button of buttons) {
    button.addEventListener("click", function () {
        const mode = button.dataset.mode;
        drawRoutes(mode);
    });
}

drawRoutes("walk");
