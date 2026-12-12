const TODO_PREFIX = "wzu-pages-personal-todo:";
const personalDialog = $("#personal-editor");
const personalForm = $("#personal-form");
let editingTodoId = null;
let editingTodo = null;

function readTodo(id) {
  const value = localStorage.getItem(TODO_PREFIX + id);
  return value ? JSON.parse(value) : null;
}

function personalRecords() {
  try {
    const records = [];
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (!key?.startsWith(TODO_PREFIX)) continue;
      try {
        const record = readTodo(key.slice(TODO_PREFIX.length));
        if (record && typeof record.id === "string" && typeof record.title === "string") records.push(record);
      } catch {}
    }
    return records;
  } catch {
    return [];
  }
}

function writeTodo(record) {
  localStorage.setItem(TODO_PREFIX + record.id, JSON.stringify(record));
}

function validPersonalDate(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const parsed = new Date(day + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === day;
}

function personalReviews(record) {
  const reasons = [];
  if (record.audienceReview || isMultipleAudience(record.audience || "")) reasons.push("适用对象有多类，请核对");
  const timelinePresent = !!(record.schedule?.registration || record.schedule?.event);
  if (!validPersonalDate(record.date) && (record.dateReview || (!timelinePresent && !record.schedule?.other))) {
    reasons.push(record.dateReview ? "截止日期无法唯一确定" : "未注明明确截止时间");
  }
  if (record.schedule?.other) reasons.push("通知中有时间用途待核对");
  if (!record.action && !record.schedule) reasons.push("办理事项待核对");
  return reasons;
}

function personalEvidence(record) {
  const timeEvidence = NOTICE_CLOCKS.map(([kind, label]) => [label, record.clockEvidence?.[kind]]);
  const excerpts = [["办理事项", record.evidenceAction], ["截止时间", record.evidenceDate], ...timeEvidence].filter(([, text]) => text);
  if (!excerpts.length) return null;
  const entry = node("details", null, "task-evidence");
  entry.append(node("summary", "原文依据"));
  const list = node("ul");
  for (const [label, text] of excerpts) list.append(node("li", label + " · " + text));
  entry.append(list);
  return entry;
}

function personalTask(record, now = Date.now()) {
  const date = validPersonalDate(record.date) ? record.date : "";
  const time = date && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(record.time) ? record.time : "";
  const reasons = personalReviews(record);
  return {
    item: {id: record.id, personal: true, source_id: "personal", source: record.source, record,
           eventStart: record.schedule?.event ? activityStartFromTimeline(record.schedule.event, record.scheduleReference || clock.format(now)) : null},
    deadline: {
      kind: record.title || "未命名事项", next_step: record.action, date, time, has_time: !!time,
      boundary: time ? "inclusive" : record.boundary || "inclusive",
      instant: date ? date + "T" + (time || "00:00") + ":00+08:00" : "",
      state: reasons.length ? "review" : "ready", reasons,
    },
  };
}

function personalOpenTasks(now = Date.now()) {
  return personalRecords().filter(record => !record.completed).map(record => personalTask(record, now));
}

function editedSchedule() {
  if (!editingTodo?.schedule) return null;
  return Object.fromEntries(NOTICE_CLOCKS.map(([kind]) => [
    kind, personalForm.elements.namedItem("schedule-" + kind).value.trim(),
  ]));
}

function updateDateControls() {
  const day = personalForm.elements.namedItem("date");
  const time = personalForm.elements.namedItem("time");
  const reminder = personalForm.elements.namedItem("remind");
  const boundary = personalForm.elements.namedItem("boundary");
  const audience = personalForm.elements.namedItem("audience").value.trim();
  const audienceUnclear = isMultipleAudience(audience) || (editingTodo?.audienceReview && audience === (editingTodo.audience || ""));
  const schedule = editedSchedule();
  const enabled = validPersonalDate(schedule ? deadlineFromTimeline(schedule.cutoff).date : day.value);
  time.disabled = !!schedule || !enabled;
  boundary.disabled = !!schedule || !enabled || !!time.value;
  reminder.disabled = !enabled || audienceUnclear || !!schedule?.other || !personalForm.elements.namedItem("action").value.trim();
  if (!enabled) time.value = "";
  if (reminder.disabled) reminder.checked = false;
  $("#personal-message").textContent = !enabled
    ? (schedule ? "有明确截止时间时才可开启提醒。" : "日期留空时显示「待核对」。")
    : audienceUnclear || schedule?.other ? "对象或时间用途未明确时显示「待核对」。"
    : typeof Notification !== "undefined" && Notification.permission === "granted" ? "" : "可在订阅设置开启浏览器通知权限。";
}

function openPersonalEditor(record = null) {
  personalForm.reset();
  editingTodoId = record?.id || null;
  editingTodo = record;
  $("#personal-title").textContent = record ? "修改个人待办" : "手动添加待办";
  const extra = personalForm.querySelector(".personal-extra");
  extra.open = !!(record?.audience || record?.place || record?.source);
  for (const field of ["title", "action"]) personalForm.elements.namedItem(field).required = !record?.fromPaste;
  for (const field of ["title", "action", "date", "time", "audience", "place", "source"]) {
    personalForm.elements.namedItem(field).value = record?.[field] || "";
  }
  personalForm.elements.namedItem("boundary").value = record?.boundary || "inclusive";
  $("#personal-date-fields").hidden = !!record?.schedule;
  const scheduleEditor = personalForm.querySelector(".personal-schedule");
  scheduleEditor.hidden = !record?.schedule;
  scheduleEditor.open = !!record?.schedule;
  for (const [kind] of NOTICE_CLOCKS) {
    personalForm.elements.namedItem("schedule-" + kind).value = record?.schedule?.[kind] || "";
  }
  personalForm.elements.namedItem("remind").checked = !!record?.remind;
  updateDateControls();
  personalDialog.showModal();
  personalForm.elements.namedItem("title").focus();
}

function changePersonal(id, change, message) {
  try {
    const record = readTodo(id);
    if (!record) {
      announce("这条个人待办已不存在。");
    } else {
      change(record);
      announce(message);
    }
    render();
  } catch {
    announce("当前浏览器无法保存变更。");
  }
}

function renderPersonalTask(item, deadline, review, row, header, details) {
  const record = item.record;
  if (record.completed) header.append(node("span", "已完成", "tag personal-tag"));
  else if (!review && deadline.date && !isOpen(deadline, Date.now())) header.append(node("span", "已过期", "tag"));
  details.replaceChildren();
  for (const [kind, label] of NOTICE_CLOCKS) {
    if (record.schedule?.[kind]) details.append(node("dt", label), node("dd", record.schedule[kind]));
  }
  if (deadline.next_step) details.append(node("dt", "要做什么"), node("dd", deadline.next_step));
  if (record.audience) details.append(node("dt", "适用对象"), node("dd", record.audience));
  if (record.place) details.append(node("dt", "地点"), node("dd", record.place));
  if (item.source) {
    const source = node("dd");
    if (/^https?:\/\/[^\s]+$/.test(item.source)) source.append(sourceLink(item.source, item.source));
    else source.textContent = item.source;
    details.append(node("dt", "来源"), source);
  }
  if (review && deadline.date && !record.schedule?.cutoff) details.append(node("dt", "截止"), node("dd", dateText(deadline)));
  if (review) details.append(node("dt", "待核对"), node("dd", deadline.reasons.join("；")));
  const controls = node("div", null, "task-actions personal-ops");
  const edit = node("button", "修改", "button");
  edit.onclick = () => openPersonalEditor(record);
  const done = node("button", record.completed ? "标为未完成" : "完成", "button");
  done.onclick = () => changePersonal(record.id, latest => {
    writeTodo({...latest, completed: record.completed ? "" : new Date().toISOString()});
  }, record.completed ? "已恢复为未完成。" : "个人待办已完成。");
  const remove = node("button", "删除", "button");
  remove.onclick = () => {
    if (window.confirm("删除这条个人待办？")) {
      changePersonal(record.id, () => localStorage.removeItem(TODO_PREFIX + record.id), "个人待办已删除。");
    }
  };
  controls.append(edit, done, remove);
  row.dataset.personalId = record.id;
  row.append(iconLabel("p", "pen", "个人添加 · 仅本机", "task-class-meta"), header, details);
  const evidence = personalEvidence(record);
  if (evidence) row.append(evidence);
  row.append(controls);
}

function renderPersonalHistory() {
  const entries = personalRecords().filter(record => record.completed)
    .sort((first, second) => second.completed.localeCompare(first.completed));
  $("#personal-history").hidden = !entries.length;
  $("#personal-history-count").textContent = "已完成的个人待办 · " + entries.length + " 项";
  $("#personal-completed").replaceChildren(...entries.map(record => {
    const {item, deadline} = personalTask(record);
    return renderTask(item, deadline, deadline.state === "review");
  }));
}

function checkPersonalAlarms() {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  const now = Date.now();
  for (const {item, deadline} of personalOpenTasks()) {
    const record = item.record;
    const when = Date.parse(deadline.instant);
    if (!record.remind || deadline.state === "review" || !isOpen(deadline, now) || when - now > subscription.lead * 3_600_000) continue;
    if (record.remindedFor === deadline.instant) continue;
    try {
      const alert = new Notification(record.title, {body: "个人待办 · " + dateText(deadline)});
      alert.onclick = () => { window.focus(); alert.close(); };
      const latest = readTodo(record.id);
      if (latest && !latest.completed) writeTodo({...latest, remindedFor: deadline.instant});
    } catch {}
  }
}

$("#personal-add").onclick = () => openPersonalEditor();
$("#personal-cancel").onclick = () => personalDialog.close();
for (const field of ["date", "time", "action", "audience", ...NOTICE_CLOCKS.map(([kind]) => "schedule-" + kind)]) {
  personalForm.elements.namedItem(field).addEventListener("input", updateDateControls);
}
personalForm.onsubmit = event => {
  event.preventDefault();
  const values = new FormData(personalForm);
  const title = values.get("title").trim();
  const action = values.get("action").trim();
  const schedule = editedSchedule();
  const cutoff = schedule ? deadlineFromTimeline(schedule.cutoff) : null;
  const date = cutoff?.date ?? (values.get("date") || "");
  const time = cutoff?.time ?? (date ? values.get("time") || "" : "");
  const audience = values.get("audience").trim();
  const boundary = cutoff?.boundary ?? (time ? "inclusive" : values.get("boundary") || "inclusive");
  if ((!title && !action && !Object.values(schedule || {}).some(Boolean)) ||
      (!editingTodo?.fromPaste && (!title || !action)) || (date && !validPersonalDate(date))) {
    $("#personal-message").textContent = "请填写标题、办理事项，并检查截止日期。";
    return;
  }
  try {
    const original = editingTodoId ? readTodo(editingTodoId) : null;
    if (editingTodoId && !original) {
      $("#personal-message").textContent = "这条待办已被删除，可以重新添加。";
      return;
    }
    const sameDate = original?.date === date && original?.time === time && (original?.boundary || "inclusive") === boundary;
    const audienceReview = isMultipleAudience(audience) || (!!original?.audienceReview && audience === (original.audience || ""));
    const remind = !!date && !!action && !audienceReview && !schedule?.other && values.has("remind");
    const clockEvidence = Object.fromEntries(NOTICE_CLOCKS
      .filter(([kind]) => schedule?.[kind] === original?.schedule?.[kind] && original?.clockEvidence?.[kind])
      .map(([kind]) => [kind, original.clockEvidence[kind]]));
    writeTodo({
      id: editingTodoId || crypto.randomUUID(), title, action, date, time, boundary, audience,
      source: values.get("source").trim(), place: values.get("place").trim(),
      audienceReview, dateReview: cutoff?.dateReview ?? (!!original?.dateReview && !date), fromPaste: !!original?.fromPaste,
      ...(schedule ? {schedule, clockEvidence,
        scheduleReference: schedule.event === original?.schedule?.event ? original.scheduleReference || clock.format(Date.now()) : clock.format(Date.now())} : {}),
      evidenceAction: action === original?.action ? original.evidenceAction || "" : "",
      evidenceDate: sameDate ? original.evidenceDate || "" : "",
      remind, completed: original?.completed || "",
      remindedFor: remind && original?.remind && sameDate ? original.remindedFor : "",
    });
  } catch {
    $("#personal-message").textContent = "当前浏览器无法保存，请检查本机存储权限或空间。";
    return;
  }
  personalDialog.close();
  render();
  checkPersonalAlarms();
  announce("个人待办已保存到本机。");
};

window.addEventListener("storage", event => {
  if (event.key === null || event.key.startsWith(TODO_PREFIX)) render();
});
renderToday([], Date.now());

