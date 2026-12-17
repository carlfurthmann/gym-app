const STORAGE_KEY = "gym_split_tracker_v1";
const WEEK_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DEFAULT_REST_DAY = "Friday";
const CREATE_WORKOUT_VALUE = "__create_new__";
const CARDIO_PRESETS = [
  { id: "stairmaster", label: "Stairmaster" },
  { id: "cycling", label: "Cycling" },
  { id: "treadmill", label: "Treadmill" },
  { id: "rowing", label: "Rowing" },
  { id: "elliptical", label: "Elliptical" },
  { id: "custom", label: "Other cardio" }
];
const SCHEDULE_ROTATE = "rotate";
const SCHEDULE_REST = "rest";
const WANDA_PREFAB_IDS = new Set(["wanda_legs_glutes_v1"]);

const THEME_OPTIONS = [
  { id: "orange", label: "Orange", swatches: ["#EA580C", "#C2410C", "#FFF7ED"] },
  { id: "blue", label: "Blue", swatches: ["#2563EB", "#0284C7", "#EFF6FF"] },
  { id: "red", label: "Red", swatches: ["#DC2626", "#B91C1C", "#FFF5F5"] },
  { id: "purple", label: "Purple", swatches: ["#7C3AED", "#6D28D9", "#F5F3FF"] },
  { id: "green", label: "Green", swatches: ["#16A34A", "#059669", "#F0FDF4"] },
  { id: "mustard", label: "Mustard", swatches: ["#CA8A04", "#A16207", "#FEFCE8"] },
  { id: "pink", label: "Pink", swatches: ["#DB2777", "#BE185D", "#FDF2F8"] },
  { id: "mono", label: "Mono", swatches: ["#111111", "#777777", "#FFFFFF"] }
];

const WANDAS_PREFAB_WORKOUTS = [
  {
    id: "wanda_legs_glutes_v1",
    name: "Wandaleins workout",
    exercises: [
      { name: "Leg press", weight: "", reps: "10-12", sets: "3" },
      { name: "Romanian deadlift", weight: "", reps: "10-12", sets: "3" },
      { name: "Hip thrust", weight: "", reps: "10-12", sets: "3" },
      { name: "Leg curl", weight: "", reps: "12-15", sets: "3" },
      { name: "Hip abduction machine", weight: "", reps: "12-15", sets: "3" },
      { name: "Standing calf raise", weight: "", reps: "15-20", sets: "3" },
      { name: "Stairmaster", weight: "", reps: "15", sets: "1", kind: "cardio" }
    ]
  }
];

const DEFAULT_PLAN = {
  Monday: { focus: "Chest, Arms", exercises: [{ name: "Dumbbell press", weight: "34", reps: "5", sets: "1" }, { name: "Flies", weight: "60", reps: "6", sets: "1" }, { name: "Triceps pulldown", weight: "75", reps: "7", sets: "1" }, { name: "Skull crusher", weight: "32", reps: "8", sets: "1" }, { name: "Wall curls", weight: "20", reps: "5,5,5", sets: "1" }] },
  Tuesday: { focus: "Back, Shoulders, Traps", exercises: [{ name: "Pull ups", weight: "bodyweight", reps: "20", sets: "1" }, { name: "Machine row", weight: "40", reps: "6", sets: "1" }, { name: "Shoulder press / Machine shoulder press", weight: "24 / 55", reps: "5 / 6", sets: "1" }, { name: "Shoulder flies", weight: "14", reps: "6", sets: "1" }, { name: "Trap crunch", weight: "28", reps: "6", sets: "1" }, { name: "Lat pulldown one hand", weight: "65", reps: "6", sets: "1" }] },
  Wednesday: { focus: "Legs (Cardio)", exercises: [{ name: "Leg press", weight: "240", reps: "4", sets: "1" }, { name: "Front raise", weight: "85", reps: "6", sets: "1" }, { name: "Squat", weight: "", reps: "", sets: "1" }, { name: "Hamstring curl", weight: "", reps: "", sets: "1" }, { name: "Calf raise", weight: "", reps: "", sets: "1" }, { name: "Deadlift unassisted", weight: "120", reps: "3", sets: "1" }] },
  Thursday: { focus: "Chest, Arms", exercises: [{ name: "Dumbbell press", weight: "34", reps: "5", sets: "1" }, { name: "Flies", weight: "60", reps: "6", sets: "1" }, { name: "Triceps pulldown", weight: "75", reps: "7", sets: "1" }, { name: "Skull crusher", weight: "32", reps: "8", sets: "1" }, { name: "Wall curls", weight: "20", reps: "5,5,5", sets: "1" }] },
  Friday: { focus: "Rest", exercises: [] },
  Saturday: { focus: "Back, Shoulders, Traps", exercises: [{ name: "Pull ups", weight: "bodyweight", reps: "20", sets: "1" }, { name: "Machine row", weight: "40", reps: "6", sets: "1" }, { name: "Shoulder flies", weight: "14", reps: "6", sets: "1" }, { name: "Trap crunch", weight: "28", reps: "6", sets: "1" }, { name: "Machine press / Shoulder press", weight: "22", reps: "5", sets: "1" }] },
  Sunday: { focus: "Legs (Cardio)", exercises: [{ name: "Leg press", weight: "240", reps: "4", sets: "1" }, { name: "Front raise", weight: "85", reps: "6", sets: "1" }, { name: "Squat", weight: "", reps: "", sets: "1" }, { name: "Hamstring curl", weight: "", reps: "", sets: "1" }, { name: "Calf raise", weight: "", reps: "", sets: "1" }, { name: "Deadlift unassisted", weight: "120", reps: "3", sets: "1" }] }
};

function isMobileDevice() {
  return window.innerWidth < 768 || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
}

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
  const enabled = Boolean(state.userSettings?.liquidBackground);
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
  try {
    new Notification(title, { body, tag: tag || "bbl-reminder" });
    return true;
  } catch {
    return false;
  }
}

function updateNotificationUI() {
  const supported = notificationsSupported();
  const perm = supported ? Notification.permission : "unsupported";
  if (ui.notificationPermissionHint) {
    if (!supported) {
      ui.notificationPermissionHint.textContent = "Notifications are not supported in this browser.";
    } else if (perm === "granted") {
      ui.notificationPermissionHint.textContent = "Notifications allowed — reminders fire while this device has the app open around your chosen time.";
    } else if (perm === "denied") {
      ui.notificationPermissionHint.textContent = "Notifications blocked. Enable them in your browser or phone settings for BBL.";
    } else {
      ui.notificationPermissionHint.textContent = "Tap Allow notifications, then turn on creatine reminder. Works best with the app open or in a background tab.";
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

const ui = {
  todayLabel: document.getElementById("todayLabel"),
  monthlyAttendanceCounter: document.getElementById("monthlyAttendanceCounter"),
  monthlyKgCounter: document.getElementById("monthlyKgCounter"),
  dailyKgCounter: document.getElementById("dailyKgCounter"),
  homeTodayTitle: document.getElementById("homeTodayTitle"),
  homeTodaySubtitle: document.getElementById("homeTodaySubtitle"),
  homeTodayCount: document.getElementById("homeTodayCount"),
  goWorkoutBtn: document.getElementById("goWorkoutBtn"),
  routineTitle: document.getElementById("routineTitle"),
  routineSubtitle: document.getElementById("routineSubtitle"),
  exerciseList: document.getElementById("exerciseList"),
  upcomingText: document.getElementById("upcomingText"),
  upcomingPreview: document.getElementById("upcomingPreview"),
  toggleUpcomingPreviewBtn: document.getElementById("toggleUpcomingPreviewBtn"),
  completeWorkoutBtn: document.getElementById("completeWorkoutBtn"),
  resetTodayBtn: document.getElementById("resetTodayBtn"),
  restDaySelect: document.getElementById("restDaySelect"),
  daySelectLabel: document.getElementById("daySelectLabel"),
  daySelect: document.getElementById("daySelect"),
  editWorkoutSelect: document.getElementById("editWorkoutSelect"),
  editorList: document.getElementById("editorList"),
  togglePlanExercisesBtn: document.getElementById("togglePlanExercisesBtn"),
  planExercisesBlock: document.getElementById("planExercisesBlock"),
  planExerciseSummary: document.getElementById("planExerciseSummary"),
  rotationWorkoutList: document.getElementById("rotationWorkoutList"),
  weeklyDaySchedule: document.getElementById("weeklyDaySchedule"),
  workoutNamePanel: document.getElementById("workoutNamePanel"),
  workoutNameLabel: document.getElementById("workoutNameLabel"),
  workoutNameInput: document.getElementById("workoutNameInput"),
  saveWorkoutNameBtn: document.getElementById("saveWorkoutNameBtn"),
  todayWorkoutSelect: document.getElementById("todayWorkoutSelect"),
  todayPlanDayLabel: document.getElementById("todayPlanDayLabel"),
  clearTodayWorkoutBtn: document.getElementById("clearTodayWorkoutBtn"),
  addExerciseForm: document.getElementById("addExerciseForm"),
  addWorkoutSelect: document.getElementById("addWorkoutSelect"),
  exerciseNameInput: document.getElementById("exerciseNameInput"),
  exerciseWeightInput: document.getElementById("exerciseWeightInput"),
  exerciseRepsInput: document.getElementById("exerciseRepsInput"),
  exerciseSetsInput: document.getElementById("exerciseSetsInput"),
  specificDateInput: document.getElementById("specificDateInput"),
  specificWorkoutSelect: document.getElementById("specificWorkoutSelect"),
  applyDayWorkoutBtn: document.getElementById("applyDayWorkoutBtn"),
  clearDayWorkoutBtn: document.getElementById("clearDayWorkoutBtn"),
  specificDateSummary: document.getElementById("specificDateSummary"),
  pastDateInput: document.getElementById("pastDateInput"),
  markPastDoneBtn: document.getElementById("markPastDoneBtn"),
  unmarkPastDoneBtn: document.getElementById("unmarkPastDoneBtn"),
  calendarMonthLabel: document.getElementById("calendarMonthLabel"),
  calendarGrid: document.getElementById("calendarGrid"),
  exerciseTemplate: document.getElementById("exerciseTemplate"),
  navButtons: Array.from(document.querySelectorAll(".site-nav .nav-btn, .bottom-nav .nav-btn")),
  pages: Array.from(document.querySelectorAll("#homePage, #workoutPage, #planPage, #profilePage")),
  starterPlanBanner: document.getElementById("starterPlanBanner"),
  dismissStarterBannerBtn: document.getElementById("dismissStarterBannerBtn"),
  toggleHomeStatsBtn: document.getElementById("toggleHomeStatsBtn"),
  homeMoreStats: document.getElementById("homeMoreStats"),
  planSimpleView: document.getElementById("planSimpleView"),
  planEditView: document.getElementById("planEditView"),
  openPlanEditBtn: document.getElementById("openPlanEditBtn"),
  closePlanEditBtn: document.getElementById("closePlanEditBtn"),
  workoutCompleteDialog: document.getElementById("workoutCompleteDialog"),
  workoutCompleteTitle: document.getElementById("workoutCompleteTitle"),
  workoutCompleteMessage: document.getElementById("workoutCompleteMessage"),
  workoutCompleteStreak: document.getElementById("workoutCompleteStreak"),
  workoutCompleteHomeBtn: document.getElementById("workoutCompleteHomeBtn"),
  youSubnavButtons: Array.from(document.querySelectorAll(".you-subnav-btn")),
  syncStatus: document.getElementById("syncStatus"),
  syncLoggedOut: document.getElementById("syncLoggedOut"),
  syncLoggedIn: document.getElementById("syncLoggedIn"),
  syncEmail: document.getElementById("syncEmail"),
  syncPassword: document.getElementById("syncPassword"),
  syncLoginBtn: document.getElementById("syncLoginBtn"),
  syncSignupBtn: document.getElementById("syncSignupBtn"),
  syncLogoutBtn: document.getElementById("syncLogoutBtn"),
  syncPullBtn: document.getElementById("syncPullBtn"),
  syncPushBtn: document.getElementById("syncPushBtn"),
  syncUserEmail: document.getElementById("syncUserEmail"),
  offlineIndicator: document.getElementById("offlineIndicator"),
  dailyCardioCounter: document.getElementById("dailyCardioCounter"),
  dailyCardioDetail: document.getElementById("dailyCardioDetail"),
  dailyCardioTile: document.getElementById("dailyCardioTile"),
  cardioPresetSelect: document.getElementById("cardioPresetSelect"),
  cardioMinutesInput: document.getElementById("cardioMinutesInput"),
  cardioDifficultyInput: document.getElementById("cardioDifficultyInput"),
  weightsFieldsRow: document.getElementById("weightsFieldsRow"),
  cardioFieldsRow: document.getElementById("cardioFieldsRow"),
  cardioPresetRow: document.getElementById("cardioPresetRow"),
  exerciseNameField: document.getElementById("exerciseNameField"),
  weeklyStreakCounter: document.getElementById("weeklyStreakCounter"),
  weeklyVolumeCounter: document.getElementById("weeklyVolumeCounter"),
  weeklyVolumeCompare: document.getElementById("weeklyVolumeCompare"),
  useLastSessionBtn: document.getElementById("useLastSessionBtn"),
  exerciseHistoryPanel: document.getElementById("exerciseHistoryPanel"),
  exerciseHistoryTitle: document.getElementById("exerciseHistoryTitle"),
  exerciseHistorySubtitle: document.getElementById("exerciseHistorySubtitle"),
  exerciseHistoryChart: document.getElementById("exerciseHistoryChart"),
  exerciseHistoryPoints: document.getElementById("exerciseHistoryPoints"),
  closeExerciseHistoryBtn: document.getElementById("closeExerciseHistoryBtn"),
  workoutHistoryBlock: document.getElementById("workoutHistoryBlock"),
  workoutHistoryTitle: document.getElementById("workoutHistoryTitle"),
  workoutHistoryList: document.getElementById("workoutHistoryList"),
  copyHistoryWeightsBtn: document.getElementById("copyHistoryWeightsBtn"),
  duplicateWorkoutBtn: document.getElementById("duplicateWorkoutBtn"),
  deleteWorkoutBtn: document.getElementById("deleteWorkoutBtn"),
  exerciseKindInput: document.getElementById("exerciseKindInput"),
  exerciseNoteInput: document.getElementById("exerciseNoteInput"),
  cloudConfirmDialog: document.getElementById("cloudConfirmDialog"),
  cloudConfirmMessage: document.getElementById("cloudConfirmMessage"),
  cloudConfirmUseCloud: document.getElementById("cloudConfirmUseCloud"),
  cloudConfirmKeepPhone: document.getElementById("cloudConfirmKeepPhone"),
  workoutExerciseFilter: document.getElementById("workoutExerciseFilter"),
  expandAllExercisesBtn: document.getElementById("expandAllExercisesBtn"),
  collapseAllExercisesBtn: document.getElementById("collapseAllExercisesBtn"),
  recordsTodaySummary: document.getElementById("recordsTodaySummary"),
  recordsTodayList: document.getElementById("recordsTodayList"),
  recordsAllSummary: document.getElementById("recordsAllSummary"),
  recordsAllList: document.getElementById("recordsAllList"),
  recordsOneRmSummary: document.getElementById("recordsOneRmSummary"),
  recordsOneRmList: document.getElementById("recordsOneRmList"),
  profileAvatarInitials: document.getElementById("profileAvatarInitials"),
  profileEmailLine: document.getElementById("profileEmailLine"),
  profileSummaryLine: document.getElementById("profileSummaryLine"),
  profileDisplayName: document.getElementById("profileDisplayName"),
  profileHeight: document.getElementById("profileHeight"),
  profileBodyWeight: document.getElementById("profileBodyWeight"),
  profileAge: document.getElementById("profileAge"),
  saveProfileBtn: document.getElementById("saveProfileBtn"),
  darkModeToggle: document.getElementById("darkModeToggle"),
  liquidBackgroundToggle: document.getElementById("liquidBackgroundToggle"),
  liquidBackgroundHint: document.getElementById("liquidBackgroundHint"),
  themeSwatches: document.getElementById("themeSwatches"),
  notificationPermissionHint: document.getElementById("notificationPermissionHint"),
  enableNotificationsBtn: document.getElementById("enableNotificationsBtn"),
  creatineReminderToggle: document.getElementById("creatineReminderToggle"),
  creatineReminderTime: document.getElementById("creatineReminderTime"),
  testNotificationBtn: document.getElementById("testNotificationBtn"),
  sessionNoteInput: document.getElementById("sessionNoteInput"),
  exportJsonBtn: document.getElementById("exportJsonBtn"),
  exportCsvBtn: document.getElementById("exportCsvBtn"),
  bwChartContainer: document.getElementById("bwChartContainer"),
  bwChart: document.getElementById("bwChart"),
  calendarPrevBtn: document.getElementById("calendarPrevBtn"),
  calendarNextBtn: document.getElementById("calendarNextBtn")
};
const YOU_PANELS = ["youProfilePanel", "youRecordsPanel", "youCalendarPanel"];
let upcomingPreviewVisible = false;
let homeStatsExpanded = true;
let showPrsOnly = false;
let planExercisesExpanded = false;
let planEditMode = false;
let activeYouPanel = "youProfilePanel";
let selectedExerciseHistoryName = null;
let reminderCheckInterval = null;
let exercisesExpanded = false;
let restTimerInterval = null;
let restTimerEndsAt = 0;
let cloudPullPending = null;
let syncPending = false;

function deepCopy(obj) { return JSON.parse(JSON.stringify(obj)); }
function formatDateKey(date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
function dateKey() { return formatDateKey(new Date()); }
function parseDateInputValue(value) {
  if (!value) return null;
  const parts = value.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}
function dayNameFromDate(date) { return date.toLocaleDateString("en-US", { weekday: "long" }); }
function shortWeekdayName(date) { return date.toLocaleDateString("en-US", { weekday: "short" }); }
function parseFirstNumber(value) { const m = String(value || "").match(/-?\d+(\.\d+)?/); return m ? Number(m[0]) : 0; }
function startOfWeek(date) { const d = new Date(date.getFullYear(), date.getMonth(), date.getDate()); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; }
function weekKey(date) { return formatDateKey(startOfWeek(date)); }

function isCardioExercise(exercise) {
  if (!exercise) return false;
  if (exercise.kind === "cardio") return true;
  const name = (exercise.name || "").toLowerCase();
  if (/stairmaster|treadmill|elliptical|rowing|bike|cycling|cycle|cardio|walk/.test(name)) return true;
  return /\bmin\b/i.test(String(exercise.reps || ""));
}

function normalizeExercise(exercise) {
  if (exercise.sets === undefined || exercise.sets === null) exercise.sets = "1";
  if (isCardioExercise(exercise)) exercise.kind = "cardio";
  else if (!exercise.kind) exercise.kind = "weights";
  if (exercise.note === undefined) exercise.note = "";
  if (exercise.warmupWeight === undefined) exercise.warmupWeight = "";
  if (exercise.warmupReps === undefined) exercise.warmupReps = "";
  if (exercise.warmupSets === undefined) exercise.warmupSets = "";
  if (exercise.oneRm === undefined) exercise.oneRm = "";
}

function normalizeExercises(exercises) {
  exercises.forEach(normalizeExercise);
}

function exerciseVolume(exercise) {
  if (isCardioExercise(exercise)) return 0;
  if (exercise.setLog && exercise.setLog.length) {
    return exercise.setLog.reduce((sum, s) => sum + parseFirstNumber(s.weight) * parseFirstNumber(s.reps), 0);
  }
  return parseFirstNumber(exercise.weight) * parseFirstNumber(exercise.reps) * (parseFirstNumber(exercise.sets || "1") || 1);
}

function parseCardioMinutes(exercise) {
  const fromReps = parseFirstNumber(String(exercise.reps || "").replace(/min/gi, ""));
  if (fromReps > 0) return fromReps;
  return parseFirstNumber(exercise.weight);
}

function formatCardioDifficulty(exercise) {
  const raw = String(exercise.weight || "").trim();
  return raw || "";
}

function formatExerciseInfo(exercise) {
  if (isCardioExercise(exercise)) {
    const mins = parseCardioMinutes(exercise);
    const diff = formatCardioDifficulty(exercise);
    const diffText = diff ? ` · difficulty ${diff}` : "";
    return mins ? `${mins} min${diffText}` : "Time not set";
  }
  if (exercise.setLog && exercise.setLog.length) {
    const parts = exercise.setLog.map((s, i) => {
      const w = s.weight ? `${s.weight}kg` : "—";
      const r = s.reps ? `×${s.reps}` : "";
      return `${w}${r}`;
    });
    return `${exercise.setLog.length} sets: ${parts.join(" · ")}`;
  }
  const weight = exercise.weight ? `${exercise.weight} kg` : "Weight not set";
  const reps = exercise.reps ? `${exercise.reps} reps` : "Reps not set";
  const sets = exercise.sets ? `${exercise.sets} sets` : "Sets not set";
  return `${weight} × ${reps} × ${sets}`;
}

function formatWarmupLine(exercise) {
  if (!exercise.warmupWeight && !exercise.warmupReps) return "";
  const w = exercise.warmupWeight ? `${exercise.warmupWeight} kg` : "";
  const r = exercise.warmupReps ? `${exercise.warmupReps} reps` : "";
  const s = exercise.warmupSets ? `${exercise.warmupSets} sets` : "";
  return `Warm-up: ${[w, r, s].filter(Boolean).join(" x ")}`;
}

function newWorkoutId() {
  return `w_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function isExcludedFromDefaultRotation(workout) {
  return WANDA_PREFAB_IDS.has(workout?.id);
}

function ensureWandasWorkouts(s) {
  WANDAS_PREFAB_WORKOUTS.forEach((prefab) => {
    const existing = s.workoutLibrary.find((w) => w.id === prefab.id
      || w.name === prefab.name
      || w.name.startsWith("Wanda's workouts")
      || w.name.startsWith("Wandaleins"));
    if (existing) {
      existing.id = prefab.id;
      existing.name = prefab.name;
      existing.exercises = deepCopy(prefab.exercises);
      normalizeExercises(existing.exercises);
      return;
    }
    s.workoutLibrary.push({
      id: prefab.id,
      name: prefab.name,
      exercises: deepCopy(prefab.exercises)
    });
  });
}

function defaultWorkoutLibrary() {
  const seen = new Set();
  const library = [];
  WEEK_DAYS.forEach((day) => {
    const routine = DEFAULT_PLAN[day];
    if (!routine || routine.focus === "Rest" || seen.has(routine.focus)) return;
    seen.add(routine.focus);
    library.push({ id: newWorkoutId(), name: routine.focus, exercises: deepCopy(routine.exercises) });
  });
  library.forEach((w) => normalizeExercises(w.exercises));
  return library;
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
  if (!Array.isArray(s.workoutLibrary) || !s.workoutLibrary.length) migrateFromTemplates(s);
  s.workoutLibrary = (s.workoutLibrary || []).map((w) => ({
    id: w.id || newWorkoutId(),
    name: w.name || w.focus || "Workout",
    exercises: Array.isArray(w.exercises) ? w.exercises : []
  }));
  s.workoutLibrary.forEach((w) => normalizeExercises(w.exercises));
  ensureWandasWorkouts(s);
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
  s.userSettings = {
    colorTheme: THEME_OPTIONS.some((t) => t.id === s.userSettings?.colorTheme) ? s.userSettings.colorTheme : "purple",
    darkMode: s.userSettings?.darkMode !== undefined ? Boolean(s.userSettings.darkMode) : true,
    liquidBackground: s.userSettings?.liquidBackground !== undefined ? Boolean(s.userSettings.liquidBackground) : defaultLiquidBg,
    starterPlanApplied: Boolean(s.userSettings?.starterPlanApplied),
    starterPlanBanner: s.userSettings?.starterPlanBanner !== undefined ? Boolean(s.userSettings.starterPlanBanner) : false,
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

function saveState(skipCloud) {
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
    doneSetsByDate: state.doneSetsByDate
  };
}

function applyStatePayload(payload) {
  const migrated = migrateState(deepCopy(payload));
  state.doneByDate = migrated.doneByDate;
  state.completedByDate = migrated.completedByDate;
  state.weekRestDayOverrides = migrated.weekRestDayOverrides;
  state.dailyWorkoutOverrides = migrated.dailyWorkoutOverrides;
  state.workoutLibrary = migrated.workoutLibrary;
  state.rotationWorkoutIds = migrated.rotationWorkoutIds;
  state.weeklyDayConfig = migrated.weeklyDayConfig;
  state.workoutSessions = migrated.workoutSessions;
  state.personalBests = migrated.personalBests;
  state.userProfile = migrated.userProfile;
  state.userSettings = migrated.userSettings;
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
    heightCm: ui.profileHeight?.value.trim() || "",
    bodyWeightKg: newBwKg,
    age: ui.profileAge?.value.trim() || "",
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
  if (ui.profileHeight && document.activeElement !== ui.profileHeight) ui.profileHeight.value = profile.heightCm || "";
  if (ui.profileBodyWeight && document.activeElement !== ui.profileBodyWeight) ui.profileBodyWeight.value = profile.bodyWeightKg || "";
  if (ui.profileAge && document.activeElement !== ui.profileAge) ui.profileAge.value = profile.age || "";
  renderBodyWeightHistory();
  if (ui.darkModeToggle) ui.darkModeToggle.checked = Boolean(state.userSettings?.darkMode);
  if (ui.liquidBackgroundToggle) ui.liquidBackgroundToggle.checked = Boolean(state.userSettings?.liquidBackground);
  updateLiquidBackgroundHint(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const parts = [];
  if (profile.displayName) parts.push(profile.displayName);
  if (profile.heightCm) parts.push(`${profile.heightCm} cm`);
  if (profile.bodyWeightKg) parts.push(`${profile.bodyWeightKg} kg`);
  if (profile.age) parts.push(`age ${profile.age}`);
  if (ui.profileSummaryLine) {
    ui.profileSummaryLine.textContent = parts.length ? parts.join(" · ") : "Add your stats below";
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
      if (state.userProfile.heightCm) parts.push(`${state.userProfile.heightCm} cm`);
      if (state.userProfile.bodyWeightKg) parts.push(`${state.userProfile.bodyWeightKg} kg`);
      if (state.userProfile.age) parts.push(`age ${state.userProfile.age}`);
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

function getPersonalBest(name) {
  return state.personalBests[name] || null;
}

function checkIsPR(exercise) {
  if (isCardioExercise(exercise)) return false;
  const vol = exerciseVolume(exercise);
  if (vol <= 0) return false;
  const best = getPersonalBest(exercise.name);
  if (!best) return false;
  return vol > best.volume;
}

function mergeBestRecord(name, patch) {
  const prev = getPersonalBest(name) || {};
  state.personalBests[name] = { ...prev, ...patch };
}

function updatePersonalBestsFromExercises(exercises, dateKey) {
  exercises.forEach((exercise) => {
    if (isCardioExercise(exercise)) return;
    const vol = exerciseVolume(exercise);
    if (vol <= 0) return;
    const best = getPersonalBest(exercise.name);
    if (!best || vol > (best.volume || 0)) {
      let bestWeight = exercise.weight;
      let bestReps = exercise.reps;
      let bestSets = exercise.sets;
      if (exercise.setLog && exercise.setLog.length) {
        const topSet = exercise.setLog.reduce((top, s) => {
          const v = parseFirstNumber(s.weight) * parseFirstNumber(s.reps);
          return v > parseFirstNumber(top.weight) * parseFirstNumber(top.reps) ? s : top;
        }, exercise.setLog[0]);
        bestWeight = topSet.weight;
        bestReps = topSet.reps;
        bestSets = String(exercise.setLog.length);
      }
      mergeBestRecord(exercise.name, {
        volume: vol,
        weight: bestWeight,
        reps: bestReps,
        sets: bestSets,
        dateKey
      });
    }
  });
}

function getStoredOneRm(name) {
  const best = getPersonalBest(name);
  return best?.oneRm ? parseFirstNumber(best.oneRm) : 0;
}

function checkIsOneRmPR(exercise) {
  if (isCardioExercise(exercise)) return false;
  const current = exercise.oneRm ? parseFirstNumber(exercise.oneRm) : 0;
  if (current <= 0) return false;
  const stored = getStoredOneRm(exercise.name);
  if (stored <= 0) return false;
  return current > stored;
}

function saveOneRepMax(workoutId, exerciseIndex, weightStr) {
  const weight = parseFirstNumber(weightStr);
  if (weight <= 0) return { ok: false, isNew: false };
  const workout = getWorkoutById(workoutId);
  const exercise = workout?.exercises[exerciseIndex];
  if (!exercise || isCardioExercise(exercise)) return { ok: false, isNew: false };

  const key = dateKey();
  const stored = getStoredOneRm(exercise.name);
  const isNew = stored <= 0 || weight > stored;

  exercise.oneRm = String(weight);
  if (isNew) {
    mergeBestRecord(exercise.name, { oneRm: String(weight), oneRmDateKey: key });
  } else if (!getPersonalBest(exercise.name)?.oneRm) {
    mergeBestRecord(exercise.name, { oneRm: String(weight), oneRmDateKey: key });
  }

  saveState();
  return { ok: true, isNew };
}

function formatOneRmLine(name) {
  const best = getPersonalBest(name);
  if (!best?.oneRm) return "No 1RM logged yet";
  const date = best.oneRmDateKey ? formatSessionDate(best.oneRmDateKey) : "";
  return `1RM record: ${best.oneRm} kg${date ? ` (${date})` : ""}`;
}

function recordWorkoutSession(date, routine) {
  if (!routine.workoutId || !routine.exercises.length) return;
  const dk = formatDateKey(date);
  const dayName = dayNameFromDate(date);
  const exercises = routine.exercises.map((exercise, idx) => {
    const ex = deepCopy(exercise);
    if (!isCardioExercise(exercise)) {
      const exId = `${dayName}-${idx}`;
      const setLog = state.setLogByDate?.[dk]?.[exId];
      if (setLog && setLog.length) {
        ex.setLog = deepCopy(setLog);
        const topSet = setLog.reduce((top, s) => {
          return parseFirstNumber(s.weight) >= parseFirstNumber(top.weight) ? s : top;
        }, setLog[0]);
        ex.weight = topSet.weight;
        ex.reps = topSet.reps;
        ex.sets = String(setLog.length);
      }
    }
    return ex;
  });
  const entry = {
    dateKey: dk,
    workoutId: routine.workoutId,
    workoutName: routine.focus,
    exercises
  };
  state.workoutSessions = (state.workoutSessions || []).filter((s) => s.dateKey !== entry.dateKey);
  state.workoutSessions.push(entry);
  state.workoutSessions.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  if (state.workoutSessions.length > 120) state.workoutSessions = state.workoutSessions.slice(0, 120);
}

function findLastSessionForWorkout(workoutId) {
  return (state.workoutSessions || []).find((s) => s.workoutId === workoutId) || null;
}

function formatSessionDate(dateKey) {
  const d = new Date(dateKey);
  if (Number.isNaN(d.getTime())) return dateKey;
  return d.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" });
}

function copyLastSessionWeightsToWorkout(workoutId, session) {
  const workout = getWorkoutById(workoutId);
  if (!workout || !session) return false;
  const today = dateKey();
  const dayName = dayNameFromDate(new Date());
  let copied = 0;
  session.exercises.forEach((past) => {
    const idx = workout.exercises.findIndex((cur) => cur.name === past.name);
    if (idx < 0) return;
    const cur = workout.exercises[idx];
    cur.weight = past.weight;
    cur.reps = past.reps;
    cur.sets = past.sets;
    cur.kind = past.kind || cur.kind;
    cur.warmupWeight = past.warmupWeight || "";
    cur.warmupReps = past.warmupReps || "";
    cur.warmupSets = past.warmupSets || "";
    cur.note = past.note || "";
    normalizeExercise(cur);
    if (past.setLog && past.setLog.length) {
      state.setLogByDate = state.setLogByDate || {};
      state.setLogByDate[today] = state.setLogByDate[today] || {};
      const exId = `${dayName}-${idx}`;
      state.setLogByDate[today][exId] = deepCopy(past.setLog);
    }
    copied += 1;
  });
  if (!copied) return false;
  saveState();
  return true;
}

function getWeekDates(weekStartDate) {
  const start = startOfWeek(weekStartDate);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

function weekHasCompletedWorkout(weekStartDate) {
  return getWeekDates(weekStartDate).some((date) => {
    const key = formatDateKey(date);
    if (state.completedByDate[key]) return true;
    const routine = getRoutineForDateWithHistory(date);
    if (!routine.exercises.length) return false;
    return (state.doneByDate[key] || []).length > 0;
  });
}

function computeWeeklyStreak() {
  let streak = 0;
  const cursor = startOfWeek(new Date());
  if (!weekHasCompletedWorkout(cursor)) cursor.setDate(cursor.getDate() - 7);
  while (weekHasCompletedWorkout(cursor)) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 7);
  }
  return streak;
}

function computeWeekVolumeKg(weekStartDate) {
  let total = 0;
  getWeekDates(weekStartDate).forEach((date) => {
    const routine = getRoutineForDateWithHistory(date);
    total += computeTotalKgForDate(date, routine);
  });
  return Math.round(total);
}

function formatWeeklyVolumeCompare(thisWeek, lastWeek) {
  if (lastWeek <= 0) {
    return thisWeek > 0 ? `+${thisWeek} kg (no data last week)` : "No lift data last week";
  }
  const delta = thisWeek - lastWeek;
  const pct = Math.round((delta / lastWeek) * 100);
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct}% (${lastWeek.toLocaleString()} kg)`;
}

function renderWeeklySummary() {
  const thisWeekStart = startOfWeek(new Date());
  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);
  const streak = computeWeeklyStreak();
  const thisWeekKg = computeWeekVolumeKg(thisWeekStart);
  const lastWeekKg = computeWeekVolumeKg(lastWeekStart);
  if (ui.weeklyStreakCounter) {
    ui.weeklyStreakCounter.textContent = streak
      ? `${streak} week${streak === 1 ? "" : "s"} in a row`
      : "Start your streak this week";
  }
  if (ui.weeklyVolumeCounter) ui.weeklyVolumeCounter.textContent = `${thisWeekKg.toLocaleString()} kg`;
  if (ui.weeklyVolumeCompare) ui.weeklyVolumeCompare.textContent = formatWeeklyVolumeCompare(thisWeekKg, lastWeekKg);
}

function getExerciseHistoryPoints(exerciseName) {
  const points = [];
  (state.workoutSessions || []).forEach((session) => {
    session.exercises.forEach((ex) => {
      if (ex.name !== exerciseName || isCardioExercise(ex)) return;
      const volume = exerciseVolume(ex);
      const weight = parseFirstNumber(ex.weight);
      if (volume <= 0 && weight <= 0) return;
      points.push({
        dateKey: session.dateKey,
        volume,
        weight,
        info: formatExerciseInfo(ex)
      });
    });
  });
  const byDate = new Map();
  points.forEach((p) => {
    const existing = byDate.get(p.dateKey);
    if (!existing || p.volume > existing.volume) byDate.set(p.dateKey, p);
  });
  return [...byDate.values()].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
}

function renderExerciseHistoryChart(container, points) {
  if (!container) return;
  if (points.length < 2) {
    container.innerHTML = '<p class="muted">Log this exercise in at least 2 completed workouts to see a trend line.</p>';
    return;
  }
  const width = 360;
  const height = 160;
  const padX = 28;
  const padY = 22;
  const values = points.map((p) => p.volume);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(max - min, 1);
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const coords = points.map((p, i) => {
    const x = padX + (points.length === 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
    const y = padY + plotH - ((p.volume - min) / range) * plotH;
    return { x, y, p };
  });
  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const dots = coords.map((c) => (
    `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4" fill="var(--primary)" />`
  )).join("");
  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <line x1="${padX}" y1="${height - padY}" x2="${width - padX}" y2="${height - padY}" stroke="var(--border)" stroke-width="1" />
      <line x1="${padX}" y1="${padY}" x2="${padX}" y2="${height - padY}" stroke="var(--border)" stroke-width="1" />
      <polyline points="${polyline}" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
      ${dots}
      <text x="${padX}" y="${padY - 4}" fill="var(--muted)" font-size="10">${max} kg</text>
      <text x="${padX}" y="${height - padY + 14}" fill="var(--muted)" font-size="10">${min} kg</text>
    </svg>
  `;
}

function showExerciseHistory(exerciseName) {
  if (!exerciseName || !ui.exerciseHistoryPanel) return;
  selectedExerciseHistoryName = exerciseName;
  const points = getExerciseHistoryPoints(exerciseName);
  ui.exerciseHistoryPanel.classList.remove("hidden");
  if (ui.exerciseHistoryTitle) ui.exerciseHistoryTitle.textContent = exerciseName;
  if (ui.exerciseHistorySubtitle) {
    ui.exerciseHistorySubtitle.textContent = points.length
      ? `${points.length} logged session${points.length === 1 ? "" : "s"} — volume (kg) over time`
      : "No completed session data for this exercise yet.";
  }
  renderExerciseHistoryChart(ui.exerciseHistoryChart, points);
  if (ui.exerciseHistoryPoints) {
    ui.exerciseHistoryPoints.innerHTML = "";
    [...points].reverse().slice(0, 8).forEach((p) => {
      const line = document.createElement("p");
      line.className = "exercise-history-point";
      line.textContent = `${formatSessionDate(p.dateKey)} — ${p.info} (${p.volume.toLocaleString()} kg volume)`;
      ui.exerciseHistoryPoints.appendChild(line);
    });
  }
  document.querySelectorAll(".record-row-clickable").forEach((row) => {
    row.classList.toggle("is-selected", row.dataset.exerciseName === exerciseName);
  });
  ui.exerciseHistoryPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function hideExerciseHistory() {
  selectedExerciseHistoryName = null;
  if (ui.exerciseHistoryPanel) ui.exerciseHistoryPanel.classList.add("hidden");
  document.querySelectorAll(".record-row-clickable.is-selected").forEach((row) => row.classList.remove("is-selected"));
}

function bindExerciseHistoryRow(row, exerciseName, { skip = false } = {}) {
  if (!exerciseName || skip) return;
  row.classList.add("record-row-clickable");
  row.dataset.exerciseName = exerciseName;
  row.tabIndex = 0;
  row.setAttribute("role", "button");
  row.setAttribute("aria-label", `View history for ${exerciseName}`);
  const open = () => showExerciseHistory(exerciseName);
  row.addEventListener("click", open);
  row.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open();
    }
  });
}

function stopRestTimer() {
  if (restTimerInterval) clearInterval(restTimerInterval);
  restTimerInterval = null;
  restTimerEndsAt = 0;
  document.querySelectorAll(".timer-active").forEach((el) => el.classList.add("hidden"));
}

function formatTimerRemaining(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function startRestTimer(articleEl, seconds) {
  stopRestTimer();
  const active = articleEl.querySelector(".timer-active");
  const display = articleEl.querySelector(".timer-display");
  if (!active || !display) return;
  restTimerEndsAt = Date.now() + seconds * 1000;
  active.classList.remove("hidden");
  const tick = () => {
    const left = restTimerEndsAt - Date.now();
    display.textContent = left > 0 ? formatTimerRemaining(left) : "Done";
    if (left <= 0) {
      stopRestTimer();
      if (navigator.vibrate) navigator.vibrate(200);
    }
  };
  tick();
  restTimerInterval = setInterval(tick, 250);
  const skipBtn = active.querySelector(".timer-skip");
  const plusBtn = active.querySelector(".timer-plus");
  if (skipBtn) skipBtn.onclick = () => stopRestTimer();
  if (plusBtn) plusBtn.onclick = () => { restTimerEndsAt += 30000; };
}

function deleteExerciseFromWorkout(workoutId, index) {
  const workout = getWorkoutById(workoutId);
  if (!workout) return;
  workout.exercises.splice(index, 1);
  saveState();
  renderAll();
}

function suggestDuplicateName(baseName, suffix = "copy") {
  const trimmed = (baseName || "").trim() || "Workout";
  const tag = `(${suffix})`;
  if (trimmed.toLowerCase().endsWith(tag)) return `${trimmed} 2`;
  return `${trimmed} ${tag}`;
}

function duplicateExerciseInWorkout(workoutId, index) {
  const workout = getWorkoutById(workoutId);
  if (!workout || !workout.exercises[index]) return false;
  const source = workout.exercises[index];
  const copy = deepCopy(source);
  normalizeExercise(copy);
  const defaultName = suggestDuplicateName(copy.name, "copy");
  const name = prompt("Name for the duplicated exercise:", defaultName);
  if (name === null) return false;
  const trimmed = name.trim();
  if (!trimmed) return false;
  copy.name = trimmed;
  workout.exercises.splice(index + 1, 0, copy);
  planExercisesExpanded = true;
  saveState();
  renderAll();
  return true;
}

function duplicateWorkoutById(workoutId) {
  const source = getWorkoutById(workoutId);
  if (!source || workoutId === CREATE_WORKOUT_VALUE) return null;
  const defaultName = suggestDuplicateName(source.name, "heavy");
  const name = prompt("Name for the duplicated workout:", defaultName);
  if (name === null) return null;
  const trimmed = name.trim();
  if (!trimmed) return null;
  if (state.workoutLibrary.some((w) => w.name.toLowerCase() === trimmed.toLowerCase())) {
    alert(`A workout named "${trimmed}" already exists. Pick another name.`);
    return null;
  }
  const workout = {
    id: newWorkoutId(),
    name: trimmed,
    exercises: deepCopy(source.exercises).map((ex) => {
      const copy = deepCopy(ex);
      normalizeExercise(copy);
      return copy;
    })
  };
  state.workoutLibrary.push(workout);
  if (!state.rotationWorkoutIds.includes(workout.id)) state.rotationWorkoutIds.push(workout.id);
  saveState();
  return workout;
}

function deleteWorkoutById(workoutId) {
  if (state.workoutLibrary.length <= 1) {
    alert("Keep at least one workout in your library.");
    return;
  }
  const workout = getWorkoutById(workoutId);
  if (!workout) return;
  if (!confirm(`Delete "${workout.name}"? This cannot be undone.`)) return;
  state.workoutLibrary = state.workoutLibrary.filter((w) => w.id !== workoutId);
  state.rotationWorkoutIds = state.rotationWorkoutIds.filter((id) => id !== workoutId);
  Object.keys(state.weeklyDayConfig).forEach((day) => {
    if (state.weeklyDayConfig[day]?.workoutId === workoutId) delete state.weeklyDayConfig[day];
  });
  Object.keys(state.dailyWorkoutOverrides).forEach((key) => {
    if (state.dailyWorkoutOverrides[key] === workoutId) delete state.dailyWorkoutOverrides[key];
  });
  saveState();
  renderAll();
}

function isSyncConfigured() {
  const url = window.GYM_SUPABASE_URL || "";
  const key = window.GYM_SUPABASE_ANON_KEY || "";
  return url.startsWith("https://") && key.length > 20 && !key.includes("PASTE_YOUR");
}

function initSupabase() {
  if (!isSyncConfigured() || !window.supabase) {
    setSyncStatus("Add your anon key in config.js to enable sync.");
    return;
  }
  supabaseClient = window.supabase.createClient(window.GYM_SUPABASE_URL, window.GYM_SUPABASE_ANON_KEY);
  supabaseClient.auth.onAuthStateChange((_event, session) => {
    updateSyncUI(session);
    if (session) handlePostLoginSync();
  });
  supabaseClient.auth.getSession().then(({ data }) => updateSyncUI(data.session));
}

function setSyncStatus(message) {
  if (ui.syncStatus) ui.syncStatus.textContent = message;
  updateOfflineIndicator();
}

function updateSyncUI(session) {
  authSession = session;
  if (!session) {
    ui.syncLoggedOut.classList.remove("hidden");
    ui.syncLoggedIn.classList.add("hidden");
    setSyncStatus("Log in to sync across devices.");
    updateProfileAuthLine(null);
    updateProfileAvatar();
    return;
  }
  ui.syncLoggedOut.classList.add("hidden");
  ui.syncLoggedIn.classList.remove("hidden");
  ui.syncUserEmail.textContent = `Logged in as ${session.user.email}`;
  setSyncStatus("Connected — changes auto-save to cloud.");
  updateProfileAuthLine(session);
  updateProfileAvatar();
}

function mergePersonalBestRecord(a, b) {
  const left = a || {};
  const right = b || {};
  const out = { ...right, ...left };
  const volLeft = left.volume || 0;
  const volRight = right.volume || 0;
  if (volRight > volLeft) {
    out.volume = right.volume;
    out.weight = right.weight;
    out.reps = right.reps;
    out.sets = right.sets;
    out.dateKey = right.dateKey;
  }
  const rmLeft = parseFirstNumber(left.oneRm);
  const rmRight = parseFirstNumber(right.oneRm);
  if (rmRight > rmLeft) {
    out.oneRm = right.oneRm;
    out.oneRmDateKey = right.oneRmDateKey;
  }
  return out;
}

function mergeProgressPayload(local, cloud) {
  const merged = {
    completedByDate: {},
    doneByDate: {},
    personalBests: {},
    workoutSessions: []
  };
  const completedKeys = new Set([
    ...Object.keys(local.completedByDate || {}),
    ...Object.keys(cloud.completedByDate || {})
  ]);
  completedKeys.forEach((key) => {
    if (local.completedByDate?.[key] || cloud.completedByDate?.[key]) merged.completedByDate[key] = true;
  });
  const doneKeys = new Set([
    ...Object.keys(local.doneByDate || {}),
    ...Object.keys(cloud.doneByDate || {})
  ]);
  doneKeys.forEach((key) => {
    const ids = [...new Set([...(local.doneByDate?.[key] || []), ...(cloud.doneByDate?.[key] || [])])];
    if (ids.length) merged.doneByDate[key] = ids;
  });
  const bestNames = new Set([
    ...Object.keys(local.personalBests || {}),
    ...Object.keys(cloud.personalBests || {})
  ]);
  bestNames.forEach((name) => {
    merged.personalBests[name] = mergePersonalBestRecord(local.personalBests?.[name], cloud.personalBests?.[name]);
  });
  const sessionsByDate = new Map();
  (cloud.workoutSessions || []).forEach((session) => sessionsByDate.set(session.dateKey, session));
  (local.workoutSessions || []).forEach((session) => sessionsByDate.set(session.dateKey, session));
  merged.workoutSessions = [...sessionsByDate.values()].sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  return merged;
}

function mergeStatePayloads(localPayload, cloudPayload) {
  const local = migrateState(deepCopy(localPayload));
  const cloud = migrateState(deepCopy(cloudPayload));
  const progress = mergeProgressPayload(local, cloud);
  return {
    ...local,
    completedByDate: progress.completedByDate,
    doneByDate: progress.doneByDate,
    personalBests: progress.personalBests,
    workoutSessions: progress.workoutSessions
  };
}

async function handlePostLoginSync() {
  const cloud = await fetchCloudState();
  const localPayload = getStatePayload();
  const localHasData = hasMeaningfulLocalData();
  if (cloud && localHasData) {
    applyStatePayload(mergeStatePayloads(localPayload, cloud));
    await pushToCloud();
    setSyncStatus("Merged this device with your cloud data.");
    renderAll();
  } else if (cloud) {
    applyStatePayload(cloud);
    setSyncStatus("Loaded your data from the cloud.");
    renderAll();
  } else if (localHasData) {
    await pushToCloud();
    setSyncStatus("Your local data was saved to the cloud.");
  }
}

async function fetchCloudState() {
  if (!supabaseClient) return null;
  const { data: { user } } = await supabaseClient.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabaseClient
    .from("gym_profiles")
    .select("data")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error || !data || !data.data) return null;
  return data.data;
}

async function pushToCloud() {
  if (!supabaseClient) return false;
  if (!navigator.onLine) {
    syncPending = true;
    updateOfflineIndicator();
    return false;
  }
  const { data: { user } } = await supabaseClient.auth.getUser();
  if (!user) return false;
  syncPending = true;
  updateOfflineIndicator();
  const { error } = await supabaseClient.from("gym_profiles").upsert(
    {
      user_id: user.id,
      data: getStatePayload(),
      updated_at: new Date().toISOString()
    },
    { onConflict: "user_id" }
  );
  syncPending = false;
  if (error) {
    setSyncStatus(`Cloud save failed: ${error.message}`);
    return false;
  }
  setSyncStatus("Saved to cloud.");
  return true;
}

function scheduleCloudPush() {
  if (!supabaseClient) return;
  clearTimeout(cloudPushTimer);
  cloudPushTimer = setTimeout(() => pushToCloud(), 800);
}

async function syncLogin() {
  if (!supabaseClient) return;
  const email = ui.syncEmail.value.trim();
  const password = ui.syncPassword.value;
  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) setSyncStatus(error.message);
  else ui.syncPassword.value = "";
}

async function syncSignup() {
  if (!supabaseClient) return;
  const email = ui.syncEmail.value.trim();
  const password = ui.syncPassword.value;
  const { error } = await supabaseClient.auth.signUp({ email, password });
  if (error) setSyncStatus(error.message);
  else setSyncStatus("Account created. Check email if confirmation is required, then log in.");
}

async function syncLogout() {
  if (!supabaseClient) return;
  await supabaseClient.auth.signOut();
  setSyncStatus("Logged out. This device keeps local data only.");
}

async function applyCloudPull(cloud) {
  const merged = hasMeaningfulLocalData()
    ? mergeStatePayloads(getStatePayload(), cloud)
    : migrateState(deepCopy(cloud));
  applyStatePayload(merged);
  await pushToCloud();
  setSyncStatus("Loaded from cloud and merged with this device.");
  renderAll();
}

async function syncPull() {
  const cloud = await fetchCloudState();
  if (!cloud) {
    setSyncStatus("No cloud data found for this account.");
    return;
  }
  if (hasMeaningfulLocalData()) {
    cloudPullPending = cloud;
    ui.cloudConfirmMessage.textContent = `Cloud backup found. This device: ${localDataSummary()}. Replace local data with cloud?`;
    ui.cloudConfirmDialog.showModal();
    return;
  }
  await applyCloudPull(cloud);
}
function getRestDayForWeek(date) { return state.weekRestDayOverrides[weekKey(date)] || DEFAULT_REST_DAY; }

function getWeekRestDayOverride(date) {
  return state.weekRestDayOverrides[weekKey(date)] || null;
}

function isDayRestForWeek(day, date) {
  const mode = getDayScheduleValue(day);
  if (mode === "workout" && state.weeklyDayConfig[day]?.workoutId) return false;
  if (day === getRestDayForWeek(date) && mode !== "workout") return true;
  if (mode !== SCHEDULE_REST) return false;
  const weekOverride = getWeekRestDayOverride(date);
  if (weekOverride && weekOverride !== DEFAULT_REST_DAY && day === DEFAULT_REST_DAY) return false;
  return true;
}

function getWorkoutById(id) {
  return state.workoutLibrary.find((w) => w.id === id) || null;
}

function getWorkoutByName(name) {
  return state.workoutLibrary.find((w) => w.name === name) || null;
}

function routineFromWorkout(workout) {
  if (!workout) return { focus: "Rest", exercises: [], workoutId: null };
  return { focus: workout.name, exercises: deepCopy(workout.exercises), workoutId: workout.id };
}

function getRotationPool() {
  return state.rotationWorkoutIds
    .map((id) => getWorkoutById(id))
    .filter(Boolean);
}

function getDayScheduleValue(dayName) {
  const cfg = state.weeklyDayConfig[dayName];
  if (!cfg || !cfg.mode) return SCHEDULE_ROTATE;
  return cfg.mode;
}

function buildWeekAssignments(date) {
  const pool = getRotationPool();
  let rotateIndex = 0;
  const plan = {};
  WEEK_DAYS.forEach((day) => {
    if (isDayRestForWeek(day, date)) {
      plan[day] = { focus: "Rest", exercises: [], workoutId: null };
      return;
    }
    const mode = getDayScheduleValue(day);
    if (mode === "workout") {
      const workout = getWorkoutById(state.weeklyDayConfig[day].workoutId);
      plan[day] = routineFromWorkout(workout);
      return;
    }
    const workout = pool[rotateIndex % Math.max(pool.length, 1)];
    rotateIndex += 1;
    plan[day] = routineFromWorkout(workout);
  });
  return plan;
}

function getRoutineForDate(date) {
  const key = formatDateKey(date);
  const override = state.dailyWorkoutOverrides[key];
  if (override) {
    if (override === "Rest") return { focus: "Rest", exercises: [], workoutId: null };
    const workout = getWorkoutById(override) || getWorkoutByName(override);
    if (workout) return routineFromWorkout(workout);
  }
  return buildWeekAssignments(date)[dayNameFromDate(date)];
}

function getDateForDayInCurrentWeek(dayName) {
  const base = startOfWeek(new Date());
  const out = new Date(base);
  out.setDate(base.getDate() + Math.max(WEEK_DAYS.indexOf(dayName), 0));
  return out;
}

function workoutOptions() {
  return state.workoutLibrary.map((w) => ({ id: w.id, name: w.name }));
}

function createWorkout(name) {
  const trimmed = name.trim();
  if (!trimmed) return null;
  const workout = { id: newWorkoutId(), name: trimmed, exercises: [] };
  state.workoutLibrary.push(workout);
  state.rotationWorkoutIds.push(workout.id);
  saveState();
  return workout;
}

function renameWorkout(workoutId, name) {
  const trimmed = name.trim();
  if (!trimmed) return false;
  const workout = getWorkoutById(workoutId);
  if (!workout) return false;
  workout.name = trimmed;
  saveState();
  return true;
}

function syncAddWorkoutFromEditor() {
  if (!ui.addWorkoutSelect || !ui.editWorkoutSelect) return;
  ui.addWorkoutSelect.value = ui.editWorkoutSelect.value;
}

function syncWorkoutNamePanel() {
  const val = ui.editWorkoutSelect?.value || ui.addWorkoutSelect.value;
  if (!val) {
    ui.workoutNamePanel.classList.add("hidden");
    return;
  }
  const isCreate = val === CREATE_WORKOUT_VALUE;
  const workout = isCreate ? null : getWorkoutById(val);
  if (!isCreate && !workout) {
    ui.workoutNamePanel.classList.add("hidden");
    return;
  }
  ui.workoutNamePanel.classList.remove("hidden");
  ui.workoutNameLabel.textContent = isCreate ? "New workout name" : "Workout name";
  ui.saveWorkoutNameBtn.textContent = isCreate ? "Create workout" : "Save name";
  if (document.activeElement !== ui.workoutNameInput) {
    ui.workoutNameInput.value = isCreate ? "" : workout.name;
  }
}

function isBeforeToday(date) {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return dayStart < todayStart;
}

function getRoutineForDateWithHistory(date) {
  const key = formatDateKey(date);
  const session = (state.workoutSessions || []).find((s) => s.dateKey === key);
  if (session?.exercises?.length && (state.completedByDate[key] || (state.doneByDate[key] || []).length)) {
    return {
      focus: session.workoutName,
      exercises: deepCopy(session.exercises),
      workoutId: session.workoutId
    };
  }
  return getRoutineForDate(date);
}

function isExerciseCountedForDate(date, routine, idx) {
  const key = formatDateKey(date);
  if (state.completedByDate[key]) return true;
  const dayName = dayNameFromDate(date);
  const exId = `${dayName}-${idx}`;
  if (new Set(state.doneByDate[key] || []).has(exId)) return true;
  const setsDone = state.doneSetsByDate?.[key]?.[exId];
  return Array.isArray(setsDone) && setsDone.some(Boolean);
}

function markAllExercisesDoneForDate(date, routine) {
  if (!routine.exercises.length) return;
  const key = formatDateKey(date);
  const dayName = dayNameFromDate(date);
  state.doneByDate[key] = routine.exercises.map((_, idx) => `${dayName}-${idx}`);
  state.doneSetsByDate = state.doneSetsByDate || {};
  state.doneSetsByDate[key] = state.doneSetsByDate[key] || {};
  routine.exercises.forEach((exercise, idx) => {
    if (isCardioExercise(exercise)) return;
    const exId = `${dayName}-${idx}`;
    const numSets = Math.max(1, parseFirstNumber(exercise.sets || "1") || 1);
    const existing = state.setLogByDate?.[key]?.[exId] || [];
    const totalSets = Math.max(numSets, existing.length);
    state.doneSetsByDate[key][exId] = Array.from({ length: totalSets }, () => true);
  });
}

function computeTotalKgForDate(date, routine) {
  const key = formatDateKey(date);
  const dayName = dayNameFromDate(date);
  let total = 0;
  routine.exercises.forEach((exercise, idx) => {
    if (isCardioExercise(exercise)) return;
    if (!isExerciseCountedForDate(date, routine, idx)) return;
    const exId = `${dayName}-${idx}`;
    const setLog = state.setLogByDate?.[key]?.[exId];
    const doneSets = state.doneSetsByDate?.[key]?.[exId];
    if (setLog && setLog.length && doneSets) {
      setLog.forEach((s, si) => {
        if (doneSets[si]) total += parseFirstNumber(s.weight) * parseFirstNumber(s.reps);
      });
    } else {
      total += exerciseVolume(exercise);
    }
  });
  return Math.round(total);
}

function computeCardioMinutesForDate(date, routine) {
  let total = 0;
  routine.exercises.forEach((exercise, idx) => {
    if (!isExerciseCountedForDate(date, routine, idx)) return;
    if (!isCardioExercise(exercise)) return;
    total += parseCardioMinutes(exercise);
  });
  return Math.round(total);
}

function computePlannedCardioMinutes(routine) {
  let total = 0;
  (routine.exercises || []).forEach((exercise) => {
    if (!isCardioExercise(exercise)) return;
    total += parseCardioMinutes(exercise);
  });
  return Math.round(total);
}

function formatHomeCardioDisplay(date, routine) {
  const monthlyMins = computeMonthlyCardioMinutes(date.getFullYear(), date.getMonth());
  const monthLine = `${monthlyMins} min this month`;
  const entries = (routine.exercises || [])
    .map((ex, idx) => ({ ex, idx }))
    .filter(({ ex }) => isCardioExercise(ex));
  if (!entries.length) {
    const todayHint = routine.exercises.length
      ? "No cardio in today's workout — add it in Plan."
      : "Rest day or no workout.";
    return {
      main: monthlyMins > 0 ? monthLine : "0 min today",
      detail: `${todayHint} ${monthlyMins > 0 ? "" : "· "}Monthly total updates when you check off cardio on Workout.`
    };
  }
  const doneMins = computeCardioMinutesForDate(date, routine);
  const plannedMins = computePlannedCardioMinutes(routine);
  const todayParts = entries.map(({ ex, idx }) => {
    const mins = parseCardioMinutes(ex);
    const diff = formatCardioDifficulty(ex);
    const done = isExerciseCountedForDate(date, routine, idx);
    const diffText = diff ? ` · ${diff}` : "";
    return `${done ? "✓ " : ""}${ex.name} ${mins || "?"} min${diffText}`;
  });
  let main = "";
  if (doneMins > 0) {
    main = `${doneMins} min today`;
    if (plannedMins > doneMins) main += ` / ${plannedMins} planned`;
  } else if (plannedMins > 0) {
    main = `${plannedMins} min planned today`;
  } else {
    main = `${entries.length} cardio lined up today`;
  }
  return {
    main,
    detail: `${monthLine} · ${todayParts.join(" · ")}`
  };
}

function syncAddExerciseFormLayout() {
  const isCardio = ui.exerciseKindInput?.value === "cardio";
  ui.weightsFieldsRow?.classList.toggle("hidden", isCardio);
  ui.cardioFieldsRow?.classList.toggle("hidden", !isCardio);
  ui.cardioPresetRow?.classList.toggle("hidden", !isCardio);
  if (!isCardio) {
    ui.exerciseNameField?.classList.remove("hidden");
    if (ui.exerciseNameInput) {
      ui.exerciseNameInput.placeholder = "e.g. Incline Dumbbell Press";
      ui.exerciseNameInput.required = true;
    }
    return;
  }
  const presetId = ui.cardioPresetSelect?.value || "stairmaster";
  const preset = CARDIO_PRESETS.find((p) => p.id === presetId);
  const isCustom = presetId === "custom";
  ui.exerciseNameField?.classList.toggle("hidden", !isCustom);
  if (ui.exerciseNameInput) {
    ui.exerciseNameInput.required = isCustom;
    ui.exerciseNameInput.placeholder = isCustom ? "e.g. Assault bike" : "";
    if (!isCustom && preset) ui.exerciseNameInput.value = preset.label;
  }
}

function computeMonthlyCardioMinutes(year, month) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let total = 0;
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    total += computeCardioMinutesForDate(date, getRoutineForDateWithHistory(date));
  }
  return Math.round(total);
}

function getPreviousSessionForRoutine(todayRoutine) {
  const today = dateKey();
  const last = todayRoutine.workoutId ? findLastSessionForWorkout(todayRoutine.workoutId) : null;
  if (last && last.dateKey !== today) return last;
  return (state.workoutSessions || []).find(
    (s) => s.workoutId === todayRoutine.workoutId && s.dateKey !== today
  ) || null;
}

function renderWorkoutHistory(todayRoutine) {
  const previous = getPreviousSessionForRoutine(todayRoutine);
  const canCopy = Boolean(previous && todayRoutine.workoutId && todayRoutine.exercises.length);

  if (ui.useLastSessionBtn) {
    if (canCopy) {
      ui.useLastSessionBtn.classList.remove("hidden");
      ui.useLastSessionBtn.textContent = `Use last ${previous.workoutName} weights (${formatSessionDate(previous.dateKey)})`;
      ui.useLastSessionBtn.onclick = () => {
        if (copyLastSessionWeightsToWorkout(todayRoutine.workoutId, previous)) renderAll();
      };
    } else {
      ui.useLastSessionBtn.classList.add("hidden");
    }
  }

  if (!ui.workoutHistoryBlock) return;
  if (!previous || !todayRoutine.exercises.length) {
    ui.workoutHistoryBlock.classList.add("hidden");
    return;
  }
  ui.workoutHistoryBlock.classList.remove("hidden");
  ui.workoutHistoryTitle.textContent = `Last time (${formatSessionDate(previous.dateKey)}): ${previous.workoutName}`;
  ui.workoutHistoryList.innerHTML = "";
  const prevNote = state.sessionNotes?.[previous.dateKey];
  if (prevNote) {
    const noteLine = document.createElement("p");
    noteLine.className = "history-line";
    noteLine.textContent = `📝 ${prevNote}`;
    ui.workoutHistoryList.appendChild(noteLine);
  }
  previous.exercises.forEach((ex) => {
    const line = document.createElement("p");
    line.className = "history-line";
    line.textContent = `${ex.name} — ${formatExerciseInfo(ex)}`;
    ui.workoutHistoryList.appendChild(line);
  });
  ui.copyHistoryWeightsBtn.onclick = () => {
    if (todayRoutine.workoutId && copyLastSessionWeightsToWorkout(todayRoutine.workoutId, previous)) {
      renderAll();
    }
  };
}

function getProfileInitials() {
  const name = state.userProfile?.displayName?.trim();
  if (name) {
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  }
  if (authSession?.user?.email) return authSession.user.email[0].toUpperCase();
  return "BB";
}

function updateProfileAvatar() {
  if (ui.profileAvatarInitials) ui.profileAvatarInitials.textContent = getProfileInitials();
}

function navHighlightForPage(pageId) {
  if (pageId === "workoutPage") return "homePage";
  return pageId;
}

function showYouPanel(panelId) {
  if (!YOU_PANELS.includes(panelId)) return;
  activeYouPanel = panelId;
  YOU_PANELS.forEach((id) => {
    document.getElementById(id)?.classList.toggle("hidden", id !== panelId);
  });
  ui.youSubnavButtons?.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.youPanel === panelId);
  });
}

function setPlanEditMode(open) {
  planEditMode = open;
  ui.planSimpleView?.classList.toggle("hidden", open);
  ui.planEditView?.classList.toggle("hidden", !open);
  ui.openPlanEditBtn?.classList.toggle("hidden", open);
  ui.closePlanEditBtn?.classList.toggle("hidden", !open);
}

function setHomeStatsExpanded(open) {
  homeStatsExpanded = open;
  ui.homeMoreStats?.classList.toggle("hidden", !open);
  if (ui.toggleHomeStatsBtn) {
    ui.toggleHomeStatsBtn.textContent = open ? "Hide stats" : "More stats";
    ui.toggleHomeStatsBtn.setAttribute("aria-expanded", String(open));
  }
}

function updateStarterPlanBanner() {
  if (!ui.starterPlanBanner) return;
  const show = Boolean(state.userSettings?.starterPlanBanner);
  ui.starterPlanBanner.classList.toggle("hidden", !show);
}

function dismissStarterPlanBanner() {
  state.userSettings = state.userSettings || {};
  state.userSettings.starterPlanBanner = false;
  saveState();
  updateStarterPlanBanner();
}

function shouldAutoOpenWorkout() {
  const today = new Date();
  const routine = getRoutineForDate(today);
  const key = dateKey();
  if (!routine.exercises.length) return false;
  if (state.completedByDate[key]) return false;
  return true;
}

function showWorkoutCompleteDialog({ focus, kg, streak, prCount }) {
  if (!ui.workoutCompleteDialog) return;
  if (ui.workoutCompleteTitle) ui.workoutCompleteTitle.textContent = "Workout complete";
  if (ui.workoutCompleteMessage) {
    ui.workoutCompleteMessage.textContent = `${focus} logged — ${kg.toLocaleString()} kg total${prCount ? `, ${prCount} PR${prCount === 1 ? "" : "s"}` : ""}.`;
  }
  if (ui.workoutCompleteStreak) {
    ui.workoutCompleteStreak.textContent = streak
      ? `${streak} week streak — keep it going.`
      : "Great session — start a weekly streak by training again next week.";
  }
  ui.workoutCompleteDialog.showModal();
}

function navigateToPage(pageId, options = {}) {
  const highlight = navHighlightForPage(pageId);
  document.querySelectorAll(".site-nav .nav-btn, .bottom-nav .nav-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.pageTarget === highlight);
  });
  document.querySelectorAll(".profile-avatar-btn").forEach((b) => {
    b.classList.toggle("active", pageId === "profilePage");
  });
  ui.pages.forEach((p) => p.classList.toggle("hidden", p.id !== pageId));
  if (pageId === "profilePage") showYouPanel(options.youPanel || activeYouPanel || "youProfilePanel");
  if (pageId === "planPage" && options.openPlanEdit) setPlanEditMode(true);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderNav() {
  document.querySelectorAll("[data-page-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.pageTarget;
      if (target === "planPage" && btn.classList.contains("link-btn")) {
        navigateToPage("planPage", { openPlanEdit: true });
        return;
      }
      navigateToPage(target);
    });
  });
  ui.youSubnavButtons?.forEach((btn) => {
    btn.addEventListener("click", () => {
      showYouPanel(btn.dataset.youPanel);
      navigateToPage("profilePage", { youPanel: btn.dataset.youPanel });
    });
  });
}

function setExerciseExpanded(node, open) {
  node.classList.toggle("collapsed", !open);
  const toggle = node.querySelector(".expand-toggle");
  if (toggle) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "▾" : "▸";
  }
}

function bindCollapsibleExercise(node) {
  const toggle = node.querySelector(".expand-toggle");
  const summaryBtn = node.querySelector(".exercise-summary-btn");
  setExerciseExpanded(node, exercisesExpanded);
  const flip = () => setExerciseExpanded(node, node.classList.contains("collapsed"));
  if (toggle) toggle.addEventListener("click", (e) => { e.stopPropagation(); flip(); });
  if (summaryBtn) summaryBtn.addEventListener("click", flip);
}

function formatBestLine(best) {
  if (!best) return "No record yet — complete a workout to set a baseline";
  return `Previous best: ${best.weight} kg × ${best.reps} × ${best.sets || "1"} (${formatSessionDate(best.dateKey)})`;
}

function getOverloadNudge(exerciseName) {
  const sessions = (state.workoutSessions || [])
    .filter((s) => s.exercises.some((e) => e.name === exerciseName && !isCardioExercise(e)))
    .slice(0, 4);
  if (sessions.length < 3) return null;
  const topWeights = sessions.map((s) => {
    const ex = s.exercises.find((e) => e.name === exerciseName);
    if (!ex) return 0;
    if (ex.setLog && ex.setLog.length) {
      return Math.max(...ex.setLog.map((set) => parseFirstNumber(set.weight)));
    }
    return parseFirstNumber(ex.weight);
  });
  const recent3 = topWeights.slice(0, 3);
  if (recent3.every((w) => w > 0 && w === recent3[0])) return "→ Ready to go heavier?";
  return null;
}

function renderBodyWeightHistory() {
  if (!ui.bwChart || !ui.bwChartContainer) return;
  const history = (state.userProfile?.bodyWeightHistory || []).filter((e) => e.kg > 0);
  if (history.length < 2) {
    ui.bwChartContainer.classList.add("hidden");
    return;
  }
  ui.bwChartContainer.classList.remove("hidden");
  const width = 320;
  const height = 120;
  const padX = 24;
  const padY = 16;
  const values = history.map((e) => e.kg);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = Math.max(max - min, 0.5);
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const coords = history.map((e, i) => ({
    x: padX + (history.length === 1 ? plotW / 2 : (i / (history.length - 1)) * plotW),
    y: padY + plotH - ((e.kg - min) / range) * plotH,
    e
  }));
  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const dots = coords.map((c) => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3.5" fill="var(--primary)" />`).join("");
  ui.bwChart.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <line x1="${padX}" y1="${height - padY}" x2="${width - padX}" y2="${height - padY}" stroke="var(--border)" stroke-width="1" />
      <line x1="${padX}" y1="${padY}" x2="${padX}" y2="${height - padY}" stroke="var(--border)" stroke-width="1" />
      <polyline points="${polyline}" fill="none" stroke="var(--primary)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      ${dots}
      <text x="${padX}" y="${padY - 3}" fill="var(--muted)" font-size="9">${max} kg</text>
      <text x="${padX}" y="${height - padY + 12}" fill="var(--muted)" font-size="9">${min} kg</text>
    </svg>`;
}

function exportJson() {
  const data = JSON.stringify(getStatePayload(), null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bbl-backup-${dateKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function exportCsv() {
  const rows = [["Date", "Workout", "Exercise", "Kind", "Set", "Weight (kg)", "Reps", "Volume (kg)", "Minutes", "Difficulty", "Note"]];
  (state.workoutSessions || []).forEach((session) => {
    session.exercises.forEach((ex) => {
      if (isCardioExercise(ex)) {
        rows.push([session.dateKey, session.workoutName, ex.name, "cardio", "", "", "", "", parseCardioMinutes(ex), ex.weight || "", ex.note || ""]);
      } else if (ex.setLog && ex.setLog.length) {
        ex.setLog.forEach((s, si) => {
          const vol = parseFirstNumber(s.weight) * parseFirstNumber(s.reps);
          rows.push([session.dateKey, session.workoutName, ex.name, "weights", si + 1, s.weight || "", s.reps || "", vol || "", "", "", ex.note || ""]);
        });
      } else {
        const vol = exerciseVolume(ex);
        rows.push([session.dateKey, session.workoutName, ex.name, "weights", "", ex.weight || "", ex.reps || "", vol || "", "", "", ex.note || ""]);
      }
    });
  });
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bbl-sessions-${dateKey()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function saveSessionNote() {
  const key = dateKey();
  const val = ui.sessionNoteInput ? ui.sessionNoteInput.value : "";
  state.sessionNotes = state.sessionNotes || {};
  state.sessionNotes[key] = val;
  saveState();
}

function renderSessionNote() {
  if (!ui.sessionNoteInput) return;
  if (document.activeElement !== ui.sessionNoteInput) {
    ui.sessionNoteInput.value = state.sessionNotes?.[dateKey()] || "";
  }
}

function renderRecordsPage() {
  const today = getRoutineForDate(new Date());
  const weightExercises = today.exercises.filter((e) => !isCardioExercise(e));
  const prCount = weightExercises.filter((e) => checkIsPR(e)).length;

  const oneRmEntries = Object.entries(state.personalBests || {})
    .filter(([, best]) => best.oneRm)
    .sort((a, b) => a[0].localeCompare(b[0]));
  if (ui.recordsOneRmSummary) {
    ui.recordsOneRmSummary.textContent = oneRmEntries.length
      ? `${oneRmEntries.length} exercises with a logged 1RM.`
      : "Use Save 1RM on the Workout page after a max attempt.";
  }
  if (ui.recordsOneRmList) {
    ui.recordsOneRmList.innerHTML = "";
    if (!oneRmEntries.length) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = "No 1RMs logged yet.";
      ui.recordsOneRmList.appendChild(p);
    } else {
      oneRmEntries.forEach(([name, best]) => {
        const row = document.createElement("article");
        row.className = "record-row";
        const head = document.createElement("div");
        head.className = "record-row-head";
        const nameSpan = document.createElement("span");
        nameSpan.textContent = name;
        const badge = document.createElement("span");
        badge.className = "one-rm-badge";
        badge.textContent = "1RM";
        head.appendChild(nameSpan);
        head.appendChild(badge);
        const detail = document.createElement("p");
        detail.className = "muted";
        detail.textContent = `${best.oneRm} kg — ${formatSessionDate(best.oneRmDateKey || "")}`;
        row.appendChild(head);
        row.appendChild(detail);
        bindExerciseHistoryRow(row, name);
        ui.recordsOneRmList.appendChild(row);
      });
    }
  }

  if (ui.recordsTodaySummary) {
    ui.recordsTodaySummary.textContent = today.exercises.length
      ? `${today.focus}: ${prCount} PR${prCount === 1 ? "" : "s"} possible today (based on Plan weights).`
      : "Rest day — no exercises scheduled.";
  }
  if (ui.recordsTodayList) {
    ui.recordsTodayList.innerHTML = "";
    if (!weightExercises.length) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = "Nothing to track today.";
      ui.recordsTodayList.appendChild(p);
    } else {
      weightExercises.forEach((exercise) => {
        const isPr = checkIsPR(exercise);
        const best = getPersonalBest(exercise.name);
        const row = document.createElement("article");
        row.className = `record-row${isPr ? " is-pr" : ""}`;
        const head = document.createElement("div");
        head.className = "record-row-head";
        const nameSpan = document.createElement("span");
        nameSpan.textContent = exercise.name;
        head.appendChild(nameSpan);
        if (isPr) {
          const badge = document.createElement("span");
          badge.className = "pr-badge";
          badge.textContent = "PR";
          head.appendChild(badge);
        }
        const todayLine = document.createElement("p");
        todayLine.className = "muted";
        todayLine.textContent = `Today: ${formatExerciseInfo(exercise)}`;
        const bestLine = document.createElement("p");
        bestLine.className = "muted";
        bestLine.textContent = formatBestLine(best);
        row.appendChild(head);
        row.appendChild(todayLine);
        row.appendChild(bestLine);
        if (isPr && best) {
          const beatLine = document.createElement("p");
          beatLine.className = "muted";
          beatLine.textContent = `Beat your best by ${Math.round(exerciseVolume(exercise) - best.volume)} kg volume`;
          row.appendChild(beatLine);
        }
        bindExerciseHistoryRow(row, exercise.name, { skip: isCardioExercise(exercise) });
        ui.recordsTodayList.appendChild(row);
      });
    }
  }

  const bestEntries = Object.entries(state.personalBests || {}).sort((a, b) => a[0].localeCompare(b[0]));
  if (ui.recordsAllSummary) {
    ui.recordsAllSummary.textContent = bestEntries.length
      ? `${bestEntries.length} exercises with saved bests.`
      : "Complete a workout to start tracking bests.";
  }
  if (ui.recordsAllList) {
    ui.recordsAllList.innerHTML = "";
    if (!bestEntries.length) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = "No personal bests yet.";
      ui.recordsAllList.appendChild(p);
    } else {
      bestEntries.forEach(([name, best]) => {
        const row = document.createElement("article");
        row.className = "record-row";
        const head = document.createElement("div");
        head.className = "record-row-head";
        const nameSpan = document.createElement("span");
        nameSpan.textContent = name;
        head.appendChild(nameSpan);
        const detail = document.createElement("p");
        detail.className = "muted";
        detail.textContent = `${best.weight} kg × ${best.reps} × ${best.sets || "1"} — ${formatSessionDate(best.dateKey)}`;
        row.appendChild(head);
        row.appendChild(detail);
        bindExerciseHistoryRow(row, name);
        ui.recordsAllList.appendChild(row);
      });
    }
  }

  if (selectedExerciseHistoryName) showExerciseHistory(selectedExerciseHistoryName);
}

function renderHomeAndWorkout() {
  const today = new Date();
  const todayRoutine = getRoutineForDate(today);
  const todayName = dayNameFromDate(today);
  ui.todayLabel.textContent = `Today is ${todayName}`;
  ui.homeTodayTitle.textContent = todayRoutine.exercises.length
    ? todayRoutine.focus
    : "Rest day";
  ui.homeTodaySubtitle.textContent = todayRoutine.exercises.length
    ? `${todayName} — ${todayRoutine.exercises.length} exercise${todayRoutine.exercises.length === 1 ? "" : "s"} on deck`
    : "Recover and come back stronger.";
  ui.homeTodayCount.textContent = todayRoutine.exercises.length
    ? `Tap Start to log today's session`
    : "No workout scheduled — check Plan if that looks wrong";
  if (ui.goWorkoutBtn) {
    ui.goWorkoutBtn.textContent = todayRoutine.exercises.length
      ? "Start today's workout"
      : "View plan";
    ui.goWorkoutBtn.dataset.pageTarget = todayRoutine.exercises.length ? "workoutPage" : "planPage";
  }
  updateStarterPlanBanner();
  const kg = computeTotalKgForDate(today, todayRoutine);
  const cardioDisplay = formatHomeCardioDisplay(today, todayRoutine);
  ui.dailyKgCounter.textContent = `Today's lifted total: ${kg} kg`;
  if (ui.dailyCardioCounter) {
    ui.dailyCardioCounter.textContent = cardioDisplay.main;
    ui.dailyCardioCounter.classList.toggle("muted", cardioDisplay.main.includes("planned") || cardioDisplay.main.startsWith("0 min"));
  }
  if (ui.dailyCardioDetail) {
    ui.dailyCardioDetail.textContent = cardioDisplay.detail;
    ui.dailyCardioDetail.classList.remove("hidden");
  }

  ui.routineTitle.textContent = `${todayName} Routine`;
  ui.routineSubtitle.textContent = todayRoutine.focus;
  renderWeeklySummary();
  renderWorkoutHistory(todayRoutine);
  ui.exerciseList.innerHTML = "";
  if (!todayRoutine.exercises.length) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "Rest day. Recover and come back stronger.";
    ui.exerciseList.appendChild(p);
    return;
  }

  const todayKey = dateKey();
  if (ui.workoutExerciseFilter) {
    ui.workoutExerciseFilter.value = showPrsOnly ? "prs" : "all";
  }

  todayRoutine.exercises.forEach((exercise, index) => {
    normalizeExercise(exercise);
    const isPr = !isCardioExercise(exercise) && checkIsPR(exercise);
    if (showPrsOnly && !isPr) return;

    const node = ui.exerciseTemplate.content.firstElementChild.cloneNode(true);
    const id = `${todayName}-${index}`;
    const checkbox = node.querySelector(".done-toggle");
    node.querySelector(".exercise-name").textContent = exercise.name;
    node.querySelector(".exercise-info-short").textContent = formatExerciseInfo(exercise);
    node.querySelector(".exercise-info").textContent = formatExerciseInfo(exercise);
    const best = getPersonalBest(exercise.name);
    const bestEl = node.querySelector(".exercise-best");
    if (bestEl && !isCardioExercise(exercise)) {
      bestEl.textContent = formatBestLine(best);
      bestEl.classList.remove("hidden");
    }
    const oneRmRecordEl = node.querySelector(".exercise-one-rm-record");
    if (oneRmRecordEl && !isCardioExercise(exercise)) {
      oneRmRecordEl.textContent = formatOneRmLine(exercise.name);
      oneRmRecordEl.classList.remove("hidden");
    }
    const oneRmInput = node.querySelector(".one-rm-input");
    if (oneRmInput) oneRmInput.value = exercise.oneRm || "";
    const isOneRmPr = checkIsOneRmPR(exercise);
    if (isOneRmPr) node.querySelector(".one-rm-badge")?.classList.remove("hidden");
    node.querySelector(".save-one-rm-btn")?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!todayRoutine.workoutId) return;
      const result = saveOneRepMax(todayRoutine.workoutId, index, oneRmInput.value);
      if (result.ok && result.isNew) {
        renderHomeAndWorkout();
        renderRecordsPage();
      } else if (result.ok) {
        setSyncStatus("1RM saved (not higher than your record).");
        renderHomeAndWorkout();
        renderRecordsPage();
      }
    });
    const warmupEl = node.querySelector(".exercise-warmup");
    const warmupText = formatWarmupLine(exercise);
    if (warmupText) {
      warmupEl.textContent = warmupText;
      warmupEl.classList.remove("hidden");
    }
    const noteEl = node.querySelector(".exercise-note");
    if (exercise.note) {
      noteEl.textContent = exercise.note;
      noteEl.classList.remove("hidden");
    }
    if (isCardioExercise(exercise)) {
      node.querySelector(".one-rm-row")?.classList.add("hidden");
      node.querySelector(".timer-row")?.classList.add("hidden");
      node.querySelector(".exercise-best")?.classList.add("hidden");
      node.querySelector(".exercise-one-rm-record")?.classList.add("hidden");
    }
    if (isPr) {
      node.classList.add("is-pr");
      node.querySelector(".pr-badge").classList.remove("hidden");
      const detail = node.querySelector(".pr-detail");
      if (best) {
        detail.textContent = `New best — was ${best.weight} kg × ${best.reps} (${formatSessionDate(best.dateKey)})`;
        detail.classList.remove("hidden");
      }
    }

    const nudge = !isCardioExercise(exercise) ? getOverloadNudge(exercise.name) : null;
    if (nudge) {
      const nudgeBadge = document.createElement("span");
      nudgeBadge.className = "overload-nudge";
      nudgeBadge.textContent = nudge;
      node.querySelector(".exercise-title-row").appendChild(nudgeBadge);
    }

    const allDone = isExerciseCountedForDate(today, todayRoutine, index);
    checkbox.checked = allDone;
    if (allDone) node.classList.add("completed");
    checkbox.addEventListener("change", (e) => {
      e.stopPropagation();
      const current = new Set(state.doneByDate[todayKey] || []);
      if (checkbox.checked) {
        current.add(id);
        node.classList.add("completed");
        state.doneSetsByDate = state.doneSetsByDate || {};
        state.doneSetsByDate[todayKey] = state.doneSetsByDate[todayKey] || {};
        const numSets = Math.max(1, parseFirstNumber(exercise.sets || "1") || 1);
        const existing = (state.setLogByDate?.[todayKey]?.[id] || []).length;
        const total = Math.max(numSets, existing);
        state.doneSetsByDate[todayKey][id] = Array.from({ length: total }, () => true);
      } else {
        current.delete(id);
        node.classList.remove("completed");
        if (state.doneSetsByDate?.[todayKey]?.[id]) {
          state.doneSetsByDate[todayKey][id] = state.doneSetsByDate[todayKey][id].map(() => false);
        }
      }
      state.doneByDate[todayKey] = [...current];
      saveState();
      renderHomeAndWorkout();
      renderCalendarAndStats();
      renderRecordsPage();
      updateOfflineIndicator();
    });
    node.querySelectorAll(".timer-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        startRestTimer(node, Number(btn.dataset.secs));
        setExerciseExpanded(node, true);
      });
    });
    if (!isCardioExercise(exercise)) {
      buildSetRows(node, todayRoutine, index, exercise, todayKey, todayName);
    } else if (todayRoutine.workoutId) {
      bindCardioInputs(node, todayRoutine.workoutId, index);
    }
    bindCollapsibleExercise(node);
    ui.exerciseList.appendChild(node);
  });

  if (showPrsOnly && !ui.exerciseList.children.length) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "No PRs for today’s planned weights. Check You → Records or lower weights in Plan.";
    ui.exerciseList.appendChild(p);
  }
  renderSessionNote();
}

function buildSetRows(node, routine, exerciseIndex, exercise, todayKey, dayName) {
  const exId = `${dayName}-${exerciseIndex}`;
  const setsList = node.querySelector(".weights-sets-list");
  const setsFooter = node.querySelector(".weights-sets-footer");
  if (!setsList) return;

  state.setLogByDate = state.setLogByDate || {};
  state.setLogByDate[todayKey] = state.setLogByDate[todayKey] || {};
  state.doneSetsByDate = state.doneSetsByDate || {};
  state.doneSetsByDate[todayKey] = state.doneSetsByDate[todayKey] || {};

  const targetSets = Math.max(1, parseFirstNumber(exercise.sets || "1") || 1);
  const existing = state.setLogByDate[todayKey][exId];
  if (!existing || existing.length < targetSets) {
    const base = existing || [];
    while (base.length < targetSets) {
      base.push({ weight: exercise.weight || "", reps: exercise.reps || "" });
    }
    state.setLogByDate[todayKey][exId] = base;
  }
  if (!state.doneSetsByDate[todayKey][exId]) {
    state.doneSetsByDate[todayKey][exId] = state.setLogByDate[todayKey][exId].map(() => false);
  }

  function rebuildRows() {
    setsList.innerHTML = "";
    const log = state.setLogByDate[todayKey][exId];
    const done = state.doneSetsByDate[todayKey][exId];
    log.forEach((setData, si) => {
      const row = document.createElement("div");
      row.className = `set-row${done[si] ? " set-done" : ""}`;

      const numEl = document.createElement("span");
      numEl.className = "set-num";
      numEl.textContent = `Set ${si + 1}`;

      const wInput = document.createElement("input");
      wInput.type = "text";
      wInput.inputMode = "decimal";
      wInput.placeholder = "kg";
      wInput.value = setData.weight || "";
      wInput.addEventListener("click", (e) => e.stopPropagation());
      const applyW = () => { log[si].weight = wInput.value.trim(); saveState(); refreshWorkoutExerciseRow(node, buildExerciseFromLog(exercise, log)); };
      wInput.addEventListener("change", applyW);
      wInput.addEventListener("blur", applyW);

      const rInput = document.createElement("input");
      rInput.type = "text";
      rInput.placeholder = "reps";
      rInput.value = setData.reps || "";
      rInput.addEventListener("click", (e) => e.stopPropagation());
      const applyR = () => { log[si].reps = rInput.value.trim(); saveState(); refreshWorkoutExerciseRow(node, buildExerciseFromLog(exercise, log)); };
      rInput.addEventListener("change", applyR);
      rInput.addEventListener("blur", applyR);

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.className = "set-done-cb";
      cb.checked = Boolean(done[si]);
      cb.addEventListener("click", (e) => e.stopPropagation());
      cb.addEventListener("change", () => {
        done[si] = cb.checked;
        row.classList.toggle("set-done", cb.checked);
        const allDone = done.every(Boolean);
        const anyDone = done.some(Boolean);
        const headerCb = node.querySelector(".done-toggle");
        if (headerCb) {
          headerCb.checked = allDone;
          if (allDone) node.classList.add("completed");
          else node.classList.remove("completed");
        }
        const current = new Set(state.doneByDate[todayKey] || []);
        if (anyDone) current.add(exId); else current.delete(exId);
        state.doneByDate[todayKey] = [...current];
        saveState();
        renderCalendarAndStats();
        renderRecordsPage();
        updateOfflineIndicator();
      });

      row.appendChild(numEl);
      row.appendChild(wInput);
      row.appendChild(rInput);
      row.appendChild(cb);
      setsList.appendChild(row);
    });
  }

  rebuildRows();
  if (setsFooter) {
    setsFooter.classList.remove("hidden");
    const addBtn = setsFooter.querySelector(".sets-add-btn");
    if (addBtn) {
      addBtn.onclick = (e) => {
        e.stopPropagation();
        const log = state.setLogByDate[todayKey][exId];
        const done = state.doneSetsByDate[todayKey][exId];
        const last = log[log.length - 1] || { weight: exercise.weight || "", reps: exercise.reps || "" };
        log.push({ weight: last.weight, reps: last.reps });
        done.push(false);
        saveState();
        rebuildRows();
      };
    }
  }
}

function buildExerciseFromLog(planExercise, setLog) {
  const top = setLog.reduce((best, s) => {
    return parseFirstNumber(s.weight) >= parseFirstNumber(best.weight) ? s : best;
  }, setLog[0] || { weight: "", reps: "" });
  return { ...planExercise, setLog: deepCopy(setLog), weight: top.weight, reps: top.reps, sets: String(setLog.length) };
}

function bindCardioInputs(node, workoutId, exerciseIndex) {
  const workout = getWorkoutById(workoutId);
  if (!workout) return;
  const exercise = workout.exercises[exerciseIndex];
  if (!exercise) return;
  const minutesInput = node.querySelector(".workout-minutes-input");
  const difficultyInput = node.querySelector(".workout-difficulty-input");
  if (minutesInput) minutesInput.value = exercise.reps || "";
  if (difficultyInput) difficultyInput.value = exercise.weight || "";
  const apply = () => {
    exercise.reps = minutesInput?.value.trim() || "";
    exercise.weight = difficultyInput?.value.trim() || "";
    exercise.sets = "1";
    normalizeExercise(exercise);
    saveState();
    refreshWorkoutExerciseRow(node, exercise);
    renderRecordsPage();
  };
  minutesInput?.addEventListener("change", apply);
  difficultyInput?.addEventListener("change", apply);
  minutesInput?.addEventListener("blur", apply);
  difficultyInput?.addEventListener("blur", apply);
}

function renderUpcoming() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const routine = getRoutineForDate(d);
  ui.upcomingText.textContent = `${dayNameFromDate(d)}: ${routine.focus}`;
  ui.upcomingPreview.innerHTML = "";
  if (!routine.exercises.length) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "Rest day coming up.";
    ui.upcomingPreview.appendChild(p);
  } else {
    routine.exercises.forEach((exercise) => {
      const item = document.createElement("article");
      item.className = "exercise-item";
      item.innerHTML = `<p class="exercise-name">${exercise.name}</p><p class="exercise-info">${formatExerciseInfo(exercise)}</p>`;
      ui.upcomingPreview.appendChild(item);
    });
  }
  const showPreview = upcomingPreviewVisible;
  ui.upcomingPreview.classList.toggle("hidden", !showPreview);
  ui.toggleUpcomingPreviewBtn.textContent = showPreview ? "Hide upcoming exercises" : "Show upcoming exercises";
  ui.toggleUpcomingPreviewBtn.setAttribute("aria-expanded", String(showPreview));
}

function fillWorkoutSelect(select, { includeRest, includeCreateNew }) {
  const prev = select.value;
  select.innerHTML = "";
  if (includeRest) {
    const restOption = document.createElement("option");
    restOption.value = "Rest";
    restOption.textContent = "Rest";
    select.appendChild(restOption);
  }
  workoutOptions().forEach(({ id, name }) => {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = name;
    select.appendChild(option);
  });
  if (includeCreateNew) {
    const createOption = document.createElement("option");
    createOption.value = CREATE_WORKOUT_VALUE;
    createOption.textContent = "+ Create new workout…";
    select.appendChild(createOption);
  }
  if (prev && [...select.options].some((o) => o.value === prev)) select.value = prev;
}

function appendRotationRow(container, workout) {
  const row = document.createElement("div");
  row.className = "rotation-item";
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = state.rotationWorkoutIds.includes(workout.id);
  checkbox.addEventListener("change", () => {
    if (checkbox.checked) {
      if (!state.rotationWorkoutIds.includes(workout.id)) state.rotationWorkoutIds.push(workout.id);
    } else {
      state.rotationWorkoutIds = state.rotationWorkoutIds.filter((id) => id !== workout.id);
    }
    saveState();
    renderWeeklySchedule();
    renderHomeAndWorkout();
    renderUpcoming();
    renderSpecificDayOverride();
    renderTodayWorkoutPicker();
  });
  const label = document.createElement("label");
  label.textContent = `${workout.name} (${workout.exercises.length} exercises)`;
  row.appendChild(checkbox);
  row.appendChild(label);
  container.appendChild(row);
}

function renderRotationList() {
  ui.rotationWorkoutList.innerHTML = "";
  if (!state.workoutLibrary.length) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "No workouts yet. Create one below when adding an exercise.";
    ui.rotationWorkoutList.appendChild(p);
    return;
  }
  const heading = document.createElement("p");
  heading.className = "muted";
  heading.textContent = "Check which workouts rotate through your week.";
  ui.rotationWorkoutList.appendChild(heading);
  state.workoutLibrary.forEach((workout) => appendRotationRow(ui.rotationWorkoutList, workout));
}

function scheduleSelectValue(dayName) {
  const cfg = state.weeklyDayConfig[dayName];
  if (!cfg || !cfg.mode || cfg.mode === SCHEDULE_ROTATE) return SCHEDULE_ROTATE;
  if (cfg.mode === SCHEDULE_REST) return SCHEDULE_REST;
  if (cfg.mode === "workout" && cfg.workoutId) return `workout:${cfg.workoutId}`;
  return SCHEDULE_ROTATE;
}

function dayAssignmentLabel(dayName, weekPlan) {
  const routine = weekPlan[dayName];
  const mode = getDayScheduleValue(dayName);
  const today = new Date();
  const restDay = getRestDayForWeek(today);
  const weekOverride = getWeekRestDayOverride(today);
  if (dayName === restDay && mode === SCHEDULE_ROTATE) {
    return weekOverride && weekOverride !== DEFAULT_REST_DAY
      ? `Rest (this week — moved from ${DEFAULT_REST_DAY})`
      : "Rest (weekly rest day)";
  }
  if (!routine || routine.focus === "Rest") return "Rest";
  if (mode === SCHEDULE_ROTATE) return `Auto → ${routine.focus}`;
  if (mode === "workout") return `Fixed → ${routine.focus}`;
  return routine.focus;
}

function renderWeeklySchedule() {
  ui.weeklyDaySchedule.innerHTML = "";
  const pool = getRotationPool();
  const rotateLabel = pool.map((w) => w.name).join(" → ") || "(none — check workouts above)";
  const weekPlan = buildWeekAssignments(new Date());
  const hint = document.createElement("p");
  hint.className = "muted";
  hint.textContent = `Rotation pool (auto days only): ${rotateLabel}. Fixed and rest days do not advance the rotation.`;
  ui.weeklyDaySchedule.appendChild(hint);
  WEEK_DAYS.forEach((day) => {
    const row = document.createElement("div");
    row.className = "schedule-row";
    const dayLabel = document.createElement("span");
    dayLabel.className = "day-label";
    dayLabel.textContent = day;
    const col = document.createElement("div");
    col.className = "schedule-day-col";
    const select = document.createElement("select");
    const auto = document.createElement("option");
    auto.value = SCHEDULE_ROTATE;
    auto.textContent = "Auto (rotation)";
    select.appendChild(auto);
    const rest = document.createElement("option");
    rest.value = SCHEDULE_REST;
    rest.textContent = "Rest";
    select.appendChild(rest);
    workoutOptions().forEach(({ id, name }) => {
      const option = document.createElement("option");
      option.value = `workout:${id}`;
      option.textContent = `Fixed: ${name}`;
      select.appendChild(option);
    });
    select.value = scheduleSelectValue(day);
    const assignmentEl = document.createElement("span");
    assignmentEl.className = "day-assignment";
    assignmentEl.textContent = dayAssignmentLabel(day, weekPlan);
    select.addEventListener("change", () => {
      const val = select.value;
      if (val === SCHEDULE_ROTATE) delete state.weeklyDayConfig[day];
      else if (val === SCHEDULE_REST) state.weeklyDayConfig[day] = { mode: SCHEDULE_REST };
      else if (val.startsWith("workout:")) state.weeklyDayConfig[day] = { mode: "workout", workoutId: val.slice(8) };
      saveState();
      renderWeeklySchedule();
      renderEditor();
      renderHomeAndWorkout();
      renderUpcoming();
      renderSpecificDayOverride();
      renderTodayWorkoutPicker();
    });
    col.appendChild(select);
    col.appendChild(assignmentEl);
    row.appendChild(dayLabel);
    row.appendChild(col);
    ui.weeklyDaySchedule.appendChild(row);
  });
}

function renderPlanPage() {
  ui.daySelect.innerHTML = "";
  ui.restDaySelect.innerHTML = "";
  ui.editWorkoutSelect.innerHTML = "";
  WEEK_DAYS.forEach((day) => {
    const a = document.createElement("option");
    a.value = day;
    a.textContent = day;
    ui.daySelect.appendChild(a);
    const b = document.createElement("option");
    b.value = day;
    b.textContent = day;
    ui.restDaySelect.appendChild(b);
  });
  workoutOptions().forEach(({ id, name }) => {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = name;
    ui.editWorkoutSelect.appendChild(option);
  });
  const createEdit = document.createElement("option");
  createEdit.value = CREATE_WORKOUT_VALUE;
  createEdit.textContent = "+ Create new workout…";
  ui.editWorkoutSelect.appendChild(createEdit);
  fillWorkoutSelect(ui.addWorkoutSelect, { includeRest: false, includeCreateNew: true });
  ui.restDaySelect.value = getRestDayForWeek(new Date());
  if (!ui.daySelect.value) ui.daySelect.value = dayNameFromDate(new Date());
  renderRotationList();
  renderWeeklySchedule();
  if (!ui.editWorkoutSelect.value && state.workoutLibrary[0]) ui.editWorkoutSelect.value = state.workoutLibrary[0].id;
  syncAddWorkoutFromEditor();
  syncWorkoutNamePanel();
  renderEditor();
}

function updateEditorField(workoutId, exerciseIndex, field, value) {
  const workout = getWorkoutById(workoutId);
  if (!workout) return;
  workout.exercises[exerciseIndex][field] = value;
  saveState();
  const todayRoutine = getRoutineForDate(new Date());
  if (todayRoutine.workoutId === workoutId) renderHomeAndWorkout();
}

function refreshWorkoutExerciseRow(node, exercise) {
  normalizeExercise(exercise);
  const info = formatExerciseInfo(exercise);
  const shortEl = node.querySelector(".exercise-info-short");
  const infoEl = node.querySelector(".exercise-info");
  if (shortEl) shortEl.textContent = info;
  if (infoEl) infoEl.textContent = info;
  const isPr = !isCardioExercise(exercise) && checkIsPR(exercise);
  node.classList.toggle("is-pr", isPr);
  node.querySelector(".pr-badge")?.classList.toggle("hidden", !isPr);
  const best = getPersonalBest(exercise.name);
  const bestEl = node.querySelector(".exercise-best");
  if (bestEl && !isCardioExercise(exercise)) {
    bestEl.textContent = formatBestLine(best);
    bestEl.classList.remove("hidden");
  }
  const detail = node.querySelector(".pr-detail");
  if (detail) {
    if (isPr && best) {
      detail.textContent = `New best — was ${best.weight} kg × ${best.reps} (${formatSessionDate(best.dateKey)})`;
      detail.classList.remove("hidden");
    } else {
      detail.classList.add("hidden");
      detail.textContent = "";
    }
  }
}

function bindWorkoutExerciseInputs(node, workoutId, exerciseIndex) {
  const workout = getWorkoutById(workoutId);
  if (!workout) return;
  const exercise = workout.exercises[exerciseIndex];
  if (!exercise) return;

  const weightsBlock = node.querySelector(".weights-log-fields");
  const cardioBlock = node.querySelector(".cardio-log-fields");
  const isCardio = isCardioExercise(exercise);
  weightsBlock?.classList.toggle("hidden", isCardio);
  cardioBlock?.classList.toggle("hidden", !isCardio);

  const weightInput = node.querySelector(".workout-weight-input");
  const repsInput = node.querySelector(".workout-reps-input");
  const setsInput = node.querySelector(".workout-sets-input");
  const minutesInput = node.querySelector(".workout-minutes-input");
  const difficultyInput = node.querySelector(".workout-difficulty-input");

  node.querySelectorAll(".workout-log-fields input").forEach((input) => {
    input.addEventListener("click", (e) => e.stopPropagation());
  });

  if (isCardio) {
    if (minutesInput) minutesInput.value = exercise.reps || "";
    if (difficultyInput) difficultyInput.value = exercise.weight || "";
    const applyCardio = () => {
      exercise.reps = minutesInput?.value.trim() || "";
      exercise.weight = difficultyInput?.value.trim() || "";
      exercise.sets = "1";
      normalizeExercise(exercise);
      saveState();
      refreshWorkoutExerciseRow(node, exercise);
      renderRecordsPage();
    };
    minutesInput?.addEventListener("change", applyCardio);
    difficultyInput?.addEventListener("change", applyCardio);
    minutesInput?.addEventListener("blur", applyCardio);
    difficultyInput?.addEventListener("blur", applyCardio);
    return;
  }

  if (weightInput) weightInput.value = exercise.weight || "";
  if (repsInput) repsInput.value = exercise.reps || "";
  if (setsInput) setsInput.value = exercise.sets || "1";

  const applyWeights = () => {
    exercise.weight = weightInput?.value.trim() || "";
    exercise.reps = repsInput?.value.trim() || "";
    exercise.sets = setsInput?.value.trim() || "1";
    normalizeExercise(exercise);
    saveState();
    refreshWorkoutExerciseRow(node, exercise);
    renderRecordsPage();
  };

  [weightInput, repsInput, setsInput].forEach((input) => {
    if (!input) return;
    input.addEventListener("change", applyWeights);
    input.addEventListener("blur", applyWeights);
  });
}

function bindEditorInput(input, workoutId, exerciseIndex, field) {
  const apply = () => updateEditorField(workoutId, exerciseIndex, field, input.value.trim());
  input.addEventListener("input", apply);
  input.addEventListener("change", apply);
  input.addEventListener("blur", apply);
}

function setPlanExercisesExpanded(open) {
  planExercisesExpanded = open;
  if (ui.planExercisesBlock) ui.planExercisesBlock.classList.toggle("hidden", !open);
  if (ui.togglePlanExercisesBtn) {
    ui.togglePlanExercisesBtn.textContent = open ? "Hide exercises" : "Show exercises";
    ui.togglePlanExercisesBtn.setAttribute("aria-expanded", String(open));
  }
}

function updatePlanExerciseSummary(workout, previewDay, previewRoutine) {
  if (!ui.planExerciseSummary) return;
  const day = previewDay || ui.daySelect?.value || dayNameFromDate(new Date());
  const routine = previewRoutine || getRoutineForDate(getDateForDayInCurrentWeek(day));
  const scheduleHint = `${day} on schedule: ${routine.focus}`;
  if (!workout || ui.editWorkoutSelect?.value === CREATE_WORKOUT_VALUE) {
    ui.planExerciseSummary.textContent = `Select a workout — ${scheduleHint}`;
    return;
  }
  const count = workout.exercises.length;
  ui.planExerciseSummary.textContent = count
    ? `${count} exercise${count === 1 ? "" : "s"} in ${workout.name} · ${scheduleHint}`
    : `No exercises in ${workout.name} yet — ${scheduleHint}`;
}

function renderEditor() {
  const previewDay = ui.daySelect.value || dayNameFromDate(new Date());
  const previewRoutine = getRoutineForDate(getDateForDayInCurrentWeek(previewDay));
  let workoutId = ui.editWorkoutSelect.value;
  if (!workoutId && previewRoutine.workoutId) workoutId = previewRoutine.workoutId;
  const workout = getWorkoutById(workoutId);
  ui.daySelectLabel.textContent = workout
    ? `Editing: ${workout.name}`
    : "Workout to edit";
  updatePlanExerciseSummary(workout, previewDay, previewRoutine);
  setPlanExercisesExpanded(planExercisesExpanded);
  ui.editorList.innerHTML = "";
  if (!workout) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "Select or create a workout to edit exercises.";
    ui.editorList.appendChild(p);
    return;
  }
  if (!workout.exercises.length) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "No exercises yet. Add one above.";
    ui.editorList.appendChild(p);
    return;
  }
  workout.exercises.forEach((exercise, index) => {
    ui.editorList.appendChild(buildEditorItem(workout.id, exercise, index));
  });
}

function buildEditorItem(workoutId, exercise, index) {
  normalizeExercise(exercise);
  const node = document.createElement("article");
  node.className = "editor-item";
  const head = document.createElement("div");
  head.className = "editor-item-head";
  const nameEl = document.createElement("p");
  nameEl.className = "exercise-name";
  nameEl.textContent = exercise.name;
  const actions = document.createElement("div");
  actions.className = "editor-item-actions";
  const upBtn = document.createElement("button");
  upBtn.type = "button";
  upBtn.className = "btn ghost";
  upBtn.textContent = "↑";
  upBtn.title = "Move up";
  upBtn.disabled = index === 0;
  upBtn.addEventListener("click", () => {
    const workout = getWorkoutById(workoutId);
    if (!workout || index === 0) return;
    workout.exercises.splice(index - 1, 0, workout.exercises.splice(index, 1)[0]);
    saveState();
    renderAll();
  });
  const downBtn = document.createElement("button");
  downBtn.type = "button";
  downBtn.className = "btn ghost";
  downBtn.textContent = "↓";
  downBtn.title = "Move down";
  const workout = getWorkoutById(workoutId);
  downBtn.disabled = !workout || index >= workout.exercises.length - 1;
  downBtn.addEventListener("click", () => {
    const w = getWorkoutById(workoutId);
    if (!w || index >= w.exercises.length - 1) return;
    w.exercises.splice(index + 1, 0, w.exercises.splice(index, 1)[0]);
    saveState();
    renderAll();
  });
  const duplicateBtn = document.createElement("button");
  duplicateBtn.type = "button";
  duplicateBtn.className = "btn ghost";
  duplicateBtn.textContent = "Duplicate";
  duplicateBtn.addEventListener("click", () => duplicateExerciseInWorkout(workoutId, index));
  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "btn ghost danger-text";
  removeBtn.textContent = "Remove";
  removeBtn.addEventListener("click", () => {
    if (confirm(`Remove "${exercise.name}" from this workout?`)) deleteExerciseFromWorkout(workoutId, index);
  });
  actions.appendChild(upBtn);
  actions.appendChild(downBtn);
  actions.appendChild(duplicateBtn);
  actions.appendChild(removeBtn);
  head.appendChild(nameEl);
  head.appendChild(actions);
  node.appendChild(head);

  const kindLabel = document.createElement("label");
  kindLabel.textContent = "Type";
  const kindSelect = document.createElement("select");
  kindSelect.className = "kind-select";
  ["weights", "cardio"].forEach((k) => {
    const opt = document.createElement("option");
    opt.value = k;
    opt.textContent = k === "cardio" ? "Cardio (minutes)" : "Weights";
    kindSelect.appendChild(opt);
  });
  kindSelect.value = exercise.kind || "weights";
  kindSelect.addEventListener("change", () => {
    exercise.kind = kindSelect.value;
    saveState();
    renderEditor();
  });
  kindLabel.appendChild(kindSelect);
  node.appendChild(kindLabel);

  const isCardio = () => kindSelect.value === "cardio";

  if (!isCardio()) {
    const warmLabel = document.createElement("p");
    warmLabel.className = "editor-section-label";
    warmLabel.textContent = "Warm-up (optional)";
    node.appendChild(warmLabel);
    const warmGrid = document.createElement("div");
    warmGrid.className = "editor-row-2";
    [["warmupWeight", "Weight", exercise.warmupWeight], ["warmupReps", "Reps", exercise.warmupReps], ["warmupSets", "Sets", exercise.warmupSets]].forEach(([field, label, val]) => {
      const lab = document.createElement("label");
      lab.textContent = label;
      const input = document.createElement("input");
      input.type = "text";
      input.value = val || "";
      bindEditorInput(input, workoutId, index, field);
      lab.appendChild(input);
      warmGrid.appendChild(lab);
    });
    node.appendChild(warmGrid);
  }

  const workLabel = document.createElement("p");
  workLabel.className = "editor-section-label";
  workLabel.textContent = isCardio() ? "Cardio session" : "Working set";
  node.appendChild(workLabel);
  const workGrid = document.createElement("div");
  workGrid.className = isCardio() ? "editor-row-2 editor-row-cardio" : "editor-row-2";
  const weightLab = document.createElement("label");
  weightLab.textContent = isCardio() ? "Difficulty / level" : "Weight (kg)";
  const weightInput = document.createElement("input");
  weightInput.type = "text";
  weightInput.value = exercise.weight;
  weightInput.placeholder = isCardio() ? "e.g. 8 or medium" : "";
  bindEditorInput(weightInput, workoutId, index, "weight");
  weightLab.appendChild(weightInput);
  const repsLab = document.createElement("label");
  repsLab.textContent = isCardio() ? "Time (minutes)" : "Reps";
  const repsInput = document.createElement("input");
  repsInput.type = "text";
  repsInput.inputMode = isCardio() ? "numeric" : "text";
  repsInput.value = exercise.reps;
  bindEditorInput(repsInput, workoutId, index, "reps");
  repsLab.appendChild(repsInput);
  workGrid.appendChild(weightLab);
  workGrid.appendChild(repsLab);
  if (!isCardio()) {
    const setsLab = document.createElement("label");
    setsLab.textContent = "Sets";
    const setsInput = document.createElement("input");
    setsInput.type = "text";
    setsInput.value = exercise.sets || "1";
    bindEditorInput(setsInput, workoutId, index, "sets");
    setsLab.appendChild(setsInput);
    workGrid.appendChild(setsLab);
  }
  node.appendChild(workGrid);

  const noteLab = document.createElement("label");
  noteLab.textContent = "Note";
  const noteInput = document.createElement("input");
  noteInput.type = "text";
  noteInput.value = exercise.note || "";
  bindEditorInput(noteInput, workoutId, index, "note");
  noteLab.appendChild(noteInput);
  node.appendChild(noteLab);

  if (!isCardio()) {
    const oneRmLab = document.createElement("label");
    oneRmLab.textContent = "1 rep max (kg)";
    const oneRmInput = document.createElement("input");
    oneRmInput.type = "text";
    oneRmInput.inputMode = "decimal";
    oneRmInput.value = exercise.oneRm || "";
    oneRmInput.addEventListener("change", () => {
      exercise.oneRm = oneRmInput.value.trim();
      saveState();
    });
    oneRmInput.addEventListener("blur", () => {
      if (exercise.oneRm) saveOneRepMax(workoutId, index, exercise.oneRm);
      renderRecordsPage();
    });
    oneRmLab.appendChild(oneRmInput);
    node.appendChild(oneRmLab);
    const oneRmHint = document.createElement("p");
    oneRmHint.className = "muted";
    oneRmHint.textContent = formatOneRmLine(exercise.name);
    node.appendChild(oneRmHint);
  }

  return node;
}

function renderSpecificDayOverride() {
  const now = new Date();
  if (!ui.specificDateInput.value) ui.specificDateInput.value = dateKey();
  fillWorkoutSelect(ui.specificWorkoutSelect, { includeRest: true, includeCreateNew: false });
  const targetDate = new Date(ui.specificDateInput.value || now);
  const targetKey = formatDateKey(targetDate);
  const override = state.dailyWorkoutOverrides[targetKey];
  if (override) {
    const resolved = override === "Rest" ? "Rest" : (getWorkoutById(override)?.id || override);
    if ([...ui.specificWorkoutSelect.options].some((o) => o.value === resolved)) {
      ui.specificWorkoutSelect.value = resolved;
    }
  }
  const routine = getRoutineForDate(targetDate);
  ui.specificDateSummary.textContent = `${targetKey} is set to: ${routine.focus}`;
}

function renderTodayWorkoutPicker() {
  if (!ui.todayWorkoutSelect) return;
  const dayName = dayNameFromDate(new Date());
  if (ui.todayPlanDayLabel) ui.todayPlanDayLabel.textContent = dayName;
  fillWorkoutSelect(ui.todayWorkoutSelect, { includeRest: true, includeCreateNew: false });
  const planned = getWeekdayPlanValue(dayName);
  const routine = getRoutineForDate(new Date());
  const value = planned || routine.workoutId || (routine.focus === "Rest" ? "Rest" : null);
  if (value && [...ui.todayWorkoutSelect.options].some((o) => o.value === value)) {
    ui.todayWorkoutSelect.value = value;
  }
}

function renderCalendarAndStats() {
  const now = new Date();
  const year = calendarViewYear;
  const month = calendarViewMonth;
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = new Date(year, month, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  if (ui.calendarMonthLabel) ui.calendarMonthLabel.textContent = monthLabel;
  ui.calendarGrid.innerHTML = "";
  // Monday-first: 0=Mon…6=Sun. getDay() gives 0=Sun so remap.
  const firstDow = (firstDay.getDay() + 6) % 7;
  for (let i = 0; i < firstDow; i += 1) {
    const empty = document.createElement("div");
    empty.className = "calendar-cell empty";
    ui.calendarGrid.appendChild(empty);
  }
  let attended = 0;
  let workoutDays = 0;
  let monthlyKg = 0;
  const monthlyCardio = computeMonthlyCardioMinutes(year, month);
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    const key = formatDateKey(date);
    const routine = getRoutineForDateWithHistory(date);
    const cell = document.createElement("div");
    cell.className = "calendar-cell";
    cell.tabIndex = 0;
    const wdEl = document.createElement("span");
    wdEl.className = "calendar-weekday";
    wdEl.textContent = shortWeekdayName(date);
    const dnEl = document.createElement("span");
    dnEl.className = "calendar-daynum";
    dnEl.textContent = day;
    cell.appendChild(wdEl);
    cell.appendChild(dnEl);
    cell.addEventListener("click", () => { ui.pastDateInput.value = key; ui.specificDateInput.value = key; renderSpecificDayOverride(); });
    if (!routine.exercises.length) {
      cell.classList.add("rest");
    } else {
      workoutDays += 1;
      monthlyKg += computeTotalKgForDate(date, routine);
      if (state.completedByDate[key] || (state.doneByDate[key] || []).length > 0) {
        attended += 1;
        cell.classList.add("done");
      } else if (isBeforeToday(date)) {
        cell.classList.add("missed");
      }
    }
    ui.calendarGrid.appendChild(cell);
  }
  if (isCurrentMonth) {
    ui.monthlyAttendanceCounter.textContent = `Gym attendance this month: ${attended}/${workoutDays} workout days`;
    ui.monthlyKgCounter.textContent = monthlyCardio > 0
      ? `Total lifted this month: ${monthlyKg} kg · Cardio: ${monthlyCardio} min`
      : `Total lifted this month: ${monthlyKg} kg`;
  } else {
    const label = new Date(year, month, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
    ui.monthlyAttendanceCounter.textContent = `${label}: ${attended}/${workoutDays} workout days`;
    ui.monthlyKgCounter.textContent = monthlyCardio > 0
      ? `Total lifted: ${monthlyKg} kg · Cardio: ${monthlyCardio} min`
      : `Total lifted: ${monthlyKg} kg`;
  }
}

function completeWorkoutForDate(date) {
  const routine = getRoutineForDate(date);
  const key = formatDateKey(date);
  if (!routine.exercises.length) return;
  state.completedByDate[key] = true;
  markAllExercisesDoneForDate(date, routine);
  recordWorkoutSession(date, routine);
  const prCount = routine.exercises.filter((e) => !isCardioExercise(e) && checkIsPR(e)).length;
  updatePersonalBestsFromExercises(routine.exercises, key);
  saveState();
  const isToday = key === dateKey();
  if (isToday) {
    const kg = computeTotalKgForDate(date, routine);
    showWorkoutCompleteDialog({
      focus: routine.focus,
      kg,
      streak: computeWeeklyStreak(),
      prCount
    });
  }
  renderAll();
}

function completeTodayWorkout() {
  completeWorkoutForDate(new Date());
}

function resetTodayProgress() {
  const key = dateKey();
  delete state.completedByDate[key];
  state.doneByDate[key] = [];
  saveState();
  renderAll();
}

function markPastDone() {
  if (!ui.pastDateInput.value) return;
  const date = parseDateInputValue(ui.pastDateInput.value);
  if (!date) return;
  completeWorkoutForDate(date);
}
function unmarkPastDone() {
  if (!ui.pastDateInput.value) return;
  const key = ui.pastDateInput.value;
  delete state.completedByDate[key];
  state.doneByDate[key] = [];
  saveState();
  renderAll();
}
function handleRestDayChange() {
  const wk = weekKey(new Date());
  const newRest = ui.restDaySelect.value;
  if (newRest === DEFAULT_REST_DAY) {
    delete state.weekRestDayOverrides[wk];
  } else {
    state.weekRestDayOverrides[wk] = newRest;
    if (state.weeklyDayConfig[DEFAULT_REST_DAY]?.mode === SCHEDULE_REST) {
      delete state.weeklyDayConfig[DEFAULT_REST_DAY];
    }
  }
  saveState();
  renderAll();
}
function handleAddWorkoutSelectChange() {
  syncWorkoutNamePanel();
}

function handleSaveWorkoutName() {
  const name = ui.workoutNameInput.value;
  const selected = ui.editWorkoutSelect.value || ui.addWorkoutSelect.value;
  if (selected === CREATE_WORKOUT_VALUE) {
    const workout = createWorkout(name);
    if (!workout) return;
    ui.editWorkoutSelect.value = workout.id;
    syncAddWorkoutFromEditor();
    syncWorkoutNamePanel();
    renderAll();
    return;
  }
  if (!renameWorkout(selected, name)) return;
  ui.editWorkoutSelect.value = selected;
  syncAddWorkoutFromEditor();
  renderAll();
}

function handleAddExercise(event) {
  event.preventDefault();
  let workoutId = ui.editWorkoutSelect?.value || ui.addWorkoutSelect.value;
  if (workoutId === CREATE_WORKOUT_VALUE) {
    const workout = createWorkout(ui.workoutNameInput.value);
    if (!workout) return;
    workoutId = workout.id;
    ui.editWorkoutSelect.value = workoutId;
    syncAddWorkoutFromEditor();
  }
  const workout = getWorkoutById(workoutId);
  const kind = ui.exerciseKindInput?.value || "weights";
  const isCardio = kind === "cardio";
  const presetId = ui.cardioPresetSelect?.value || "stairmaster";
  const preset = CARDIO_PRESETS.find((p) => p.id === presetId);
  const payload = {
    name: isCardio
      ? (presetId === "custom" ? ui.exerciseNameInput.value.trim() : (preset?.label || ui.exerciseNameInput.value.trim()))
      : ui.exerciseNameInput.value.trim(),
    weight: isCardio
      ? (ui.cardioDifficultyInput?.value.trim() || "")
      : ui.exerciseWeightInput.value.trim(),
    reps: isCardio
      ? (ui.cardioMinutesInput?.value.trim() || "")
      : ui.exerciseRepsInput.value.trim(),
    sets: isCardio ? "1" : (ui.exerciseSetsInput.value.trim() || "1"),
    kind,
    note: ui.exerciseNoteInput?.value.trim() || "",
    warmupWeight: "",
    warmupReps: "",
    warmupSets: "",
    oneRm: ""
  };
  normalizeExercise(payload);
  if (!workout) return;
  const nameFromPanel = ui.workoutNameInput.value.trim();
  if (nameFromPanel && nameFromPanel !== workout.name) workout.name = nameFromPanel;
  if (!payload.name) {
    if (nameFromPanel) saveState();
    renderAll();
    return;
  }
  workout.exercises.push(payload);
  planExercisesExpanded = true;
  saveState();
  ui.exerciseNameInput.value = "";
  ui.exerciseWeightInput.value = "";
  ui.exerciseRepsInput.value = "";
  ui.exerciseSetsInput.value = "";
  if (ui.cardioMinutesInput) ui.cardioMinutesInput.value = "";
  if (ui.cardioDifficultyInput) ui.cardioDifficultyInput.value = "";
  if (ui.exerciseNoteInput) ui.exerciseNoteInput.value = "";
  ui.editWorkoutSelect.value = workoutId;
  syncAddWorkoutFromEditor();
  renderAll();
}

function handleEditWorkoutSelectChange() {
  planExercisesExpanded = false;
  syncAddWorkoutFromEditor();
  syncWorkoutNamePanel();
  renderEditor();
}

function setWeekdayPlan(dayName, val) {
  if (val === "Rest") state.weeklyDayConfig[dayName] = { mode: SCHEDULE_REST };
  else state.weeklyDayConfig[dayName] = { mode: "workout", workoutId: val };
}

function getWeekdayPlanValue(dayName) {
  const cfg = state.weeklyDayConfig[dayName];
  if (!cfg || !cfg.mode || cfg.mode === SCHEDULE_ROTATE) return null;
  if (cfg.mode === SCHEDULE_REST) return "Rest";
  if (cfg.mode === "workout" && cfg.workoutId) return cfg.workoutId;
  return null;
}

function applyTodayWorkout() {
  const val = ui.todayWorkoutSelect.value;
  if (!val) return;
  const dayName = dayNameFromDate(new Date());
  delete state.dailyWorkoutOverrides[dateKey()];
  setWeekdayPlan(dayName, val);
  saveState();
  renderAll();
}

function clearTodayWorkout() {
  const dayName = dayNameFromDate(new Date());
  delete state.dailyWorkoutOverrides[dateKey()];
  delete state.weeklyDayConfig[dayName];
  saveState();
  renderAll();
}
function applySpecificDayWorkout() {
  if (!ui.specificDateInput.value) return;
  state.dailyWorkoutOverrides[ui.specificDateInput.value] = ui.specificWorkoutSelect.value;
  saveState();
  renderAll();
}
function clearSpecificDayWorkout() {
  if (!ui.specificDateInput.value) return;
  delete state.dailyWorkoutOverrides[ui.specificDateInput.value];
  saveState();
  renderAll();
}

function renderAll() {
  renderHomeAndWorkout();
  renderUpcoming();
  renderPlanPage();
  renderRecordsPage();
  renderProfilePage();
  renderSpecificDayOverride();
  renderTodayWorkoutPicker();
  renderCalendarAndStats();
  updateOfflineIndicator();
}

function setup() {
  ui.pastDateInput.max = dateKey();
  ui.pastDateInput.value = dateKey();
  ui.specificDateInput.value = dateKey();
  renderNav();
  initSupabase();
  ui.syncLoginBtn.addEventListener("click", syncLogin);
  ui.syncSignupBtn.addEventListener("click", syncSignup);
  ui.syncLogoutBtn.addEventListener("click", syncLogout);
  ui.syncPullBtn.addEventListener("click", syncPull);
  ui.syncPushBtn.addEventListener("click", pushToCloud);
  ui.duplicateWorkoutBtn?.addEventListener("click", () => {
    const id = ui.editWorkoutSelect?.value;
    if (!id || id === CREATE_WORKOUT_VALUE) return;
    const workout = duplicateWorkoutById(id);
    if (!workout) return;
    ui.editWorkoutSelect.value = workout.id;
    syncAddWorkoutFromEditor();
    planExercisesExpanded = true;
    renderAll();
  });
  ui.deleteWorkoutBtn?.addEventListener("click", () => {
    if (ui.editWorkoutSelect.value) deleteWorkoutById(ui.editWorkoutSelect.value);
  });
  ui.cloudConfirmDialog?.addEventListener("close", async () => {
    if (ui.cloudConfirmDialog.returnValue === "cloud" && cloudPullPending) {
      await applyCloudPull(cloudPullPending);
      cloudPullPending = null;
    } else if (ui.cloudConfirmDialog.returnValue === "keep") {
      await pushToCloud();
      setSyncStatus("Kept this device’s data and saved it to the cloud.");
      cloudPullPending = null;
    } else {
      cloudPullPending = null;
    }
  });
  window.addEventListener("online", () => { updateOfflineIndicator(); pushToCloud(); });
  window.addEventListener("offline", updateOfflineIndicator);
  ui.completeWorkoutBtn.addEventListener("click", completeTodayWorkout);
  ui.resetTodayBtn.addEventListener("click", resetTodayProgress);
  ui.markPastDoneBtn.addEventListener("click", markPastDone);
  ui.unmarkPastDoneBtn.addEventListener("click", unmarkPastDone);
  ui.restDaySelect.addEventListener("change", handleRestDayChange);
  ui.daySelect.addEventListener("change", renderEditor);
  ui.editWorkoutSelect.addEventListener("change", handleEditWorkoutSelectChange);
  ui.addWorkoutSelect.addEventListener("change", handleAddWorkoutSelectChange);
  ui.saveWorkoutNameBtn.addEventListener("click", handleSaveWorkoutName);
  ui.addExerciseForm.addEventListener("submit", handleAddExercise);
  ui.exerciseKindInput?.addEventListener("change", syncAddExerciseFormLayout);
  ui.cardioPresetSelect?.addEventListener("change", syncAddExerciseFormLayout);
  syncAddExerciseFormLayout();
  ui.todayWorkoutSelect.addEventListener("change", applyTodayWorkout);
  ui.clearTodayWorkoutBtn.addEventListener("click", clearTodayWorkout);
  ui.toggleUpcomingPreviewBtn.addEventListener("click", () => { upcomingPreviewVisible = !upcomingPreviewVisible; renderUpcoming(); });
  ui.togglePlanExercisesBtn?.addEventListener("click", () => {
    setPlanExercisesExpanded(!planExercisesExpanded);
  });
  ui.closeExerciseHistoryBtn?.addEventListener("click", hideExerciseHistory);
  ui.applyDayWorkoutBtn.addEventListener("click", applySpecificDayWorkout);
  ui.clearDayWorkoutBtn.addEventListener("click", clearSpecificDayWorkout);
  ui.specificDateInput.addEventListener("change", renderSpecificDayOverride);
  ui.saveProfileBtn?.addEventListener("click", saveUserProfile);
  ui.darkModeToggle?.addEventListener("change", () => setDarkMode(ui.darkModeToggle.checked));
  ui.liquidBackgroundToggle?.addEventListener("change", () => setLiquidBackground(ui.liquidBackgroundToggle.checked));
  initLiquidBackground();
  startReminderChecks();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkReminders();
  });
  ui.enableNotificationsBtn?.addEventListener("click", () => requestNotificationPermission());
  ui.creatineReminderToggle?.addEventListener("change", async () => {
    if (ui.creatineReminderToggle.checked && Notification.permission !== "granted") {
      const perm = await requestNotificationPermission();
      if (perm !== "granted") {
        ui.creatineReminderToggle.checked = false;
      }
    }
    saveCreatineReminderSettings();
  });
  ui.creatineReminderTime?.addEventListener("change", saveCreatineReminderSettings);
  ui.testNotificationBtn?.addEventListener("click", () => {
    if (!showAppNotification("BBL test", "Notifications are working.", "bbl-test")) {
      alert("Allow notifications first.");
    }
  });
  ui.workoutExerciseFilter?.addEventListener("change", () => {
    showPrsOnly = ui.workoutExerciseFilter.value === "prs";
    renderHomeAndWorkout();
  });
  ui.expandAllExercisesBtn?.addEventListener("click", () => {
    exercisesExpanded = true;
    renderHomeAndWorkout();
  });
  ui.collapseAllExercisesBtn?.addEventListener("click", () => {
    exercisesExpanded = false;
    renderHomeAndWorkout();
  });
  ui.toggleHomeStatsBtn?.addEventListener("click", () => setHomeStatsExpanded(!homeStatsExpanded));
  ui.dismissStarterBannerBtn?.addEventListener("click", dismissStarterPlanBanner);
  ui.openPlanEditBtn?.addEventListener("click", () => setPlanEditMode(true));
  ui.closePlanEditBtn?.addEventListener("click", () => setPlanEditMode(false));
  ui.sessionNoteInput?.addEventListener("input", saveSessionNote);
  ui.exportJsonBtn?.addEventListener("click", exportJson);
  ui.exportCsvBtn?.addEventListener("click", exportCsv);
  ui.calendarPrevBtn?.addEventListener("click", () => {
    calendarViewMonth -= 1;
    if (calendarViewMonth < 0) { calendarViewMonth = 11; calendarViewYear -= 1; }
    renderCalendarAndStats();
  });
  ui.calendarNextBtn?.addEventListener("click", () => {
    calendarViewMonth += 1;
    if (calendarViewMonth > 11) { calendarViewMonth = 0; calendarViewYear += 1; }
    renderCalendarAndStats();
  });
  ui.workoutCompleteDialog?.addEventListener("close", () => {
    if (ui.workoutCompleteDialog.returnValue === "home") navigateToPage("homePage");
  });
  setHomeStatsExpanded(homeStatsExpanded);
  renderAll();
  if (shouldAutoOpenWorkout()) navigateToPage("workoutPage");
}

setup();
