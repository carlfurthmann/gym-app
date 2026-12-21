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
  if (exercise.progressionIncrement === undefined) exercise.progressionIncrement = "";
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
    const parts = exercise.setLog.map((s) => {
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
