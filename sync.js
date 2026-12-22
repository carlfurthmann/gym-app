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
  supabaseClient.auth.onAuthStateChange((event, session) => {
    updateSyncUI(session);
    if (session && event === "SIGNED_IN") handlePostLoginSync();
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

function mergeByDateKey(localObj, cloudObj) {
  const merged = { ...(cloudObj || {}) };
  Object.keys(localObj || {}).forEach((key) => { merged[key] = localObj[key]; });
  return merged;
}

function mergeStatePayloads(localPayload, cloudPayload) {
  const local = migrateState(deepCopy(localPayload));
  const cloud = migrateState(deepCopy(cloudPayload));
  const progress = mergeProgressPayload(local, cloud);

  const newer = (a, b) => (a || "") >= (b || "");
  const libraryWinner = newer(local.libraryUpdatedAt, cloud.libraryUpdatedAt) ? local : cloud;
  const rotationWinner = newer(local.rotationUpdatedAt || local.libraryUpdatedAt, cloud.rotationUpdatedAt || cloud.libraryUpdatedAt) ? local : cloud;
  const profileWinner = newer(local.profileUpdatedAt, cloud.profileUpdatedAt) ? local : cloud;
  const settingsWinner = newer(local.settingsUpdatedAt, cloud.settingsUpdatedAt) ? local : cloud;
  const scheduleWinner = newer(local.scheduleUpdatedAt || local.libraryUpdatedAt, cloud.scheduleUpdatedAt || cloud.libraryUpdatedAt) ? local : cloud;

  const deletedWorkoutIds = Array.from(new Set([
    ...(local.deletedWorkoutIds || []),
    ...(cloud.deletedWorkoutIds || [])
  ]));

  return {
    ...local,
    deletedWorkoutIds,
    workoutLibrary: libraryWinner.workoutLibrary.filter((w) => !deletedWorkoutIds.includes(w.id)),
    libraryUpdatedAt: libraryWinner.libraryUpdatedAt,
    rotationWorkoutIds: rotationWinner.rotationWorkoutIds,
    rotationUpdatedAt: rotationWinner.rotationUpdatedAt,
    weeklyDayConfig: scheduleWinner.weeklyDayConfig,
    scheduleUpdatedAt: scheduleWinner.scheduleUpdatedAt,
    userProfile: profileWinner.userProfile,
    profileUpdatedAt: profileWinner.profileUpdatedAt,
    userSettings: settingsWinner.userSettings,
    settingsUpdatedAt: settingsWinner.settingsUpdatedAt,
    completedByDate: progress.completedByDate,
    doneByDate: progress.doneByDate,
    personalBests: progress.personalBests,
    workoutSessions: progress.workoutSessions,
    setLogByDate: mergeByDateKey(local.setLogByDate, cloud.setLogByDate),
    doneSetsByDate: mergeByDateKey(local.doneSetsByDate, cloud.doneSetsByDate),
    sessionNotes: mergeByDateKey(local.sessionNotes, cloud.sessionNotes),
    dailyExtraExercises: mergeByDateKey(local.dailyExtraExercises, cloud.dailyExtraExercises),
    dailyWorkoutOverrides: mergeByDateKey(local.dailyWorkoutOverrides, cloud.dailyWorkoutOverrides),
    weekRestDayOverrides: mergeByDateKey(local.weekRestDayOverrides, cloud.weekRestDayOverrides),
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

async function syncForgotPassword() {
  if (!supabaseClient) return;
  const email = ui.syncEmail.value.trim();
  if (!email) {
    setSyncStatus("Enter your email above, then tap Forgot password.");
    return;
  }
  const { error } = await supabaseClient.auth.resetPasswordForEmail(email);
  if (error) setSyncStatus(error.message);
  else setSyncStatus("Password reset email sent — check your inbox.");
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
