import "./styles.css";

const content = document.querySelector("#content");
const title = document.querySelector("#page-title");
let metricsTimer = null;

const pages = {
  home: ["Overview", `
    <div class="hero"><div><span class="tag">ONE APP. ONE EDITION.</span><h2>Welcome to Lightning.</h2>
    <p>A practical Windows companion with live local system readings and safe shortcuts.</p>
    <button class="action" data-go="system">Open live system dashboard</button></div><div class="hero-mark">ϟ</div></div>
    <h2 class="section-title">Working tools</h2><div class="grid">
    <article class="card"><span class="symbol">▦</span><h3>Live system dashboard</h3><p>CPU, memory, system drive usage and uptime, refreshed every 2 seconds.</p><button class="outline" data-go="system">Open dashboard</button></article>
    <article class="card"><span class="symbol">◇</span><h3>Windows Security</h3><p>Open the built-in Windows Security app. Keep Defender enabled.</p><button class="outline" id="open-security">Open Windows Security</button></article>
    <article class="card"><span class="symbol">▤</span><h3>File access</h3><p>Open Downloads and the temporary folder. No files are deleted.</p><button class="outline" data-go="files">Open file tools</button></article>
    <article class="card"><span class="symbol">◈</span><h3>Privacy settings</h3><p>Open Windows privacy controls.</p><button class="outline" id="open-privacy">Open privacy settings</button></article>
    <article class="card"><span class="symbol">↻</span><h3>Updates</h3><p>Visit the official GitHub release page to check for updates.</p><button class="outline" id="open-release">View releases</button></article>
    </div><div class="notice">Lightning is a system companion, not an antivirus. It does not scan, quarantine or remove malware.</div>`],
  system: ["System health", `
    <div class="hero"><div><span class="tag">LIVE LOCAL READINGS</span><h2>Your PC, at a glance.</h2><p>Read-only system metrics collected locally. Refreshes every two seconds while this page is open.</p><span id="metrics-updated" class="muted">Waiting for first reading…</span></div><div class="hero-mark">▦</div></div>
    <div class="grid metrics-grid">
      <article class="card metric"><span class="symbol">CPU</span><h3>Processor usage</h3><strong id="cpu-value">—</strong><div class="meter"><i id="cpu-bar"></i></div><p>Current total CPU load</p></article>
      <article class="card metric"><span class="symbol">RAM</span><h3>Memory usage</h3><strong id="ram-value">—</strong><div class="meter"><i id="ram-bar"></i></div><p id="ram-detail">Used / total memory</p></article>
      <article class="card metric"><span class="symbol">DISK</span><h3>System drive</h3><strong id="disk-value">—</strong><div class="meter"><i id="disk-bar"></i></div><p id="disk-detail">Used / total capacity</p></article>
      <article class="card"><span class="symbol">◷</span><h3>System uptime</h3><strong id="uptime-value">—</strong><p>Time since Windows started</p></article>
    </div>
    <div id="health-result" class="notice">Checking system readings…</div>
    <div class="toolbar"><button class="outline" id="open-task-manager">Open Task Manager</button><button class="outline" id="open-resource-monitor">Open Resource Monitor</button><button class="outline" id="open-system">System Information</button></div>
    <p id="metrics-error" class="muted"></p>`],
  security: ["Security centre", `
    <div class="hero"><div><span class="tag">WINDOWS SECURITY</span><h2>Use Windows protection.</h2><p>Open Microsoft Defender and review your protection status in Windows Security.</p><button class="action" id="open-security">Open Windows Security</button></div><div class="hero-mark">◇</div></div>
    <div class="notice">Lightning does not perform antivirus scans, real-time protection, threat removal or quarantine. Keep Microsoft Defender and Windows Firewall enabled.</div>`],
  files: ["File tools", `
    <div class="hero"><div><span class="tag">LOCAL FILE ACCESS</span><h2>Open common folders.</h2><p>These actions only open folders in File Explorer. Lightning does not modify or delete their contents.</p>
    <div class="toolbar"><button class="action" id="open-downloads">Open Downloads</button><button class="outline" id="open-temp">Open temporary folder</button></div></div><div class="hero-mark">▤</div></div>
    <div class="notice">Automatic cleanup and file deletion are intentionally not included.</div>`],
  privacy: ["Privacy", `
    <div class="hero"><div><span class="tag">WINDOWS CONTROLS</span><h2>Manage your privacy.</h2><p>Open Windows settings to review app permissions, camera, microphone and other privacy options.</p><button class="action" id="open-privacy">Open privacy settings</button></div><div class="hero-mark">◈</div></div>`],
  cloud: ["Cloud services", `
    <div class="hero"><div><span class="tag">OPTIONAL CLOUD</span><h2>Cloud features are not ready.</h2><p>This build works locally. Cloud accounts, sync and AI services are not configured, and no personal files are uploaded.</p></div><div class="hero-mark">☁</div></div>`]
};

function stopMetrics() {
  if (metricsTimer !== null) clearInterval(metricsTimer);
  metricsTimer = null;
}
function navigate(page) {
  stopMetrics();
  const [name, html] = pages[page] || pages.home;
  title.textContent = name;
  content.innerHTML = html;
  document.querySelectorAll(".nav").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  if (page === "system") {
    refreshMetrics();
    metricsTimer = setInterval(refreshMetrics, 2000);
  }
}
function setMetric(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}
function setBar(id, percent) {
  const el = document.getElementById(id);
  if (el) el.style.width = Math.max(0, Math.min(100, percent)) + "%";
}
function formatUptime(seconds) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return days ? `${days}d ${hours}h ${minutes}m` : `${hours}h ${minutes}m`;
}
async function refreshMetrics() {
  try {
    const m = await window.__TAURI__.core.invoke("get_system_metrics");
    setMetric("cpu-value", m.cpu_percent.toFixed(0) + "%");
    setBar("cpu-bar", m.cpu_percent);
    setMetric("ram-value", m.memory_percent.toFixed(0) + "%");
    setMetric("ram-detail", `${m.memory_used_mb.toLocaleString()} MB used of ${m.memory_total_mb.toLocaleString()} MB`);
    setBar("ram-bar", m.memory_percent);
    setMetric("disk-value", m.disk_percent.toFixed(0) + "%");
    setMetric("disk-detail", `${m.disk_used_gb} GB used of ${m.disk_total_gb} GB`);
    setBar("disk-bar", m.disk_percent);
    setMetric("uptime-value", formatUptime(m.uptime_seconds));
    setMetric("metrics-updated", "Updated locally just now");
    const warnings = [];
    if (m.memory_percent >= 90) warnings.push("Memory usage is high.");
    if (m.disk_percent >= 90) warnings.push("System drive is nearly full.");
    if (m.cpu_percent >= 90) warnings.push("CPU usage is high.");
    setMetric("health-result", warnings.length ? warnings.join(" ") : "No high CPU, memory or system-drive usage detected in this reading.");
    const error = document.getElementById("metrics-error");
    if (error) error.textContent = "";
  } catch (error) {
    setMetric("metrics-error", "Could not read system metrics: " + error);
  }
}

document.querySelectorAll(".nav").forEach(button => button.addEventListener("click", () => navigate(button.dataset.page)));
document.addEventListener("click", async event => {
  const go = event.target.closest("[data-go]");
  if (go) { navigate(go.dataset.go); return; }
  const commands = {
    "open-system": "open_system_info", "open-security": "open_windows_security",
    "open-privacy": "open_privacy_settings", "open-task-manager": "open_task_manager",
    "open-resource-monitor": "open_resource_monitor", "open-downloads": "open_downloads_folder",
    "open-temp": "open_temp_folder", "open-release": "open_release_page"
  };
  const command = commands[event.target.id];
  if (command) {
    try { await window.__TAURI__.core.invoke(command); }
    catch (error) { alert("Could not open this Windows tool: " + error); }
  }
});
document.querySelector("#check-updates")?.addEventListener("click", async event => {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    const response = await fetch("https://api.github.com/repos/LightningBlade/Lightning-Software/releases/latest", {headers:{Accept:"application/vnd.github+json"}});
    if (!response.ok) throw new Error("Release check failed");
    const release = await response.json();
    alert("Latest release: " + release.tag_name + ". Opening its download page.");
    await window.__TAURI__.core.invoke("open_release_page");
  } catch { alert("Could not check for updates. You can visit the GitHub Releases page manually."); }
  finally { button.disabled = false; }
});
navigate("home");
