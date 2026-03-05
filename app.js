const STORAGE_KEY = "reward-tracker-v1";

const activityForm = document.querySelector("#activityForm");
const wishForm = document.querySelector("#wishForm");
const activityOverview = document.querySelector("#activityOverview");
const wishOverview = document.querySelector("#wishOverview");
const budgetDisplay = document.querySelector("#budgetDisplay");
const activityCountDisplay = document.querySelector("#activityCountDisplay");
const wishCountDisplay = document.querySelector("#wishCountDisplay");
const toast = document.querySelector("#toast");

const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

const activityItemTemplate = document.querySelector("#activityItemTemplate");
const wishItemTemplate = document.querySelector("#wishItemTemplate");

const initialState = {
  budget: 0,
  activities: [
    {
      id: crypto.randomUUID(),
      title: "Liegestütze",
      quantity: 10,
      completed: 0,
      category: "sport",
      reward: 0.5,
    },
    {
      id: crypto.randomUUID(),
      title: "Minuten Lernen",
      quantity: 15,
      completed: 0,
      category: "lernen",
      reward: 1.0,
    },
  ],
  wishes: [{ id: crypto.randomUUID(), title: "Kinoabend", cost: 12.0 }],
};

let state = loadState();
let toastTimer;

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return initialState;
  }

  try {
    const parsed = JSON.parse(raw);
    return {
      budget: Number(parsed.budget) || 0,
      activities: Array.isArray(parsed.activities)
        ? parsed.activities.map((item) => {
            const quantity = Number(item.quantity) > 0 ? Number(item.quantity) : 1;
            const completed = Math.min(Math.max(Number(item.completed) || 0, 0), quantity);
            return {
              ...item,
              quantity,
              completed,
            };
          })
        : [],
      wishes: Array.isArray(parsed.wishes) ? parsed.wishes : [],
    };
  } catch {
    return initialState;
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatEuro(value) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 1600);
}

function updateActivityProgress(activityId, nextCompleted) {
  const activity = state.activities.find((item) => item.id === activityId);
  if (!activity) {
    return;
  }

  const boundedNext = Math.min(Math.max(Number(nextCompleted) || 0, activity.completed), activity.quantity);
  const progressDelta = boundedNext - activity.completed;
  if (progressDelta <= 0) {
    showToast("Wähle einen höheren Fortschritt im Slider");
    return;
  }

  const partialReward = (progressDelta / activity.quantity) * Number(activity.reward);
  state.budget += partialReward;
  activity.completed = boundedNext;

  const isComplete = activity.completed >= activity.quantity;
  if (isComplete) {
    state.activities = state.activities.filter((item) => item.id !== activityId);
    showToast(`✅ Task fertig! +${formatEuro(partialReward)} & entfernt`);
  } else {
    showToast(`+${formatEuro(partialReward)} für ${activity.completed}/${activity.quantity}`);
  }

  persist();
  render();
}

function redeemWish(wishId) {
  const wish = state.wishes.find((item) => item.id === wishId);
  if (!wish) {
    return;
  }

  if (state.budget < Number(wish.cost)) {
    return;
  }

  state.budget -= Number(wish.cost);
  state.wishes = state.wishes.filter((item) => item.id !== wishId);
  persist();
  render();
  showToast(`🎉 ${wish.title} eingelöst`);
}

function renderActivities() {
  activityOverview.innerHTML = "";
  if (state.activities.length === 0) {
    activityOverview.innerHTML = '<p class="empty-hint">Keine offenen Aktivitäten mehr. Stark! 💪</p>';
    return;
  }

  const categories = state.activities.reduce((acc, activity) => {
    if (!acc[activity.category]) {
      acc[activity.category] = [];
    }
    acc[activity.category].push(activity);
    return acc;
  }, {});

  Object.entries(categories).forEach(([category, activities]) => {
    const categoryWrap = document.createElement("section");
    categoryWrap.className = "category-wrap";
    const title = document.createElement("h3");
    title.textContent = `${category} · ${activities.length}`;
    categoryWrap.append(title);

    activities.forEach((activity) => {
      const fragment = activityItemTemplate.content.cloneNode(true);
      const itemTitle = fragment.querySelector(".item-title");
      const itemMeta = fragment.querySelector(".item-meta");
      const progressLabel = fragment.querySelector(".progress-label");
      const slider = fragment.querySelector(".progress-slider");
      const button = fragment.querySelector("button");

      itemTitle.textContent = `${activity.quantity} ${activity.title}`;
      itemMeta.textContent = `Gesamt-Belohnung: ${formatEuro(activity.reward)}`;

      slider.min = String(activity.completed);
      slider.max = String(activity.quantity);
      slider.value = String(activity.completed);
      progressLabel.textContent = `${activity.completed} / ${activity.quantity}`;

      slider.addEventListener("input", () => {
        progressLabel.textContent = `${slider.value} / ${activity.quantity}`;
      });

      button.addEventListener("click", () => updateActivityProgress(activity.id, Number(slider.value)));

      categoryWrap.append(fragment);
    });

    activityOverview.append(categoryWrap);
  });
}

function renderWishes() {
  wishOverview.innerHTML = "";
  if (state.wishes.length === 0) {
    wishOverview.innerHTML = '<p class="empty-hint">Keine Wünsche offen. Zeit für neue Ziele!</p>';
    return;
  }

  state.wishes.forEach((wish) => {
    const fragment = wishItemTemplate.content.cloneNode(true);
    const itemTitle = fragment.querySelector(".item-title");
    const itemMeta = fragment.querySelector(".item-meta");
    const button = fragment.querySelector("button");

    itemTitle.textContent = wish.title;
    itemMeta.textContent = `Kosten: ${formatEuro(wish.cost)}`;

    const canRedeem = state.budget >= Number(wish.cost);
    button.textContent = canRedeem ? "Einlösen" : "Nicht genug Budget";
    button.disabled = !canRedeem;
    button.classList.toggle("danger", canRedeem);
    button.addEventListener("click", () => redeemWish(wish.id));

    wishOverview.append(fragment);
  });
}

function switchTab(tabName) {
  tabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tabName);
  });

  tabPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.panel === tabName);
  });
}

function render() {
  budgetDisplay.textContent = formatEuro(state.budget);
  activityCountDisplay.textContent = String(state.activities.length);
  wishCountDisplay.textContent = String(state.wishes.length);
  renderActivities();
  renderWishes();
}

activityForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(activityForm);

  const newActivity = {
    id: crypto.randomUUID(),
    title: String(formData.get("title") || "").trim(),
    quantity: Number(formData.get("quantity") || 1),
    completed: 0,
    category: String(formData.get("category") || "sonstiges"),
    reward: Number(formData.get("reward") || 0),
  };

  if (!newActivity.title || newActivity.reward < 0 || newActivity.quantity < 1) {
    return;
  }

  state.activities.push(newActivity);
  activityForm.reset();
  persist();
  render();
  showToast("Aktivität gespeichert");
});

wishForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(wishForm);

  const newWish = {
    id: crypto.randomUUID(),
    title: String(formData.get("title") || "").trim(),
    cost: Number(formData.get("cost") || 0),
  };

  if (!newWish.title || newWish.cost < 0) {
    return;
  }

  state.wishes.push(newWish);
  wishForm.reset();
  persist();
  render();
  showToast("Wunsch gespeichert");
});

tabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    switchTab(button.dataset.tab);
  });
});

render();
