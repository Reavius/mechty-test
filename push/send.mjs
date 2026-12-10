/* Напоминание о холодильниках: GitHub Actions запускает это по расписанию (.github/workflows/fridge-push.yml).
   Спрашивает у Apps Script состояние журнала, и если в окне напоминаний чего-то не внесено — шлёт пуш всем подписанным телефонам.
   Время считаем по Астане (UTC+5), как журнал. Секреты — только из переменных окружения (GitHub Secrets). */
import webpush from "web-push";
import { fileURLToPath } from "node:url";

const OFFSET = 5 * 3600e3;                         // Астана
const mins = d => { const t = new Date(d.getTime() + OFFSET); return t.getUTCHours() * 60 + t.getUTCMinutes(); };

/* График (Астана). День смены — как в журнале: открывается в 14:00, ночь и утро ещё относятся к нему.
   Начало смены («s»): чт, пт, сб, вс вечером, 15:30–22:30 раз в час.
   Конец смены («e»): пт и сб смены длятся до утра — напоминаем утром следующего дня с 04:00 до 08:00;
   чт и вс закрываются в ту же ночь — с 01:00 до 04:00. Каждые 30 минут, пока не внесено. Пн–ср — тишина.
   Расписание запусков — в workflow; здесь окна считаются по времени с запасом, чтобы опоздавший на минуты запуск GitHub не потерялся. */
const START_DAYS = [4, 5, 6, 0], END_LATE = [5, 6], END_NIGHT = [4, 0];
const dow = day => new Date(day + "T12:00:00Z").getUTCDay();
export const kindAt = (now, day) => {
  const m = mins(now), d = dow(day);
  if (m >= 15 * 60 && m < 23 * 60) return START_DAYS.includes(d) ? "s" : "";
  if (END_LATE.includes(d)) return m >= 240 && m < 9 * 60 ? "e" : "";
  if (END_NIGHT.includes(d)) return m >= 55 && m < 270 ? "e" : "";
  return "";
};

const word = (n, a, b, c) => { const m = n % 100, k = n % 10; return n + " " + (m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c); };

/* что слать (или null): state — ответ Apps Script (pushState) */
export function plan(state, now) {
  if (!state || !state.ok || !state.work) return null;
  const kind = kindAt(now, state.day);
  if (!kind) return null;
  const miss = kind === "s" ? state.missS : state.missE;
  if (!miss || !miss.length) return null;
  return {
    kind,
    title: "Холодильники",
    body: (kind === "s" ? "Не внесена температура начала смены" : "Не внесена температура конца смены") + ": " + word(miss.length, "точка", "точки", "точек") + ". Откройте «Холодильники» и впишите цифры.",
    tag: "fridges-" + kind,
  };
}

async function ask(url, body) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error("Apps Script ответил " + r.status);
  return r.json();
}

async function main() {
  const env = k => { const v = process.env[k]; if (!v) throw new Error("нет переменной " + k); return v; };
  const url = env("APPS_URL"), secret = env("PUSH_SECRET");
  const st = await ask(url, { push: "state", secret });
  if (!st.ok) throw new Error("Apps Script: " + (st.error || "ошибка"));
  const now = new Date(), test = process.env.PUSH_TEST === "true";
  const msg = test ? { kind: "t", title: "Холодильники", body: "Проверка уведомлений: если вы это видите, напоминания будут приходить.", tag: "fridges-test" } : plan(st, now);
  console.log(`${now.toISOString()} · по журналу ${st.time}, день ${st.day}, рабочий: ${st.work}, не внесено: начало ${st.missS.length}, конец ${st.missE.length}, подписок ${st.subs.length}`);
  if (!msg) { console.log("Напоминание не нужно."); return; }
  if (!st.subs.length) { console.log("Некому слать: нет подписок."); return; }

  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@example.com", env("VAPID_PUBLIC"), env("VAPID_PRIVATE"));
  const payload = JSON.stringify({ title: msg.title, body: msg.body, tag: msg.tag, url: "./#bartenders" });
  const gone = []; let ok = 0, fail = 0;
  await Promise.all(st.subs.map(async s => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 1500, urgency: "high" });
      ok++;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) gone.push(s.endpoint);
      else { fail++; console.error("Не ушло (" + (s.who || "?") + "): " + (e.statusCode || "") + " " + String(e.body || e.message).slice(0, 120)); }
    }
  }));
  console.log(`Отправлено: ${ok}, устарело: ${gone.length}, ошибок: ${fail}`);
  if (gone.length) await ask(url, { push: "drop", secret, endpoints: gone });
  if (fail && !ok) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch(e => { console.error(e.message); process.exit(1); });
