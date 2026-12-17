export class WindowManager {
    constructor(apps) {
        this.apps = apps;

        this.container = document.querySelector("#windows");
        this.taskbar = document.querySelector("#running-apps");
        this.template = document.querySelector("#window-template");

        this.windows = new Map();
        this.activeWindow = null;
        this.zIndex = 10;

        window.addEventListener("resize", () => {
            this.windows.forEach(({ element }) => {
                if (!element.hidden) {
                    this.clampPosition(element);
                }
            });
        });
    }

    toggleApp(id) {
    const win = this.windows.get(id);

    if (!win) {
        this.open(id);
        return;
    }

    if (win.minimized || this.activeWindow !== id) {
        this.focus(id);
        return;
    }

    this.close(id);
}

    open(id) {
        const app = this.apps[id];

        if (!app) return;

        // Restore an existing window instead of duplicating it.
        if (this.windows.has(id)) {
            this.focus(id);
            return;
        }

        const element = this.template.content
            .firstElementChild.cloneNode(true);

        element.dataset.windowId = id;
        element.style.width = `${app.width}px`;
        element.style.height = `${app.height}px`;

        element.querySelector(".window-title")
            .textContent = app.title;

        element.querySelector(".window-content")
            .textContent = app.content;

        // Cascade newly opened windows.
        const offset = (this.windows.size % 6) * 24;

        element.style.left = `${100 + offset}px`;
        element.style.top = `${24 + offset}px`;

        const taskButton = document.createElement("button");

        taskButton.className = "taskbar-app";
        taskButton.textContent = app.title;

        this.container.append(element);
        this.taskbar.append(taskButton);

        this.windows.set(id, {
            element,
            taskButton,
            minimized: false,
            cleanup: null
        });

        element.addEventListener("pointerdown", () => {
            this.focus(id);
        });

        element.addEventListener("focusin", () => {
            this.focus(id);
        });

        element.querySelector('[data-action="close"]')
            .addEventListener("click", () => this.close(id));

        element.querySelector('[data-action="minimize"]')
            .addEventListener("click", () => this.minimize(id));

        taskButton.addEventListener("click", () => {
            this.toggle(id);
        });

        this.enableDragging(element);
        this.focus(id);

        const win = this.windows.get(id);

        const cleanup = app.onMount?.({
            id,
            element,
            content: element.querySelector(".window-content"),
            windowManager: this
        });

        if (typeof cleanup === "function") {
            win.cleanup = cleanup;
        }
    }

    focus(id) {
        const win = this.windows.get(id);

        if (!win) return;

        this.windows.forEach(({ element, taskButton }) => {
            element.classList.remove("is-active");
            taskButton.classList.remove("is-active");
        });

        win.minimized = false;
        win.element.hidden = false;

        win.element.style.zIndex = ++this.zIndex;

        win.element.classList.add("is-active");
        win.taskButton.classList.add("is-active");

        this.activeWindow = id;
        this.clampPosition(win.element);
    }

    minimize(id) {
        const win = this.windows.get(id);

        if (!win) return;

        win.minimized = true;
        win.element.hidden = true;

        win.element.classList.remove("is-active");
        win.taskButton.classList.remove("is-active");

        if (this.activeWindow === id) {
            this.focusNextWindow();
        }
    }

    
    close(id) {
        const win = this.windows.get(id);

        if (!win) return;

        try {
            win.cleanup?.();
        } catch (error) {
            console.error(`Cleanup failed for ${id}:`, error);
        }

        win.element.remove();
        win.taskButton.remove();

        this.windows.delete(id);

        if (this.activeWindow === id) {
            this.focusNextWindow();
        }
    }

    toggle(id) {
        const win = this.windows.get(id);

        if (!win) return;

        if (win.minimized || this.activeWindow !== id) {
            this.focus(id);
        } else {
            this.minimize(id);
        }
    }

    focusNextWindow() {
        this.activeWindow = null;

        const visibleWindows = [...this.windows.entries()]
            .filter(([, win]) => !win.minimized)
            .sort(([, a], [, b]) => {
                return Number(b.element.style.zIndex)
                     - Number(a.element.style.zIndex);
            });

        if (visibleWindows.length) {
            this.focus(visibleWindows[0][0]);
        }
    }

    clampPosition(element) {
        const maxX = Math.max(
            0,
            this.container.clientWidth - element.offsetWidth
        );

        const maxY = Math.max(
            0,
            this.container.clientHeight - element.offsetHeight
        );

        element.style.left = `${Math.max(
            0, Math.min(element.offsetLeft, maxX)
        )}px`;

        element.style.top = `${Math.max(
            0, Math.min(element.offsetTop, maxY)
        )}px`;
    }

    enableDragging(element) {
        const titlebar = element.querySelector(".window-titlebar");

        let drag = null;

        titlebar.addEventListener("pointerdown", event => {
            if (event.target.closest("button")) return;
            if (event.button !== 0 || drag) return;

            this.focus(element.dataset.windowId);

            drag = {
                pointerId: event.pointerId,
                startX: event.clientX,
                startY: event.clientY,
                left: element.offsetLeft,
                top: element.offsetTop
            };

            titlebar.setPointerCapture(event.pointerId);
        });

        titlebar.addEventListener("pointermove", event => {
            if (!drag || drag.pointerId !== event.pointerId) {
                return;
            }

            const x = drag.left + event.clientX - drag.startX;
            const y = drag.top + event.clientY - drag.startY;

            element.style.left = `${x}px`;
            element.style.top = `${y}px`;

            this.clampPosition(element);
        });

        const stopDragging = event => {
            if (drag?.pointerId === event.pointerId) {
                drag = null;
            }
        };

        titlebar.addEventListener("pointerup", stopDragging);
        titlebar.addEventListener("pointercancel", stopDragging);
        titlebar.addEventListener("lostpointercapture", stopDragging);
    }
}
