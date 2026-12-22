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

  const prevNote = previous ? (state.sessionNotes?.[previous.dateKey] || "") : "";
  if (ui.prevSessionNote) {
    if (prevNote) {
      ui.prevSessionNote.classList.remove("hidden");
      ui.prevSessionNoteText.textContent = prevNote;
      if (ui.prevSessionNote.querySelector(".prev-session-note-label")) {
        ui.prevSessionNote.querySelector(".prev-session-note-label").textContent =
          previous ? `Last time — ${formatSessionDate(previous.dateKey)}` : "Last time";
      }
    } else {
      ui.prevSessionNote.classList.add("hidden");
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
  const padX = 32;
  const padY = 24;
  const padBot = 20;
  const height = 150;
  const values = history.map((e) => e.kg);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const yMin = Math.max(0, Math.floor((min - 20) / 5) * 5);
  const yMax = Math.ceil((max + 5) / 5) * 5;
  const range = yMax - yMin;
  const plotW = width - padX * 2;
  const plotH = height - padY - padBot;
  const coords = history.map((e, i) => ({
    x: padX + (history.length === 1 ? plotW / 2 : (i / (history.length - 1)) * plotW),
    y: padY + plotH - ((e.kg - yMin) / range) * plotH,
    e
  }));
  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const dots = coords.map((c, i) =>
    `<circle class="bw-dot" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="5" fill="var(--gym-primary)" data-kg="${c.e.kg}" data-date="${c.e.date || ""}" style="cursor:pointer" />`
  ).join("");
  const dateLabel = (idx) => {
    const c = coords[idx];
    const anchor = idx === 0 ? "start" : idx === history.length - 1 ? "end" : "middle";
    const label = history[idx].date ? history[idx].date.slice(5).replace("-", "/") : "";
    return `<text x="${c.x.toFixed(1)}" y="${height - 4}" text-anchor="${anchor}" font-size="8" fill="var(--gym-text-muted, #888)">${label}</text>`;
  };
  const dateLabels = [dateLabel(0)];
  if (history.length > 2) dateLabels.push(dateLabel(Math.floor((history.length - 1) / 2)));
  dateLabels.push(dateLabel(history.length - 1));
  ui.bwChart.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <line x1="${padX}" y1="${padY + plotH}" x2="${width - padX}" y2="${padY + plotH}" stroke="var(--border)" stroke-width="1" />
      <line x1="${padX}" y1="${padY}" x2="${padX}" y2="${padY + plotH}" stroke="var(--border)" stroke-width="1" />
      <polyline points="${polyline}" fill="none" stroke="var(--gym-primary)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
      ${dots}
      <text x="${padX - 2}" y="${padY - 3}" text-anchor="end" fill="var(--gym-text-muted, #888)" font-size="9">${yMax} kg</text>
      <text x="${padX - 2}" y="${padY + plotH + 4}" text-anchor="end" fill="var(--gym-text-muted, #888)" font-size="9">${yMin} kg</text>
      ${dateLabels.join("")}
      <text id="bwDotTooltip" x="${width / 2}" y="${padY - 6}" text-anchor="middle" font-size="10" fill="var(--gym-primary)" font-weight="600"></text>
    </svg>`;
  const tooltipEl = ui.bwChart.querySelector("#bwDotTooltip");
  ui.bwChart.querySelectorAll(".bw-dot").forEach((dot) => {
    const show = () => {
      if (!tooltipEl) return;
      const date = dot.dataset.date ? dot.dataset.date.slice(5).replace("-", "/") : "";
      tooltipEl.textContent = `${dot.dataset.kg} kg${date ? " · " + date : ""}`;
    };
    const hide = () => { if (tooltipEl) tooltipEl.textContent = ""; };
    dot.addEventListener("mouseenter", show);
    dot.addEventListener("mouseleave", hide);
    dot.addEventListener("click", (e) => { e.stopPropagation(); show(); });
  });
}

function renderVolumeTrendChart() {
  if (!ui.volumeTrendChart) return;
  const NUM = 8;
  const weeks = computeVolumeHistory(NUM);
  const max = Math.max(...weeks.map((w) => w.kg), 1);
  const W = 300, BAR_H = 56, TOP = 26, BOT = 16, PAD = 3;
  const barW = Math.floor((W - PAD * (NUM - 1)) / NUM);
  const totalH = TOP + BAR_H + BOT;

  const parts = weeks.map((w, i) => {
    const hasData = w.kg > 0 || w.sessions > 0;
    const barH = w.kg > 0 ? Math.max(4, Math.round((w.kg / max) * BAR_H)) : 4;
    const x = i * (barW + PAD);
    const barY = TOP + BAR_H - barH;
    const cx = x + barW / 2;
    const isCurrent = i === NUM - 1;
    const opacity = isCurrent ? "1" : (hasData ? "0.5" : "0.13");
    const dateLabel = w.weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const kgLabel = w.kg >= 1000 ? `${(w.kg / 1000).toFixed(1)}k` : w.kg > 0 ? String(w.kg) : "";
    const sessionLabel = w.sessions > 0 ? `${w.sessions}×` : "";
    const tooltipSummary = hasData
      ? `${isCurrent ? "This week" : dateLabel}: ${w.kg.toLocaleString()} kg · ${w.sessions} session${w.sessions !== 1 ? "s" : ""}`
      : `${isCurrent ? "This week" : dateLabel}: no workouts`;
    return [
      `<rect class="trend-bar" x="${x}" y="${barY}" width="${barW}" height="${barH}" rx="2" fill="var(--gym-primary)" opacity="${opacity}" data-tip="${tooltipSummary}" style="cursor:pointer"></rect>`,
      kgLabel ? `<text x="${cx}" y="${barY - 2}" text-anchor="middle" font-size="8" fill="var(--gym-text)" opacity="${isCurrent ? "0.9" : "0.55"}">${kgLabel}</text>` : "",
      sessionLabel ? `<text x="${cx}" y="${TOP + BAR_H + 12}" text-anchor="middle" font-size="8" fill="var(--gym-text)" opacity="${isCurrent ? "0.75" : "0.4"}">${sessionLabel}</text>` : "",
    ].join("");
  }).join("");

  ui.volumeTrendChart.innerHTML = `
    <svg viewBox="0 0 ${W} ${totalH}" xmlns="http://www.w3.org/2000/svg" aria-label="Volume last 8 weeks">
      ${parts}
      <text id="trendTooltip" x="${W / 2}" y="11" text-anchor="middle" font-size="7.5" fill="var(--gym-primary)" font-weight="600"></text>
    </svg>`;

  const tipEl = ui.volumeTrendChart.querySelector("#trendTooltip");
  ui.volumeTrendChart.querySelectorAll(".trend-bar").forEach((bar) => {
    const show = () => { if (tipEl) tipEl.textContent = bar.dataset.tip; };
    const hide = () => { if (tipEl) tipEl.textContent = ""; };
    bar.addEventListener("mouseenter", show);
    bar.addEventListener("mouseleave", hide);
    bar.addEventListener("click", (e) => { e.stopPropagation(); show(); });
  });
}

function quickAddExerciseToday(payload) {
  const key = dateKey();
  if (!state.dailyExtraExercises) state.dailyExtraExercises = {};
  if (!state.dailyExtraExercises[key]) state.dailyExtraExercises[key] = [];
  normalizeExercise(payload);
  state.dailyExtraExercises[key].push(payload);
  saveState();
  renderAll();
}

function removeExtraExerciseToday(extraIndex) {
  const key = dateKey();
  const extras = state.dailyExtraExercises?.[key];
  if (!extras) return;
  extras.splice(extraIndex, 1);
  if (!extras.length) delete state.dailyExtraExercises[key];
  saveState();
  renderAll();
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
  const firstName = (state.userProfile?.displayName || "").trim().split(" ")[0];
  if (ui.homeEyebrow) ui.homeEyebrow.textContent = firstName ? `Hey ${firstName}` : "Today";
  const bw = state.userProfile?.bodyWeightKg;
  if (ui.bodyWeightTile) ui.bodyWeightTile.classList.toggle("hidden", !bw);
  if (ui.bodyWeightCounter) ui.bodyWeightCounter.textContent = bw ? `${bw} kg` : "";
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
  renderVolumeTrendChart();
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
  const extraExercises = state.dailyExtraExercises?.[todayKey] || [];
  const mainExerciseCount = todayRoutine.exercises.length - extraExercises.length;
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
    if (index >= mainExerciseCount) {
      const extraIndex = index - mainExerciseCount;
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn ghost exercise-remove-btn";
      removeBtn.title = "Remove this exercise";
      removeBtn.textContent = "×";
      removeBtn.addEventListener("click", (e) => { e.stopPropagation(); removeExtraExerciseToday(extraIndex); });
      node.querySelector(".exercise-header").appendChild(removeBtn);
    }
    bindCollapsibleExercise(node);
    ui.exerciseList.appendChild(node);
  });

  if (showPrsOnly && !ui.exerciseList.children.length) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "No PRs for today's planned weights. Check You → Records or lower weights in Plan.";
    ui.exerciseList.appendChild(p);
  }
  renderSessionNote();
}

function buildSetRows(node, routine, exerciseIndex, exercise, todayKey, dayName) {
  const exId = `${dayName}-${exerciseIndex}`;
  const wuId = `${exId}_wu`;
  const setsList = node.querySelector(".weights-sets-list");
  const setsFooter = node.querySelector(".weights-sets-footer");
  if (!setsList) return;

  state.setLogByDate = state.setLogByDate || {};
  state.setLogByDate[todayKey] = state.setLogByDate[todayKey] || {};
  state.doneSetsByDate = state.doneSetsByDate || {};
  state.doneSetsByDate[todayKey] = state.doneSetsByDate[todayKey] || {};

  // Warmup setup
  const wuSets = Math.max(0, parseFirstNumber(exercise.warmupSets || "0") || 0);
  const hasWarmup = wuSets > 0 && (exercise.warmupWeight || exercise.warmupReps);
  if (hasWarmup) {
    const wuLog = state.setLogByDate[todayKey][wuId];
    if (!wuLog || wuLog.length < wuSets) {
      const base = wuLog || [];
      while (base.length < wuSets) base.push({ weight: exercise.warmupWeight || "", reps: exercise.warmupReps || "" });
      state.setLogByDate[todayKey][wuId] = base;
    }
    if (!state.doneSetsByDate[todayKey][wuId]) {
      state.doneSetsByDate[todayKey][wuId] = state.setLogByDate[todayKey][wuId].map(() => false);
    }
  }

  // Working sets setup
  const targetSets = exercise.setTargets?.length || Math.max(1, parseFirstNumber(exercise.sets || "1") || 1);
  const existing = state.setLogByDate[todayKey][exId];
  if (!existing || existing.length < targetSets) {
    const base = existing || [];
    while (base.length < targetSets) {
      const si = base.length;
      const tgt = exercise.setTargets?.[si];
      base.push({ weight: tgt?.weight || exercise.weight || "", reps: tgt?.reps || exercise.reps || "" });
    }
    state.setLogByDate[todayKey][exId] = base;
  }
  if (!state.doneSetsByDate[todayKey][exId]) {
    state.doneSetsByDate[todayKey][exId] = state.setLogByDate[todayKey][exId].map(() => false);
  }

  function makeSetRow(label, logKey, si, isWarmup) {
    const logArr = state.setLogByDate[todayKey][logKey];
    const doneArr = state.doneSetsByDate[todayKey][logKey];
    const setData = logArr[si];
    const row = document.createElement("div");
    row.className = `set-row${isWarmup ? " warmup-row" : ""}${doneArr[si] ? " set-done" : ""}`;
    const numEl = document.createElement("span");
    numEl.className = "set-num";
    numEl.textContent = label;
    const wInput = document.createElement("input");
    wInput.type = "text";
    wInput.inputMode = "decimal";
    wInput.placeholder = "kg";
    wInput.value = setData.weight || "";
    wInput.addEventListener("click", (e) => e.stopPropagation());
    const applyW = () => { logArr[si].weight = wInput.value.trim(); saveState(); if (!isWarmup) refreshWorkoutExerciseRow(node, buildExerciseFromLog(exercise, state.setLogByDate[todayKey][exId])); };
    wInput.addEventListener("change", applyW);
    wInput.addEventListener("blur", applyW);
    const rInput = document.createElement("input");
    rInput.type = "text";
    rInput.placeholder = "reps";
    rInput.value = setData.reps || "";
    rInput.addEventListener("click", (e) => e.stopPropagation());
    const applyR = () => { logArr[si].reps = rInput.value.trim(); saveState(); if (!isWarmup) refreshWorkoutExerciseRow(node, buildExerciseFromLog(exercise, state.setLogByDate[todayKey][exId])); };
    rInput.addEventListener("change", applyR);
    rInput.addEventListener("blur", applyR);
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.className = "set-done-cb";
    cb.checked = Boolean(doneArr[si]);
    cb.addEventListener("click", (e) => e.stopPropagation());
    cb.addEventListener("change", () => {
      doneArr[si] = cb.checked;
      row.classList.toggle("set-done", cb.checked);
      if (!isWarmup) {
        const workDone = state.doneSetsByDate[todayKey][exId];
        const allDone = workDone.every(Boolean);
        const anyDone = workDone.some(Boolean);
        const headerCb = node.querySelector(".done-toggle");
        if (headerCb) {
          headerCb.checked = allDone;
          if (allDone) node.classList.add("completed");
          else node.classList.remove("completed");
        }
        const current = new Set(state.doneByDate[todayKey] || []);
        if (anyDone) current.add(exId); else current.delete(exId);
        state.doneByDate[todayKey] = [...current];
      }
      saveState();
      renderCalendarAndStats();
      renderRecordsPage();
      updateOfflineIndicator();
    });
    row.appendChild(numEl);
    row.appendChild(wInput);
    row.appendChild(rInput);
    row.appendChild(cb);
    return row;
  }

  function sectionLabel(text) {
    const el = document.createElement("p");
    el.className = "sets-section-label";
    el.textContent = text;
    return el;
  }

  function rebuildRows() {
    setsList.innerHTML = "";
    if (hasWarmup) {
      setsList.appendChild(sectionLabel("Warm-up"));
      state.setLogByDate[todayKey][wuId].forEach((_, si) => setsList.appendChild(makeSetRow(`W${si + 1}`, wuId, si, true)));
      setsList.appendChild(sectionLabel("Working sets"));
    }
    state.setLogByDate[todayKey][exId].forEach((_, si) => setsList.appendChild(makeSetRow(`Set ${si + 1}`, exId, si, false)));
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
