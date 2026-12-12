const $ = (selector) => document.querySelector(selector);
const TIME_ZONE = "Asia/Shanghai";
const DAY = 86_400_000;
const categories = ["竞赛", "讲座与活动", "报名与申报"];
const defaults = {categories, college: "", grade: "", keyword: "", lead: 72, saved: [], confirmed: [], notified: {}};
const clock = new Intl.DateTimeFormat("sv-SE", {timeZone: TIME_ZONE});
let subscription = {...defaults};
try {
  subscription = {...defaults, ...JSON.parse(localStorage.getItem("wzu-pages-notice-preferences"))};
} catch {}
let snapshot = {items: [], sources: [], colleges: [], updated: null};
let tab = "home";
let workspaceView = "today";
let alarmQueue = [];
let toastTimer;
let pendingLocalReviewCount = 0;

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text != null) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function icon(name) {
  const symbol = node("span", null, "ico ico-" + name);
  symbol.setAttribute("aria-hidden", "true");
  return symbol;
}

function iconLabel(tag, name, label, className) {
  const element = node(tag, null, "with-icon" + (className ? " " + className : ""));
  if (name) element.append(icon(name));
  element.append(node("span", label));
  return element;
}

const noticeTypes = {
  "讲座与活动": ["mic", "lecture"],
  "竞赛": ["trophy", "contest"],
  "报名与申报": ["form", "application"],
};

function categoryMarker(category) {
  const [name, tone] = noticeTypes[category] || ["inbox", "default"];
  return iconLabel("span", name, category, "tag category-tag category-" + tone);
}

function urgencyLevel(deadline, now) {
  if (!deadline || deadline.state === "review" || !isOpen(deadline, now)) return 0;
  const dateOnly = !deadline.has_time && deadline.boundary !== "before";
  const limit = Date.parse(deadline.instant) + (dateOnly ? DAY : 0);
  return urgencyFromInstant(limit, now);
}

function urgencyFromInstant(limit, now) {
  if (!Number.isFinite(limit) || limit <= now) return 0;
  const remaining = limit - now;
  return remaining <= DAY ? 3 : remaining <= 3 * DAY ? 2 : 1;
}

function urgencyMarker(level, activity = null) {
  const labels = {3: "24 小时内", 2: "3 天内", 1: "3 天后"};
  const basis = activity ? "距活动开始" : "截止紧迫度";
  const caption = activity ? "活动 · " + labels[level] : labels[level];
  const label = basis + " " + level + " 星 · " + labels[level] + (activity?.provisional ? " · 按通知暂定时间" : "");
  const badge = node("span", null, "urgency urgency-" + level);
  badge.dataset.urgency = String(level);
  badge.dataset.urgencyBasis = activity ? "activity" : "cutoff";
  badge.title = label;
  badge.append(node("span", basis + " " + level + " 星，", "sr-only"));
  const stars = node("span", null, "urgency-stars");
  stars.setAttribute("aria-hidden", "true");
  for (let index = 0; index < 3; index++) {
    const star = icon("star");
    if (index >= level) star.classList.add("empty-star");
    stars.append(star);
  }
  badge.append(stars, node("span", caption));
  return badge;
}

function sourceLink(url, caption) {
  const link = node("a", caption);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

function persist() {
  try {
    localStorage.setItem("wzu-pages-notice-preferences", JSON.stringify(subscription));
  } catch {
    announce("浏览器存储不可用，本次设置仅在当前页面生效。");
  }
}

function announce(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4500);
}

function isSubscribed(item) {
  const keywords = subscription.keyword.toLowerCase().split(/[,，、]/).map(word => word.trim()).filter(Boolean);
  const searchable = [item.title, item.audience, item.source].filter(Boolean).join(" ").toLowerCase();
  return subscription.categories.includes(item.category)
    && (!subscription.grade || !item.grades.length || item.grades.includes(subscription.grade))
    && (!keywords.length || keywords.some(word => searchable.includes(word)));
}

function isOpen(deadline, now) {
  if (!deadline.date) return false;
  if (deadline.has_time || deadline.boundary === "before") return Date.parse(deadline.instant) > now;
  return deadline.date >= clock.format(now);
}

function inCollege(item) {
  return item.source_id === subscription.college ||
    (item.campus && !snapshot.colleges.some(college => college.id === item.source_id));
}

function withinGrade(item) {
  return !item.grades.length || !subscription.grade || item.grades.includes(subscription.grade);
}

function actionKey(item, action) {
  return JSON.stringify([item.url, action.kind, action.instant]);
}

function dateText(deadline) {
  if (!deadline.date) return deadline.when || "截止待核对";
  const [, month, day] = deadline.date.split("-").map(Number);
  if (!deadline.has_time) return month + "月" + day + "日" + (deadline.boundary === "before" ? "前" : "（时刻未注明）");
  if (/24:00/.test(deadline.time)) return month + "月" + day + "日 24:00";
  const time = new Intl.DateTimeFormat("en-GB", {timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit"}).format(new Date(deadline.instant));
  return month + "月" + day + "日 " + time;
}

function renderNotice(item, now) {
  const card = node("article", null, "notice");
  const info = node("div", null, "notice-info");
  info.append(categoryMarker(item.category), node("span", item.source));
  if (item.published) info.append(node("time", item.published));
  const heading = node("h3");
  heading.append(sourceLink(item.url, item.title));
  card.append(info, heading);
  if (item.audience) card.append(node("p", item.audience, "limit"));
  if (item.note) card.append(node("p", item.note, "notice-note"));
  if (item.campus && !snapshot.colleges.some(college => college.id === item.source_id)) info.append(iconLabel("span", "globe", "全校", "tag scope-tag"));
  const statusLabels = {link_only: "仅标题，正文待核对", cached: "历史正文，待复核", reviewed: "已核对的历史样本", sample: "公开通知样本"};
  if (statusLabels[item.body_status]) info.append(node("span", statusLabels[item.body_status], "body-only"));
  const bottom = node("div", null, "notice-bottom");
  const label = node("div", null, "limit");
  for (const action of item.actions) {
    const line = node("div", null, "notice-date-line");
    line.append(iconLabel("strong", action.state === "review" ? "caution" : "clock",
      action.kind + " " + dateText(action)));
    if (action.state === "review") line.append(node("span", "待核对"));
    else if (action.date && !isOpen(action, now)) line.append(node("span", "已过期"));
    else if (["read", "reviewed"].includes(item.body_status)) {
      const level = urgencyLevel(action, now);
      if (level) line.append(urgencyMarker(level));
    }
    label.append(line);
  }
  if (!item.actions.length && item.deadlines?.length) {
    for (const deadline of item.deadlines) label.append(node("div", deadline.kind + " " + dateText(deadline)));
  }
  if (item.uncertain) label.append(node("span", "部分日期待核对", "attention"));
  const actions = node("div", null, "notice-actions");
  const saved = subscription.saved.includes(item.url);
  const button = iconLabel("button", "bookmark", saved ? "已关注" : "关注", "button follow");
  button.setAttribute("aria-pressed", String(saved));
  button.addEventListener("click", () => {
    subscription.saved = saved ? subscription.saved.filter(url => url !== item.url) : [...subscription.saved, item.url];
    persist();
    render();
    for (const control of document.querySelectorAll(".follow")) {
      if (control.dataset.source === item.url) control.focus();
    }
  });
  button.dataset.source = item.url;
  actions.append(sourceLink(item.url, item.linkLabel || "查看原文"), button);
  bottom.append(label, actions);
  card.append(bottom);
  return card;
}

function renderSources() {
  const date = snapshot.updated && new Date(snapshot.updated);
  const formatted = date && new Intl.DateTimeFormat("zh-CN", {timeZone: TIME_ZONE, month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}).format(date);
  const read = snapshot.sources.reduce((count, source) => count + (source.read || 0), 0);
  const linkOnly = snapshot.sources.reduce((count, source) => count + (source.link_only || 0), 0);
  $("#source-state").textContent = formatted
    ? "公开缓存 " + formatted + " · " + read + " 条含办理摘要，" + linkOnly + " 条仅标题和链接"
    : snapshotError ? "公开缓存暂不可读。" : "正在读取公开缓存。";
  const rank = source => source.id === subscription.college ? 0 : ["jwc", "lib"].includes(source.id) ? 1 : 2;
  const sources = [...snapshot.sources].sort((a,b) => rank(a) - rank(b));
  $("#source-list").replaceChildren(...sources.map(source => {
    const row = node("li");
    row.dataset.source = source.id;
    let message = "预览缓存未覆盖";
    if (!source.pending) {
      if (source.unavailable && !source.listed) message = "入口不可读";
      else if (!source.listed) message = "未发现适合收录的通知";
      else message = "办理摘要 " + source.read + " 条" + (source.link_only ? "，仅链接 " + source.link_only + " 条" : "");
      if (source.index_issues && !source.unavailable) message += " · 部分入口失败";
      if (source.update_note) message += " · " + source.update_note;
    }
    row.append(sourceLink(source.url, source.name), node("span", message));
    return row;
  }));
}

function renderTask(item, action, review = false, now = Date.now()) {
  const kind = item.personal ? " personal-note" : "";
  const row = node("article", null, "task" + (review ? " review" : "") + kind);
  row.dataset.source = item.source_id;
  row.dataset.action = action.kind;
  const header = node("div", null, "task-head");
  header.append(node("h3", action.kind));
  const badge = review ? "待核对" : action.date && !item.record?.schedule?.cutoff ? "截止 " + dateText(action) : "";
  const timing = node("div", null, "task-timing");
  if (badge) timing.append(iconLabel("span", review ? "caution" : "clock", badge, "task-date"));
  if (!review && !item.record?.completed) {
    const cutoffLevel = urgencyLevel(action, now);
    const activityLevel = cutoffLevel ? 0 : urgencyFromInstant(item.eventStart?.instant, now);
    if (cutoffLevel) timing.append(urgencyMarker(cutoffLevel));
    else if (activityLevel) timing.append(urgencyMarker(activityLevel, item.eventStart));
  }
  if (timing.childElementCount) header.append(timing);
  const data = node("dl");
  if (item.personal) {
    renderPersonalTask(item, action, review, row, header, data);
    return row;
  }
  data.append(node("dt", "谁能办理"), node("dd", action.audience),
              node("dt", "下一步"), node("dd", action.next_step));
  if (review) data.append(node("dt", "截止"), node("dd", action.when || dateText(action)));
  const buttons = node("div", null, "task-actions");
  buttons.append(sourceLink(item.url, "查看原文"), node("span", item.source));
  if (action.state === "conditional" && !review) {
    const key = actionKey(item, action);
    const confirmed = subscription.confirmed.includes(key);
    const toggle = node("button", confirmed ? "已加入提醒" : "我需要办理", "button");
    toggle.setAttribute("aria-pressed", String(confirmed));
    toggle.addEventListener("click", () => {
      subscription.confirmed = confirmed ? subscription.confirmed.filter(item => item !== key) : [...subscription.confirmed, key];
      persist();
      render();
      checkAlarms();
      announce(confirmed ? "已移除此待办的提醒。" : "已加入提醒。");
      const control = [...document.querySelectorAll("#deadlines .task button")].find(button => button.dataset.key === key);
      control?.focus();
    });
    toggle.dataset.key = key;
    buttons.append(toggle);
  }
  row.append(categoryMarker(item.category), header, data, buttons);
  const evidence = node("details");
  evidence.append(node("summary", "原文依据"));
  if (action.evidence.length) {
    const list = node("ul");
    for (const excerpt of action.evidence) list.append(node("li", excerpt));
    evidence.append(list);
  } else {
    evidence.append(node("p", "本次未确认足够的原文依据，请查阅原公告。"));
  }
  row.append(evidence);
  return row;
}

function renderToday(items, now) {
  const college = snapshot.colleges.find(item => item.id === subscription.college);
  $("#todo-scope").textContent = college
    ? college.name + "及全校 · 按最近时间排列"
    : "请选择学院以查看待办。";
  const candidates = items.filter(item => college && inCollege(item) && withinGrade(item))
    .flatMap(item => item.actions.map(deadline => ({item, deadline})));
  if (typeof personalOpenTasks === "function") candidates.push(...personalOpenTasks(now));
  const ready = candidates.filter(({item, deadline}) => deadline.state !== "review" && (item.personal || isOpen(deadline, now)))
    .map(({item, deadline}) => {
      const isUpcoming = isOpen(deadline, now);
      const activity = item.eventStart?.instant > now ? item.eventStart.instant : null;
      const timestamp = deadline.instant ? Date.parse(deadline.instant) : null;
      const order = isUpcoming || activity ? 0 : timestamp ? 1 : 2;
      return {item, deadline, order, timestamp: isUpcoming ? timestamp : activity || timestamp || 0};
    })
    .sort((a, b) => a.order - b.order || a.timestamp - b.timestamp);
  const reviews = candidates.filter(({deadline}) => deadline.state === "review" && (!deadline.date || isOpen(deadline, now)));
  alarmQueue = ready.filter(({item, deadline}) => {
    // An unknown eligibility condition can only be resolved by the student, never by a keyword or follow.
    if (item.personal) return false;
    if (deadline.state === "conditional") return subscription.confirmed.includes(actionKey(item, deadline));
    return (!item.grades.length || item.grades.includes(subscription.grade))
      && (isSubscribed(item) || subscription.saved.includes(item.url));
  });
  $("#deadlines").replaceChildren(...ready.map(({item, deadline}) => renderTask(item, deadline, false, now)));
  if (!ready.length) $("#deadlines").append(node("p", "当前没有已核对且尚未截止的事项。", "task-empty"));
  const localReviewCount = reviews.filter(({item}) => item.personal).length;
  if (localReviewCount > pendingLocalReviewCount) $("#reviews").open = true;
  pendingLocalReviewCount = localReviewCount;
  $("#reviews").hidden = !reviews.length;
  $("#review-count").textContent = "待核对 · " + reviews.length + " 项";
  $("#review-list").replaceChildren(...reviews.map(({item, deadline}) => renderTask(item, deadline, true, now)));
  $("#calendar").disabled = !alarmQueue.length;
  if (typeof renderPersonalHistory === "function") renderPersonalHistory();
}

function render() {
  const now = Date.now();
  const today = $("#today");
  today.dateTime = clock.format(now);
  today.textContent = today.dateTime.replaceAll("-", " / ");
  const terms = $("#search").value.normalize("NFKC").toLowerCase().split(/[\s,，、]+/).filter(Boolean);
  const term = terms.length > 0;
  const items = [...snapshot.items].sort((first, second) => (second.published || "").localeCompare(first.published || ""));
  const visible = items.filter(item => {
    const inScope = tab === "home" ? inCollege(item) :
      tab === "matches" ? inCollege(item) && isSubscribed(item) :
      tab === "all" || subscription.saved.includes(item.url);
    if (!inScope || !term) return inScope;
    const text = [item.title, item.source, item.category, item.audience, ...item.actions.map(action => action.kind)]
      .filter(Boolean).join(" ").normalize("NFKC").toLowerCase();
    return terms.every(word => text.includes(word));
  });
  const feed = $("#feed");
  feed.replaceChildren(...visible.map(item => renderNotice(item, now)));
  if (snapshotError) feed.append(node("p", "官网缓存暂不可读。个人待办仍可使用。", "empty"));
  else if (!visible.length) feed.append(node("p", tab === "saved" && !term ? "点「关注」即可把通知保存在这里。" : "没有匹配的通知，可以修改搜索或切换学院。", "empty"));
  const college = snapshot.colleges.find(item => item.id === subscription.college);
  const scope = {home: college ? college.name + "及全校" : "全校", matches: "符合订阅", all: "全部学院", saved: "我关注的"};
  $("#feed-count").textContent = scope[tab] + " · " + visible.length + " 条通知";
  for (const control of document.querySelectorAll(".tabs button")) {
    control.setAttribute("aria-pressed", String(control.dataset.tab === tab));
  }
  renderToday(items, now);
  renderSources();
}


function updatePermission() {
  const status = typeof Notification !== "undefined" ? Notification.permission : "unsupported";
  $("#notify").disabled = status !== "default";
  $("#notification-status").textContent = {
    granted: "已允许。网页打开时会在提醒时间内发送通知。",
    denied: "当前浏览器已拒绝。可从站点权限里修改，或导出到日历。",
    default: "浏览器会弹出授权提示。",
    unsupported: "当前浏览器不支持此方式，可导出到日历。",
  }[status];
}

function checkAlarms() {
  if (typeof checkPersonalAlarms === "function") checkPersonalAlarms();
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  const now = Date.now();
  for (const {item, deadline} of alarmQueue) {
    const key = actionKey(item, deadline);
    if (!isOpen(deadline, now) || Date.parse(deadline.instant) - now > subscription.lead * 3_600_000 || subscription.notified[key]) continue;
    try {
      const notification = new Notification(item.title, {body: deadline.kind + " " + dateText(deadline)});
      notification.onclick = () => { window.open(item.url, "_blank", "noopener,noreferrer"); notification.close(); };
      subscription.notified[key] = now;
      for (const previous of Object.keys(subscription.notified)) {
        if (now - subscription.notified[previous] > 60 * DAY) delete subscription.notified[previous];
      }
      persist();
    } catch {
      return;
    }
  }
}

const icalText = (text) => text.replaceAll("\\", "\\\\").replaceAll("\n", "\\n").replaceAll(",", "\\,").replaceAll(";", "\\;");
const icalTime = (instant) => new Date(instant).toISOString().replace(/[-:]|\.\d{3}/g, "");
const encoder = new TextEncoder();

function foldCalendarLine(line) {
  const pieces = [""];
  let octets = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (octets + size > 75) {
      pieces.push(" ");
      octets = 1;
    }
    pieces[pieces.length - 1] += char;
    octets += size;
  }
  return pieces.join("\r\n");
}

async function exportCalendar() {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Campus Notice//Reminder//ZH", "CALSCALE:GREGORIAN"];
  for (const {item, deadline} of alarmQueue) {
    const hash = await crypto.subtle.digest("SHA-256", encoder.encode(item.url + " " + deadline.kind + " " + deadline.instant));
    const uid = [...new Uint8Array(hash)].map(byte => byte.toString(16).padStart(2, "0")).join("");
    const title = icalText(deadline.kind + "截止 · " + item.title);
    const when = deadline.has_time ? "DTSTART:" + icalTime(deadline.instant) : "DTSTART;VALUE=DATE:" + deadline.date.replaceAll("-", "");
    lines.push("BEGIN:VEVENT", "UID:" + uid + "@campus-notice.local", "DTSTAMP:" + icalTime(Date.now()), when,
      "SUMMARY:" + title, "URL:" + item.url, "BEGIN:VALARM", "ACTION:DISPLAY",
      "TRIGGER:-PT" + subscription.lead + "H", "DESCRIPTION:" + title, "END:VALARM", "END:VEVENT");
  }
  lines.push("END:VCALENDAR", "");
  const blob = new Blob([lines.map(foldCalendarLine).join("\r\n")], {type:"text/calendar;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const download = node("a");
  download.href = url;
  download.download = "温大通知截止提醒.ics";
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function setTab(next) {
  tab = next;
  render();
}

function setWorkspace(next) {
  workspaceView = next;
  $("#today-view").hidden = workspaceView !== "today";
  $("#notice-view").hidden = workspaceView !== "notices";
  $("#website-sources").hidden = workspaceView !== "notices";
  for (const button of document.querySelectorAll(".workspace-nav button")) {
    button.setAttribute("aria-pressed", String(button.dataset.view === workspaceView));
  }
  render();
}

for (const button of document.querySelectorAll(".workspace-nav button")) {
  button.onclick = () => setWorkspace(button.dataset.view);
}

const welcome = $("#welcome");
const welcomeForm = $("#welcome-form");
function setCollegeOptions(form, selected = "") {
  const select = form.elements.namedItem("college");
  const placeholder = node("option", "请选择学院");
  placeholder.value = "";
  placeholder.disabled = true;
  select.replaceChildren(placeholder, ...snapshot.colleges.map(college => {
    const option = node("option", college.name);
    option.value = college.id;
    return option;
  }));
  select.value = selected;
}
welcome.addEventListener("cancel", event => event.preventDefault());
welcomeForm.onsubmit = event => {
  event.preventDefault();
  const values = new FormData(welcomeForm);
  subscription.college = values.get("college");
  persist();
  welcome.close();
  setTab("home");
  checkAlarms();
};

const dialog = $("#preferences");
const form = $("#settings");
$("#configure").onclick = () => {
  for (const input of form.querySelectorAll('[name="category"]')) input.checked = subscription.categories.includes(input.value);
  setCollegeOptions(form, subscription.college);
  for (const name of ["grade", "keyword", "lead"]) form.elements.namedItem(name).value = subscription[name];
  updatePermission();
  dialog.showModal();
};
$("#cancel").onclick = () => dialog.close();
form.onsubmit = (event) => {
  event.preventDefault();
  const values = new FormData(form);
  const college = values.get("college");
  const changedCollege = subscription.college !== college;
  subscription = {...subscription, college, categories: values.getAll("category"), grade: values.get("grade"), keyword: values.get("keyword"), lead: Number(values.get("lead"))};
  persist();
  dialog.close();
  if (changedCollege) $("#search").value = "";
  setTab(changedCollege ? "home" : tab);
  checkAlarms();
};
$("#notify").onclick = async () => {
  if (typeof Notification === "undefined") return;
  await Notification.requestPermission();
  updatePermission();
  checkAlarms();
};
$("#search").addEventListener("input", render);
for (const button of document.querySelectorAll(".tabs button")) button.onclick = () => setTab(button.dataset.tab);
$("#calendar").onclick = () => exportCalendar().catch(() => announce("日历导出失败，请刷新页面后重试。"));

let snapshotError = false;

async function load() {
  try {
    snapshot = {
  "items": [
    {
      "title": "关于举办温州大学第十五届大学生优化设计大赛的通知",
      "url": "https://jwc.wzu.edu.cn/new2021/xlist.jsp?urltype=tree.TreeTempUrl&wbtreeid=1276",
      "source": "教务处",
      "source_id": "jwc",
      "campus": true,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-10-29"
    },
    {
      "title": "关于组织参加2026年浙江省大学生物理（理论）创新竞赛的通知",
      "url": "https://ai.wzu.edu.cn/info/1339/31230.htm",
      "source": "计算机与人工智能学院",
      "source_id": "ai",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [
        {
          "kind": "报名物理（理论）创新竞赛",
          "audience": "有意参加本次竞赛的温州大学学生，具体报名要求见原文。",
          "next_step": "打开通知内的在线报名表，填表并按原文核对缴费要求。",
          "date": "2026-12-11",
          "boundary": "inclusive",
          "evidence": [
            "为了激发我校大学生学习大学物理课程的积极性",
            "至12月11日截止",
            "请各同学填写在线表报名"
          ],
          "state": "conditional",
          "instant": "2026-12-11T00:00:00+08:00",
          "has_time": false
        }
      ],
      "body_status": "read",
      "published": "2026-11-23"
    },
    {
      "title": "2026年秋悦研堂讲座第八讲",
      "url": "https://lib.wzu.edu.cn/index.htm",
      "source": "图书馆",
      "source_id": "lib",
      "campus": true,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-30"
    },
    {
      "title": "关于申请2026年青山慈善基金会温州大学助学金的通知",
      "url": "https://ai.wzu.edu.cn/info/1339/31150.htm",
      "source": "计算机与人工智能学院",
      "source_id": "ai",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-11"
    },
    {
      "title": "关于做好2026年国家级、省级、校级大学生创新创业训练计划项目结题验收工作的通知",
      "url": "https://ai.wzu.edu.cn/info/1339/31110.htm",
      "source": "计算机与人工智能学院",
      "source_id": "ai",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-10"
    },
    {
      "title": "关于2026-2027第一学期期末考试安排的通知",
      "url": "https://ai.wzu.edu.cn/info/1339/31320.htm",
      "source": "计算机与人工智能学院",
      "source_id": "ai",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [
        {
          "kind": "申请免修",
          "audience": "拟申请免修符合条件课程的学生，每人最多两门；具体课程限制见原文。",
          "next_step": "填写免修申请表，请任课老师签字，交学院 6C303 审批。",
          "date": "2026-12-16",
          "boundary": "before",
          "evidence": [
            "每人最多申请免修两门课程",
            "于2026年12月16日前交到6C303"
          ],
          "state": "conditional",
          "instant": "2026-12-16T00:00:00+08:00",
          "has_time": false
        },
        {
          "kind": "申请缓考",
          "audience": "因病或特殊原因不能参加考试的学生。",
          "next_step": "登录正方教务系统，进入「报名申请 → 教学项目报名 → 缓考」，上传证明和签字申请表，再联系任课老师审核。",
          "date": "2026-12-18",
          "boundary": "before",
          "evidence": [
            "学生因病或特殊原因不能参加考试",
            "于2026年12月18日前登陆正方新教务系统申请缓考"
          ],
          "state": "conditional",
          "instant": "2026-12-18T00:00:00+08:00",
          "has_time": false
        }
      ],
      "body_status": "read",
      "published": "2026-12-01"
    },
    {
      "title": "关于2026-2027学年第1学期期末缓考与免修工作通知",
      "url": "https://eee.wzu.edu.cn/info/1022/36190.htm",
      "source": "电气与电子工程学院",
      "source_id": "eee",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [
        {
          "kind": "申请缓考",
          "audience": "因病或特殊原因不能参加考试的学生。",
          "next_step": "通过教务系统申请，上传证明，并联系任课老师；先向学院核对本人考试时间。",
          "evidence": [
            "学生因病或特殊原因不能参加考试",
            "考试过后补做缓考无效"
          ],
          "state": "review",
          "when": "本人考试前，原文未给统一的日期和时刻。"
        },
        {
          "kind": "申请免修",
          "audience": "拟申请下学期已选课程免修的学生，课程限制见原文。",
          "next_step": "填写免修申请表，交学生学院审批并盖章，向学院核对个人提交时间。",
          "evidence": [
            "免修仅限于下学期已选课程",
            "学生学院汇总学生免修申请并填写免修学生名单汇总表"
          ],
          "state": "review",
          "when": "学生提交时间待核对。12 月 18 日前是学院汇总报送期限。"
        }
      ],
      "body_status": "read",
      "published": "2026-12-01"
    },
    {
      "title": "关于开展2026年温州大学大学生创新创业训练计划项目立项申报推荐工作的通知",
      "url": "https://ai.wzu.edu.cn/info/1339/31300.htm",
      "source": "计算机与人工智能学院",
      "source_id": "ai",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [
        {
          "kind": "提交大创项目申报",
          "audience": "拟申报大创项目且满足通知申报条件的项目团队。",
          "next_step": "填写项目申报书及汇总表，按原文要求提交纸质与电子材料。",
          "date": "2026-12-09",
          "boundary": "before",
          "evidence": [
            "项目申报者在导师指导下",
            "上述材料请于12月9日(周三)前送交5B102"
          ],
          "state": "conditional",
          "instant": "2026-12-09T00:00:00+08:00",
          "has_time": false
        }
      ],
      "body_status": "read",
      "published": "2026-12-01"
    },
    {
      "title": "讲座预告 | 面向未来的知识生态:基于人机智协的高校科学导航体系建设与实践",
      "url": "https://lib.wzu.edu.cn/info/1213/43054.htm",
      "source": "图书馆",
      "source_id": "lib",
      "campus": true,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-12-03"
    },
    {
      "title": "2026年上半年(期末)信息素养教育在线测试通知",
      "url": "https://lib.wzu.edu.cn/info/1213/38754.htm",
      "source": "图书馆",
      "source_id": "lib",
      "campus": true,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-06-01"
    },
    {
      "title": "温州大学教师资格证考核之面试环节安排通知 (数学与应用数学师范专业)",
      "url": "https://slxy.wzu.edu.cn/info/1049/42776.htm",
      "source": "数理学院",
      "source_id": "slxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-12-03"
    },
    {
      "title": "温州大学教师资格证考核之面试环节安排通知(物理)",
      "url": "https://slxy.wzu.edu.cn/info/1049/42726.htm",
      "source": "数理学院",
      "source_id": "slxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-12-02"
    },
    {
      "title": "关于举办第九届“卡尔·马克思杯”浙江省大学生理论知识竞赛的通知",
      "url": "https://slxy.wzu.edu.cn/info/1049/42486.htm",
      "source": "数理学院",
      "source_id": "slxy",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-26"
    },
    {
      "title": "关于组织参加2026年\"浙江省大学生物理(理论)创新竞赛\"的通知",
      "url": "https://slxy.wzu.edu.cn/info/1049/42466.htm",
      "source": "数理学院",
      "source_id": "slxy",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-25"
    },
    {
      "title": "数理学院教师参加国内外重要学术会议及做学术报告情况登记",
      "url": "https://slxy.wzu.edu.cn/info/1050/20776.htm",
      "source": "数理学院",
      "source_id": "slxy",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2024-06-05"
    },
    {
      "title": "关于第二十二届全国大学生智能汽车竞赛暨第十五届浙江省大学生智能汽车竞赛预报名通知",
      "url": "https://eee.wzu.edu.cn/info/1022/36240.htm",
      "source": "电气与电子工程学院",
      "source_id": "eee",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-12-03"
    },
    {
      "title": "2026年10月24日李武华教授学术讲座预告",
      "url": "https://eee.wzu.edu.cn/info/1023/35920.htm",
      "source": "电气与电子工程学院",
      "source_id": "eee",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-10-20"
    },
    {
      "title": "关于组织2027年度学生科研课题项目申报的通知",
      "url": "https://eee.wzu.edu.cn/info/1022/34020.htm",
      "source": "电气与电子工程学院",
      "source_id": "eee",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-09-16"
    },
    {
      "title": "关于组织开展温州大学第十二届“挑战杯”大学生课外学术科技作品竞赛的通知",
      "url": "https://eee.wzu.edu.cn/info/1022/34010.htm",
      "source": "电气与电子工程学院",
      "source_id": "eee",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-09-16"
    },
    {
      "title": "关于开展恒捷通信实习暨实习补助/奖励申报的通知",
      "url": "https://eee.wzu.edu.cn/info/1022/26030.htm",
      "source": "电气与电子工程学院",
      "source_id": "eee",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2025-06-27"
    },
    {
      "title": "喜报|我院梁汪洋博士获2027年度浙江省哲学社会科学规划年度常规课题立项",
      "url": "https://fxy.wzu.edu.cn/info/1337/45183.htm",
      "source": "法学院（纪检监察学院）",
      "source_id": "fxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-12-02"
    },
    {
      "title": "喜报 | 三载蝉联 再续华章——我院在省级优秀硕士学位论文评选中...",
      "url": "https://fxy.wzu.edu.cn/info/1355/45203.htm",
      "source": "法学院（纪检监察学院）",
      "source_id": "fxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-12-01"
    },
    {
      "title": "我院国家社科基金年度项目立项再攀新高,实现重点、一般、青年项目全覆盖",
      "url": "https://fxy.wzu.edu.cn/info/1337/44323.htm",
      "source": "法学院（纪检监察学院）",
      "source_id": "fxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-11"
    },
    {
      "title": "温州大学承办中国法治实践学派20周年论坛暨2026...",
      "url": "https://fxy.wzu.edu.cn/info/1355/43023.htm",
      "source": "法学院（纪检监察学院）",
      "source_id": "fxy",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-10-13"
    },
    {
      "title": "叶肖华院长带队参加首届岭南纪检监察论坛暨“砺...",
      "url": "https://fxy.wzu.edu.cn/info/1355/42523.htm",
      "source": "法学院（纪检监察学院）",
      "source_id": "fxy",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-09-21"
    },
    {
      "title": "为牢固树立校园安全理念,切实增强师生的消防安全意识,提升学生消防安全防范意识与应急处置实操本领,11月25日13:00,温州大学外国语学院、音乐学院在外语楼106教室联合开展消防安全培训大会,两院各年级班长、寝室长、班级安全委员...",
      "url": "https://wgyxy.wzu.edu.cn/info/1038/24049.htm",
      "source": "外国语学院",
      "source_id": "wgyxy",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-12-01"
    },
    {
      "title": "关于申请2026年青山慈善基金会温州大学研究生助学金的通知",
      "url": "https://wgyxy.wzu.edu.cn/info/1079/23979.htm",
      "source": "外国语学院",
      "source_id": "wgyxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-24"
    },
    {
      "title": "从修昔底德到锡耶纳: 三场讲座打开意大利文化的...",
      "url": "https://wgyxy.wzu.edu.cn/info/1038/23939.htm",
      "source": "外国语学院",
      "source_id": "wgyxy",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-20"
    },
    {
      "title": "关于申请2026年青山慈善基金会温州大学助学金的通知",
      "url": "https://wgyxy.wzu.edu.cn/info/1079/23809.htm",
      "source": "外国语学院",
      "source_id": "wgyxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-10"
    },
    {
      "title": "以赛促教展风采,匠心育人向未来|外国语学院2026年度学科教学(英语)教育硕士研究生教学素养大赛圆满落幕",
      "url": "https://wgyxy.wzu.edu.cn/info/1063/21639.htm",
      "source": "外国语学院",
      "source_id": "wgyxy",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-04-10"
    },
    {
      "title": "【喜报】三项金奖!计算机与人工智能学院在校第十八届大学生职业规划大赛中再创佳绩",
      "url": "https://ai.wzu.edu.cn/info/1337/31220.htm",
      "source": "计算机与人工智能学院",
      "source_id": "ai",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-20"
    },
    {
      "title": "2025 世界青年科学家峰会平行论坛——脑机智能论坛",
      "url": "https://ai.wzu.edu.cn/info/1340/25160.htm",
      "source": "计算机与人工智能学院",
      "source_id": "ai",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "2026年12月大学外语等级考试考前温馨提示",
      "url": "https://yyxy.wzu.edu.cn/info/1132/33355.htm",
      "source": "音乐学院",
      "source_id": "yyxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-12-01"
    },
    {
      "title": "关于2026-2027学年第1学期期末考试安排的通知",
      "url": "https://yyxy.wzu.edu.cn/info/1132/33325.htm",
      "source": "音乐学院",
      "source_id": "yyxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-12-01"
    },
    {
      "title": "喜报|音乐学院国家社科基金艺术学项目立项再获佳绩",
      "url": "https://yyxy.wzu.edu.cn/info/1042/32995.htm",
      "source": "音乐学院",
      "source_id": "yyxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-09"
    },
    {
      "title": "温州大学舞蹈作品获第三届中国研究生“文化中国”两创大赛全国总决赛舞蹈创作组别二等奖",
      "url": "https://yyxy.wzu.edu.cn/info/1042/32315.htm",
      "source": "音乐学院",
      "source_id": "yyxy",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-09-28"
    },
    {
      "title": "2026年下半年大学英语四六级口语考试考前温馨提...",
      "url": "https://yyxy.wzu.edu.cn/info/1132/33205.htm",
      "source": "音乐学院",
      "source_id": "yyxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "双带头人强国行|周奇教授辗转丽水温州连开四场家庭教育讲座",
      "url": "https://jsjyxy.wzu.edu.cn/info/1966/140209.htm",
      "source": "教育学院（教师教育学院）",
      "source_id": "jsjyxy",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-24"
    },
    {
      "title": "2026年度《国家哲学社会科学成果文库》申报公告",
      "url": "https://jsjyxy.wzu.edu.cn/info/2237/136579.htm",
      "source": "教育学院（教师教育学院）",
      "source_id": "jsjyxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-07-09"
    },
    {
      "title": "以赛促研强技能,匠心育人展风采 | 我院班主任技能大赛决赛圆满落幕",
      "url": "https://jsjyxy.wzu.edu.cn/info/1944/136709.htm",
      "source": "教育学院（教师教育学院）",
      "source_id": "jsjyxy",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-07-09"
    },
    {
      "title": "关于2026年度教育学院学生专业工作坊建设项目立项申报的通知",
      "url": "https://jsjyxy.wzu.edu.cn/info/1944/134279.htm",
      "source": "教育学院（教师教育学院）",
      "source_id": "jsjyxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-04-16"
    },
    {
      "title": "喜报|我院在浙江省第十九届“挑战杯”大学生课外学术科技作品竞赛中斩获1金1银1铜",
      "url": "https://jsjyxy.wzu.edu.cn/info/1944/125299.htm",
      "source": "教育学院（教师教育学院）",
      "source_id": "jsjyxy",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2025-05-20"
    },
    {
      "title": "2026-11-24 关于申请2026年青山慈善基金会温州大学研究生助学金的通知",
      "url": "https://jdxy.wzu.edu.cn/info/1642/46320.htm",
      "source": "机电工程学院",
      "source_id": "jdxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-24"
    },
    {
      "title": "2026-10-10 关于2026-2027学年第一学期重修课程学习安排及补考通过后退课的通知",
      "url": "https://jdxy.wzu.edu.cn/info/1642/45410.htm",
      "source": "机电工程学院",
      "source_id": "jdxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-10-10"
    },
    {
      "title": "2026-09-18 关于组织开展温州大学第十二届“挑战杯”大学生课外学术科技作品竞赛和2027年度学生科研课题项目申...",
      "url": "https://jdxy.wzu.edu.cn/info/1642/44910.htm",
      "source": "机电工程学院",
      "source_id": "jdxy",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-09-18"
    },
    {
      "title": "首届华东地区非线性随机动力学学术论坛在温州大学举行",
      "url": "https://jdxy.wzu.edu.cn/info/2082/35840.htm",
      "source": "机电工程学院",
      "source_id": "jdxy",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2025-01-14"
    },
    {
      "title": "2024首届摩擦学女科技工作者论坛成功举办",
      "url": "https://jdxy.wzu.edu.cn/info/2082/35800.htm",
      "source": "机电工程学院",
      "source_id": "jdxy",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2024-04-03"
    },
    {
      "title": "24 2026-11 我院教师代表参加2026世界中文大会并接受中国教育电视台采访 11月13日至15日,2026世界中文大会在北京国家会议中心举行。大会由教育部主办,中外语言交流合作中心、中国国际中文教育基金会、世界汉语教学学会联合承办。大会以“中文,不止于语言”为主题,汇聚来自全球160多个国家和地区的5000余名代表。国际教育学院院长夏远志、学术副院长黄雅琳参加会议。 大会期间,学院代表参加了HSK全球伙伴大会、数智化中文教育、世界汉语教学学会学术年会等专项论坛,并参观2026世界中文大会主题展—...",
      "url": "https://cie.wzu.edu.cn/info/1761/56241.htm",
      "source": "国际教育学院（留学生教育与管理部）",
      "source_id": "cie",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-24"
    },
    {
      "title": "13 2026-11 关于2025-2026学年温州大学国际学生单项奖学金申请的通知 Notice on the Application of International Student Individual Scholarship for the 2025-2026 Academic Year 根据《温州大学国际学生奖学金管理规定》(温大行政发〔2026〕85 号),结合学校实际情况,现将2025-2026学年温州大学国际学生单项奖学金申请工作通知如下:一、申请对象研究生:我校2024级、2025级已完成学籍注册的在读国际研究生。本科生:我校2023级、2024级、2025级已完成学籍注册的国际本科生。二、申请条件1. 拥有外国国籍、持有外国护照,对华友好,身心健康。2. 已按照学校规定的时间完成报到、注册等手续。3. 2026年10月22日前已缴清学校要求的学费、...",
      "url": "https://cie.wzu.edu.cn/info/1601/56031.htm",
      "source": "国际教育学院（留学生教育与管理部）",
      "source_id": "cie",
      "campus": false,
      "category": "报名与申报",
      "grades": [
        "2023",
        "2024",
        "2025"
      ],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-13"
    },
    {
      "title": "31 2026-10 温州大学国际教育学院关于开展2025-2026学年国际学生学业奖学金评审工作的通知 Notice on the 2025-2026 Academic Scholarship Review for the International Students from College of International Education 各班级:根据关于开展2025-2026学年温州大学国际学生学业奖学金评审工作的通知要求及《温州大学国际学生奖学金管理规定》(温大行政发〔2026〕85号)文件精神,结合学院实际,现就2025-2026学年国际学生学业奖学金评审工作安排如下:一、参评资格(一)研究生:国际教育学院2024级、2025级已完成学籍注册的在读国际研究生。(二)本科生:国际教育学院2023级、2024级、2025级,温州大学全体2025级,已完成学籍注册的国际本科生。二、...",
      "url": "https://cie.wzu.edu.cn/info/1601/55911.htm",
      "source": "国际教育学院（留学生教育与管理部）",
      "source_id": "cie",
      "campus": false,
      "category": "报名与申报",
      "grades": [
        "2023",
        "2024",
        "2025"
      ],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-10-31"
    },
    {
      "title": "31 2026-10 温州大学国际教育学院关于2026年度浙江省政府来华留学生奖学金评审工作的通知Notice on the Review of the 2026 Zhejiang Provincial Government Scholarship for the International Students from College of International Education 根据《浙江省政府来华留学生奖学金管理办法》及《温州大学国际学生奖学金管理规定》(温大行政发〔2026〕85号),结合学院实际,现就2026年度浙江省政府来华留学生奖学金评审工作安排如下:一、参评资格(一)研究生:国际教育学院2024级、2025级已完成学籍注册的在读国际研究生,年龄不超过35周岁(1991年1月1日以后出生)。(二)本科生:国际教育学院2023级、2024级、2025级已完成学籍注册的国际本科生,年龄不超过30周岁(1996年1月1日以后出生)...",
      "url": "https://cie.wzu.edu.cn/info/1601/55901.htm",
      "source": "国际教育学院（留学生教育与管理部）",
      "source_id": "cie",
      "campus": false,
      "category": "报名与申报",
      "grades": [
        "2023",
        "2024",
        "2025"
      ],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-10-31"
    },
    {
      "title": "2026 03-17 哈尔滨师范大学张晓涛教授应邀来校交流指导 2026年3月12日,应国际教育学院邀请,哈尔滨师范大学国际教育学院院长、二级教授张晓涛做客国际中文大讲堂,作题为《精耕细作,提质增效——国际中文教育硕士专业学位研究生学位论文指导漫谈》的专题讲座。学院相关领导、国际中文教育专业硕士生导师、任课教师及全体研究生到场聆听。讲座中,张晓涛教授结合多年研究生培养与论文指导经验,围绕国际中文教育硕士学位论文的规范与创新展开系统阐述。他首先梳理了学位论文的基本类型及近年来的数据统计趋势,...",
      "url": "https://cie.wzu.edu.cn/info/1561/49771.htm",
      "source": "国际教育学院（留学生教育与管理部）",
      "source_id": "cie",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-03-17"
    },
    {
      "title": "“温州区域前沿技术工程实践”分论坛在瑞研院举办",
      "url": "https://ruian.wzu.edu.cn/info/1006/6372.htm",
      "source": "瑞安研究生院",
      "source_id": "ruian",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-09"
    },
    {
      "title": "关于组织申报全市重点实验室(生命健康及现代农业领域)的通知",
      "url": "https://ruian.wzu.edu.cn/info/1008/6362.htm",
      "source": "瑞安研究生院",
      "source_id": "ruian",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-05"
    },
    {
      "title": "关于开展2026年度长三角科技创新共同体联合攻关(基础研究)项目申报的通知",
      "url": "https://ruian.wzu.edu.cn/info/1008/6352.htm",
      "source": "瑞安研究生院",
      "source_id": "ruian",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-04"
    },
    {
      "title": "具身智能的行业落地与破局讲座预告",
      "url": "https://ruian.wzu.edu.cn/info/1008/6232.htm",
      "source": "瑞安研究生院",
      "source_id": "ruian",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-10-20"
    },
    {
      "title": "瑞安市科学技术局关于组织开展2026年新型产学研合作项目申报的通知",
      "url": "https://ruian.wzu.edu.cn/info/1008/6202.htm",
      "source": "瑞安研究生院",
      "source_id": "ruian",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "温州大学技术与管理人才培训中心基本存款账户变更通知",
      "url": "https://wdcj.wzu.edu.cn/info/1484/34692.htm",
      "source": "继续教育学院（技术与管理人才培训中心）",
      "source_id": "wdcj",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-11-06"
    },
    {
      "title": "温州大学技术与管理人才培训中心基本存款账户停用通知",
      "url": "https://wdcj.wzu.edu.cn/info/1484/34032.htm",
      "source": "继续教育学院（技术与管理人才培训中心）",
      "source_id": "wdcj",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-10-15"
    },
    {
      "title": "温州大学2026年成人高考招生艺术类专业加试安排及通知",
      "url": "https://wdcj.wzu.edu.cn/info/1484/34022.htm",
      "source": "继续教育学院（技术与管理人才培训中心）",
      "source_id": "wdcj",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-10-13"
    },
    {
      "title": "关于2026年下半年学士学位申请的通知",
      "url": "https://wdcj.wzu.edu.cn/info/1484/33692.htm",
      "source": "继续教育学院（技术与管理人才培训中心）",
      "source_id": "wdcj",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-09-07"
    },
    {
      "title": "温州大学学历继续教育2026年学位英语考试的通知",
      "url": "https://wdcj.wzu.edu.cn/info/1484/33662.htm",
      "source": "继续教育学院（技术与管理人才培训中心）",
      "source_id": "wdcj",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only",
      "published": "2026-09-03"
    },
    {
      "title": "2026年12月大学外语等级考试考前温馨提示",
      "url": "https://jwc.wzu.edu.cn/new2021/xdetails.jsp?urltype=news.NewsContentUrl&wbtreeid=1276&wbnewsid=44274",
      "source": "教务处",
      "source_id": "jwc",
      "campus": true,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于第二十二届全国大学生智能汽车竞赛暨第十五届浙江省大学生智能汽...",
      "url": "https://jwc.wzu.edu.cn/new2021/xdetails.jsp?urltype=news.NewsContentUrl&wbtreeid=1276&wbnewsid=44334",
      "source": "教务处",
      "source_id": "jwc",
      "campus": true,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于2026-2027学年第1学期期末考试安排的通知",
      "url": "https://jwc.wzu.edu.cn/new2021/xdetails.jsp?urltype=news.NewsContentUrl&wbtreeid=1276&wbnewsid=44204",
      "source": "教务处",
      "source_id": "jwc",
      "campus": true,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于2026-2027学年第二学期 《体态健康管理》课程提前报名的通知",
      "url": "https://jwc.wzu.edu.cn/new2021/xdetails.jsp?urltype=news.NewsContentUrl&wbtreeid=1276&wbnewsid=44174",
      "source": "教务处",
      "source_id": "jwc",
      "campus": true,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于2027年英语专业四、八级统测报名的通知",
      "url": "https://jwc.wzu.edu.cn/new2021/xdetails.jsp?urltype=news.NewsContentUrl&wbtreeid=1276&wbnewsid=44124",
      "source": "教务处",
      "source_id": "jwc",
      "campus": true,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "操场上的“实战期中考试”",
      "url": "https://ems.wzu.edu.cn/info/1082/33847.htm",
      "source": "经济与管理学院",
      "source_id": "ems",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "温州法商学院第十一期公益培训开班",
      "url": "https://ems.wzu.edu.cn/info/1082/45257.htm",
      "source": "经济与管理学院",
      "source_id": "ems",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "2025-2026第二学期期末集中考试安排细表...",
      "url": "https://ems.wzu.edu.cn/info/1084/43097.htm",
      "source": "经济与管理学院",
      "source_id": "ems",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "2026数安大会平行论坛投融资对接会...",
      "url": "https://ems.wzu.edu.cn/info/1083/42457.htm",
      "source": "经济与管理学院",
      "source_id": "ems",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "2026年上半年大学英语四、六级口语考试...",
      "url": "https://ems.wzu.edu.cn/info/1084/42237.htm",
      "source": "经济与管理学院",
      "source_id": "ems",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "马克思主义学院2027届研究生省、校、院级优秀毕业生 预评工作通知",
      "url": "https://marx.wzu.edu.cn/info/1064/29776.htm",
      "source": "马克思主义学院",
      "source_id": "marx",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于举办温州大学马克思主义学院第十八届大学生职业规划大赛的通知",
      "url": "https://marx.wzu.edu.cn/info/1064/29626.htm",
      "source": "马克思主义学院",
      "source_id": "marx",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "【时间变更通知】第四届全国马克思主义基本...",
      "url": "https://marx.wzu.edu.cn/info/1043/10386.htm",
      "source": "马克思主义学院",
      "source_id": "marx",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于举办温州大学第十四届“金太阳杯”思想政治理论 知识竞赛的通知",
      "url": "https://marx.wzu.edu.cn/info/1064/29526.htm",
      "source": "马克思主义学院",
      "source_id": "marx",
      "campus": false,
      "category": "竞赛",
      "grades": [
        "2025"
      ],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "第四届全国马克思主义基本原理学术研讨班通知",
      "url": "https://marx.wzu.edu.cn/info/1043/10376.htm",
      "source": "马克思主义学院",
      "source_id": "marx",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于做好我院2027届研究生优秀毕业生预评工作的通知",
      "url": "https://tyxy.wzu.edu.cn/info/1145/33462.htm",
      "source": "体育与健康学院",
      "source_id": "tyxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "温州大学男子排球队斩获省大运会首个比赛冠军",
      "url": "https://tyxy.wzu.edu.cn/info/1011/30712.htm",
      "source": "体育与健康学院",
      "source_id": "tyxy",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于申请2026-2027学年学费减免的通知",
      "url": "https://tyxy.wzu.edu.cn/info/1145/33432.htm",
      "source": "体育与健康学院",
      "source_id": "tyxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "我校武术队在省第七届太极推手大赛中喜获佳绩",
      "url": "https://tyxy.wzu.edu.cn/info/1009/10237.htm",
      "source": "体育与健康学院",
      "source_id": "tyxy",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "【转】关于申请2026年青山慈善基金会温州大学助学金的通知",
      "url": "https://hum.wzu.edu.cn/info/1054/57462.htm",
      "source": "人文学院",
      "source_id": "hum",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于温州大学人文学院2026年“挑战杯”大学生课外学术科技作...",
      "url": "https://hum.wzu.edu.cn/info/1054/57382.htm",
      "source": "人文学院",
      "source_id": "hum",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "第二十二届民间文化青年论坛(第三 7月7日至8日,“第二十二届民间文化青年论坛(第三季)2",
      "url": "https://hum.wzu.edu.cn/info/1051/48182.htm",
      "source": "人文学院",
      "source_id": "hum",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "2026-2027学年第一学期技能帮扶资助申请的通知",
      "url": "https://hum.wzu.edu.cn/info/1054/57352.htm",
      "source": "人文学院",
      "source_id": "hum",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "文心铸魂·初心 | 人文学院开展党务专题培训会议",
      "url": "https://hum.wzu.edu.cn/info/1044/54462.htm",
      "source": "人文学院",
      "source_id": "hum",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于温州大学化学与材料工程学院学生会换届选举通知",
      "url": "https://chem.wzu.edu.cn/info/2539/74478.htm",
      "source": "化学与材料工程学院",
      "source_id": "chem",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "第二百八十六期瓯江学术论坛预告--澳大利亚伍伦贡大学李佳阳研究员",
      "url": "https://chem.wzu.edu.cn/info/2598/78268.htm",
      "source": "化学与材料工程学院",
      "source_id": "chem",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于共青团温州大学化学与材料工程学院委员会换届选举的通知",
      "url": "https://chem.wzu.edu.cn/info/2539/74468.htm",
      "source": "化学与材料工程学院",
      "source_id": "chem",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于举办温州大学2026年师范生教学技能单项竞赛(化学组)的通知",
      "url": "https://chem.wzu.edu.cn/info/2538/78078.htm",
      "source": "化学与材料工程学院",
      "source_id": "chem",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "生命与环境科学学院关于2026-2027学年第1学期期末考试安排的通知",
      "url": "https://shxy.wzu.edu.cn/info/1030/164311.htm",
      "source": "生命与环境科学学院",
      "source_id": "shxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于举办温州大学2021-2022学年第2学期师范生教学技能单项竞赛暨校赛选拔赛(生物科学组)的通知",
      "url": "https://shxy.wzu.edu.cn/info/1035/99801.htm",
      "source": "生命与环境科学学院",
      "source_id": "shxy",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "西藏昌都市2026年三江水电开发移民工作第二期培训班在我校举办",
      "url": "https://shxy.wzu.edu.cn/info/1071/163851.htm",
      "source": "生命与环境科学学院",
      "source_id": "shxy",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于2026-2027学年第一学期期中及前8周考试的通知",
      "url": "https://shxy.wzu.edu.cn/info/1030/162291.htm",
      "source": "生命与环境科学学院",
      "source_id": "shxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "生环学院举办第十二届“挑战杯”大学生课外学术科技作品竞赛",
      "url": "https://shxy.wzu.edu.cn/info/1035/163881.htm",
      "source": "生命与环境科学学院",
      "source_id": "shxy",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "2026-11-25 / 【转】关于开展2026年温州大学大学生创新创业训练计划项目立项申报推荐工作的通知",
      "url": "https://cace.wzu.edu.cn/info/1862/163165.htm",
      "source": "建筑工程学院",
      "source_id": "cace",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "2026-2027学年第一学期中共温州大学委员会党校 学院分党校(南校联合)党员发展对象培训班圆满举行",
      "url": "https://cace.wzu.edu.cn/info/1622/163115.htm",
      "source": "建筑工程学院",
      "source_id": "cace",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "全省滩涂整治工程技术与全寿命智能监测重点实验室2026年度开放课题批准通知",
      "url": "https://cace.wzu.edu.cn/info/1702/158825.htm",
      "source": "建筑工程学院",
      "source_id": "cace",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "岩土工程测试与防灾减灾技术科技创新论坛日程发布 2026-10-30",
      "url": "https://cace.wzu.edu.cn/info/1852/162465.htm",
      "source": "建筑工程学院",
      "source_id": "cace",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "全省滩涂整治工程技术与全寿命智能监测重点实验室2026年度开放项目申报通知",
      "url": "https://cace.wzu.edu.cn/info/1702/157895.htm",
      "source": "建筑工程学院",
      "source_id": "cace",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "温州大学关于开展2025年温州大学美术与设计学院大学生科技创新奖励申报活动的通知",
      "url": "https://art.wzu.edu.cn/info/1274/23492.htm",
      "source": "美术与设计学院",
      "source_id": "art",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于举办温州大学美术与设计学院 国际大学生创新大赛(2026)的通知",
      "url": "https://art.wzu.edu.cn/info/1274/23632.htm",
      "source": "美术与设计学院",
      "source_id": "art",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "教师培训【油画风景写生...",
      "url": "https://art.wzu.edu.cn/info/1162/9413.htm",
      "source": "美术与设计学院",
      "source_id": "art",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "美术与设计学院关于申请2026年青山慈善...",
      "url": "https://art.wzu.edu.cn/info/1106/27252.htm",
      "source": "美术与设计学院",
      "source_id": "art",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于举办温州大学第十三届“挑战杯”大学生创业计划竞赛的通知",
      "url": "https://art.wzu.edu.cn/info/1274/23482.htm",
      "source": "美术与设计学院",
      "source_id": "art",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "2026-10-28关于做好温州大学创新创业学院2027届研究生优秀毕业生预评工作的通知",
      "url": "https://cyxy.wzu.edu.cn/info/1015/14044.htm",
      "source": "创新创业学院",
      "source_id": "cyxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "2026-09-22关于组织开展温州大学创新创业学院第十二届“挑战杯”大学生课外学术科技作品竞赛和2027年度...",
      "url": "https://cyxy.wzu.edu.cn/info/1015/13584.htm",
      "source": "创新创业学院",
      "source_id": "cyxy",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "2026-09-25创新创业学院关于做好2026年研究生国家奖学金评审工作的通知",
      "url": "https://cyxy.wzu.edu.cn/info/1015/14004.htm",
      "source": "创新创业学院",
      "source_id": "cyxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "温州大学华侨学院关于做好2027届研究生优秀毕业生评选(预评)工作的通知",
      "url": "https://hqxy.wzu.edu.cn/info/1163/10723.htm",
      "source": "华侨学院",
      "source_id": "hqxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "温州大学华侨学院关于组织开展第十二届“挑战杯”大学生课外学术科技作品竞赛院赛暨2027年度学生科研课题申报工作的通知",
      "url": "https://hqxy.wzu.edu.cn/info/1163/10583.htm",
      "source": "华侨学院",
      "source_id": "hqxy",
      "campus": false,
      "category": "竞赛",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "共话AI时代的华文教育——2025年海外华校校长圆桌论坛暨第四届欧...",
      "url": "https://hqxy.wzu.edu.cn/info/1155/5413.htm",
      "source": "华侨学院",
      "source_id": "hqxy",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "温州大学华侨学院2027年硕士研究生招生考试科目参考书",
      "url": "https://hqxy.wzu.edu.cn/info/1163/8753.htm",
      "source": "华侨学院",
      "source_id": "hqxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "温州大学华侨学院2027年硕士研究生招生考试(初试)业务课考试大纲",
      "url": "https://hqxy.wzu.edu.cn/info/1163/8763.htm",
      "source": "华侨学院",
      "source_id": "hqxy",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "关于申请2025-2026学年国家励志奖学金的通知",
      "url": "https://sbq.wzu.edu.cn/info/1227/20089.htm",
      "source": "苏步青学院",
      "source_id": "sbq",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "苏步青学院开展第三届学生学术论坛暨“新生研讨课”项目路演",
      "url": "https://sbq.wzu.edu.cn/info/1102/10499.htm",
      "source": "苏步青学院",
      "source_id": "sbq",
      "campus": false,
      "category": "讲座与活动",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    },
    {
      "title": "032026.12 关于申报2027/2028学年教职工进修学习计划的通知(转)",
      "url": "https://sbq.wzu.edu.cn/info/1103/20429.htm",
      "source": "苏步青学院",
      "source_id": "sbq",
      "campus": false,
      "category": "报名与申报",
      "grades": [],
      "actions": [],
      "body_status": "link_only"
    }
  ],
  "sources": [
    {
      "id": "jwc",
      "name": "教务处",
      "url": "https://jwc.wzu.edu.cn/index.htm",
      "read": 0,
      "link_only": 6,
      "listed": 6,
      "pending": false
    },
    {
      "id": "lib",
      "name": "图书馆",
      "url": "https://lib.wzu.edu.cn/",
      "read": 0,
      "link_only": 3,
      "listed": 3,
      "pending": false
    },
    {
      "id": "ems",
      "name": "经济与管理学院",
      "url": "https://ems.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "fxy",
      "name": "法学院（纪检监察学院）",
      "url": "https://fxy.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "marx",
      "name": "马克思主义学院",
      "url": "https://marx.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "jsjyxy",
      "name": "教育学院（教师教育学院）",
      "url": "https://jsjyxy.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "tyxy",
      "name": "体育与健康学院",
      "url": "https://tyxy.wzu.edu.cn/",
      "read": 0,
      "link_only": 4,
      "listed": 4,
      "pending": false
    },
    {
      "id": "hum",
      "name": "人文学院",
      "url": "https://hum.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "wgyxy",
      "name": "外国语学院",
      "url": "https://wgyxy.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "slxy",
      "name": "数理学院",
      "url": "https://slxy.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "chem",
      "name": "化学与材料工程学院",
      "url": "https://chem.wzu.edu.cn/",
      "read": 0,
      "link_only": 4,
      "listed": 4,
      "pending": false
    },
    {
      "id": "shxy",
      "name": "生命与环境科学学院",
      "url": "https://shxy.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "jdxy",
      "name": "机电工程学院",
      "url": "https://jdxy.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "eee",
      "name": "电气与电子工程学院",
      "url": "https://eee.wzu.edu.cn/",
      "read": 1,
      "link_only": 5,
      "listed": 6,
      "pending": false
    },
    {
      "id": "ai",
      "name": "计算机与人工智能学院",
      "url": "https://ai.wzu.edu.cn/",
      "read": 3,
      "link_only": 4,
      "listed": 7,
      "pending": false
    },
    {
      "id": "cace",
      "name": "建筑工程学院",
      "url": "https://cace.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "yyxy",
      "name": "音乐学院",
      "url": "https://yyxy.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "art",
      "name": "美术与设计学院",
      "url": "https://art.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "cie",
      "name": "国际教育学院（留学生教育与管理部）",
      "url": "https://cie.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "cyxy",
      "name": "创新创业学院",
      "url": "https://cyxy.wzu.edu.cn/",
      "read": 0,
      "link_only": 3,
      "listed": 3,
      "pending": false
    },
    {
      "id": "hqxy",
      "name": "华侨学院",
      "url": "https://hqxy.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "ruian",
      "name": "瑞安研究生院",
      "url": "https://ruian.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    },
    {
      "id": "sbq",
      "name": "苏步青学院",
      "url": "https://sbq.wzu.edu.cn/",
      "read": 0,
      "link_only": 3,
      "listed": 3,
      "pending": false
    },
    {
      "id": "wdcj",
      "name": "继续教育学院（技术与管理人才培训中心）",
      "url": "https://wdcj.wzu.edu.cn/",
      "read": 0,
      "link_only": 5,
      "listed": 5,
      "pending": false
    }
  ],
  "colleges": [
    {
      "id": "ems",
      "name": "经济与管理学院"
    },
    {
      "id": "fxy",
      "name": "法学院（纪检监察学院）"
    },
    {
      "id": "marx",
      "name": "马克思主义学院"
    },
    {
      "id": "jsjyxy",
      "name": "教育学院（教师教育学院）"
    },
    {
      "id": "tyxy",
      "name": "体育与健康学院"
    },
    {
      "id": "hum",
      "name": "人文学院"
    },
    {
      "id": "wgyxy",
      "name": "外国语学院"
    },
    {
      "id": "slxy",
      "name": "数理学院"
    },
    {
      "id": "chem",
      "name": "化学与材料工程学院"
    },
    {
      "id": "shxy",
      "name": "生命与环境科学学院"
    },
    {
      "id": "jdxy",
      "name": "机电工程学院"
    },
    {
      "id": "eee",
      "name": "电气与电子工程学院"
    },
    {
      "id": "ai",
      "name": "计算机与人工智能学院"
    },
    {
      "id": "cace",
      "name": "建筑工程学院"
    },
    {
      "id": "yyxy",
      "name": "音乐学院"
    },
    {
      "id": "art",
      "name": "美术与设计学院"
    },
    {
      "id": "cie",
      "name": "国际教育学院（留学生教育与管理部）"
    },
    {
      "id": "cyxy",
      "name": "创新创业学院"
    },
    {
      "id": "hqxy",
      "name": "华侨学院"
    },
    {
      "id": "ruian",
      "name": "瑞安研究生院"
    },
    {
      "id": "sbq",
      "name": "苏步青学院"
    },
    {
      "id": "wdcj",
      "name": "继续教育学院（技术与管理人才培训中心）"
    }
  ],
  "updated": "2026-12-03T19:39:02.174841+08:00"
};
  } catch {
    snapshotError = true;
  }
  if (snapshot.colleges.length && !snapshot.colleges.some(college => college.id === subscription.college)) {
    setCollegeOptions(welcomeForm);
    if (!welcome.open) welcome.showModal();
  }
  render();
  checkAlarms();
}

load();
setInterval(() => {
  render();
  checkAlarms();
}, 60_000);

