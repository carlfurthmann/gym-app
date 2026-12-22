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
  applyAutoProgression(date, routine);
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
  if (state.doneSetsByDate) delete state.doneSetsByDate[key];
  if (state.workoutSessions) state.workoutSessions = state.workoutSessions.filter((s) => s.dateKey !== key);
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
  if (state.doneSetsByDate) delete state.doneSetsByDate[key];
  if (state.workoutSessions) state.workoutSessions = state.workoutSessions.filter((s) => s.dateKey !== key);
  saveState();
  renderAll();
}

function handleRestDayChange() {
  const newRest = ui.restDaySelect.value;
  state.userSettings = state.userSettings || {};
  state.userSettings.defaultRestDay = newRest === DEFAULT_REST_DAY ? undefined : newRest;
  if (state.userSettings.defaultRestDay === undefined) delete state.userSettings.defaultRestDay;
  // Clear any per-week override so the new global default takes effect immediately
  const wk = weekKey(new Date());
  delete state.weekRestDayOverrides[wk];
  // If the old default rest day was pinned as Rest in the weekly schedule, unpin it
  if (newRest !== DEFAULT_REST_DAY && state.weeklyDayConfig[DEFAULT_REST_DAY]?.mode === SCHEDULE_REST) {
    delete state.weeklyDayConfig[DEFAULT_REST_DAY];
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
  if (ui.editWorkoutSelect.value) localStorage.setItem("gym_last_edited_workout", ui.editWorkoutSelect.value);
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
  const dateKey = ui.specificDateInput.value;
  const prev = state.dailyWorkoutOverrides[dateKey];
  state.dailyWorkoutOverrides[dateKey] = ui.specificWorkoutSelect.value;
  if (prev !== ui.specificWorkoutSelect.value) {
    if (state.setLogByDate) delete state.setLogByDate[dateKey];
    if (state.doneSetsByDate) delete state.doneSetsByDate[dateKey];
    state.doneByDate[dateKey] = [];
    delete state.completedByDate[dateKey];
  }
  saveState();
  renderAll();
}

function clearSpecificDayWorkout() {
  if (!ui.specificDateInput.value) return;
  delete state.dailyWorkoutOverrides[ui.specificDateInput.value];
  saveState();
  renderAll();
}

function backfillPastSessions() {
  const existing = new Set((state.workoutSessions || []).map((s) => s.dateKey));
  const datesNeeded = Object.keys(state.completedByDate || {}).filter((key) => !existing.has(key));
  let filled = 0;
  datesNeeded.forEach((key) => {
    const date = parseDateInputValue(key);
    if (!date) return;
    const routine = getRoutineForDate(date);
    if (!routine.exercises.length || !routine.workoutId) return;
    recordWorkoutSession(date, routine);
    filled++;
  });
  if (filled > 0) saveState();
  const statusEl = document.getElementById("backfillStatus");
  if (statusEl) {
    statusEl.textContent = filled > 0
      ? `Added sessions for ${filled} past workout${filled === 1 ? "" : "s"} using current plan weights.`
      : "Nothing to backfill — all completed days already have session data.";
    statusEl.classList.remove("hidden");
  }
  if (filled > 0) renderToolsPage();
}
