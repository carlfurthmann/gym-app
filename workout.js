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

function applyAutoProgression(date, routine) {
  if (!state.userSettings?.autoProgressionEnabled) return;
  if (!routine.workoutId) return;
  const workout = getWorkoutById(routine.workoutId);
  if (!workout) return;
  const key = formatDateKey(date);
  const dayName = dayNameFromDate(date);
  workout.exercises.forEach((exercise, idx) => {
    if (isCardioExercise(exercise)) return;
    const inc = parseFirstNumber(exercise.progressionIncrement);
    if (inc <= 0) return; // No increment set → never touch this exercise
    const current = parseFirstNumber(exercise.weight);
    if (current <= 0) return;
    const exId = `${dayName}-${idx}`;
    const targetSets = Math.max(1, parseFirstNumber(exercise.sets || "1") || 1);
    const doneSets = state.doneSetsByDate?.[key]?.[exId];
    // If no set-by-set data exists the user is using the checkbox only → treat as success
    const doneCount = doneSets ? doneSets.filter(Boolean).length : targetSets;
    if (doneCount >= targetSets) {
      exercise.weight = String(Math.round((current + inc) * 4) / 4);
      exercise.setTargets?.forEach((t) => {
        const w = parseFirstNumber(t.weight);
        if (w > 0) t.weight = String(Math.round((w + inc) * 4) / 4);
      });
    } else {
      exercise.weight = String(Math.max(0, Math.round((current - inc) * 4) / 4));
      exercise.setTargets?.forEach((t) => {
        const w = parseFirstNumber(t.weight);
        if (w > 0) t.weight = String(Math.max(0, Math.round((w - inc) * 4) / 4));
      });
    }
  });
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
    if (past.setLog && past.setLog.length) {
      cur.setTargets = past.setLog.map((s) => ({ weight: s.weight, reps: s.reps }));
      cur.sets = String(past.setLog.length);
    }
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

function computeVolumeHistory(numWeeks) {
  const base = startOfWeek(new Date());
  const weeks = [];
  for (let i = numWeeks - 1; i >= 0; i--) {
    const weekStart = new Date(base);
    weekStart.setDate(base.getDate() - i * 7);
    const kg = computeWeekVolumeKg(weekStart);
    const sessions = getWeekDates(weekStart).filter((date) => {
      const key = formatDateKey(date);
      return state.completedByDate[key] || (state.doneByDate[key] || []).length > 0;
    }).length;
    weeks.push({ weekStart, kg, sessions });
  }
  return weeks;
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

function getExerciseHistoryPoints(exerciseName, mode = "volume") {
  const points = [];
  (state.workoutSessions || []).forEach((session) => {
    session.exercises.forEach((ex) => {
      if (ex.name !== exerciseName || isCardioExercise(ex)) return;
      if (mode === "weight") {
        let maxW = parseFirstNumber(ex.weight) || 0;
        if (ex.setLog && ex.setLog.length) {
          ex.setLog.forEach((s) => { const w = parseFirstNumber(s.weight); if (w > maxW) maxW = w; });
        }
        if (maxW <= 0) return;
        points.push({ dateKey: session.dateKey, volume: maxW, weight: maxW, info: `${maxW} kg` });
      } else {
        const volume = exerciseVolume(ex);
        const weight = parseFirstNumber(ex.weight);
        if (volume <= 0 && weight <= 0) return;
        points.push({ dateKey: session.dateKey, volume, weight, info: formatExerciseInfo(ex) });
      }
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
  const min = Math.max(0, Math.min(...values) - 30);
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
      <text x="${padX}" y="${height - padY + 14}" fill="var(--muted)" font-size="10">${Math.round(min)} kg</text>
    </svg>
  `;
}

function showExerciseHistory(exerciseName, mode = "volume") {
  if (!exerciseName || !ui.exerciseHistoryPanel) return;
  selectedExerciseHistoryName = exerciseName;
  const points = getExerciseHistoryPoints(exerciseName, mode);
  ui.exerciseHistoryPanel.classList.remove("hidden");
  if (ui.exerciseHistoryTitle) ui.exerciseHistoryTitle.textContent = exerciseName;
  if (ui.exerciseHistorySubtitle) {
    const modeLabel = mode === "weight" ? "heaviest set over time" : "volume (kg) over time";
    ui.exerciseHistorySubtitle.textContent = points.length
      ? `${points.length} logged session${points.length === 1 ? "" : "s"} — ${modeLabel}`
      : "No completed session data for this exercise yet.";
  }
  renderExerciseHistoryChart(ui.exerciseHistoryChart, points);
  if (ui.exerciseHistoryPoints) {
    ui.exerciseHistoryPoints.innerHTML = "";
    [...points].reverse().slice(0, 8).forEach((p) => {
      const line = document.createElement("p");
      line.className = "exercise-history-point";
      line.textContent = mode === "weight"
        ? `${formatSessionDate(p.dateKey)} — ${p.info}`
        : `${formatSessionDate(p.dateKey)} — ${p.info} (${p.volume.toLocaleString()} kg volume)`;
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

function bindExerciseHistoryRow(row, exerciseName, { skip = false, mode = "volume" } = {}) {
  if (!exerciseName || skip) return;
  row.classList.add("record-row-clickable");
  row.dataset.exerciseName = exerciseName;
  row.tabIndex = 0;
  row.setAttribute("role", "button");
  row.setAttribute("aria-label", `View history for ${exerciseName}`);
  const open = () => showExerciseHistory(exerciseName, mode);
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
  state.deletedWorkoutIds = state.deletedWorkoutIds || [];
  if (!state.deletedWorkoutIds.includes(workoutId)) state.deletedWorkoutIds.push(workoutId);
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
