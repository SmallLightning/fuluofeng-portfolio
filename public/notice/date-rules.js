const fullDate = /\b(20\d{2})[年.\/-](\d{1,2})[月.\/-](\d{1,2})(?:日|号)?(?:[Tt\s]*(?:\((?:周|星期)[一二三四五六日天]\)\s*)?(凌晨|早上|上午|下午|中午|傍晚|晚上|晚)?\s*(\d{1,2})\s*(?::\s*(\d{2})|(点|时)(?:\s*(\d{1,2})\s*(?:分|分钟)?)?))?/g;
const unclearDate = /待定|待通知|另行通知|未确定|暂定|预计|不确定|可能|以.{0,30}为准/;
const pad = number => String(number).padStart(2, "0");

function readDate(match, before) {
  const [, year, month, day, period, rawHour, colonMinutes, , chineseMinutes] = match;
  const parsed = new Date(Date.UTC(+year, +month - 1, +day));
  if (parsed.getUTCMonth() + 1 !== +month || parsed.getUTCDate() !== +day) return null;
  let date = parsed.toISOString().slice(0, 10);
  if (rawHour === undefined) return {date, time: "", boundary: before ? "before" : "inclusive"};
  let hour = +rawHour;
  const minute = +(colonMinutes || chineseMinutes || "0");
  if (minute > 59 || hour > 24 || (hour === 24 && (minute || period))) return null;
  const morning = ["凌晨", "早上", "上午"].includes(period);
  const evening = ["下午", "傍晚", "晚上", "晚"].includes(period);
  if (period === "中午" && hour === 1) hour = 13;
  if ((morning && hour >= 12) || (period === "中午" && (hour < 11 || hour > 13))) return null;
  if (evening && hour > 0 && hour < 12) hour += 12;
  if (evening && hour === 0) return null;
  if (hour === 24) {
    date = new Date(parsed.getTime() + 86_400_000).toISOString().slice(0, 10);
    hour = 0;
  }
  return {date, time: pad(hour) + ":" + pad(minute), boundary: "inclusive"};
}
