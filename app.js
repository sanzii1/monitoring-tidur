// ===== FIREBASE SETUP =====
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-app.js";
import { getFirestore, collection, onSnapshot, query, orderBy, limit, addDoc } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBkkKxnDtwo-80thyN0Dj_FLQeRlpN8Azw",
  authDomain: "noise-detector-d890d.firebaseapp.com",
  projectId: "noise-detector-d890d",
  storageBucket: "noise-detector-d890d.firebasestorage.app",
  messagingSenderId: "653140477137",
  appId: "1:653140477137:web:3db0c532e73b8b3ab471f0",
  measurementId: "G-1J2WM1QEF4"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

// ===== CHART SETUP =====
const ctx = document.getElementById("soundChart").getContext("2d");

let labels = [];
let values = [];
let snoreCount = 0;
let snoreSum = 0;
let snoreMax = 0;

const chart = new Chart(ctx, {
    type: "line",
    data: {
        labels,
        datasets: [{
            label: "Suara (dB)",
            data: values,
            borderWidth: 3,
            borderColor: "#38bdf8",
            backgroundColor: "rgba(56, 189, 248, 0.15)",
            tension: 0.35,
            pointRadius: 4,
            pointBackgroundColor: "#38bdf8",
            fill: true
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { labels: { color: "#cbd5e1" } }
        },
        scales: {
            x: {
                ticks: { color: "#94a3b8" },
                grid: { color: "rgba(148, 163, 184, 0.15)" }
            },
            y: {
                beginAtZero: true,
                suggestedMax: 100,
                ticks: { color: "#94a3b8" },
                grid: { color: "rgba(148, 163, 184, 0.15)" }
            }
        }
    }
});

// ===== UTILITY FUNCTIONS =====
function updateStatus(text) {
    const statusElement = document.getElementById("status");
    if (statusElement) statusElement.innerText = text;
}

function addLog(text) {
    const li = document.createElement("li");
    const sanitized = sanitizeText(text);
    li.innerText = `${new Date().toLocaleTimeString()} - ${sanitized}`;
    const logsEl = document.getElementById("logs");
    if (logsEl) logsEl.prepend(li);
}

function sanitizeText(text) {
    return text.replace(/kresik|kresikan|kresika/ig, 'dengkuran');
}

function updateData(sound) {
    const dbEl = document.getElementById("db");
    if (dbEl) dbEl.innerText = `${sound} dB`;
    labels.push(new Date().toLocaleTimeString());
    values.push(sound);
    if (labels.length > 15) {
        labels.shift();
        values.shift();
    }
    chart.update();
}

function setMeasurement(sound) {
    if (sound >= 60) {
        snoreCount++;
        snoreSum += sound;
        snoreMax = Math.max(snoreMax, sound);
        const avg = Math.round(snoreSum / snoreCount);
        const snoreEl = document.getElementById("snore");
        const avgEl = document.getElementById("snoreAvg");
        const maxEl = document.getElementById("snoreMax");
        if (snoreEl) snoreEl.innerText = snoreCount;
        if (avgEl) avgEl.innerText = `${avg} dB`;
        if (maxEl) maxEl.innerText = `${snoreMax} dB`;
        updateStatus("🔴 BISING!");
        addLog("Kebisingan Terdeteksi - " + sound + " dB");
    } else {
        updateStatus("🟢 Normal");
    }
}

// ===== FIREBASE REALTIME LISTENER =====
const q = query(
    collection(db, "noise_readings"),
    orderBy("timestamp", "desc"),
    limit(20)
);

onSnapshot(q, (snapshot) => {
    if (snapshot.empty) return;

    // Ambil data terbaru saja untuk update UI
    const latest = snapshot.docs[0].data();
    const sound = Math.round(latest.decibel);

    updateData(sound);
    setMeasurement(sound);
});

// ===== UI CONTROLS =====
const toggleChartBtn = document.getElementById("toggleChartBtn");
const chartWrapper = document.getElementById("chartWrapper");
const resetLogsBtn = document.getElementById("resetLogsBtn");
const profileName = document.getElementById("profileName");
const profileLocation = document.getElementById("profileLocation");
const displayName = document.getElementById("displayName");
const displaySleep = document.getElementById("displaySleep");
const displayLocation = document.getElementById("displayLocation");
const menuDashboard = document.getElementById("menuDashboard");
const menuProfile = document.getElementById("menuProfile");
const menuSummary = document.getElementById("menuSummary");
const dashboardSection = document.getElementById("dashboardSection");
const profileSection = document.getElementById("profileSection");
const summarySection = document.getElementById("summarySection");

function setActiveTab(tab) {
    if (dashboardSection) dashboardSection.classList.add("hidden");
    if (profileSection) profileSection.classList.add("hidden");
    if (summarySection) summarySection.classList.add("hidden");
    if (menuDashboard) menuDashboard.classList.remove("active");
    if (menuProfile) menuProfile.classList.remove("active");
    if (menuSummary) menuSummary.classList.remove("active");

    if (tab === "dashboard") {
        if (dashboardSection) dashboardSection.classList.remove("hidden");
        if (menuDashboard) menuDashboard.classList.add("active");
    } else if (tab === "profile") {
        if (profileSection) profileSection.classList.remove("hidden");
        if (menuProfile) menuProfile.classList.add("active");
    } else if (tab === "summary") {
        if (summarySection) summarySection.classList.remove("hidden");
        if (menuSummary) menuSummary.classList.add("active");
    }
}

const averageSleep = "7h 18m";

function updateProfileSummary() {
    displayName.innerText = profileName.value || "-";
    displaySleep.innerText = averageSleep;
    displayLocation.innerText = profileLocation.value || "-";
}

if (menuDashboard) menuDashboard.addEventListener("click", () => setActiveTab("dashboard"));
if (menuProfile) menuProfile.addEventListener("click", () => setActiveTab("profile"));
if (menuSummary) menuSummary.addEventListener("click", () => setActiveTab("summary"));

toggleChartBtn.addEventListener("click", () => {
    const isHidden = chartWrapper.classList.toggle("hidden");
    toggleChartBtn.innerText = isHidden ? "Tampilkan Grafik" : "Sembunyikan Grafik";
    if (!isHidden) {
        chart.resize();
        chart.update();
    }
});

resetLogsBtn.addEventListener("click", () => {
    document.getElementById("logs").innerHTML = "";
    addLog("Riwayat dibersihkan");
});

if (profileName) profileName.addEventListener("input", updateProfileSummary);
if (profileLocation) profileLocation.addEventListener("input", updateProfileSummary);

updateProfileSummary();
setActiveTab("dashboard");