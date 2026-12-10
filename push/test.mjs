/* проверка без сети: выбор напоминания по времени и состоянию + шифрование пуша для настоящих ключей подписки */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import webpush from "web-push";
import { kindAt, plan } from "./send.mjs";

const at = (h, m = 0) => new Date(Date.UTC(2026, 11, 10, h - 5, m));            // местное (Астана) → UTC
assert.equal(kindAt(at(15, 30)), "s"); assert.equal(kindAt(at(22, 40)), "s"); assert.equal(kindAt(at(23, 0)), "");
assert.equal(kindAt(at(1, 0)), ""); assert.equal(kindAt(at(3, 30)), ""); assert.equal(kindAt(at(4, 0)), "e"); assert.equal(kindAt(at(8, 0)), "e"); assert.equal(kindAt(at(9, 30)), ""); assert.equal(kindAt(at(14, 0)), "");

/* день смены: чт 2026-12-10, пт 11-е, сб 12-е; пн 7-е, ср 9-е */
const st = (day, o = {}) => ({ ok: true, work: true, day, total: 12, missS: ["a", "b", "c"], missE: ["a"], subs: [], ...o });
const THU = "2026-12-10", FRI = "2026-12-11", SAT = "2026-12-12";
assert.equal(plan(st(THU), at(16, 30)).kind, "s");
assert.match(plan(st(THU), at(16, 30)).body, /начала смены: 3 точки/);
assert.equal(plan(st(FRI), at(16, 30)).kind, "s"); assert.equal(plan(st(SAT), at(16, 30)).kind, "s");
assert.equal(plan(st("2026-12-13"), at(16, 30)).kind, "s", "вечер воскресенья — начало смены");
for (const d of ["2026-12-07", "2026-12-08", "2026-12-09"]) assert.equal(plan(st(d), at(16, 30)), null, "пн–ср — не работаем");
assert.equal(plan(st("2026-12-13"), at(5, 0)), null, "утро пн (конец воскресной смены) — молчим");
assert.match(plan(st(FRI), at(5, 0)).body, /конца смены: 1 точка/, "сб утром — конец пятничной смены");
assert.equal(plan(st(SAT), at(7, 30)).kind, "e", "вс утром — конец субботней смены");
assert.equal(plan(st(THU), at(5, 0)), null, "утро пт (конец четверга) — молчим");
assert.equal(plan(st(FRI), at(2, 0)), null, "до 04:00 — молчим");
assert.equal(plan(st(THU, { missS: [] }), at(16, 30)), null, "всё внесено — молчим");
assert.equal(plan(st(FRI, { missE: [] }), at(5, 0)), null);
assert.equal(plan(st(THU, { work: false }), at(16, 30)), null, "сервер сказал «не рабочий» — молчим");
assert.equal(plan(st(THU), at(12, 0)), null, "вне окон — молчим");
assert.equal(plan({ ok: false }, at(16, 30)), null);

/* пуш шифруется для подписки с настоящими P-256-ключами (как у телефона) */
const ecdh = crypto.createECDH("prime256v1"); ecdh.generateKeys();
const keys = { p256dh: ecdh.getPublicKey().toString("base64url"), auth: crypto.randomBytes(16).toString("base64url") };
const v = webpush.generateVAPIDKeys();
webpush.setVapidDetails("mailto:t@example.com", v.publicKey, v.privateKey);
const d = webpush.generateRequestDetails({ endpoint: "https://web.push.apple.com/QWERTYUIOP1234567890", keys }, JSON.stringify({ title: "x" }), { TTL: 1500, urgency: "high" });
assert.equal(d.method, "POST"); assert.ok(d.body.length > 20); assert.match(d.headers.Authorization, /^vapid /);
console.log("push: всё прошло");
