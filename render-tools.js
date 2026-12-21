const STANDARD_PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];

function calculatePlatesPerSide(targetKg, barKg) {
  const perSide = Math.round(((targetKg - barKg) / 2) * 1000) / 1000;
  if (perSide < 0) return null;
  const result = [];
  let remaining = perSide;
  for (const plate of STANDARD_PLATES) {
    while (remaining >= plate - 0.001) {
      result.push(plate);
      remaining = Math.round((remaining - plate) * 1000) / 1000;
    }
  }
  return { plates: result, leftover: Math.round(remaining * 1000) / 1000 };
}

function renderPlateCalculator() {
  if (!ui.plateResult) return;
  const target = parseFloat(ui.plateTargetInput?.value);
  const bar = parseFloat(ui.plateBarInput?.value);
  const barKg = (!bar || bar < 0) ? 20 : bar;

  if (!target || target <= 0) { ui.plateResult.innerHTML = ""; return; }

  if (target <= barKg) {
    ui.plateResult.innerHTML = `<p class="muted">Target must be more than the bar (${barKg} kg).</p>`;
    return;
  }

  const result = calculatePlatesPerSide(target, barKg);
  if (!result) { ui.plateResult.innerHTML = ""; return; }

  const { plates, leftover } = result;
  if (plates.length === 0) {
    ui.plateResult.innerHTML = `<p class="tool-result-main">Just the bar — ${barKg} kg.</p>`;
    return;
  }

  const groups = [];
  plates.forEach((p) => {
    if (groups.length && groups[groups.length - 1].kg === p) groups[groups.length - 1].count++;
    else groups.push({ kg: p, count: 1 });
  });
  const plateStr = groups.map((g) => g.count > 1 ? `${g.count}×${g.kg}` : `${g.kg}`).join(" + ");
  const leftoverNote = leftover > 0.01 ? `<p class="muted">Can't reach exactly ${target} kg — ${leftover} kg short with standard plates.</p>` : "";

  ui.plateResult.innerHTML = `
    <p class="tool-result-main">${plateStr} kg per side</p>
    <p class="muted">${barKg} kg bar + (${plates.join(" + ")}) × 2 = ${target - leftover * 2} kg</p>
    ${leftoverNote}`;
}

function renderOneRmEstimator() {
  if (!ui.oneRmResult) return;
  const weight = parseFloat(ui.oneRmWeightInput?.value);
  const reps = parseInt(ui.oneRmRepsInput?.value, 10);

  if (!weight || !reps || weight <= 0 || reps <= 0) { ui.oneRmResult.innerHTML = ""; return; }

  if (reps === 1) {
    ui.oneRmResult.innerHTML = `<p class="tool-result-main">1RM: ${weight} kg — that's already a single.</p>`;
    return;
  }

  const oneRm = Math.round(weight * (1 + reps / 30));
  const pcts = [100, 95, 90, 85, 80, 75, 70, 65, 60];
  const rows = pcts.map((pct) => {
    const kg = Math.round(oneRm * pct / 100 * 4) / 4;
    return `<tr><td>${pct}%</td><td><strong>${kg} kg</strong></td></tr>`;
  }).join("");

  ui.oneRmResult.innerHTML = `
    <p class="tool-result-main">Estimated 1RM: ${oneRm} kg</p>
    <table class="rm-table">${rows}</table>
    <p class="muted">Epley formula · ${weight} kg × ${reps} reps</p>`;
}

function renderProgressionExerciseSelect() {
  if (!ui.progressionExerciseSelect) return;
  const sessions = state.workoutSessions || [];
  const names = new Set();
  sessions.forEach((s) => s.exercises?.forEach((e) => { if (!isCardioExercise(e) && e.name) names.add(e.name); }));
  const current = ui.progressionExerciseSelect.value;
  ui.progressionExerciseSelect.innerHTML = '<option value="">Select an exercise…</option>';
  [...names].sort().forEach((name) => {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    ui.progressionExerciseSelect.appendChild(opt);
  });
  if (current && names.has(current)) ui.progressionExerciseSelect.value = current;
  renderProgressionChart();
}

function renderWeightProgressionChart(container, points) {
  if (!container) return;
  const validPoints = points.filter((p) => p.weight > 0);
  if (validPoints.length < 2) {
    container.innerHTML = '<p class="muted">Log this exercise in at least 2 completed workouts to see a trend.</p>';
    return;
  }
  const width = 360;
  const padX = 32;
  const padY = 24;
  const padBot = 20;
  const height = 160;
  const values = validPoints.map((p) => p.weight);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const yMin = Math.max(0, Math.floor((min - 10) / 5) * 5);
  const yMax = Math.ceil((max + 5) / 5) * 5;
  const range = Math.max(yMax - yMin, 1);
  const plotW = width - padX * 2;
  const plotH = height - padY - padBot;
  const coords = validPoints.map((p, i) => ({
    x: padX + (validPoints.length === 1 ? plotW / 2 : (i / (validPoints.length - 1)) * plotW),
    y: padY + plotH - ((p.weight - yMin) / range) * plotH,
    p
  }));
  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const dots = coords.map((c) =>
    `<circle class="prog-dot" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="5" fill="var(--gym-primary)" data-kg="${c.p.weight}" data-date="${c.p.dateKey}" data-info="${c.p.info}" style="cursor:pointer" />`
  ).join("");
  const dateLabel = (idx) => {
    const c = coords[idx];
    const anchor = idx === 0 ? "start" : idx === validPoints.length - 1 ? "end" : "middle";
    const label = validPoints[idx].dateKey ? validPoints[idx].dateKey.slice(5).replace("-", "/") : "";
    return `<text x="${c.x.toFixed(1)}" y="${height - 4}" text-anchor="${anchor}" font-size="8" fill="var(--gym-text-muted,#888)">${label}</text>`;
  };
  const dateLabels = [dateLabel(0)];
  if (validPoints.length > 2) dateLabels.push(dateLabel(Math.floor((validPoints.length - 1) / 2)));
  dateLabels.push(dateLabel(validPoints.length - 1));
  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <line x1="${padX}" y1="${padY + plotH}" x2="${width - padX}" y2="${padY + plotH}" stroke="var(--border)" stroke-width="1"/>
      <line x1="${padX}" y1="${padY}" x2="${padX}" y2="${padY + plotH}" stroke="var(--border)" stroke-width="1"/>
      <polyline points="${polyline}" fill="none" stroke="var(--gym-primary)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
      ${dots}
      <text x="${padX - 2}" y="${padY - 3}" text-anchor="end" fill="var(--gym-text-muted,#888)" font-size="9">${yMax} kg</text>
      <text x="${padX - 2}" y="${padY + plotH + 4}" text-anchor="end" fill="var(--gym-text-muted,#888)" font-size="9">${yMin} kg</text>
      ${dateLabels.join("")}
      <text id="progDotTooltip" x="${width / 2}" y="${padY - 6}" text-anchor="middle" font-size="10" fill="var(--gym-primary)" font-weight="600"></text>
    </svg>`;
  const tooltipEl = container.querySelector("#progDotTooltip");
  container.querySelectorAll(".prog-dot").forEach((dot) => {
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

function renderProgressionChart() {
  if (!ui.progressionChartContainer || !ui.progressionChart) return;
  const name = ui.progressionExerciseSelect?.value;
  if (!name) {
    ui.progressionChartContainer.classList.add("hidden");
    return;
  }
  const points = getExerciseHistoryPoints(name);
  ui.progressionChartContainer.classList.remove("hidden");
  renderWeightProgressionChart(ui.progressionChart, points);
  if (ui.progressionPoints) {
    ui.progressionPoints.innerHTML = "";
    [...points].reverse().slice(0, 6).forEach((p) => {
      const line = document.createElement("p");
      line.className = "exercise-history-point";
      line.textContent = `${formatSessionDate(p.dateKey)} — ${p.info}`;
      ui.progressionPoints.appendChild(line);
    });
  }
}

function renderToolsPage() {
  renderProgressionExerciseSelect();
  renderBodyWeightHistory();
}
