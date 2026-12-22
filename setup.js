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
  pages: Array.from(document.querySelectorAll("#homePage, #workoutPage, #planPage, #toolsPage, #profilePage")),
  starterPlanBanner: document.getElementById("starterPlanBanner"),
  dismissStarterBannerBtn: document.getElementById("dismissStarterBannerBtn"),
  toggleHomeStatsBtn: document.getElementById("toggleHomeStatsBtn"),
  homeMoreStats: document.getElementById("homeMoreStats"),
  workoutCompleteDialog: document.getElementById("workoutCompleteDialog"),
  workoutCompleteTitle: document.getElementById("workoutCompleteTitle"),
  workoutCompleteMessage: document.getElementById("workoutCompleteMessage"),
  workoutCompleteStreak: document.getElementById("workoutCompleteStreak"),
  workoutCompleteHomeBtn: document.getElementById("workoutCompleteHomeBtn"),
  syncStatus: document.getElementById("syncStatus"),
  syncLoggedOut: document.getElementById("syncLoggedOut"),
  syncLoggedIn: document.getElementById("syncLoggedIn"),
  syncEmail: document.getElementById("syncEmail"),
  syncPassword: document.getElementById("syncPassword"),
  syncLoginBtn: document.getElementById("syncLoginBtn"),
  syncSignupBtn: document.getElementById("syncSignupBtn"),
  syncLogoutBtn: document.getElementById("syncLogoutBtn"),
  syncForgotBtn: document.getElementById("syncForgotBtn"),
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
  profileBodyWeight: document.getElementById("profileBodyWeight"),
  resetBwHistoryBtn: document.getElementById("resetBwHistoryBtn"),
  homeEyebrow: document.getElementById("homeEyebrow"),
  bodyWeightTile: document.getElementById("bodyWeightTile"),
  bodyWeightCounter: document.getElementById("bodyWeightCounter"),
  plateTargetInput: document.getElementById("plateTargetInput"),
  plateBarInput: document.getElementById("plateBarInput"),
  plateResult: document.getElementById("plateResult"),
  progressionExerciseSelect: document.getElementById("progressionExerciseSelect"),
  progressionChartContainer: document.getElementById("progressionChartContainer"),
  progressionChart: document.getElementById("progressionChart"),
  progressionPoints: document.getElementById("progressionPoints"),
  saveProfileBtn: document.getElementById("saveProfileBtn"),
  autoProgressionToggle: document.getElementById("autoProgressionToggle"),
  darkModeToggle: document.getElementById("darkModeToggle"),
  backgroundAnimSelect: document.getElementById("backgroundAnimSelect"),
  backgroundAnimHint: document.getElementById("backgroundAnimHint"),
  elasticMeshToggle: document.getElementById("elasticMeshToggle"),
  elasticMeshHint: document.getElementById("elasticMeshHint"),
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
  calendarNextBtn: document.getElementById("calendarNextBtn"),
  prevSessionNote: document.getElementById("prevSessionNote"),
  prevSessionNoteText: document.getElementById("prevSessionNoteText"),
  quickAddExerciseBtn: document.getElementById("quickAddExerciseBtn"),
  quickAddExerciseForm: document.getElementById("quickAddExerciseForm"),
  quickAddCancelBtn: document.getElementById("quickAddCancelBtn"),
  quickAddToPlanBtn: document.getElementById("quickAddToPlanBtn"),
  quickAddName: document.getElementById("quickAddName"),
  quickAddWeight: document.getElementById("quickAddWeight"),
  quickAddReps: document.getElementById("quickAddReps"),
  quickAddSets: document.getElementById("quickAddSets"),
  volumeTrendChart: document.getElementById("volumeTrendChart")
};

let upcomingPreviewVisible = false;
let homeStatsExpanded = true;
let showPrsOnly = false;
let planExercisesExpanded = false;
let selectedExerciseHistoryName = null;
let reminderCheckInterval = null;
let exercisesExpanded = false;
let restTimerInterval = null;
let restTimerEndsAt = 0;
let cloudPullPending = null;
let syncPending = false;

function renderAll() {
  renderHomeAndWorkout();
  renderUpcoming();
  renderPlanPage();
  renderToolsPage();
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
  ui.syncForgotBtn?.addEventListener("click", syncForgotPassword);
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
      setSyncStatus("Kept this device's data and saved it to the cloud.");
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
  document.getElementById("backfillSessionsBtn")?.addEventListener("click", backfillPastSessions);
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
  ui.resetBwHistoryBtn?.addEventListener("click", () => {
    if (state.userProfile) state.userProfile.bodyWeightHistory = [];
    saveState();
    renderToolsPage();
  });
  ui.plateTargetInput?.addEventListener("input", renderPlateCalculator);
  ui.plateBarInput?.addEventListener("input", renderPlateCalculator);
  ui.progressionExerciseSelect?.addEventListener("change", renderProgressionChart);
  ui.autoProgressionToggle?.addEventListener("change", () => {
    state.userSettings.autoProgressionEnabled = ui.autoProgressionToggle.checked;
    saveState();
  });
  ui.darkModeToggle?.addEventListener("change", () => setDarkMode(ui.darkModeToggle.checked));
  ui.backgroundAnimSelect?.addEventListener("change", () => setBackgroundAnim(ui.backgroundAnimSelect.value));
  initBackgroundAnim();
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
    if (!notificationsSupported()) {
      alert("Your browser does not support notifications.");
      return;
    }
    if (Notification.permission !== "granted") {
      alert("Notifications are not allowed yet — tap Allow notifications first.");
      return;
    }
    showAppNotification("BBL test", "Notifications are working.", "bbl-test");
    setSyncStatus("Test notification sent — check your notification tray. If nothing appeared, check your phone/browser settings for BBL and make sure notifications aren't silenced.");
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
  ui.quickAddExerciseBtn?.addEventListener("click", () => {
    ui.quickAddExerciseForm.classList.toggle("hidden");
    if (!ui.quickAddExerciseForm.classList.contains("hidden")) ui.quickAddName.focus();
  });
  ui.quickAddCancelBtn?.addEventListener("click", () => {
    ui.quickAddExerciseForm.classList.add("hidden");
    ui.quickAddExerciseForm.reset();
  });
  ui.quickAddExerciseForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = ui.quickAddName.value.trim();
    if (!name) return;
    quickAddExerciseToday({
      name,
      weight: ui.quickAddWeight.value.trim() || "",
      reps: ui.quickAddReps.value.trim() || "",
      sets: ui.quickAddSets.value.trim() || "1",
      kind: "weights",
      note: "",
      warmupWeight: "",
      warmupReps: "",
      warmupSets: "",
      oneRm: ""
    });
    ui.quickAddExerciseForm.classList.add("hidden");
    ui.quickAddExerciseForm.reset();
  });
  ui.quickAddToPlanBtn?.addEventListener("click", () => {
    const name = ui.quickAddName.value.trim();
    if (!name) return;
    const routine = getRoutineForDate(new Date());
    const workout = getWorkoutById(routine.workoutId);
    if (!workout) { alert("No workout is assigned for today — add this exercise in Plan → Edit workouts."); return; }
    const payload = {
      name,
      weight: ui.quickAddWeight.value.trim() || "",
      reps: ui.quickAddReps.value.trim() || "",
      sets: ui.quickAddSets.value.trim() || "1",
      kind: "weights",
      note: "",
      warmupWeight: "",
      warmupReps: "",
      warmupSets: "",
      oneRm: ""
    };
    normalizeExercise(payload);
    workout.exercises.push(payload);
    saveState();
    ui.quickAddExerciseForm.classList.add("hidden");
    ui.quickAddExerciseForm.reset();
    renderAll();
  });
  setHomeStatsExpanded(homeStatsExpanded);
  renderAll();
}

let _chromeCleanup = null;
let _chromeThemeListener = null;
let _wavesCleanup = null;
let _wavesThemeListener = null;

setup();

function setBackgroundAnim(type) {
  state.userSettings = state.userSettings || {};
  state.userSettings.backgroundAnim = type;
  state.userSettings.liquidBackground = type === 'liquid';
  saveState();
  if (ui.backgroundAnimSelect) ui.backgroundAnimSelect.value = type;

  // Stop chrome if running
  if (_chromeThemeListener) { window.removeEventListener('colorscheme:changed', _chromeThemeListener); _chromeThemeListener = null; }
  if (_chromeCleanup) { _chromeCleanup(); _chromeCleanup = null; }
  const chromeBg = document.getElementById('liquidChromeBg');
  if (chromeBg) chromeBg.classList.add('hidden');

  // Stop waves if running
  if (_wavesThemeListener) { window.removeEventListener('colorscheme:changed', _wavesThemeListener); _wavesThemeListener = null; }
  if (_wavesCleanup) { _wavesCleanup(); _wavesCleanup = null; }
  const wavesBg = document.getElementById('wavesBg');
  if (wavesBg) wavesBg.classList.add('hidden');

  // Stop liquid-ether and start/stop as needed
  initLiquidBackground();

  // Start selected animation
  if (type === 'chrome') _startChrome(true);
  if (type === 'waves') _startWaves(true);

  // Update hint
  if (ui.backgroundAnimHint) {
    const mobile = isMobileDevice();
    const hints = {
      off:    '',
      chrome: 'Liquid chrome effect. WebGL — off by default on phones.' + (mobile ? ' Try it above.' : ''),
      liquid: 'Fluid animation. WebGL — off by default on phones.' + (mobile ? ' Try it above.' : ''),
      waves:  'Interactive wave animation. WebGL — off by default on phones.' + (mobile ? ' Try it above.' : ''),
    };
    const text = hints[type] || '';
    ui.backgroundAnimHint.textContent = text;
    ui.backgroundAnimHint.classList.toggle('hidden', !text);
  }
}

function initBackgroundAnim() {
  const type = state.userSettings?.backgroundAnim || 'off';
  if (ui.backgroundAnimSelect) ui.backgroundAnimSelect.value = type;
  setBackgroundAnim(type);
}

function _startChrome(withIntro) {
  if (_chromeThemeListener) { window.removeEventListener('colorscheme:changed', _chromeThemeListener); _chromeThemeListener = null; }
  if (_chromeCleanup) { _chromeCleanup(); _chromeCleanup = null; }
  if (typeof createLiquidChrome !== 'function') return;
  const chromeBg = document.getElementById('liquidChromeBg');
  if (!chromeBg) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const color = cssThemeVar('--gym-primary', '#7C3AED');
  chromeBg.classList.remove('hidden');
  document.body.classList.add('liquid-bg-active');
  _chromeCleanup = createLiquidChrome(chromeBg, {
    color,
    speed: 0.2,
    amplitude: 0.3,
    detail: 4,
    thickness: 1,
    interactive: true,
    intro: withIntro !== false,
  });
  _chromeThemeListener = () => _startChrome(false);
  window.addEventListener('colorscheme:changed', _chromeThemeListener);
}

function _startWaves(withIntro) {
  if (_wavesThemeListener) { window.removeEventListener('colorscheme:changed', _wavesThemeListener); _wavesThemeListener = null; }
  if (_wavesCleanup) { _wavesCleanup(); _wavesCleanup = null; }
  if (typeof createWaves !== 'function') return;
  const wavesBg = document.getElementById('wavesBg');
  if (!wavesBg) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const isLight = !document.documentElement.classList.contains('dark');
  wavesBg.classList.remove('hidden');
  document.body.classList.add('liquid-bg-active');
  _wavesCleanup = createWaves(wavesBg, {
    lineColor: cssThemeVar('--gym-primary', '#7C3AED'),
    accentColor: cssThemeVar('--gym-secondary', '#6D28D9'),
    lightMode: isLight,
    mouseInteraction: true,
    clickRipple: true,
    intro: withIntro !== false,
    fade: 0.08,
  });
  _wavesThemeListener = () => _startWaves(false);
  window.addEventListener('colorscheme:changed', _wavesThemeListener);
}

function initElasticMeshLogo(withIntro) {
  if (typeof createElasticMesh !== 'function') return;
  const brandMark = document.querySelector('.brand-mark');
  if (!brandMark) return;
  const root = document.documentElement;
  const color = getComputedStyle(root).getPropertyValue('--gym-primary').trim() || '#7C3AED';
  const dark = root.classList.contains('dark');
  return createElasticMesh(brandMark, {
    text: 'BBL',
    fontFamily: 'Arial Black, Arial, sans-serif',
    fontWeight: 900,
    color,
    material: 'balloon',
    inflate: 1.2,
    stiffness: 0.4,
    wobble: 0.7,
    shadow: 0.6,
    intro: withIntro !== false,
    theme: dark ? 'dark' : 'light',
  });
}

(function () {
  if (typeof createElasticMesh !== 'function') return;
  const brandMark = document.querySelector('.brand-mark');
  if (!brandMark) return;
  let cleanup = null;
  let themeObserver = null;

  function teardown() {
    if (themeObserver) { themeObserver.disconnect(); themeObserver = null; }
    if (cleanup) { cleanup(); cleanup = null; }
    brandMark.classList.remove('em-active');
  }

  function start(withIntro) {
    teardown();
    cleanup = initElasticMeshLogo(withIntro);
    themeObserver = new MutationObserver(() => {
      if (cleanup) { cleanup(); cleanup = null; }
      brandMark.classList.remove('em-active');
      cleanup = initElasticMeshLogo(false);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  }

  function setElasticMesh(enabled) {
    state.userSettings = state.userSettings || {};
    state.userSettings.elasticMesh = enabled;
    saveState();
    if (ui.elasticMeshToggle) ui.elasticMeshToggle.checked = enabled;
    if (ui.elasticMeshHint) {
      if (isMobileDevice()) {
        ui.elasticMeshHint.textContent = 'Interactive WebGL effect on the BBL logo — off by default on phones.';
        ui.elasticMeshHint.classList.remove('hidden');
      } else {
        ui.elasticMeshHint.classList.add('hidden');
      }
    }
    if (enabled) start(false);
    else teardown();
  }

  window._setElasticMesh = setElasticMesh;

  // Initial state driven by saved setting
  const savedEnabled = state.userSettings?.elasticMesh;
  if (savedEnabled) start(true);
  if (ui.elasticMeshToggle) {
    ui.elasticMeshToggle.checked = !!savedEnabled;
    ui.elasticMeshToggle.addEventListener('change', () => setElasticMesh(ui.elasticMeshToggle.checked));
  }
  if (ui.elasticMeshHint && isMobileDevice()) {
    ui.elasticMeshHint.textContent = 'Interactive WebGL effect on the BBL logo — off by default on phones.';
    ui.elasticMeshHint.classList.remove('hidden');
  }
})();
