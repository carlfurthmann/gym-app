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
