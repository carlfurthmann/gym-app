let state = loadState();
applyUserTheme();
let supabaseClient = null;
let cloudPushTimer = null;
let liquidEtherInstance = null;
let liquidEtherFailed = false;
let authSession = null;
let calendarViewYear = new Date().getFullYear();
let calendarViewMonth = new Date().getMonth();

function cssThemeVar(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function getThemeLiquidColors() {
  return [
    cssThemeVar("--gym-primary", "#7C3AED"),
    cssThemeVar("--gym-secondary", "#6D28D9"),
    "#ffffff"
  ];
}

function notifyColorSchemeChanged() {
  window.dispatchEvent(new CustomEvent("colorscheme:changed"));
}

function isLightMode() {
  return !document.documentElement.classList.contains("dark");
}

function getLiquidBackgroundColor() {
  return isLightMode() ? [1, 1, 1, 0] : [0, 0, 0, 0];
}

function getLiquidEtherOptions() {
  const mobile = isMobileDevice();
  return {
    colors: getThemeLiquidColors(),
    getColors: getThemeLiquidColors,
    backgroundColor: getLiquidBackgroundColor(),
    getBackgroundColor: getLiquidBackgroundColor,
    resolution: mobile ? 0.28 : 0.5,
    iterationsPoisson: mobile ? 12 : 32,
    iterationsViscous: mobile ? 12 : 32,
    mouseForce: mobile ? 12 : 20,
    cursorSize: mobile ? 72 : 100,
    isViscous: false,
    viscous: 30,
    dt: 0.014,
    BFECC: true,
    isBounce: false,
    autoDemo: true,
    autoSpeed: 0.5,
    autoIntensity: mobile ? 1.6 : 2.2,
    takeoverDuration: 0.25,
    autoResumeDelay: 1000,
    autoRampDuration: 0.6
  };
}

function initLiquidBackground() {
  const mount = document.getElementById("liquidEtherBg");
  const enabled = state.userSettings?.backgroundAnimation === 'liquid';
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (liquidEtherInstance) {
    liquidEtherInstance.dispose();
    liquidEtherInstance = null;
  }
  liquidEtherFailed = false;

  document.body.classList.remove("liquid-bg-active", "liquid-bg-fallback");
  if (!mount) return;

  if (!enabled || reducedMotion) {
    mount.classList.add("hidden");
    updateLiquidBackgroundHint(reducedMotion);
    return;
  }

  if (typeof createLiquidEther !== "function" || typeof THREE === "undefined") {
    mount.classList.add("hidden");
    liquidEtherFailed = true;
    document.body.classList.add("liquid-bg-fallback");
    updateLiquidBackgroundHint(reducedMotion);
    return;
  }

  mount.classList.remove("hidden");
  liquidEtherInstance = createLiquidEther(mount, getLiquidEtherOptions());
  if (liquidEtherInstance.failed) {
    liquidEtherInstance.dispose();
    liquidEtherInstance = null;
    liquidEtherFailed = true;
    mount.classList.add("hidden");
    document.body.classList.add("liquid-bg-fallback");
    updateLiquidBackgroundHint(reducedMotion);
    return;
  }
  document.body.classList.add("liquid-bg-active");
  updateLiquidBackgroundHint(reducedMotion);
}

function updateLiquidBackgroundHint(reducedMotion) {
  if (!ui.liquidBackgroundHint) return;
  if (reducedMotion) {
    ui.liquidBackgroundHint.textContent = "Animated background is off because reduced motion is enabled in your system settings.";
    ui.liquidBackgroundHint.classList.remove("hidden");
    return;
  }
  if (liquidEtherFailed && state.userSettings?.liquidBackground) {
    ui.liquidBackgroundHint.textContent = "WebGL fluid unavailable — using animated gradient instead.";
    ui.liquidBackgroundHint.classList.remove("hidden");
    return;
  }
  if (isMobileDevice()) {
    ui.liquidBackgroundHint.textContent = "Uses WebGL — off by default on phones for performance. Turn on above to try it.";
    ui.liquidBackgroundHint.classList.remove("hidden");
    return;
  }
  ui.liquidBackgroundHint.textContent = "Subtle fluid animation behind the app. Uses WebGL.";
  ui.liquidBackgroundHint.classList.add("hidden");
}

function setLiquidBackground(enabled) {
  state.userSettings = state.userSettings || { colorTheme: "purple", darkMode: true };
  state.userSettings.liquidBackground = enabled;
  saveState();
  initLiquidBackground();
  if (ui.liquidBackgroundToggle) ui.liquidBackgroundToggle.checked = enabled;
}

function notificationsSupported() {
  return typeof window !== "undefined" && "Notification" in window;
}

function getCreatineReminderSettings() {
  state.userSettings = state.userSettings || {};
  state.userSettings.reminders = state.userSettings.reminders || {};
  state.userSettings.reminders.creatine = state.userSettings.reminders.creatine || {
    enabled: false,
    time: "09:00",
    lastNotifiedDate: ""
  };
  return state.userSettings.reminders.creatine;
}

function showAppNotification(title, body, tag) {
  if (!notificationsSupported() || Notification.permission !== "granted") return false;
  const opts = { body, tag: tag || "bbl-reminder" };
  if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
    navigator.serviceWorker.ready
      .then((reg) => reg.showNotification(title, opts))
      .catch(() => {
        try { new Notification(title, opts); } catch { /* silent */ }
      });
    return true;
  }
  try {
    new Notification(title, opts);
    return true;
  } catch {
    return false;
  }
}

function updateNotificationUI() {
  const supported = notificationsSupported();
  const perm = supported ? Notification.permission : "unsupported";
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (ui.notificationPermissionHint) {
    if (!supported && isIOS && !isStandalone) {
      ui.notificationPermissionHint.textContent = "To enable notifications on iPhone: tap the Share button in Safari (the box with an arrow), then tap \"Add to Home Screen\". Open the app from your home screen and come back here — the Allow notifications button will appear.";
    } else if (!supported) {
      ui.notificationPermissionHint.textContent = "Notifications are not supported in this browser.";
    } else if (perm === "granted") {
      ui.notificationPermissionHint.textContent = "Notifications allowed. The reminder fires when the app is open or in a background tab at your chosen time — it won't wake up a closed app.";
    } else if (perm === "denied") {
      ui.notificationPermissionHint.textContent = "Notifications are blocked. Go to Settings → BBL (or your browser) and re-enable notifications there.";
    } else {
      ui.notificationPermissionHint.textContent = "Tap Allow notifications below, then turn on the creatine reminder.";
    }
  }
  if (ui.enableNotificationsBtn) {
    ui.enableNotificationsBtn.classList.toggle("hidden", !supported || perm === "granted");
    ui.enableNotificationsBtn.textContent = perm === "denied" ? "Notifications blocked" : "Allow notifications";
    ui.enableNotificationsBtn.disabled = perm === "denied";
  }
  const reminder = getCreatineReminderSettings();
  if (ui.creatineReminderToggle && document.activeElement !== ui.creatineReminderToggle) {
    ui.creatineReminderToggle.checked = Boolean(reminder.enabled);
  }
  if (ui.creatineReminderTime && document.activeElement !== ui.creatineReminderTime) {
    ui.creatineReminderTime.value = reminder.time || "09:00";
  }
  if (ui.testNotificationBtn) {
    ui.testNotificationBtn.classList.toggle("hidden", perm !== "granted");
  }
}

async function requestNotificationPermission() {
  if (!notificationsSupported()) {
    alert("This browser does not support notifications.");
    return "unsupported";
  }
  if (Notification.permission === "granted") {
    updateNotificationUI();
    return "granted";
  }
  if (Notification.permission === "denied") {
    updateNotificationUI();
    return "denied";
  }
  const result = await Notification.requestPermission();
  updateNotificationUI();
  return result;
}

function saveCreatineReminderSettings() {
  const reminder = getCreatineReminderSettings();
  reminder.enabled = Boolean(ui.creatineReminderToggle?.checked);
  reminder.time = ui.creatineReminderTime?.value || "09:00";
  saveState();
  updateNotificationUI();
}

function checkReminders() {
  if (!notificationsSupported() || Notification.permission !== "granted") return;
  const reminder = getCreatineReminderSettings();
  if (!reminder.enabled) return;
  const today = dateKey();
  if (reminder.lastNotifiedDate === today) return;
  const [hh, mm] = (reminder.time || "09:00").split(":").map((n) => parseInt(n, 10));
  if (Number.isNaN(hh) || Number.isNaN(mm)) return;
  const now = new Date();
  const due = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
  if (now < due) return;
  if (showAppNotification("BBL — Creatine time", "Time for your daily creatine.", "bbl-creatine")) {
    reminder.lastNotifiedDate = today;
    saveState(true);
  }
}

function startReminderChecks() {
  checkReminders();
  if (reminderCheckInterval) clearInterval(reminderCheckInterval);
  reminderCheckInterval = setInterval(checkReminders, 60 * 1000);
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  const isFirstVisit = !saved;
  const raw = saved ? safelyParse(saved) : {
    doneByDate: {}, completedByDate: {}, weekRestDayOverrides: {}, dailyWorkoutOverrides: {}
  };
  const migrated = migrateState(raw);
  if (isFirstVisit) applyStarterPlan(migrated);
  return migrated;
}

function applyStarterPlan(s) {
  if (s.userSettings?.starterPlanApplied) return;
  if (!Array.isArray(s.workoutLibrary) || !s.workoutLibrary.length) {
    s.workoutLibrary = defaultWorkoutLibrary();
    s.rotationWorkoutIds = s.workoutLibrary.filter((w) => !isExcludedFromDefaultRotation(w)).map((w) => w.id);
  }
  ensureWandasWorkouts(s);
  s.userSettings = s.userSettings || {};
  s.userSettings.starterPlanApplied = true;
  s.userSettings.starterPlanBanner = true;
}

function safelyParse(raw) { try { return JSON.parse(raw); } catch { return null; } }

function migrateFromTemplates(s) {
  const srcPlan = s.plan || DEFAULT_PLAN;
  const templates = Array.isArray(s.workoutTemplates) && s.workoutTemplates.length
    ? s.workoutTemplates
    : WEEK_DAYS.filter((d) => d !== DEFAULT_REST_DAY).map((d) => deepCopy(srcPlan[d] || { focus: "Workout", exercises: [] }));
  const byName = new Map();
  templates.forEach((template) => {
    const name = template.focus || "Workout";
    if (!byName.has(name)) byName.set(name, { id: newWorkoutId(), name, exercises: deepCopy(template.exercises || []) });
  });
  s.workoutLibrary = [...byName.values()];
  s.rotationWorkoutIds = s.workoutLibrary.filter((w) => !isExcludedFromDefaultRotation(w)).map((w) => w.id);
  s.weeklyDayConfig = {};
  ensureWandasWorkouts(s);
  s.workoutLibrary.forEach((w) => normalizeExercises(w.exercises));
}

function migrateState(parsed) {
  const s = parsed || {};
  s.doneByDate = s.doneByDate || {};
  s.completedByDate = s.completedByDate || {};
  s.weekRestDayOverrides = s.weekRestDayOverrides || {};
  s.dailyWorkoutOverrides = s.dailyWorkoutOverrides || {};
  s.deletedWorkoutIds = Array.isArray(s.deletedWorkoutIds) ? s.deletedWorkoutIds : [];
  if (!Array.isArray(s.workoutLibrary) || !s.workoutLibrary.length) migrateFromTemplates(s);
  s.workoutLibrary = (s.workoutLibrary || [])
    .filter((w) => !s.deletedWorkoutIds.includes(w.id || ""))
    .map((w) => ({
      id: w.id || newWorkoutId(),
      name: w.name || w.focus || "Workout",
      exercises: Array.isArray(w.exercises) ? w.exercises : []
    }));
  s.workoutLibrary.forEach((w) => normalizeExercises(w.exercises));
  s.rotationWorkoutIds = (s.rotationWorkoutIds || [])
    .filter((id) => {
      const w = s.workoutLibrary.find((x) => x.id === id);
      return w && !isExcludedFromDefaultRotation(w);
    });
  if (!s.rotationWorkoutIds.length) {
    s.rotationWorkoutIds = s.workoutLibrary.filter((w) => !isExcludedFromDefaultRotation(w)).map((w) => w.id);
  }
  s.weeklyDayConfig = s.weeklyDayConfig || {};
  if (s.weeklyDayConfig[DEFAULT_REST_DAY]?.mode === SCHEDULE_REST) {
    delete s.weeklyDayConfig[DEFAULT_REST_DAY];
  }
  s.workoutSessions = Array.isArray(s.workoutSessions) ? s.workoutSessions : [];
  s.personalBests = s.personalBests || {};
  s.userProfile = {
    displayName: s.userProfile?.displayName || "",
    heightCm: s.userProfile?.heightCm || "",
    bodyWeightKg: s.userProfile?.bodyWeightKg || "",
    age: s.userProfile?.age || "",
    bodyWeightHistory: Array.isArray(s.userProfile?.bodyWeightHistory) ? s.userProfile.bodyWeightHistory : []
  };
  const defaultLiquidBg = !isMobileDevice();
  const creatineReminder = s.userSettings?.reminders?.creatine || {};
  const BG_OPTIONS = ['off', 'liquid', 'particles', 'aurora'];
  // Migrate old liquidBackground boolean → backgroundAnimation string
  let defaultBg;
  if (s.userSettings?.backgroundAnimation && BG_OPTIONS.includes(s.userSettings.backgroundAnimation)) {
    defaultBg = s.userSettings.backgroundAnimation;
  } else if (s.userSettings?.liquidBackground !== undefined) {
    defaultBg = s.userSettings.liquidBackground ? 'liquid' : 'off';
  } else {
    defaultBg = defaultLiquidBg ? 'liquid' : 'off';
  }
  s.userSettings = {
    colorTheme: THEME_OPTIONS.some((t) => t.id === s.userSettings?.colorTheme) ? s.userSettings.colorTheme : "purple",
    darkMode: s.userSettings?.darkMode !== undefined ? Boolean(s.userSettings.darkMode) : true,
    liquidBackground: defaultBg === 'liquid',
    backgroundAnimation: defaultBg,
    elasticMesh: s.userSettings?.elasticMesh !== undefined ? Boolean(s.userSettings.elasticMesh) : defaultLiquidBg,
    starterPlanApplied: Boolean(s.userSettings?.starterPlanApplied),
    starterPlanBanner: s.userSettings?.starterPlanBanner !== undefined ? Boolean(s.userSettings.starterPlanBanner) : false,
    autoProgressionEnabled: Boolean(s.userSettings?.autoProgressionEnabled),
    reminders: {
      creatine: {
        enabled: Boolean(creatineReminder.enabled),
        time: /^\d{2}:\d{2}$/.test(creatineReminder.time) ? creatineReminder.time : "09:00",
        lastNotifiedDate: creatineReminder.lastNotifiedDate || ""
      }
    }
  };
  s.sessionNotes = s.sessionNotes || {};
  s.setLogByDate = s.setLogByDate || {};
  s.doneSetsByDate = s.doneSetsByDate || {};
  s.dailyExtraExercises = s.dailyExtraExercises || {};
  s.libraryUpdatedAt = s.libraryUpdatedAt || "2000-01-01T00:00:00.000Z";
  s.workoutLibrary.forEach((w) => w.exercises.forEach(normalizeExercise));
  Object.keys(s.dailyWorkoutOverrides || {}).forEach((key) => {
    const val = s.dailyWorkoutOverrides[key];
    if (val === "Rest") return;
    const byId = s.workoutLibrary.find((w) => w.id === val);
    if (byId) return;
    const byName = s.workoutLibrary.find((w) => w.name === val);
    if (byName) s.dailyWorkoutOverrides[key] = byName.id;
  });
  if (WEEK_DAYS.includes(s.restDay) && s.restDay !== DEFAULT_REST_DAY) s.weekRestDayOverrides[weekKey(new Date())] = s.restDay;
  delete s.plan;
  delete s.restDay;
  delete s.workoutTemplates;
  return s;
}

let _savedLibraryJson = null;
let _savedRotationJson = null;
let _savedProfileJson = null;
let _savedSettingsJson = null;
let _savedScheduleJson = null;

function saveState(skipCloud) {
  const libraryJson = JSON.stringify(state.workoutLibrary);
  if (libraryJson !== _savedLibraryJson) {
    state.libraryUpdatedAt = new Date().toISOString();
    _savedLibraryJson = libraryJson;
  }
  const rotationJson = JSON.stringify(state.rotationWorkoutIds);
  if (rotationJson !== _savedRotationJson) {
    state.rotationUpdatedAt = new Date().toISOString();
    _savedRotationJson = rotationJson;
  }
  const profileJson = JSON.stringify(state.userProfile);
  if (profileJson !== _savedProfileJson) {
    state.profileUpdatedAt = new Date().toISOString();
    _savedProfileJson = profileJson;
  }
  const settingsJson = JSON.stringify(state.userSettings);
  if (settingsJson !== _savedSettingsJson) {
    state.settingsUpdatedAt = new Date().toISOString();
    _savedSettingsJson = settingsJson;
  }
  const scheduleJson = JSON.stringify(state.weeklyDayConfig);
  if (scheduleJson !== _savedScheduleJson) {
    state.scheduleUpdatedAt = new Date().toISOString();
    _savedScheduleJson = scheduleJson;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  updateOfflineIndicator();
  if (!skipCloud) scheduleCloudPush();
}

function getStatePayload() {
  return {
    doneByDate: state.doneByDate,
    completedByDate: state.completedByDate,
    weekRestDayOverrides: state.weekRestDayOverrides,
    dailyWorkoutOverrides: state.dailyWorkoutOverrides,
    workoutLibrary: state.workoutLibrary,
    rotationWorkoutIds: state.rotationWorkoutIds,
    weeklyDayConfig: state.weeklyDayConfig,
    workoutSessions: state.workoutSessions,
    personalBests: state.personalBests,
    userProfile: state.userProfile,
    userSettings: state.userSettings,
    sessionNotes: state.sessionNotes,
    setLogByDate: state.setLogByDate,
    doneSetsByDate: state.doneSetsByDate,
    dailyExtraExercises: state.dailyExtraExercises,
    deletedWorkoutIds: state.deletedWorkoutIds || [],
    libraryUpdatedAt: state.libraryUpdatedAt,
    rotationUpdatedAt: state.rotationUpdatedAt,
    profileUpdatedAt: state.profileUpdatedAt,
    settingsUpdatedAt: state.settingsUpdatedAt,
    scheduleUpdatedAt: state.scheduleUpdatedAt
  };
}

function applyStatePayload(payload) {
  const migrated = migrateState(deepCopy(payload));
  state.doneByDate = migrated.doneByDate;
  state.completedByDate = migrated.completedByDate;
  state.weekRestDayOverrides = migrated.weekRestDayOverrides;
  state.dailyWorkoutOverrides = migrated.dailyWorkoutOverrides;
  state.deletedWorkoutIds = migrated.deletedWorkoutIds;
  state.workoutLibrary = migrated.workoutLibrary;
  state.rotationWorkoutIds = migrated.rotationWorkoutIds;
  state.weeklyDayConfig = migrated.weeklyDayConfig;
  state.workoutSessions = migrated.workoutSessions;
  state.personalBests = migrated.personalBests;
  state.userProfile = migrated.userProfile;
  state.userSettings = migrated.userSettings;
  state.sessionNotes = migrated.sessionNotes;
  state.setLogByDate = migrated.setLogByDate;
  state.doneSetsByDate = migrated.doneSetsByDate;
  state.dailyExtraExercises = migrated.dailyExtraExercises;
  state.libraryUpdatedAt = migrated.libraryUpdatedAt;
  state.rotationUpdatedAt = migrated.rotationUpdatedAt;
  state.profileUpdatedAt = migrated.profileUpdatedAt;
  state.settingsUpdatedAt = migrated.settingsUpdatedAt;
  state.scheduleUpdatedAt = migrated.scheduleUpdatedAt;
  _savedLibraryJson = JSON.stringify(state.workoutLibrary);
  _savedRotationJson = JSON.stringify(state.rotationWorkoutIds);
  _savedProfileJson = JSON.stringify(state.userProfile);
  _savedSettingsJson = JSON.stringify(state.userSettings);
  _savedScheduleJson = JSON.stringify(state.weeklyDayConfig);
  applyUserTheme();
  saveState(true);
}

function applyUserTheme() {
  const settings = state.userSettings || { colorTheme: "purple", darkMode: true };
  const theme = settings.colorTheme || "purple";
  const root = document.documentElement;
  root.classList.toggle("dark", Boolean(settings.darkMode));
  if (theme === "orange") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
  notifyColorSchemeChanged();
}

function setColorTheme(themeId) {
  state.userSettings = state.userSettings || { colorTheme: "purple", darkMode: true };
  state.userSettings.colorTheme = themeId;
  applyUserTheme();
  saveState();
  renderThemeSwatches();
  liquidEtherInstance?.setColors(getThemeLiquidColors());
}

function setDarkMode(enabled) {
  state.userSettings = state.userSettings || { colorTheme: "purple", darkMode: true };
  state.userSettings.darkMode = enabled;
  applyUserTheme();
  saveState();
  if (ui.darkModeToggle) ui.darkModeToggle.checked = enabled;
  liquidEtherInstance?.setColors(getThemeLiquidColors());
}

function saveUserProfile() {
  const newBwKg = ui.profileBodyWeight?.value.trim() || "";
  const prevBwKg = state.userProfile?.bodyWeightKg || "";
  const history = Array.isArray(state.userProfile?.bodyWeightHistory) ? state.userProfile.bodyWeightHistory : [];
  if (newBwKg && newBwKg !== prevBwKg) {
    const kg = parseFloat(newBwKg);
    if (!Number.isNaN(kg) && kg > 0) {
      history.push({ date: dateKey(), kg });
      if (history.length > 365) history.splice(0, history.length - 365);
    }
  }
  state.userProfile = {
    displayName: ui.profileDisplayName?.value.trim() || "",
    heightCm: state.userProfile?.heightCm || "",
    bodyWeightKg: newBwKg,
    age: state.userProfile?.age || "",
    bodyWeightHistory: history
  };
  saveState();
  renderProfilePage();
}

function renderThemeSwatches() {
  if (!ui.themeSwatches) return;
  const current = state.userSettings?.colorTheme || "purple";
  ui.themeSwatches.innerHTML = "";
  THEME_OPTIONS.forEach((theme) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `theme-swatch${current === theme.id ? " active" : ""}`;
    btn.innerHTML = `${theme.label}<div class="theme-swatch-dots">${theme.swatches.map((c) => `<span style="background:${c}"></span>`).join("")}</div>`;
    btn.addEventListener("click", () => setColorTheme(theme.id));
    ui.themeSwatches.appendChild(btn);
  });
}

function renderProfilePage() {
  const profile = state.userProfile || {};
  updateProfileAvatar();
  if (ui.profileDisplayName && document.activeElement !== ui.profileDisplayName) ui.profileDisplayName.value = profile.displayName || "";
  if (ui.profileBodyWeight && document.activeElement !== ui.profileBodyWeight) ui.profileBodyWeight.value = profile.bodyWeightKg || "";
  if (ui.autoProgressionToggle) ui.autoProgressionToggle.checked = Boolean(state.userSettings?.autoProgressionEnabled);
  if (ui.darkModeToggle) ui.darkModeToggle.checked = Boolean(state.userSettings?.darkMode);
  if (ui.liquidBackgroundToggle) ui.liquidBackgroundToggle.checked = Boolean(state.userSettings?.liquidBackground);
  updateLiquidBackgroundHint(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const parts = [];
  if (profile.displayName) parts.push(profile.displayName);
  if (profile.bodyWeightKg) parts.push(`${profile.bodyWeightKg} kg`);
  if (ui.profileSummaryLine) {
    ui.profileSummaryLine.textContent = parts.length ? parts.join(" · ") : "Add your name and body weight below";
  }
  renderThemeSwatches();
  updateNotificationUI();
}

function updateProfileAuthLine(session) {
  if (!ui.profileEmailLine) return;
  if (session?.user?.email) {
    ui.profileEmailLine.textContent = `Signed in as ${session.user.email}`;
    const name = state.userProfile?.displayName;
    if (name && ui.profileSummaryLine) {
      const parts = [name];
      if (state.userProfile.bodyWeightKg) parts.push(`${state.userProfile.bodyWeightKg} kg`);
      ui.profileSummaryLine.textContent = parts.join(" · ");
    }
  } else {
    ui.profileEmailLine.textContent = "Not signed in — use Account & sync below";
  }
}

function localDataSummary() {
  const days = Object.keys(state.doneByDate || {}).length + Object.keys(state.completedByDate || {}).length;
  return `${state.workoutLibrary.length} workouts, ${days} logged days`;
}

function hasMeaningfulLocalData() {
  return state.workoutLibrary.length > 0
    || Object.keys(state.doneByDate || {}).length > 0
    || Object.keys(state.completedByDate || {}).length > 0
    || (state.workoutSessions || []).length > 0;
}

function updateOfflineIndicator() {
  if (!ui.offlineIndicator) return;
  ui.offlineIndicator.classList.remove("hidden", "online", "offline", "pending", "error");
  if (!navigator.onLine) {
    ui.offlineIndicator.textContent = "Saved on this device — will sync when online";
    ui.offlineIndicator.classList.add("offline");
    return;
  }
  if (syncPending) {
    ui.offlineIndicator.textContent = "Saved locally — syncing to cloud…";
    ui.offlineIndicator.classList.add("pending");
    return;
  }
  if (supabaseClient) {
    ui.offlineIndicator.textContent = "Online — changes save to this device and cloud when logged in";
    ui.offlineIndicator.classList.add("online");
    return;
  }
  ui.offlineIndicator.textContent = "Saved on this device only (log in to sync)";
  ui.offlineIndicator.classList.add("offline");
}
