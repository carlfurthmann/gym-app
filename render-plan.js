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
  if (cfg.mode === "none") return "none";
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
  if (mode === "none") return "Off — not scheduled";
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
    const noneOpt = document.createElement("option");
    noneOpt.value = "none";
    noneOpt.textContent = "None (off)";
    select.appendChild(noneOpt);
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
      else if (val === "none") state.weeklyDayConfig[day] = { mode: "none" };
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
  const noneRestOpt = document.createElement("option");
  noneRestOpt.value = "none";
  noneRestOpt.textContent = "None (no rest day)";
  ui.restDaySelect.appendChild(noneRestOpt);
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
  const savedId = localStorage.getItem("gym_last_edited_workout");
  const todayId = getRoutineForDate(new Date()).workoutId;
  const preferredId = (savedId && getWorkoutById(savedId) ? savedId : null)
    || (todayId && getWorkoutById(todayId) ? todayId : null)
    || state.workoutLibrary[0]?.id;
  if (preferredId) ui.editWorkoutSelect.value = preferredId;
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
  const nameEl = document.createElement("input");
  nameEl.type = "text";
  nameEl.className = "exercise-name-input";
  nameEl.value = exercise.name;
  nameEl.placeholder = "Exercise name";
  bindEditorInput(nameEl, workoutId, index, "name");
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
  workLabel.textContent = isCardio() ? "Cardio session" : "Sets";
  node.appendChild(workLabel);

  if (isCardio()) {
    const workGrid = document.createElement("div");
    workGrid.className = "editor-row-2 editor-row-cardio";
    const weightLab = document.createElement("label");
    weightLab.textContent = "Difficulty / level";
    const weightInput = document.createElement("input");
    weightInput.type = "text";
    weightInput.value = exercise.weight;
    weightInput.placeholder = "e.g. 8 or medium";
    bindEditorInput(weightInput, workoutId, index, "weight");
    weightLab.appendChild(weightInput);
    const repsLab = document.createElement("label");
    repsLab.textContent = "Time (minutes)";
    const repsInput = document.createElement("input");
    repsInput.type = "text";
    repsInput.inputMode = "numeric";
    repsInput.value = exercise.reps;
    bindEditorInput(repsInput, workoutId, index, "reps");
    repsLab.appendChild(repsInput);
    workGrid.appendChild(weightLab);
    workGrid.appendChild(repsLab);
    node.appendChild(workGrid);
  } else {
    if (!exercise.setTargets || !exercise.setTargets.length) {
      const n = Math.max(1, parseFirstNumber(exercise.sets || "1") || 1);
      exercise.setTargets = Array.from({ length: n }, () => ({ weight: exercise.weight || "", reps: exercise.reps || "" }));
    }

    function syncFromTargets() {
      exercise.sets = String(exercise.setTargets.length);
      const maxW = Math.max(0, ...exercise.setTargets.map((t) => parseFirstNumber(t.weight) || 0));
      if (maxW > 0) exercise.weight = String(maxW);
      exercise.reps = exercise.setTargets[0]?.reps || exercise.reps;
      saveState();
    }

    const setTargetsList = document.createElement("div");
    setTargetsList.className = "set-targets-list";
    node.appendChild(setTargetsList);

    function rebuildTargetRows() {
      setTargetsList.innerHTML = "";
      exercise.setTargets.forEach((target, si) => {
        const row = document.createElement("div");
        row.className = "set-target-row";
        const numEl = document.createElement("span");
        numEl.className = "set-num";
        numEl.textContent = `Set ${si + 1}`;
        const wInput = document.createElement("input");
        wInput.type = "text";
        wInput.inputMode = "decimal";
        wInput.placeholder = "kg";
        wInput.value = target.weight || "";
        wInput.addEventListener("click", (e) => e.stopPropagation());
        const applyW = () => { target.weight = wInput.value.trim(); syncFromTargets(); };
        wInput.addEventListener("change", applyW);
        wInput.addEventListener("blur", applyW);
        const rInput = document.createElement("input");
        rInput.type = "text";
        rInput.placeholder = "reps";
        rInput.value = target.reps || "";
        rInput.addEventListener("click", (e) => e.stopPropagation());
        const applyR = () => { target.reps = rInput.value.trim(); syncFromTargets(); };
        rInput.addEventListener("change", applyR);
        rInput.addEventListener("blur", applyR);
        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn ghost";
        removeBtn.textContent = "×";
        removeBtn.disabled = exercise.setTargets.length <= 1;
        removeBtn.addEventListener("click", (e) => { e.stopPropagation(); exercise.setTargets.splice(si, 1); syncFromTargets(); rebuildTargetRows(); });
        row.appendChild(numEl);
        row.appendChild(wInput);
        row.appendChild(rInput);
        row.appendChild(removeBtn);
        setTargetsList.appendChild(row);
      });
    }
    rebuildTargetRows();

    const addSetBtn = document.createElement("button");
    addSetBtn.type = "button";
    addSetBtn.className = "btn ghost";
    addSetBtn.style.marginTop = "6px";
    addSetBtn.textContent = "+ Add set";
    addSetBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const last = exercise.setTargets[exercise.setTargets.length - 1] || { weight: "", reps: "" };
      exercise.setTargets.push({ weight: last.weight, reps: last.reps });
      syncFromTargets();
      rebuildTargetRows();
    });
    node.appendChild(addSetBtn);
  }

  const noteLab = document.createElement("label");
  noteLab.textContent = "Note";
  const noteInput = document.createElement("input");
  noteInput.type = "text";
  noteInput.value = exercise.note || "";
  bindEditorInput(noteInput, workoutId, index, "note");
  noteLab.appendChild(noteInput);
  node.appendChild(noteLab);

  if (!isCardio()) {
    const progLab = document.createElement("label");
    progLab.textContent = "Add per session (kg)";
    const progInput = document.createElement("input");
    progInput.type = "text";
    progInput.inputMode = "decimal";
    progInput.placeholder = "e.g. 2.5 — blank = off";
    progInput.value = exercise.progressionIncrement || "";
    bindEditorInput(progInput, workoutId, index, "progressionIncrement");
    progLab.appendChild(progInput);
    node.appendChild(progLab);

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
