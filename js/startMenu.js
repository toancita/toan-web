
export class StartMenu {
    constructor(apps, windowManager) {
        this.apps = apps;
        this.windowManager = windowManager;

        this.button = document.querySelector("#start-button");
        this.menu = document.querySelector("#start-menu");
        this.items = this.menu.querySelector(".start-menu-items");

        this.render();
        this.bindEvents();
    }

    render() {
        this.items.replaceChildren();

        Object.entries(this.apps).forEach(([id, app]) => {
            const item = document.createElement("button");
            const icon = document.createElement("span");
            const label = document.createElement("span");

            item.className = "start-menu-item";
            item.type = "button";

            icon.className = "icon-placeholder";
            icon.setAttribute("aria-hidden", "true");

            label.textContent = app.title;

            item.append(icon, label);

            item.addEventListener("click", () => {
                this.windowManager.open(id);
                this.close();
                this.button.focus();
            });

            this.items.append(item);
        });
    }

    open() {
        this.menu.hidden = false;
        this.button.setAttribute("aria-expanded", "true");
    }

    close() {
        this.menu.hidden = true;
        this.button.setAttribute("aria-expanded", "false");
    }

    toggle() {
        if (this.menu.hidden) {
            this.open();
        } else {
            this.close();
        }
    }

    bindEvents() {
        this.button.addEventListener("click", () => {
            this.toggle();
        });

        document.addEventListener("pointerdown", event => {
            if (
                !this.menu.contains(event.target) &&
                !this.button.contains(event.target)
            ) {
                this.close();
            }
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape" && !this.menu.hidden) {
                this.close();
                this.button.focus();
            }
        });
    }
}
