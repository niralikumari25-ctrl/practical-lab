
// Backend API URL
const API_URL = "http://localhost:3000/api/tasks";

let tasks = [];
let editId = null;

// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const taskList = document.getElementById("taskList");
const submitBtn = document.getElementById("submitBtn");

// Fetch all tasks from MongoDB
async function getTasks() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch tasks");
        }

        tasks = await response.json();

        displayTasks();

    } catch (error) {
        console.log("Error:", error.message);
        taskList.textContent = "Unable to load tasks. Please check backend.";
    }
}

// Add or Update Task
taskForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = taskInput.value.trim();
    const date = taskDate.value;

    if (!name || !date) {
        alert("Please enter task name and date");
        return;
    }

    const taskData = {
        name: name,
        date: date
    };

    try {
        let response;

        if (editId !== null) {
            // Update existing task
            response = await fetch(`${API_URL}/${editId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(taskData)
            });

        } else {
            // Add new task
            response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(taskData)
            });
        }

        if (!response.ok) {
            throw new Error("Task operation failed");
        }

        editId = null;
        submitBtn.textContent = "Add Task";

        taskForm.reset();

        getTasks();

    } catch (error) {
        alert(error.message);
    }
});

// Display all tasks
function displayTasks() {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty">No tasks added yet.</p>';
    }

    tasks.forEach(function(task) {

        const item = document.createElement("div");
        item.className = "task-item";

        if (task.completed) {
            item.classList.add("completed");
        }

        const info = document.createElement("div");
        info.className = "task-info";

        const heading = document.createElement("h3");
        heading.textContent = task.name;

        const date = document.createElement("p");
        date.textContent = "Due Date: " + task.date.slice(0, 10);

        const status = document.createElement("p");
        status.textContent = task.completed
            ? "Status: Completed"
            : "Status: Pending";

        info.append(heading, date, status);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        // Complete / Undo button
        const completeBtn = document.createElement("button");
        completeBtn.className = "complete-btn";
        completeBtn.textContent = task.completed
            ? "Undo"
            : "Complete";

        completeBtn.addEventListener("click", async function() {
            try {
                const response = await fetch(`${API_URL}/${task._id}`, {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        completed: !task.completed
                    })
                });

                if (!response.ok) {
                    throw new Error("Status update failed");
                }

                getTasks();

            } catch (error) {
                alert(error.message);
            }
        });

        // Edit button
        const editBtn = document.createElement("button");
        editBtn.className = "edit-btn";
        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", function() {
            taskInput.value = task.name;
            taskDate.value = task.date.slice(0, 10);

            editId = task._id;

            submitBtn.textContent = "Update Task";
            taskInput.focus();
        });

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", async function() {

            if (confirm("Are you sure you want to delete this task?")) {
                try {
                    const response = await fetch(`${API_URL}/${task._id}`, {
                        method: "DELETE"
                    });

                    if (!response.ok) {
                        throw new Error("Delete failed");
                    }

                    getTasks();

                } catch (error) {
                    alert(error.message);
                }
            }
        });

        actions.append(completeBtn, editBtn, deleteBtn);

        item.append(info, actions);

        taskList.appendChild(item);
    });

    updateStats();
}

// Update statistics
function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("completedTasks").textContent = completed;
}

// Load tasks when page opens
getTasks();
