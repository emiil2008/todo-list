const container = document.getElementById("container");
const createContainer = document.getElementById("create-container");
const itemsContainer = document.getElementById("items-container");

const statusBar = document.getElementById("status-bar");
const statusItems = statusBar.querySelectorAll("p");

new Sortable(itemsContainer, {
    handle: ".fa-bars",
    draggable: ".todo-item",
    animation: 150,
    onMove: (e) => e.related.classList.contains("todo-item"),
    onEnd: saveTodos
});

  //-------------------//
 //     FUNCTIONS     //
//-------------------//

function formatDeadline(datetime) {
    const diffMs = new Date(datetime).getTime() - Date.now();
    if (diffMs <= 0) return "Overdue!"; // Make item BG red.

    const units = [
        { label: "y", ms: 365 * 24 * 60 * 60 * 1000 },
        { label: "mon", ms: 30 * 24 * 60 * 60 * 1000 },
        { label: "w", ms: 7 * 24 * 60 * 60 * 1000 },
        { label: "d", ms: 24 * 60 * 60 * 1000 },
        { label: "h", ms: 60 * 60 * 1000 },
        { label: "m", ms: 60 * 1000 }
    ];

    let remaining =  diffMs;
    const parts = [];

    for (const unit of units) {
        const value = Math.floor(remaining / unit.ms);

        if (value > 0) {
            parts.push(`${value}${unit.label}`);
            remaining %= unit.ms;
        }

        if (parts.length === 2) break;
    }

    return parts.length > 0 ? parts.join(" ") : `&lt;1m`;
}

function updateStatus() {
    const items = itemsContainer.querySelectorAll(".todo-item");
    let overdue = 0;
    let incomplete = 0;
    let completed = 0;

    items.forEach((item) => {
        if (item.classList.contains("completed")) {
            completed++;
        } else if (item.classList.contains("overdue")) {
            overdue++;
        } else {
            incomplete++;
        }
    });

    document.getElementById("status-overdue").textContent = overdue;
    document.getElementById("status-incomplete").textContent = incomplete;
    document.getElementById("status-completed").textContent = completed;
}

function updateDeadlines() {
    const items = itemsContainer.querySelectorAll(".todo-item");
    
    items.forEach((item) => {
        const deadline = item.dataset.deadline;
        if (!deadline) return;

        const text = formatDeadline(deadline);
        const deadlineEl = item.querySelector(".item-deadline");

        deadlineEl.innerHTML = `${text} <i class="fa-regular fa-clock"></i>`;
        item.classList.toggle("overdue", text === "Overdue!");
    });
}

function saveTodos() {
    const todos = [];

    itemsContainer.querySelectorAll(".todo-item").forEach((item) => {
        const isEditing = item.querySelector(".edit");
        const title = isEditing ? item.querySelector(".edit-title").value : item.querySelector(".item-title").textContent;
        const desc = isEditing ? item.querySelector(".edit-description").value : item.querySelector(".item-description").textContent;

        todos.push({
            title: title,
            desc: desc,
            deadline: item.dataset.deadline || "",
            completed: item.classList.contains("completed")
        });
    });

    localStorage.setItem("todos", JSON.stringify(todos));
}

function loadTodos() {
    const saved = JSON.parse(localStorage.getItem("todos")) || [];

    saved.forEach((todo) => {
        const countdownText = todo.deadline ? formatDeadline(todo.deadline) : "-";
        const completedClass = todo.completed ? "completed" : "";

        const newTodo = `
            <div class="todo-item ${completedClass}" data-deadline="${todo.deadline}">
                <p class="item-deadline">${countdownText} <i class="fa-regular fa-clock"></i></p>
                <i class="fa-solid fa-bars"></i><hr>
                <div>
                    <h2 class="item-title">${todo.title}</h2>
                    <p class="item-description">${todo.desc}</p>
                </div>
            </div>
        `;

        itemsContainer.insertAdjacentHTML("beforeend", newTodo);
    });

    updateDeadlines();
    updateStatus();
}

  //----------------------//
 //     CREATE TO-DO     //
//----------------------//

createContainer.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = document.getElementById("todo-title").value.trim();
    const desc = document.getElementById("todo-description").value.trim();
    const datetime = document.getElementById("todo-datetime").value;

    if (datetime) {
        if (new Date(datetime).getTime() < Date.now() + 5 * 60 * 1000) {
            alert("Deadline must be at least 5 minutes in the future.");
            return;
        }
    }

    const countdownText = datetime ? formatDeadline(datetime) : "-";

    const newTodo = `
        <div class="todo-item" data-deadline="${datetime}">
            <p class="item-deadline" >${countdownText} <i class="fa-regular fa-clock"></i></p>
            <i class="fa-solid fa-bars"></i><hr>
            <div>
                <h2 class="item-title">${title}</h2>
                <p class="item-description">${desc}</p>
            </div>
        </div>
    `;

    itemsContainer.insertAdjacentHTML("beforeend", newTodo);
    createContainer.reset();

    updateStatus();
    saveTodos();
});

  //-------------------//
 //     ITEM MENU     //
//-------------------//

const closeMenu = () => {
    document.getElementById("item-menu")?.remove();
};

container.addEventListener("contextmenu", (e) => {
    const item = e.target.closest(".todo-item");
    if (!item) return;
    if (item.querySelector(".edit")) return;

    e.preventDefault();
    closeMenu();

    const newMenu = document.createElement("div");
    newMenu.id = "item-menu";

    newMenu.addEventListener("contextmenu", (event) => event.preventDefault());
    newMenu.addEventListener("mouseleave", closeMenu);

    container.append(newMenu);

    const containerRect = itemsContainer.getBoundingClientRect();
    const menuWidth = newMenu.offsetWidth;
    const offset = 10;

    let left = e.clientX - offset;
    if (left + menuWidth > containerRect.right + 5) {
        left = e.clientX - menuWidth + offset;
    }

    newMenu.style.left = `${left}px`;
    newMenu.style.top = `${e.clientY - offset}px`;

    const newCheckBtn = document.createElement("button");
    newCheckBtn.id = "check-btn";
    newCheckBtn.innerHTML = `<i class='fa-solid fa-check'></i> ${item.classList.contains("completed") ? "Uncheck" : "Check"}`;

    const newEditBtn = document.createElement("button");
    newEditBtn.id = "edit-btn";
    newEditBtn.innerHTML = "<i class='fa-solid fa-pen'></i> Edit";

    if (itemsContainer.querySelector(".edit")) {
        newEditBtn.disabled = true;
    }
    
    const newDeleteBtn = document.createElement("button");
    newDeleteBtn.id = "delete-btn";
    newDeleteBtn.innerHTML = "<i class='fa-solid fa-trash'></i> Delete";

    newMenu.append(newCheckBtn);
    newMenu.append(newEditBtn);
    newMenu.append(newDeleteBtn);

    newCheckBtn.addEventListener("click", () => {
        closeMenu();
        item.classList.toggle("completed");
        updateStatus();
        saveTodos();
    });

    newEditBtn.addEventListener("click", () => {
        closeMenu();

        const contentDiv = item.querySelector("div");
        if (contentDiv.classList.contains("edit")) return;

        const oldTitle = contentDiv.querySelector(".item-title").textContent;
        const oldDesc = contentDiv.querySelector(".item-description").textContent;

        contentDiv.classList.add("edit");
        contentDiv.innerHTML = `
            <input type="text" class="edit-title" placeholder="Title">
            <textarea class="edit-description" placeholder="Description..."></textarea>
            <p class="info-text">- You cannot edit deadline timeset.</p>
            <div class="edit-buttons" style="display: flex; gap: 6px;">
                <button type="button" class="edit-btn" id="accept-btn">Accept</button>
                <button type="button" class="edit-btn" id="cancel-btn">Cancel</button>
            </div>
        `;

        const titleInput = contentDiv.querySelector(".edit-title");
        const descInput = contentDiv.querySelector(".edit-description");
        titleInput.value = oldTitle;
        descInput.value = oldDesc;
        titleInput.focus();

        const exitEdit = (titleText, descText) => {
            contentDiv.classList.remove("edit");
            contentDiv.innerHTML = "";

            const h2 = document.createElement("h2");
            h2.className = "item-title";
            h2.textContent = titleText;

            const p = document.createElement("p");
            p.className = "item-description";
            p.textContent = descText;

            contentDiv.append(h2, p);
        };

        contentDiv.querySelector("#accept-btn").addEventListener("click", () => {
            const newTitle = titleInput.value.trim();
            if (!newTitle) {
                alert("Title cannot be empty.");
                return;
            }
            exitEdit(newTitle, descInput.value.trim());
            saveTodos();
        });

        contentDiv.querySelector("#cancel-btn").addEventListener("click", () => {
            exitEdit(oldTitle, oldDesc);
        });
    });

    newDeleteBtn.addEventListener("click", () => {
        closeMenu();
        item.remove();
        updateStatus();
        saveTodos();
    });
});

document.addEventListener("click", (e) => {
    if (!e.target.closest("#item-menu")) {
        closeMenu();
    }
});

  //----------------------------------//
 //     UPDATE DEADLINES & STATUS    //
//----------------------------------//

setInterval(() => {
    updateDeadlines();
    updateStatus();
}, 15000);

document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
        updateDeadlines();
        updateStatus();
    }
});

loadTodos();