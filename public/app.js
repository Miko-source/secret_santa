const drawerSelect = document.getElementById("drawerSelect");
const continueBtn = document.getElementById("continueBtn");

const step1 = document.getElementById("step1");
const step2 = document.getElementById("step2");
const step3 = document.getElementById("step3");

const drawerNameEl = document.getElementById("drawerName");
const drawBtn = document.getElementById("drawBtn");
const backBtn = document.getElementById("backBtn");

const winnerNameEl = document.getElementById("winnerName");
const hideBtn = document.getElementById("hideBtn");
const resetBtn = document.getElementById("resetBtn");

const errorBox = document.getElementById("errorBox");

let participants = [];
let selectedDrawerId = null;
let lastWinner = null;

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("hidden");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("hidden");
}

function showStep(n) {
  step1.classList.toggle("hidden", n !== 1);
  step2.classList.toggle("hidden", n !== 2);
  step3.classList.toggle("hidden", n !== 3);
}

async function loadParticipants() {
  clearError();
  const res = await fetch("/api/participants");
  if (!res.ok) throw new Error("Nepodařilo se načíst účastníky.");
  participants = await res.json();

  drawerSelect.innerHTML = "";
  for (const p of participants) {
    const opt = document.createElement("option");
    opt.value = String(p.id);
    opt.textContent = p.name;
    drawerSelect.appendChild(opt);
  }

  if (participants.length < 2) {
    showError("Potřebuješ alespoň 2 účastníky v databázi.");
  }
}

continueBtn.addEventListener("click", () => {
  clearError();
  selectedDrawerId = Number(drawerSelect.value);
  const drawer = participants.find(p => p.id === selectedDrawerId);
  if (!drawer) return showError("Vyber losujícího.");
  drawerNameEl.textContent = drawer.name;
  showStep(2);
});

backBtn.addEventListener("click", () => {
  clearError();
  showStep(1);
});

drawBtn.addEventListener("click", async () => {
  clearError();
  try {
    drawBtn.disabled = true;

    const res = await fetch("/api/draw", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ drawer_id: selectedDrawerId })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error || "Losování selhalo.");
    }

    lastWinner = data.winner;
    winnerNameEl.textContent = lastWinner.name;
    showStep(3);
  } catch (e) {
    showError(e.message);
  } finally {
    drawBtn.disabled = false;
  }
});

hideBtn.addEventListener("click", () => {
  // jednoduché “zamaskování”
  winnerNameEl.textContent = "████████";
});

resetBtn.addEventListener("click", () => {
  clearError();
  lastWinner = null;
  selectedDrawerId = null;
  showStep(1);
});

(async function init() {
  try {
    await loadParticipants();
    showStep(1);
  } catch (e) {
    showError(e.message);
  }
})();
