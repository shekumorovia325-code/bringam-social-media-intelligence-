// BringAm Social Media Market Intelligence
// This starter application stores records in this browser using LocalStorage.

const sampleRecords = [
  { id: 1, platform: "Facebook", title: "BringAm launch awareness", date: "2026-12-20", reach: 12000, likes: 520, comments: 85, shares: 65, views: 18000 },
  { id: 2, platform: "Instagram", title: "Restaurant partner spotlight", date: "2026-12-19", reach: 9500, likes: 610, comments: 72, shares: 88, views: 14500 },
  { id: 3, platform: "TikTok", title: "How BringAm works", date: "2026-12-18", reach: 15000, likes: 890, comments: 140, shares: 210, views: 22000 },
  { id: 4, platform: "Facebook", title: "Customer experience post", date: "2026-12-14", reach: 4300, likes: 240, comments: 40, shares: 31, views: 11500 }
];

const SUPPORTED_PLATFORMS = ["Facebook", "Instagram", "TikTok"];
const STORAGE_KEY = "bringamMarketingRecords";
const REPORTS_STORAGE_KEY = "bringamManagerReports";
let records = loadRecords();
let reports = loadReports();
let engagementChart;
let platformChart;
let activeUser = null;
let editingRecordId = null;

// Demo-only accounts. In a production system, credentials must be checked by a secure server.
const demoUsers = [
  { email: "ceo@bringam.com", password: "CEO123", name: "BringAm CEO", role: "CEO", pages: ["dashboard", "reports"] },
  { email: "social@bringam.com", password: "Manager123", name: "Social Media Manager", role: "Social Media Manager", pages: ["dashboard", "accounts", "content", "audience", "reports"] },
  { email: "staff@bringam.com", password: "Staff123", name: "Social Media Staff", role: "Staff", pages: ["dashboard", "accounts", "content"] }
];

function loadRecords() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : sampleRecords;
}
function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}
function loadReports() {
  const saved = localStorage.getItem(REPORTS_STORAGE_KEY);
  return saved ? JSON.parse(saved) : [];
}
function saveReports() {
  localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
}
function canManagePerformanceRecords() {
  return Boolean(activeUser && activeUser.role === "Staff");
}
function supportedRecords() {
  return records.filter(record => SUPPORTED_PLATFORMS.includes(record.platform));
}
function getEngagement(record) {
  return Number(record.likes) + Number(record.comments) + Number(record.shares);
}
function getRate(record) {
  return Number(record.reach) > 0 ? (getEngagement(record) / Number(record.reach)) * 100 : 0;
}
function number(value) {
  return Number(value || 0).toLocaleString("en-US");
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}

function filteredRecords() {
  const platform = document.getElementById("platformFilter").value;
  const availableRecords = supportedRecords();
  return platform === "All" ? availableRecords : availableRecords.filter(record => record.platform === platform);
}

function updateDashboard() {
  const list = filteredRecords();
  const totals = list.reduce((sum, item) => {
    sum.followers += 0; // Followers are not entered in this first version.
    sum.engagement += getEngagement(item);
    sum.reach += Number(item.reach);
    sum.views += Number(item.views);
    return sum;
  }, { followers: 0, engagement: 0, reach: 0, views: 0 });

  document.getElementById("followersValue").textContent = "15,500";
  document.getElementById("engagementValue").textContent = number(totals.engagement);
  document.getElementById("reachValue").textContent = number(totals.reach);
  document.getElementById("impressionsValue").textContent = number(totals.views);
  renderRecentTable(list);
  updateCharts(list);
}

function renderRecentTable(list) {
  const body = document.getElementById("recordsTable");
  const latest = [...list].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  body.innerHTML = latest.length ? latest.map(item => `
    <tr>
      <td><span class="platform-pill">${escapeHTML(item.platform)}</span></td>
      <td>${escapeHTML(item.title)}</td>
      <td>${escapeHTML(item.enteredBy || "Not recorded")}</td>
      <td>${number(item.reach)}</td>
      <td>${number(getEngagement(item))}</td>
      <td class="rate">${getRate(item).toFixed(1)}%</td>
    </tr>`).join("") : `<tr><td colspan="6">No records for this platform yet.</td></tr>`;
}

function updateCharts(list) {
  if (typeof Chart === "undefined") return;
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthly = [650, 780, 900, 1050, 1180, 1350, 1500, 1640, 1800, 1950, 2100, 2200];
  if (engagementChart) engagementChart.destroy();
  engagementChart = new Chart(document.getElementById("engagementChart"), {
    type: "line",
    data: { labels: monthNames, datasets: [{ label: "Engagement", data: monthly, borderColor: "#4778e8", backgroundColor: "#4778e81a", fill: true, tension: .38, pointRadius: 3, pointBackgroundColor: "#4778e8" }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: "#edf0f5" }, ticks: { font: { size: 13 } } }, x: { grid: { display: false }, ticks: { font: { size: 13 } } } } }
  });

  const platforms = SUPPORTED_PLATFORMS;
  const values = platforms.map(platform => list.filter(item => item.platform === platform).reduce((sum, item) => sum + getEngagement(item), 0));
  if (platformChart) platformChart.destroy();
  platformChart = new Chart(document.getElementById("platformChart"), {
    type: "bar",
    data: { labels: platforms, datasets: [{ data: values, backgroundColor: ["#4778e8", "#e66b9b", "#252b36", "#399a78", "#63a8d8"], borderRadius: 5, maxBarThickness: 30 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, grid: { color: "#edf0f5" }, ticks: { font: { size: 13 } } }, x: { grid: { display: false }, ticks: { font: { size: 13 } } } } }
  });
}

function renderAllRecords() {
  const body = document.getElementById("allRecordsTable");
  const sorted = supportedRecords().sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById("recordCount").textContent = `${sorted.length} records`;
  body.innerHTML = sorted.length ? sorted.map(item => `
    <tr>
      <td><span class="platform-pill">${escapeHTML(item.platform)}</span></td>
      <td>${escapeHTML(item.title)}</td><td>${escapeHTML(item.date)}</td>
      <td>${escapeHTML(item.enteredBy || "Not recorded")}</td>
      <td>${number(item.reach)}</td><td>${number(item.likes)}</td><td>${number(item.comments)}</td><td>${number(item.shares)}</td>
      <td class="rate">${getRate(item).toFixed(1)}%</td>
      <td>${canManagePerformanceRecords() ? `<div class="record-actions"><button class="text-button edit-record" data-id="${item.id}">Edit</button><button class="text-button delete-record" data-id="${item.id}">Delete</button></div>` : `<span class="muted">View only</span>`}</td>
    </tr>`).join("") : `<tr><td colspan="10">No records have been added.</td></tr>`;
}

function renderReports() {
  const isManager = activeUser && activeUser.role === "Social Media Manager";
  document.getElementById("reportComposer").classList.toggle("hidden", !isManager);
  document.getElementById("reportsSubtitle").textContent = isManager
    ? "Write and send an update to the CEO."
    : "Reports submitted by the Social Media Manager.";
  document.getElementById("reportListSubtitle").textContent = isManager
    ? "Reports you have submitted."
    : "Reports sent to you for review.";

  const sortedReports = [...reports].sort((a, b) => b.sentAt.localeCompare(a.sentAt));
  document.getElementById("reportList").innerHTML = sortedReports.length
    ? sortedReports.map(report => `
      <article class="panel report-card">
        <div class="report-card-heading">
          <h3>${escapeHTML(report.subject)}</h3>
          <time datetime="${escapeHTML(report.sentAt)}">${escapeHTML(new Date(report.sentAt).toLocaleString())}</time>
        </div>
        <p class="report-author">From ${escapeHTML(report.author)} to CEO</p>
        <div class="report-message">${escapeHTML(report.message)}</div>
      </article>`).join("")
    : `<div class="panel report-empty">No reports have been submitted yet.</div>`;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

function openModal(record = null) {
  const form = document.getElementById("performanceForm");
  form.reset();
  editingRecordId = record ? record.id : null;
  document.getElementById("performanceModalTitle").textContent = record
    ? "Edit social media performance"
    : "Add social media performance";
  document.getElementById("saveRecordButton").textContent = record ? "Save changes" : "Save record";
  if (record) {
    for (const field of ["platform", "date", "title", "enteredBy", "reach", "likes", "comments", "shares", "views"]) {
      form.elements.namedItem(field).value = record[field] === undefined ? "" : record[field];
    }
  } else {
    form.elements.namedItem("date").value = new Date().toISOString().slice(0, 10);
  }
  document.getElementById("performanceModal").classList.remove("hidden");
}
function closeModal() {
  document.getElementById("performanceModal").classList.add("hidden");
  editingRecordId = null;
}

const pageInfo = {
  accounts: ["Social Media Platforms", "Keep a record of the social platforms used by BringAm.", "Record the platform and performance of each published post."],
  content: ["Content Performance", "Understand how individual posts perform.", "Enter post reach, likes, comments, shares and views to compare content performance."],
  audience: ["Audience Insights", "Review audience response and engagement.", "Use recorded engagement and reach to understand how audiences respond to BringAm content."],
  competitors: ["Competitor Analysis", "Organise observations about other businesses in the market.", "This starter section is a placeholder. Later, add competitor names, public follower counts, posting frequency and market observations."],
};

function showPage(page) {
  if (!activeUser || !activeUser.pages.includes(page)) {
    if (activeUser) showToast("Your account does not have permission to open that section.");
    return;
  }
  const dashboard = document.getElementById("dashboardPage");
  const recordsPage = document.getElementById("recordsPage");
  const reportsPage = document.getElementById("reportsPage");
  const simplePage = document.getElementById("simplePage");
  dashboard.classList.add("hidden");
  recordsPage.classList.add("hidden");
  reportsPage.classList.add("hidden");
  simplePage.classList.add("hidden");

  document.querySelectorAll(".nav-link").forEach(link => link.classList.toggle("active", link.dataset.page === page));
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("menuButton").setAttribute("aria-expanded", "false");

  if (page === "dashboard") {
    dashboard.classList.remove("hidden");
    document.getElementById("pageName").textContent = "Dashboard";
  } else if (page === "accounts") {
    recordsPage.classList.remove("hidden");
    document.getElementById("recordsTitle").textContent = "Social Media Performance";
    document.getElementById("recordsSubtitle").textContent = "View the platforms and performance records entered by your team.";
    document.getElementById("pageName").textContent = "Social Accounts";
    renderAllRecords();
  } else if (page === "reports") {
    reportsPage.classList.remove("hidden");
    document.getElementById("pageName").textContent = "Reports";
    renderReports();
  } else {
    const info = pageInfo[page];
    simplePage.classList.remove("hidden");
    document.getElementById("simpleTitle").textContent = info[0];
    document.getElementById("simpleSubtitle").textContent = info[1];
    document.getElementById("simpleDescription").textContent = info[2];
    document.getElementById("pageName").textContent = info[0];
    const availableRecords = supportedRecords();
    document.getElementById("simpleRecords").textContent = availableRecords.length;
    document.getElementById("simplePlatforms").textContent = new Set(availableRecords.map(item => item.platform)).size;
    const totalReach = availableRecords.reduce((sum, item) => sum + Number(item.reach), 0);
    const totalEngagement = availableRecords.reduce((sum, item) => sum + getEngagement(item), 0);
    document.getElementById("simpleRate").textContent = totalReach ? `${(totalEngagement / totalReach * 100).toFixed(1)}%` : "0%";
  }
}


function applyUserSession(user) {
  activeUser = user;
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("currentUserName").textContent = user.name;
  document.getElementById("currentUserRole").textContent = user.role;
  document.getElementById("avatarInitials").textContent = user.name.split(/\s+/).map(part => part[0]).join("").slice(0, 3).toUpperCase();
  document.getElementById("logoutButton").setAttribute("aria-label", `Sign out ${user.name}`);
  document.getElementById("logoutButton").title = `Sign out ${user.name}`;

  document.querySelectorAll(".nav-link").forEach(link => {
    const allowed = user.pages.includes(link.dataset.page);
    link.classList.toggle("hidden", !allowed);
  });

  document.getElementById("addPostButton").classList.toggle("hidden", !canManagePerformanceRecords());
  document.getElementById("recordsAddButton").classList.toggle("hidden", !canManagePerformanceRecords());
  document.getElementById("simpleAddButton").classList.toggle("hidden", !canManagePerformanceRecords());
  document.getElementById("viewAllButton").classList.toggle("hidden", !user.pages.includes("accounts"));

  showPage("dashboard");
}

function signOut() {
  const signedOutUser = activeUser;
  activeUser = null;
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("menuButton").setAttribute("aria-expanded", "false");
  document.getElementById("loginForm").reset();
  document.getElementById("loginError").classList.add("hidden");
  document.getElementById("loginScreen").classList.remove("hidden");
  showToast(signedOutUser ? `${signedOutUser.name} signed out.` : "You have signed out.");
}

function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const user = demoUsers.find(account => account.email === email && account.password === password);

  if (!user) {
    document.getElementById("loginError").classList.remove("hidden");
    return;
  }

  document.getElementById("loginError").classList.add("hidden");
  applyUserSession(user);
  showToast(`Welcome, ${user.name}.`);
}


document.addEventListener("DOMContentLoaded", () => {
  updateDashboard();
  document.getElementById("loginForm").addEventListener("submit", handleLogin);
  document.getElementById("logoutButton").addEventListener("click", signOut);
  document.getElementById("platformFilter").addEventListener("change", updateDashboard);
  document.getElementById("addPostButton").addEventListener("click", () => openModal());
  document.getElementById("recordsAddButton").addEventListener("click", () => openModal());
  document.getElementById("simpleAddButton").addEventListener("click", () => openModal());
  document.getElementById("closeModal").addEventListener("click", closeModal);
  document.getElementById("cancelModal").addEventListener("click", closeModal);
  document.getElementById("performanceModal").addEventListener("click", event => {
    if (event.target.id === "performanceModal") closeModal();
  });
  document.getElementById("menuButton").addEventListener("click", () => {
    const sidebar = document.getElementById("sidebar");
    const isOpen = sidebar.classList.toggle("open");
    document.getElementById("menuButton").setAttribute("aria-expanded", String(isOpen));
  });
  document.getElementById("sidebarBackdrop").addEventListener("click", () => {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("menuButton").setAttribute("aria-expanded", "false");
  });
  document.getElementById("viewAllButton").addEventListener("click", () => showPage("accounts"));
  document.getElementById("todayButton").addEventListener("click", () => showToast("Date range selector can be added in the next version."));
  document.querySelectorAll(".nav-link").forEach(link => link.addEventListener("click", event => {
    event.preventDefault();
    showPage(link.dataset.page);
  }));

  document.getElementById("performanceForm").addEventListener("submit", event => {
    event.preventDefault();
    if (!canManagePerformanceRecords()) {
      showToast("Your account cannot modify performance records.");
      return;
    }

    const isEditing = editingRecordId !== null;
    if (isEditing && !records.some(item => item.id === editingRecordId)) {
      showToast("This record is no longer available. Refresh the list and try again.");
      closeModal();
      renderAllRecords();
      return;
    }

    const formData = new FormData(event.target);
    const platform = String(formData.get("platform") || "");
    if (!SUPPORTED_PLATFORMS.includes(platform)) {
      showToast("Choose Facebook, Instagram, or TikTok.");
      return;
    }
    const enteredBy = String(formData.get("enteredBy") || "").trim();
    if (!enteredBy) {
      showToast("Enter the staff member's name.");
      return;
    }
    const record = {
      id: isEditing ? editingRecordId : Date.now(),
      platform,
      date: formData.get("date"),
      title: formData.get("title").trim(),
      enteredBy,
      reach: Number(formData.get("reach")),
      likes: Number(formData.get("likes")),
      comments: Number(formData.get("comments")),
      shares: Number(formData.get("shares")),
      views: Number(formData.get("views"))
    };
    if (isEditing) {
      records = records.map(item => item.id === editingRecordId ? record : item);
    } else {
      records.push(record);
    }
    saveRecords();
    updateDashboard();
    renderAllRecords();
    event.target.reset();
    closeModal();
    showToast(isEditing ? "Performance record updated." : "Performance record saved successfully.");
  });

  document.getElementById("reportForm").addEventListener("submit", event => {
    event.preventDefault();
    if (!activeUser || activeUser.role !== "Social Media Manager") {
      showToast("Only the Social Media Manager can submit reports.");
      return;
    }

    const formData = new FormData(event.target);
    const subject = String(formData.get("subject") || "").trim();
    const message = String(formData.get("message") || "").trim();
    if (!subject || !message) {
      document.getElementById("reportError").classList.remove("hidden");
      return;
    }

    reports.push({
      author: activeUser.name,
      subject,
      message,
      sentAt: new Date().toISOString()
    });
    saveReports();
    event.target.reset();
    document.getElementById("reportError").classList.add("hidden");
    renderReports();
    showToast("Report sent to the CEO.");
  });

  document.getElementById("allRecordsTable").addEventListener("click", event => {
    const editButton = event.target.closest(".edit-record");
    if (editButton) {
      if (!canManagePerformanceRecords()) {
        showToast("Your account cannot modify performance records.");
        return;
      }
      const record = records.find(item => item.id === Number(editButton.dataset.id));
      if (!record) {
        showToast("This record is no longer available.");
        renderAllRecords();
        return;
      }
      openModal(record);
      return;
    }

    const button = event.target.closest(".delete-record");
    if (!button) return;
    if (!canManagePerformanceRecords()) {
      showToast("Your account cannot delete performance records.");
      return;
    }
    const id = Number(button.dataset.id);
    if (confirm("Delete this performance record?")) {
      records = records.filter(item => item.id !== id);
      saveRecords();
      updateDashboard();
      renderAllRecords();
      showToast("Record deleted.");
    }
  });
});
