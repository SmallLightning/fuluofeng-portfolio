const pasteDialog = $("#personal-paste");
const pasteInput = $("#personal-paste-text");
const previewList = $("#personal-previews");
const pasteSave = $("#personal-paste-save");
const pasteFields = [
  ["title", "通知标题", "text", 100], ["action", "要做什么", "textarea", 360],
  ["audience", "适用对象", "text", 180], ["place", "地点", "text", 180],
  ["source", "来源或链接", "text", 300],
];
let pasteDraft;
let pasteTimer;

function draftValues(row) {
  const fields = {};
  for (const [name, input] of Object.entries(row.inputs)) fields[name] = input.value.trim();
  const schedule = Object.fromEntries(NOTICE_CLOCKS.map(([kind]) => [kind, row.clocks[kind].value.trim()]));
  const original = row.original;
  const clockEvidence = Object.fromEntries(NOTICE_CLOCKS
    .filter(([kind]) => schedule[kind] === original.schedule[kind] && original.clockEvidence[kind])
    .map(([kind]) => [kind, original.clockEvidence[kind]]));
  return {
    ...fields, ...deadlineFromTimeline(schedule.cutoff), schedule, clockEvidence,
    audienceReview: isMultipleAudience(fields.audience) || (original.audienceReview && fields.audience === original.audience),
    evidenceAction: fields.action === original.action ? original.evidenceAction : "",
    fromPaste: true,
  };
}

function updatePasteSummary(row) {
  const data = draftValues(row);
  row.caption.textContent = data.title || "未命名通知";
  const review = personalReviews(data);
  row.status.textContent = review.length ? "待核对 · " + review.join("；") : "";
  row.status.hidden = !review.length;
  const parts = [
    ...NOTICE_CLOCKS.map(([kind, label]) => [label, data.schedule[kind],
      {registration: "form", event: "calendar", cutoff: "clock", other: "caution"}[kind]]),
    ["地点", data.place, "pin"], ["适用对象", data.audience, "users"],
    ["要做什么", data.action, "list"], ["来源", data.source, "link"],
  ];
  row.summary.replaceChildren(...parts.filter(([, value]) => value).map(([label, value, glyph]) => {
    const line = node("p");
    line.append(iconLabel("strong", glyph, label), node("span", value));
    return line;
  }));
  row.evidence.replaceChildren();
  const proof = personalEvidence(data);
  if (proof) row.evidence.append(proof);
  pasteSave.disabled = !parts.some(([, value]) => value) && !data.title;
}

function labeledEditor(name, caption, type, length, value) {
  const field = node("label", caption, "field");
  const control = node(type === "textarea" ? "textarea" : "input");
  control.name = name;
  if (type === "textarea") control.rows = 2;
  else control.type = type;
  control.maxLength = length;
  control.value = value;
  field.append(control);
  return {field, control};
}

function previewDraft(original) {
  const row = {original, inputs: {}, clocks: {}};
  const card = node("article", null, "paste-preview");
  row.caption = node("h3", null, "paste-preview-header");
  row.status = node("p", null, "paste-preview-status");
  row.summary = node("div", null, "paste-preview-fields");
  row.evidence = node("div");

  const editing = node("details", null, "paste-preview-edit");
  editing.append(node("summary", "编辑识别结果"));
  for (const [name, caption, type, length] of pasteFields) {
    const {field, control} = labeledEditor(name, caption, type, length, original[name]);
    row.inputs[name] = control;
    editing.append(field);
  }
  for (const [kind, caption] of NOTICE_CLOCKS) {
    const {field, control} = labeledEditor(kind, caption, "textarea", 500, original.schedule[kind]);
    row.clocks[kind] = control;
    editing.append(field);
  }
  editing.addEventListener("input", () => {
    updatePasteSummary(row);
    $("#personal-paste-message").textContent = "";
  });
  card.append(row.caption, row.status, row.summary, row.evidence, editing);
  previewList.replaceChildren(card);
  updatePasteSummary(row);
  return row;
}

function preparePaste() {
  const raw = pasteInput.value.trim();
  const extracted = raw ? extractPersonalNotice(raw) : null;
  previewList.replaceChildren();
  pasteDraft = null;
  pasteSave.disabled = true;
  if (extracted && !extracted.multiple) pasteDraft = previewDraft(extracted);
  $("#personal-paste-status").textContent = !raw ? "一次只粘贴一条通知，粘贴后自动预览。" :
    extracted?.multiple ? "发现多个通知标题，请只保留一条通知。" :
    !extracted ? "未能识别这条通知，可改为手填。" : "已生成一条通知预览，请核对时间和地点。";
}

$("#personal-paste-open").onclick = () => {
  pasteDialog.showModal();
  pasteInput.focus();
};
$("#personal-paste-cancel").onclick = () => pasteDialog.close();
$("#personal-paste-manual").onclick = () => {
  pasteDialog.close();
  openPersonalEditor();
};
pasteInput.addEventListener("input", () => {
  clearTimeout(pasteTimer);
  pasteDraft = null;
  previewList.replaceChildren();
  pasteSave.disabled = true;
  $("#personal-paste-message").textContent = "";
  $("#personal-paste-status").textContent = "正在本机识别…";
  pasteTimer = setTimeout(preparePaste, 160);
});
pasteDialog.addEventListener("close", () => {
  clearTimeout(pasteTimer);
  pasteInput.value = "";
  $("#personal-paste-message").textContent = "";
  preparePaste();
});
pasteSave.onclick = () => {
  if (!pasteDraft || pasteSave.disabled) return;
  try {
    writeTodo({...draftValues(pasteDraft), id: crypto.randomUUID(), scheduleReference: clock.format(Date.now()),
      remind: false, completed: "", remindedFor: ""});
  } catch {
    $("#personal-paste-message").textContent = "保存失败，请检查本机存储空间后重试。";
    return;
  }
  pasteDialog.close();
  render();
  announce("通知已保存到个人待办。");
};

