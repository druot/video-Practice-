const POINTS_PER_TAP = 2;
const REWARD_GOAL = 10;
const STORAGE_KEY = "dinoBreakTracker";

const scoreValue = document.querySelector("#scoreValue");
const scoreRing = document.querySelector("#scoreRing");
const progressFill = document.querySelector("#progressFill");
const statusText = document.querySelector("#statusText");
const historyList = document.querySelector("#historyList");
const rewardScene = document.querySelector("#rewardScene");
const rewardTitle = document.querySelector("#rewardTitle");
const rewardMessage = document.querySelector("#rewardMessage");
const breakButton = document.querySelector("#breakButton");
const celebration = document.querySelector("#celebration");
const celebrationText = document.querySelector("#celebrationText");
const closeCelebration = document.querySelector("#closeCelebration");
const resetButton = document.querySelector("#resetButton");
const undoButton = document.querySelector("#undoButton");
const studentName = document.querySelector("#studentName");

let state = {
  score: 0,
  history: [],
  rewardShown: false,
  student: "",
};

function readSavedState() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // The tracker should keep working even when file-page storage is blocked.
  }
}

const savedState = readSavedState();
if (savedState) {
  try {
    state = { ...state, ...JSON.parse(savedState) };
  } catch {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore blocked storage cleanup.
    }
  }
}

function getStudentLabel() {
  return state.student.trim() || "Student";
}

function updateView() {
  const displayedScore = Math.min(state.score, REWARD_GOAL);
  const progress = Math.min(100, (state.score / REWARD_GOAL) * 100);
  const pointsRemaining = Math.max(0, REWARD_GOAL - state.score);
  const earned = state.score >= REWARD_GOAL;

  scoreValue.textContent = displayedScore;
  scoreRing.style.setProperty("--score-progress", `${progress}%`);
  progressFill.style.width = `${progress}%`;
  studentName.value = state.student;

  if (earned) {
    rewardScene.classList.add("reward-earned");
    rewardTitle.textContent = "Dinosaur appeared!";
    rewardMessage.textContent = `${getStudentLabel()} earned a break.`;
    statusText.textContent = "Break earned. You can keep tracking or reset for the next round.";
    breakButton.hidden = false;
  } else {
    rewardScene.classList.remove("reward-earned");
    rewardTitle.textContent = "Dinosaur is hiding";
    rewardMessage.textContent = `Earn ${pointsRemaining} more point${pointsRemaining === 1 ? "" : "s"} to make the dinosaur appear.`;
    statusText.textContent = "Tap an expectation when it happens. Each tap adds 2 points.";
    breakButton.hidden = true;
  }

  historyList.innerHTML = "";
  const recentItems = state.history.slice(0, 5);

  if (recentItems.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.innerHTML = "<span>No tracks yet</span><span>+0</span>";
    historyList.append(emptyItem);
  } else {
    for (const item of recentItems) {
      const li = document.createElement("li");
      li.innerHTML = `<span><strong>${item.icon}</strong> ${item.kind}</span><span>+${POINTS_PER_TAP}</span>`;
      historyList.append(li);
    }
  }

  undoButton.disabled = state.history.length === 0;
  saveState();
}

function iconFor(kind) {
  if (kind === "Turn Taking") return "Dino Egg";
  if (kind === "Positive Peer Interactions") return "Dino Track";
  return "Fern Bite";
}

function addExpectation(kind) {
  state.score += POINTS_PER_TAP;
  state.history.unshift({
    kind,
    icon: iconFor(kind),
    time: new Date().toISOString(),
  });

  if (state.score >= REWARD_GOAL && !state.rewardShown) {
    state.rewardShown = true;
    celebrationText.textContent = `${getStudentLabel()} reached 10 points and earned a break.`;
    celebration.hidden = false;
    closeCelebration.focus();
  }

  updateView();
}

document.querySelectorAll(".expectation-card").forEach((button) => {
  button.addEventListener("click", () => addExpectation(button.dataset.kind));
});

studentName.addEventListener("input", () => {
  state.student = studentName.value;
  updateView();
});

undoButton.addEventListener("click", () => {
  if (state.history.length === 0) return;
  state.history.shift();
  state.score = Math.max(0, state.score - POINTS_PER_TAP);
  if (state.score < REWARD_GOAL) {
    state.rewardShown = false;
  }
  updateView();
});

resetButton.addEventListener("click", () => {
  state.score = 0;
  state.history = [];
  state.rewardShown = false;
  celebration.hidden = true;
  updateView();
});

breakButton.addEventListener("click", () => {
  celebrationText.textContent = `${getStudentLabel()} earned a break.`;
  celebration.hidden = false;
  closeCelebration.focus();
});

closeCelebration.addEventListener("click", () => {
  celebration.hidden = true;
});

celebration.addEventListener("click", (event) => {
  if (event.target === celebration) {
    celebration.hidden = true;
  }
});

updateView();
