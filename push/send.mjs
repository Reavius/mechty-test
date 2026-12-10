/* Напоминание о холодильниках: GitHub Actions запускает это по расписанию (.github/workflows/fridge-push.yml).
   Спрашивает у Apps Script состояние журнала, и если в окне напоминаний чего-то не внесено — шлёт пуш всем подписанным телефонам.
   Время считаем по Астане (UTC+5), как журнал. Секреты — только из переменных окружения (GitHub Secrets). */
import webpush from "web-push";
import { fileURLToPath } from "node:url";

const OFFSET = 5 * 3600e3;                         // Астана
const hourAt = d => new Date(d.getTime() + OFFSET).getUTCHours();

/* какое напоминание сейчас: «s» — начало смены (15:30–22:30), «e» — конец смены (04:00–08:00); расписание — в workflow, здесь только по часу,
   чтобы опоздавший на минуты запуск GitHub всё равно попал в своё окно */
export const kindAt = d => { const h = hourAt(d); return h >= 15 && h <= 22 ? "s" : h >= 4 && h <= 8 ? "e" : ""; };

/* дни смен: начало — чт, пт, сб (так же рабочие дни журнала); конец смены напоминаем только утром сб и вс — это смены пт и сб (день смены — пт, сб) */
const START_DAYS = [4, 5, 6], END_DAYS = [5, 6];
const dow = day => new Date(day + "T12:00:00Z").getUTCDay();

const word = (n, a, b, c) => { const m = n % 100, k = n % 10; return n + " " + (m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c); };

/* что слать (или null): state — ответ Apps Script (pushState) */
export function plan(state, now) {
  if (!state || !state.ok || !state.work) return null;
  const kind = kindAt(now), d = dow(state.day);
  if (kind === "s" ? !START_DAYS.includes(d) : kind === "e" ? !END_DAYS.includes(d) : true) return null;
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
