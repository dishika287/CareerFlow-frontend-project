// Select important HTML elements
const addApplicationBtn = document.getElementById("addApplicationBtn");
const applicationsList = document.getElementById("applicationsList");
const searchInput = document.getElementById("searchInput");
const applicationForm = document.getElementById("applicationForm");
const newApplicationForm = document.getElementById("newApplicationForm");
const cancelFormBtn = document.getElementById("cancelFormBtn");

let applications = JSON.parse(localStorage.getItem("applications")) || [];
let editingApplicationId = null;

// Open the application form
addApplicationBtn.addEventListener("click", function () {
  applicationForm.style.display = "block";
});

// Close the application form
cancelFormBtn.addEventListener("click", function () {
  applicationForm.style.display = "none";
  newApplicationForm.reset();

  editingApplicationId = null;

  newApplicationForm.querySelector('button[type="submit"]').textContent =
    "Save Application";
});

// Save a new application
newApplicationForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const application = {
    id: Date.now(),
    company: document.getElementById("company").value,
    role: document.getElementById("role").value,
    location: document.getElementById("location").value,
    applicationDate: document.getElementById("applicationDate").value,
    jobLink: document.getElementById("jobLink").value,
    notes: document.getElementById("notes").value,
    status: "Applied",
  };

  if (editingApplicationId !== null) {
    applications = applications.map((app) =>
      app.id === editingApplicationId ? application : app,
    );

    editingApplicationId = null;
  } else {
    applications.push(application);
  }

  localStorage.setItem("applications", JSON.stringify(applications));

  editingApplicationId = null;
  newApplicationForm.querySelector('button[type="submit"]').textContent =
    "Save Application";
  newApplicationForm.reset();
  applicationForm.style.display = "none";

  displayApplications();
});

// Display applications
function displayApplications() {
  applicationsList.innerHTML = "";

  const searchText = searchInput.value.toLowerCase();

  const filteredApplications = applications.filter(function (app) {
    return (
      app.company.toLowerCase().includes(searchText) ||
      app.role.toLowerCase().includes(searchText)
    );
  });

  filteredApplications.forEach(function (application) {
    const card = document.createElement("div");

    card.style.background = "#ffffff";
    card.style.padding = "20px";
    card.style.marginTop = "15px";
    card.style.borderRadius = "10px";

    card.innerHTML = `
    <h3>${application.company}</h3>

    <p><strong>Role:</strong> ${application.role}</p>

    <p><strong>Location:</strong> ${application.location || "Not specified"}</p>

    <p><strong>Applied on:</strong> ${application.applicationDate || "Not specified"}</p>

    <p><strong>Notes:</strong> ${application.notes || "No notes added"}</p>

    ${
      application.jobLink
        ? `
        <p>
            <a href="${application.jobLink}" target="_blank" rel="noopener noreferrer">
                View Job Posting
            </a>
        </p>
    `
        : ""
    }

    <p><strong>Status:</strong> ${application.status}</p>

    <select id="status-${application.id}">
        <option value="Applied" ${application.status === "Applied" ? "selected" : ""}>Applied</option>
        <option value="Interview" ${application.status === "Interview" ? "selected" : ""}>Interview</option>
        <option value="Selected" ${application.status === "Selected" ? "selected" : ""}>Selected</option>
        <option value="Rejected" ${application.status === "Rejected" ? "selected" : ""}>Rejected</option>
    </select>

    <button onclick="updateStatus(${application.id})">
        Update Status
    </button>

    <button onclick="editApplication(${application.id})">
    Edit
    </button>
    
    <button onclick="deleteApplication(${application.id})">
        Delete
    </button>
`;

    applicationsList.appendChild(card);
  });

  updateStatistics();
  displayAllApplications();
  displayKanbanBoard();
}

function updateStatus(id) {
  const application = applications.find((app) => app.id === id);
  const selectedStatus = document.getElementById(`status-${id}`).value;

  application.status = selectedStatus;
  localStorage.setItem("applications", JSON.stringify(applications));

  displayApplications();
}

function deleteApplication(id) {
  applications = applications.filter((app) => app.id !== id);
  localStorage.setItem("applications", JSON.stringify(applications));

  displayApplications();
}

function editApplication(id) {
  const application = applications.find((app) => app.id === id);

  // Fill the form with existing information
  document.getElementById("company").value = application.company;
  document.getElementById("role").value = application.role;
  document.getElementById("location").value = application.location || "";
  document.getElementById("applicationDate").value =
    application.applicationDate || "";
  document.getElementById("jobLink").value = application.jobLink || "";
  document.getElementById("notes").value = application.notes || "";

  // Remember which application is being edited
  editingApplicationId = id;

  // Change button text
  newApplicationForm.querySelector('button[type="submit"]').textContent =
    "Update Application";

  // Show form
  applicationForm.style.display = "block";
}

function updateStatistics() {
  document.getElementById("totalApplications").textContent =
    applications.length;

  document.getElementById("interviews").textContent = applications.filter(
    (app) => app.status === "Interview",
  ).length;

  document.getElementById("selected").textContent = applications.filter(
    (app) => app.status === "Selected",
  ).length;

  document.getElementById("rejected").textContent = applications.filter(
    (app) => app.status === "Rejected",
  ).length;
  updateAnalytics();
}

function updateAnalytics() {
  const statusChart = document.getElementById("statusChart");

  const statuses = ["Applied", "Interview", "Selected", "Rejected"];

  const total = applications.length;
  const selected = applications.filter(
    (app) => app.status === "Selected",
  ).length;

  // Calculate selection rate
  const selectionRate = total === 0 ? 0 : Math.round((selected / total) * 100);

  document.getElementById("selectionRate").textContent = selectionRate + "%";

  document.getElementById("selectionProgress").style.width =
    selectionRate + "%";

  document.getElementById("selectionSummary").textContent =
    `${selected} selected out of ${total} applications`;

  // Display application status breakdown
  statusChart.innerHTML = "";

  statuses.forEach(function (status) {
    const count = applications.filter((app) => app.status === status).length;

    const percentage = total === 0 ? 0 : Math.round((count / total) * 100);

    statusChart.innerHTML += `
            <div class="status-row">
                <div style="width: 100%;">
                    <div style="display: flex; justify-content: space-between;">
                        <span>${status}</span>
                        <span>${count} (${percentage}%)</span>
                    </div>

                    <div class="status-bar">
                        <div class="status-fill"
                             style="width: ${percentage}%;">
                        </div>
                    </div>
                </div>
            </div>
        `;
  });
}

function displayAllApplications() {
  const allApplicationsList = document.getElementById("allApplicationsList");
  const settingsPage = document.getElementById("settingsPage");
  const kanbanPage = document.getElementById("kanbanPage");
  const searchValue = document
    .getElementById("allApplicationsSearch")
    .value.toLowerCase();
  const selectedStatus = document.getElementById("statusFilter").value;
  const sortBy = document.getElementById("sortBy").value;

  const filteredApplications = applications.filter(function (app) {
    const matchesSearch =
      app.company.toLowerCase().includes(searchValue) ||
      app.role.toLowerCase().includes(searchValue);

    const matchesStatus =
      selectedStatus === "All" || app.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });
  // Sort the filtered applications
  if (sortBy === "newest") {
    filteredApplications.sort(
      (a, b) => new Date(b.applicationDate) - new Date(a.applicationDate),
    );
  } else if (sortBy === "oldest") {
    filteredApplications.sort(
      (a, b) => new Date(a.applicationDate) - new Date(b.applicationDate),
    );
  } else if (sortBy === "companyAZ") {
    filteredApplications.sort((a, b) => a.company.localeCompare(b.company));
  } else if (sortBy === "companyZA") {
    filteredApplications.sort((a, b) => b.company.localeCompare(a.company));
  }

  if (filteredApplications.length === 0) {
    allApplicationsList.innerHTML = "<p>No matching applications found.</p>";
    return;
  }

  allApplicationsList.innerHTML = "";

  filteredApplications.forEach(function (app) {
    const card = document.createElement("div");
    card.className = "application-card";

    card.innerHTML = `
            <h3>${app.company}</h3>
            <p>${app.role}</p>
            <p>Location: ${app.location || "Not specified"}</p>
            <p>Date: ${app.applicationDate || "Not specified"}</p>
            <p>Status: ${app.status}</p>

            <button onclick="editApplication('${app.id}')">Edit</button>
            <button onclick="deleteApplication('${app.id}')">Delete</button>
        `;

    allApplicationsList.appendChild(card);
  });
}

// Update the Applications page when searching or filtering
document
  .getElementById("allApplicationsSearch")
  .addEventListener("input", displayAllApplications);

document
  .getElementById("statusFilter")
  .addEventListener("change", displayAllApplications);
document
  .getElementById("sortBy")
  .addEventListener("change", displayAllApplications);
displayApplications();
searchInput.addEventListener("input", displayApplications);

// Sidebar navigation
const dashboardLink = document.getElementById("dashboardLink");
const applicationsLink = document.getElementById("applicationsLink");
const settingsLink = document.getElementById("settingsLink");
const kanbanLink = document.getElementById("kanbanLink");

const dashboardPage = document.getElementById("dashboardPage");
const allApplicationsPage = document.getElementById("allApplicationsPage");
const pageTitle = document.getElementById("pageTitle");

function showPage(page) {
  // Hide all pages
  dashboardPage.style.display = "none";
  allApplicationsPage.style.display = "none";
  settingsPage.style.display = "none";
  kanbanPage.style.display = "none";

  // Remove active styling from all links
  dashboardLink.classList.remove("active");
  applicationsLink.classList.remove("active");
  settingsLink.classList.remove("active");
  kanbanLink.classList.remove("active");

  // Show the selected page
  if (page === "dashboard") {
    dashboardPage.style.display = "block";
    pageTitle.textContent = "Dashboard";
    dashboardLink.classList.add("active");
  } else if (page === "applications") {
    allApplicationsPage.style.display = "block";
    pageTitle.textContent = "Applications";
    applicationsLink.classList.add("active");
  } else if (page === "settings") {
    settingsPage.style.display = "block";
    pageTitle.textContent = "Settings";
    settingsLink.classList.add("active");
  } else if (page === "kanban") {
    kanbanPage.style.display = "block";
    pageTitle.textContent = "Kanban Board";
    kanbanLink.classList.add("active");
  }
}

// Sidebar click events
dashboardLink.addEventListener("click", function (event) {
  event.preventDefault();
  showPage("dashboard");
});

applicationsLink.addEventListener("click", function (event) {
  event.preventDefault();
  showPage("applications");
});

settingsLink.addEventListener("click", function (event) {
  event.preventDefault();
  showPage("settings");
});

kanbanLink.addEventListener("click", function (event) {
  event.preventDefault();
  showPage("kanban");
});

function exportApplications() {
  if (applications.length === 0) {
    alert("No applications available to export!");
    return;
  }

  const headers = [
    "Company",
    "Role",
    "Location",
    "Application Date",
    "Status",
    "Job Link",
    "Notes",
  ];

  const rows = applications.map(function (app) {
    return [
      app.company,
      app.role,
      app.location,
      app.applicationDate,
      app.status,
      app.jobLink,
      app.notes,
    ];
  });

  const csvContent = [headers, ...rows]
    .map((row) =>
      row
        .map((value) => `"${String(value || "").replace(/"/g, '""')}"`)
        .join(","),
    )
    .join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "CareerFlow_Applications.csv";
  link.click();

  URL.revokeObjectURL(url);
}
document
  .getElementById("exportBtn")
  .addEventListener("click", exportApplications);

function clearAllApplications() {
  const confirmDelete = confirm(
    "Are you sure you want to delete ALL your applications? This action cannot be undone.",
  );

  if (confirmDelete) {
    applications = [];

    localStorage.removeItem("applications");

    displayApplications();

    alert("All applications have been deleted!");
  }
}

document
  .getElementById("clearDataBtn")
  .addEventListener("click", clearAllApplications);

const themeBtn = document.getElementById("themeBtn");

// Load the saved theme when the website opens
const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
  document.body.classList.add("dark-mode");
  themeBtn.textContent = "Enable Light Mode";
}

// Toggle and save the theme
themeBtn.addEventListener("click", function () {
  document.body.classList.toggle("dark-mode");

  if (document.body.classList.contains("dark-mode")) {
    themeBtn.textContent = "Enable Light Mode";
    localStorage.setItem("theme", "dark");
  } else {
    themeBtn.textContent = "Enable Dark Mode";
    localStorage.setItem("theme", "light");
  }
});
function displayKanbanBoard() {
  const columns = {
    Applied: document.getElementById("appliedColumn"),
    Interview: document.getElementById("interviewColumn"),
    Selected: document.getElementById("selectedColumn"),
    Rejected: document.getElementById("rejectedColumn"),
  };

  // Clear all columns first
  Object.values(columns).forEach((column) => {
    column.innerHTML = "";
  });

  // Put each application in its correct column
  applications.forEach(function (app) {
    const card = document.createElement("div");
    card.className = "kanban-card";

    card.innerHTML = `
    <h4>${app.company}</h4>
    <p>${app.role}</p>
    <p>${app.applicationDate || "Date not specified"}</p>

    <select onchange="updateKanbanStatus('${app.id}', this.value)">
        <option value="Applied" ${app.status === "Applied" ? "selected" : ""}>Applied</option>
        <option value="Interview" ${app.status === "Interview" ? "selected" : ""}>Interview</option>
        <option value="Selected" ${app.status === "Selected" ? "selected" : ""}>Selected</option>
        <option value="Rejected" ${app.status === "Rejected" ? "selected" : ""}>Rejected</option>
    </select>
  `;

    columns[app.status].appendChild(card);
  });

  // Show a message if a column is empty
  Object.keys(columns).forEach(function (status) {
    if (columns[status].children.length === 0) {
      columns[status].innerHTML = `
        <div class="kanban-empty">
            <p>No applications yet</p>
            <span>Applications will appear here.</span>
        </div>
    `;
    }
  });
}
function updateKanbanStatus(id, newStatus) {
  const application = applications.find((app) => app.id === Number(id));

  if (application) {
    application.status = newStatus;

    localStorage.setItem("applications", JSON.stringify(applications));

    displayKanbanBoard();
    updateStatistics();
    displayAllApplications();
  }
}
