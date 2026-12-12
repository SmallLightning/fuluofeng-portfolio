const NOTICE_CLOCKS = [
  ["registration", "报名时间"],
  ["event", "进行时间"],
  ["cutoff", "截止时间"],
  ["other", "时间用途待核对"],
];
const DRAFT_FIELD = /^(通知标题|事项标题|标题|办理事项|事项|下一步|行动要求|操作要求|要做什么|报名方式|参加方式|办理方式|提交方式|报名对象|参赛对象|参加对象|参与对象|适用对象|面向对象|办理对象|对象|地点|活动地点|举办地点|办理地点|提交地点|领取地点|地址|来源|原文链接|通知链接|链接|网址|出处|原文|备注|说明)\s*[:：]\s*/;
const DRAFT_NUMBER = /^(?:[一二三四五六七八九十]+[、.．]|\([一二三四五六七八九十\d]{1,3}\)|\d{1,2}[、.)](?=\s|[^\d]))\s*/;
const DRAFT_ACTION = /报名|提交|送交|交表|填写|填报|领取|缴费|登记|申请|上交|上传|确认|签到|打卡|报到|完成|携带|参加|反馈|补交|核对/;
const DRAFT_DIRECTIVE = /请|须|应于|需要|务必|必须|有意|自行/;
const REGISTRATION_NAME = "(?:报名|登记|预约|注册|网上报名|线上报名)(?:起止时间|时间|日期|期间|时段|窗口|开始|结束|开放|开启)";
const EVENT_NAME = "(?:进行|活动|参加|开展|举办|举行|讲座|会议|竞赛|比赛|赛事|参赛|培训|宣讲|面试|考试|签到|集合|开场|直播|报到)(?:时间|日期|时段|开始时间|结束时间)";
const CUTOFF_NAME = "(?:报名缴费|报名|提交材料|提交资料|提交作品|材料提交|资料提交|作品提交|提交|交表|领取|申请|填报|缴费|办理|登记|报送)?(?:截止时间|截止日期|截止|截至|最晚时间)";
const TIME_NAMES = [CUTOFF_NAME, REGISTRATION_NAME, EVENT_NAME, "时间"].join("|");
const EXPLICIT_TIME = new RegExp("^(" + TIME_NAMES + ")(?:\\s*[:：为于到]\\s*|\\s+(?=\\S)|(?=\\d|待定|另行通知|本周|下周)|$)");
const NEXT_TIME_CLAUSE = "(?:活动|讲座|会议|比赛|培训|宣讲|面试)(?:将于|定于|于|在|安排在)|(?:报名|登记|预约)(?:请于|请在|从|自|将于|于|在)|(?:请于|请在)?(?:20\\d{2}[年./-]|\\d{1,2}月)[^，,。；;]{1,55}(?:之前|前)(?:请)?(?:报名|填写|提交|领取|缴费|确认)";
const COMMA_BOUNDARY = new RegExp("(?:[，,]\\s*|\\s+)(?=(?:" + TIME_NAMES + "|适用对象|报名对象|办理事项|地点|活动地点|来源|原文链接)\\s*(?:[:：为于]|[0-9])|" + NEXT_TIME_CLAUSE + ")");
const INLINE_TIME_TAG = new RegExp("(?:" + TIME_NAMES + ")\\s*[:：]", "g");
const DRAFT_MONTH_DAY = /(?<![\d.-])\d{1,2}月\d{1,2}(?:日|号)?/;
const DRAFT_RELATIVE = /今天|明天|后天|本周|下周|周[一二三四五六日天]|星期[一二三四五六日天]|今晚|明晚|月底|考试前|上课前/;
const DRAFT_TIME_TOKEN = /20\d{2}[年./-]\d{1,2}[月./-]\d{1,2}|\d{1,2}月\d{1,2}|\d{1,2}[:：]\d{2}|\d{1,2}[点时]/;

function excerpt(text, limit = 118) {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > limit ? line.slice(0, limit - 1).trimEnd() + "…" : line;
}

function uniqueText(values) {
  return [...new Set(values.filter(value => value))];
}

function isMultipleAudience(value) {
  return /[、，,;；/]|以及|或者|同时面向|(?:学生|同学|老师|教师|本科生|研究生|年级|级|班)(?:和|及|或)(?=\S)/.test(value);
}

function noticeParts(raw) {
  return raw.split(/[\r\n；;。]+/)
    .flatMap(line => line.split(COMMA_BOUNDARY))
    .flatMap(line => {
      const starts = [...line.matchAll(INLINE_TIME_TAG)].map(match => match.index).filter(index => index > 0);
      return [0, ...starts].map((start, index) => line.slice(start, starts[index]));
    })
    .map(rawPart => {
      const text = rawPart.normalize("NFKC").trim().replace(DRAFT_NUMBER, "");
      return {raw: rawPart.trim(), text};
    }).filter(part => part.text);
}

function noticeTimeRole(text) {
  const labelMatch = text.match(EXPLICIT_TIME);
  if (labelMatch) {
    const [, label] = labelMatch;
    const value = text.slice(labelMatch[0].length).trim();
    if (/截止|截至|最晚/.test(label)) {
      return {kind: "cutoff", value: /^(?:截止|截至|最晚)/.test(label) ? value : label + "：" + value};
    }
    const timeValue = value && /开始|结束|开放|开启|签到|集合|报到/.test(label) ? label + "：" + value : value;
    if (new RegExp(REGISTRATION_NAME).test(label)) return {kind: "registration", value: timeValue};
    if (new RegExp(EVENT_NAME).test(label)) return {kind: "event", value: timeValue};
    return {kind: "other", value};
  }
  const hasTime = DRAFT_TIME_TOKEN.test(text) || DRAFT_RELATIVE.test(text) || unclearDate.test(text);
  if (!hasTime) return null;
  if (/截止|截至|最迟|最晚|不晚于/.test(text) ||
      (DRAFT_ACTION.test(text) && /(?:日|号|\d{2}|点|时|分|今晚|明晚|考试|上课|月底)\s*(?:之前|前)/.test(text))) {
    return {kind: "cutoff", value: text};
  }
  if (/(?:报名|登记|预约|注册)(?:通道)?(?:自|从|于|在|将于|开放|开始|开启)|(?:开始|开放)(?:报名|登记|预约)/.test(text)) {
    return {kind: "registration", value: text};
  }
  if (/举行|举办|进行|开展|开场|开讲|开考|开始直播|开始培训|集合|签到/.test(text)) {
    return {kind: "event", value: text};
  }
  return null;
}

function deadlineFromTimeline(raw) {
  const options = new Map();
  let invalid = false;
  for (const line of raw.split(/\r?\n/).map(text => text.normalize("NFKC").trim()).filter(Boolean)) {
    if (unclearDate.test(line)) {
      invalid = true;
      continue;
    }
    const dates = [...line.matchAll(fullDate)];
    const unparsed = line.replace(fullDate, "").replace(/\([周星期一二三四五六日天]+\)/g, "");
    if (dates.length !== 1 || DRAFT_TIME_TOKEN.test(unparsed) || DRAFT_RELATIVE.test(unparsed)) {
      invalid = true;
      continue;
    }
    const [matched] = dates;
    const trailing = line.slice(matched.index + matched[0].length);
    const before = /^\s*(?:\([^)]{1,15}\)\s*)?(?:之前|前)/.test(trailing);
    const value = readDate(matched, before);
    const weekday = (matched[0] + trailing.slice(0, 12)).match(/\((?:星期|周)([日天一二三四五六])\)/);
    const base = readDate(matched.slice(0, 4), false);
    if (!value || (weekday && "日一二三四五六"[new Date(base.date + "T00:00:00Z").getUTCDay()] !== weekday[1].replace("天", "日"))) {
      invalid = true;
      continue;
    }
    options.set(JSON.stringify(value), value);
  }
  const confirmed = !invalid && options.size === 1 ? options.values().next().value : null;
  return {
    date: confirmed?.date || "", time: confirmed?.time || "", boundary: confirmed?.boundary || "inclusive",
    dateReview: !!raw.trim() && !confirmed,
  };
}

function activityStartFromTimeline(raw, referenceDay) {
  const matches = new Map();
  const weekdayNames = "日一二三四五六";
  const dateStart = /(?<!\d)(?:(20\d{2})[年./-])?(\d{1,2})[月./-](\d{1,2})(?:日|号)?/;
  const weekLabel = /^\s*\((本周|这周|下周|上周|周|星期)([日天一二三四五六])\)\s*/;
  const clockStart = /^\s*(?:[Tt]\s*)?(凌晨|早上|上午|下午|中午|傍晚|晚上|晚)?\s*(\d{1,2})\s*(?::\s*(\d{2})|(点|时)(?:\s*(\d{1,2})\s*(?:分|分钟)?)?)/;
  for (const original of raw.split(/\r?\n/).filter(Boolean)) {
    const line = original.normalize("NFKC");
    if (/(?:^|[，,。；; ])(?:时间|日期)(?:待定|未确定|另行通知)|或(?:安排在|改为)?\s*(?:20\d{2}年|\d{1,2}月|下周|本周)/.test(line)) return null;
    const date = line.match(dateStart);
    if (!date) continue;
    const [, year, month, day] = date;
    const tail = line.slice(date.index + date[0].length);
    const weekday = tail.match(weekLabel);
    const until = tail.slice(weekday?.[0].length || 0);
    const time = until.match(clockStart);
    if (!time) return null;
    const afterTime = until.slice(time[0].length);
    if (dateStart.test(afterTime) && !/^\s*(?:至|到|—|~|～|-)/.test(afterTime)) return null;
    const weekDay = weekday ? weekdayNames.indexOf(weekday[2].replace("天", "日")) : -1;
    let calendarDay = null;

    if (year) {
      calendarDay = new Date(Date.UTC(+year, +month - 1, +day));
    } else {
      const weekOffsets = {"本周": 0, "这周": 0, "下周": 7, "上周": -7};
      if (!weekday || weekOffsets[weekday[1]] === undefined) return null;
      const reference = new Date(referenceDay + "T00:00:00Z");
      if (!Number.isFinite(reference.getTime())) return null;
      const referenceMonday = reference.getTime() - ((reference.getUTCDay() + 6) % 7) * DAY;
      calendarDay = new Date(referenceMonday + (((weekDay + 6) % 7) + weekOffsets[weekday[1]]) * DAY);
    }
    if (calendarDay.getUTCMonth() + 1 !== +month || calendarDay.getUTCDate() !== +day ||
        (weekDay >= 0 && calendarDay.getUTCDay() !== weekDay)) return null;

    const [, period, hour, minute, unit, unitMinute] = time;
    const parsed = readDate(["", calendarDay.getUTCFullYear(), month, day, period, hour, minute, unit, unitMinute], false);
    if (!parsed?.time) return null;
    const instant = Date.parse(parsed.date + "T" + parsed.time + ":00+08:00");
    const prior = matches.get(instant);
    matches.set(instant, {instant, provisional: !!prior?.provisional || /拟定|暂定|预计/.test(line)});
  }
  return matches.size === 1 ? matches.values().next().value : null;
}

function extractPersonalNotice(raw) {
  const parts = noticeParts(raw);
  const titles = [];
  const audience = [], places = [], sources = [], actions = [];
  const clockFields = Object.fromEntries(NOTICE_CLOCKS.map(([kind]) => [kind, []]));
  const clockEvidence = {};
  let evidenceAction = "";
  let waitingTime = "";
  let freeTitle = "";
  let heading = "";
  let sectionClock = "";
  for (const [index, part] of parts.entries()) {
    const {text} = part;
    const field = text.match(DRAFT_FIELD);
    if (field) {
      const value = text.slice(field[0].length).trim();
      const fieldName = field[1];
      if (/标题$/.test(fieldName)) {
        if (value) titles.push(excerpt(value, 100));
      } else if (/对象$/.test(fieldName)) audience.push(value);
      else if (/地点$|^地址$/.test(fieldName)) places.push(value);
      else if (/来源|链接|网址|出处|原文/.test(fieldName)) sources.push(value);
      else if (value && !/备注|说明/.test(fieldName)) {
        actions.push(value);
        evidenceAction ||= excerpt(part.raw);
      }
      waitingTime = "";
      continue;
    }
    const topic = text.replace(/[:：]$/, "");
    if (/^(?:报名|预约|登记)(?:安排|信息|须知|详情)?$/.test(topic)) sectionClock = "registration";
    else if (/^(?:活动|讲座|会议|比赛|竞赛|考试)(?:安排|信息|须知|详情)?$/.test(topic)) sectionClock = "event";
    else if (/^(?:办理|提交|材料|申请)(?:安排|要求|信息)$/.test(topic)) sectionClock = "";
    let temporal = noticeTimeRole(text);
    if (temporal?.kind === "other" && sectionClock) temporal = {...temporal, kind: sectionClock};
    if (waitingTime && !temporal && (DRAFT_TIME_TOKEN.test(text) || DRAFT_RELATIVE.test(text) || unclearDate.test(text))) {
      temporal = {kind: waitingTime, value: text};
    }
    waitingTime = "";
    const headingLike = !DRAFT_TIME_TOKEN.test(text) && /(?:通知|公告|安排|须知|提醒)$/.test(text);
    if (index === 0 && (!temporal || (headingLike && !EXPLICIT_TIME.test(text))) &&
        parts.length > 1 && text.length <= 65 && !DRAFT_DIRECTIVE.test(text) &&
        !/[:：、，,]|^https?:/.test(text)) {
      freeTitle = excerpt(part.raw, 100);
      continue;
    }
    if (temporal) {
      if (temporal.value) {
        clockFields[temporal.kind].push(excerpt(temporal.value, 175));
        clockEvidence[temporal.kind] ||= excerpt(part.raw);
      } else {
        waitingTime = temporal.kind;
      }
    }
    if (DRAFT_NUMBER.test(part.raw.normalize("NFKC")) && !temporal &&
        DRAFT_ACTION.test(text) && !DRAFT_DIRECTIVE.test(text) && text.length <= 30) {
      heading = text.replace(/:\s*$/, "");
      continue;
    }
    if ((!temporal || !EXPLICIT_TIME.test(text)) && DRAFT_ACTION.test(text) &&
        (DRAFT_DIRECTIVE.test(text) || temporal?.kind === "cutoff")) {
      actions.push(heading && !text.includes(heading) ? heading + "：" + text : text);
      evidenceAction ||= excerpt(part.raw);
      heading = "";
    }
    const person = text.match(/^(?:面向|适用对象(?:为)?\s*)?([^，,。:：]{2,68}?(?:同学|学生|本科生|研究生|教师|老师|各班|人员|志愿者|班委))\s*(?=请|须|需|应于|参加|可报名)/);
    const location = text.match(/(?:地点(?:为)?\s*[:：]?|(?:请)?(?:到|前往))\s*([^，,。:：]{2,45}?)(?=\s*(?:领取|签到|提交|报到|集合|举行|[，,。]|$))/) ||
      text.match(/在\s*([^，,。:：]{2,45}?)(?=\s*(?:举行|举办|进行|集合|签到|报到))/);
    const link = text.match(/https?:\/\/[^\s，,。；;）)]+/);
    if (person) audience.push(person[1].trim());
    if (location && !DRAFT_TIME_TOKEN.test(location[1])) places.push(location[1].trim());
    if (link) sources.push(link[0]);
  }
  if (uniqueText(titles).length > 1) return {multiple: true};
  const schedule = Object.fromEntries(NOTICE_CLOCKS.map(([kind]) => [kind, uniqueText(clockFields[kind]).join("\n").slice(0, 500)]));
  const action = excerpt(uniqueText(actions).join("；"), 360);
  const target = uniqueText(audience).join("；");
  const title = titles[0] || freeTitle || excerpt(action.replace(/^(?:请|须|应于)\s*/, ""), 48);
  if (!title && !action && !Object.values(schedule).some(Boolean) && !places.length && !sources.length) return null;
  return {
    title, action, audience: excerpt(target, 180), place: excerpt(uniqueText(places).join("；"), 180),
    source: excerpt(uniqueText(sources).join(" "), 300), schedule, clockEvidence, evidenceAction,
    audienceReview: uniqueText(audience).length > 1 || isMultipleAudience(target),
    ...deadlineFromTimeline(schedule.cutoff),
  };
}

