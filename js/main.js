import { WindowManager } from "./windowManager.js";
import { apps } from "./apps.js";
import { StartMenu } from "./startMenu.js";

const windowManager = new WindowManager(apps);
const startMenu = new StartMenu(apps, windowManager);

// Desktop icons
document.querySelectorAll(".desktop-icon")
    .forEach(icon => {
        icon.addEventListener("click", () => {
            windowManager.toggleApp(icon.dataset.app);
        });
    });

const clock = document.querySelector("#clock");

function updateClock() {
    const now = new Date();

    clock.textContent = now.toLocaleTimeString("es-CL", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
    });

    clock.dateTime = now.toISOString();
}

updateClock();
setInterval(updateClock, 1000);
