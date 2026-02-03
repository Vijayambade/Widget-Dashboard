const API_URL = "http://localhost:5000/api";
let token = localStorage.getItem("token");
let currentTheme = "light";

// Show dashboard if logged in
if (token) {
  document.getElementById("auth-section").style.display = "none";
  document.getElementById("dashboard-section").style.display = "block";
  loadDashboard();
}

async function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  const data = await res.json();
  if (data.token) {
    token = data.token;
    localStorage.setItem("token", token);
    document.getElementById("auth-section").style.display = "none";
    document.getElementById("dashboard-section").style.display = "block";
    loadDashboard();
  } else {
    alert("Login failed!");
  }
}

function addWidget(type, content = "") {
  const widget = document.createElement("div");
  widget.className = "widget";
  widget.draggable = true;
  widget.dataset.type = type;

  if (type === "notes") {
    widget.innerHTML = `<h4>Notes</h4><textarea>${content}</textarea>`;
  } else if (type === "tasks") {
    widget.innerHTML = `<h4>Tasks</h4><input type="text" placeholder="Add task">`;
  } else if (type === "calendar") {
    widget.innerHTML = `<h4>Calendar</h4><p>${new Date().toDateString()}</p>`;
  } else if (type === "weather") {
    widget.innerHTML = `<h4>Weather</h4><p>☀️ 28°C</p>`;
  } else if (type === "news") {
    widget.innerHTML = `<h4>News</h4><p>Latest headlines...</p>`;
  }

  document.getElementById("widgets-container").appendChild(widget);
  enableDragAndDrop();
}

async function saveDashboard() {
  const widgetsData = [...document.querySelectorAll(".widget")].map(w => ({
    id: w.dataset.type + "-" + Date.now(),
    type: w.dataset.type,
    content: w.querySelector("textarea")?.value || ""
  }));

  const res = await fetch(`${API_URL}/dashboard`, {
    method: "POST",
    headers: {
      "Authorization": token,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      theme: currentTheme,
      background: currentTheme === "dark" ? "#121212" : "#f5f5f5",
      widgets: widgetsData
    })
  });

  const data = await res.json();
  console.log("Saved Dashboard:", data);
  alert("Dashboard saved!");
}

async function loadDashboard() {
  const res = await fetch(`${API_URL}/dashboard`, {
    method: "GET",
    headers: { "Authorization": token }
  });

  const data = await res.json();
  document.getElementById("widgets-container").innerHTML = "";

  // Apply saved theme
  if (data.theme) {
    currentTheme = data.theme;
    document.body.classList.toggle("dark", currentTheme === "dark");
  }

  if (data.widgets && data.widgets.length > 0) {
    data.widgets.forEach(w => addWidget(w.type, w.content));
  }
}

function toggleTheme() {
  currentTheme = currentTheme === "light" ? "dark" : "light";
  document.body.classList.toggle("dark", currentTheme === "dark");
}

function logout() {
  localStorage.removeItem("token");
  token = null;
  document.getElementById("auth-section").style.display = "block";
  document.getElementById("dashboard-section").style.display = "none";
}

function enableDragAndDrop() {
  const widgets = document.querySelectorAll(".widget");
  const container = document.getElementById("widgets-container");

  widgets.forEach(widget => {
    widget.addEventListener("dragstart", () => {
      widget.classList.add("dragging");
    });
    widget.addEventListener("dragend", () => {
      widget.classList.remove("dragging");
    });
  });
  
  function createWidget(type, content = "") {
  const widget = document.createElement("div");
  widget.classList.add("widget");
  widget.dataset.type = type;

  const title = document.createElement("h4");
  title.textContent = type.charAt(0).toUpperCase() + type.slice(1);

  const delBtn = document.createElement("button");
  delBtn.textContent = "❌";
  delBtn.classList.add("delete-btn");
  delBtn.onclick = () => {
    widget.remove(); // Remove from UI
    saveDashboard(); // Save new state to backend
  };

  widget.appendChild(title);
  widget.appendChild(delBtn);

  if (type === "notes") {
    const textarea = document.createElement("textarea");
    textarea.value = content;
    widget.appendChild(textarea);
  }

  if (type === "tasks") {
    const textarea = document.createElement("textarea");
    textarea.value = content;
    widget.appendChild(textarea);
  }

  document.getElementById("widgets-container").appendChild(widget);
}


  container.addEventListener("dragover", e => {
    e.preventDefault();
    const dragging = document.querySelector(".dragging");
    const afterElement = getDragAfterElement(container, e.clientX);
    if (afterElement == null) {
      container.appendChild(dragging);
    } else {
      container.insertBefore(dragging, afterElement);
    }
  });
}

function getDragAfterElement(container, x) {
  const elements = [...container.querySelectorAll(".widget:not(.dragging)")];
  return elements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = x - box.left - box.width / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}
