function getRestDayForWeek(date) {
  const globalDefault = state.userSettings?.defaultRestDay ?? DEFAULT_REST_DAY;
  return state.weekRestDayOverrides[weekKey(date)] || globalDefault;
}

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
    if (mode === "none") {
      plan[day] = { focus: "Rest", exercises: [], workoutId: null };
      return;
    }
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
  let routine;
  if (override) {
    if (override === "Rest") routine = { focus: "Rest", exercises: [], workoutId: null };
    else {
      const workout = getWorkoutById(override) || getWorkoutByName(override);
      routine = workout ? routineFromWorkout(workout) : buildWeekAssignments(date)[dayNameFromDate(date)];
    }
  } else {
    routine = buildWeekAssignments(date)[dayNameFromDate(date)];
  }
  const extras = state.dailyExtraExercises?.[key];
  if (extras && extras.length) {
    routine = { ...routine, exercises: [...routine.exercises, ...deepCopy(extras)] };
  }
  return routine;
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
    const wuLog = state.setLogByDate?.[key]?.[exId + "_wu"];
    const wuDone = state.doneSetsByDate?.[key]?.[exId + "_wu"];
    if (wuLog && wuLog.length && wuDone) {
      wuLog.forEach((s, si) => {
        if (wuDone[si]) total += parseFirstNumber(s.weight) * parseFirstNumber(s.reps);
      });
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
