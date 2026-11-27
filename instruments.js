const instruments = [
  { id: "battery", name: "Batería", family: "percussion-unpitched" },
  { id: "bongos", name: "Bongós", family: "percussion-unpitched" },
  { id: "clarinet", name: "Clarinete", family: "wind-wood" },
  { id: "guitar", name: "Guitarra", family: "strings-plucked" },
  { id: "marimba", name: "Marimba", family: "percussion-pitched" },
  { id: "piano", name: "Piano", family: "strings-struck" },
  { id: "saxophone", name: "Saxofón", family: "wind-wood" },
  { id: "timpani", name: "Timbales", family: "percussion-pitched" },
  { id: "trombone", name: "Trombón", family: "wind-metal" },
  { id: "trumpet", name: "Trompeta", family: "wind-metal" },
  { id: "violin", name: "Violín", family: "strings-bowed" },
];

const game = document.querySelector(".game");
const pool = document.querySelector("#instrument-pool");
const statusMessage = document.querySelector("#status-message");
const placedCount = document.querySelector("#placed-count");
const resetButton = document.querySelector("#reset-button");
const zones = [...document.querySelectorAll(".drop-zone")];
const assignments = new Map();
let selectedCard = null;
let gameComplete = false;

function updateStatus(message) {
  statusMessage.textContent = message;
  placedCount.textContent = `${assignments.size} / ${instruments.length} colocados`;
}

function updateZoneHint(zone) {
  zone.querySelector(".drop-hint").hidden = zone.querySelectorAll(".instrument-card").length > 0;
}

function selectCard(card) {
  if (gameComplete) return;

  if (selectedCard === card) {
    selectedCard.classList.remove("is-selected");
    selectedCard.setAttribute("aria-pressed", "false");
    selectedCard = null;
    updateStatus("Selección cancelada. Elige otra tarjeta.");
    return;
  }

  selectedCard?.classList.remove("is-selected");
  selectedCard?.setAttribute("aria-pressed", "false");
  selectedCard = card;
  selectedCard.classList.add("is-selected");
  selectedCard.setAttribute("aria-pressed", "true");
  updateStatus(`${card.dataset.name} seleccionad${card.dataset.name.endsWith("a") ? "a" : "o"}. Elige una familia.`);
}

function placeCard(card, zone) {
  if (gameComplete || !card || !zone) return;

  zone.append(card);
  card.classList.remove("is-selected");
  card.setAttribute("aria-pressed", "false");
  card.setAttribute("aria-label", `${card.dataset.name}, colocado en ${zone.querySelector("h3").textContent}`);
  assignments.set(card.dataset.instrument, zone.dataset.family);
  zones.forEach(updateZoneHint);

  selectedCard?.classList.remove("is-selected");
  selectedCard?.setAttribute("aria-pressed", "false");
  selectedCard = null;

  if (assignments.size === instruments.length) {
    revealResults();
    return;
  }

  updateStatus(`${card.dataset.name} colocado. Puedes mover tarjetas antes de terminar.`);
}

function revealResults() {
  gameComplete = true;
  game.classList.add("is-complete");

  let correctCount = 0;
  for (const instrument of instruments) {
    const card = document.querySelector(`[data-instrument="${instrument.id}"]`);
    const isCorrect = assignments.get(instrument.id) === instrument.family;
    card.classList.add(isCorrect ? "is-correct" : "is-incorrect");
    card.setAttribute("aria-label", `${instrument.name}: ${isCorrect ? "correcto" : "incorrecto"}`);
    card.setAttribute("aria-pressed", "false");
    if (isCorrect) correctCount += 1;
  }

  selectedCard = null;
  updateStatus(correctCount === instruments.length
    ? "¡Clasificación perfecta! Todas las tarjetas están en su familia."
    : `Clasificación completa: ${correctCount} de ${instruments.length} correctas. Verde: acierto; rojo: revisa la familia.`);
}

function createCard(instrument) {
  const card = document.createElement("button");
  card.className = "instrument-card";
  card.type = "button";
  card.draggable = true;
  card.dataset.instrument = instrument.id;
  card.dataset.name = instrument.name;
  card.setAttribute("aria-pressed", "false");
  card.setAttribute("aria-label", `${instrument.name}, tarjeta para clasificar`);
  card.textContent = instrument.name;

  card.addEventListener("click", (event) => {
    event.stopPropagation();
    selectCard(card);
  });

  card.addEventListener("dragstart", (event) => {
    if (gameComplete) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.setData("text/plain", instrument.id);
    event.dataTransfer.effectAllowed = "move";
    card.classList.add("is-dragging");
  });

  card.addEventListener("dragend", () => card.classList.remove("is-dragging"));
  return card;
}

function startNewGame() {
  assignments.clear();
  selectedCard = null;
  gameComplete = false;
  game.classList.remove("is-complete");
  pool.replaceChildren();
  for (const zone of zones) {
    zone.querySelectorAll(".instrument-card").forEach((card) => card.remove());
    zone.classList.remove("is-over", "is-selected-target");
  }

  const shuffled = [...instruments];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  for (const instrument of shuffled) pool.append(createCard(instrument));
  zones.forEach(updateZoneHint);
  updateStatus("Elige una tarjeta para empezar.");
}

for (const zone of zones) {
  zone.addEventListener("click", () => {
    if (!selectedCard || gameComplete) return;
    placeCard(selectedCard, zone);
  });

  zone.addEventListener("keydown", (event) => {
    if (event.target === zone && (event.key === "Enter" || event.key === " ") && selectedCard && !gameComplete) {
      event.preventDefault();
      placeCard(selectedCard, zone);
    }
  });

  zone.addEventListener("dragover", (event) => {
    if (gameComplete) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    zone.classList.add("is-over");
  });

  zone.addEventListener("dragleave", (event) => {
    if (!zone.contains(event.relatedTarget)) zone.classList.remove("is-over");
  });

  zone.addEventListener("drop", (event) => {
    event.preventDefault();
    zone.classList.remove("is-over");
    const instrumentId = event.dataTransfer.getData("text/plain");
    const card = document.querySelector(`[data-instrument="${instrumentId}"]`);
    placeCard(card, zone);
  });
}

resetButton.addEventListener("click", startNewGame);
startNewGame();