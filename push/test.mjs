/* проверка без сети: выбор напоминания по времени и состоянию + шифрование пуша для настоящих ключей подписки */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import webpush from "web-push";
import { kindAt, plan } from "./send.mjs";

const at = (h, m = 0) => new Date(Date.UTC(2026, 11, 10, h - 5, m));            // местное (Астана) → UTC
/* день смены: чт 2026-12-10, пт 11-е, сб 12-е, вс 13-е; пн 7-е, вт 8-е, ср 9-е */
const D = { mon: "2026-12-07", tue: "2026-12-08", wed: "2026-12-09", thu: "2026-12-10", fri: "2026-12-11", sat: "2026-12-12", sun: "2026-12-13" };
const st = (day, o = {}) => ({ ok: true, work: true, day, total: 12, missS: ["a", "b", "c"], missE: ["a"], subs: [], ...o });
const kinds = (day, hh) => hh.map(([h, m]) => kindAt(at(h, m), day)).join("");

/* начало смены: чт, пт, сб, вс вечером; пн–ср — нет */
for (const d of [D.thu, D.fri, D.sat, D.sun]) { assert.equal(kindAt(at(15, 30), d), "s"); assert.equal(kindAt(at(22, 30), d), "s"); assert.equal(kindAt(at(22, 50), d), "s"); assert.equal(kindAt(at(23, 0), d), ""); }
for (const d of [D.mon, D.tue, D.wed]) assert.equal(kindAt(at(16, 30), d) + kindAt(at(2, 0), d) + kindAt(at(5, 0), d), "", "пн–ср — тишина");
/* конец смены пт и сб (утро сб и вс): 04:00–08:00 */
for (const d of [D.fri, D.sat]) { assert.equal(kindAt(at(3, 30), d), ""); assert.equal(kindAt(at(4, 0), d), "e"); assert.equal(kindAt(at(8, 0), d), "e"); assert.equal(kindAt(at(9, 0), d), ""); assert.equal(kindAt(at(1, 0), d), "", "ночью смена ещё идёт"); }
/* конец смены чт и вс (ночь пт и пн): 01:00–04:00 */
for (const d of [D.thu, D.sun]) { assert.equal(kindAt(at(0, 30), d), ""); assert.equal(kindAt(at(1, 0), d), "e"); assert.equal(kindAt(at(4, 0), d), "e"); assert.equal(kindAt(at(4, 20), d), "e", "запуск GitHub с опозданием"); assert.equal(kindAt(at(5, 0), d), ""); assert.equal(kindAt(at(8, 0), d), ""); }
assert.equal(kindAt(at(12, 0), D.thu), "", "днём — тишина");

assert.match(plan(st(D.thu), at(16, 30)).body, /начала смены: 3 точки/);
assert.match(plan(st(D.fri), at(5, 0)).body, /конца смены: 1 точка/);
assert.equal(plan(st(D.thu), at(2, 0)).kind, "e"); assert.equal(plan(st(D.sun), at(3, 30)).kind, "e");
assert.equal(plan(st(D.thu, { missS: [] }), at(16, 30)), null, "всё внесено — молчим");
assert.equal(plan(st(D.fri, { missE: [] }), at(5, 0)), null);
assert.equal(plan(st(D.thu, { work: false }), at(16, 30)), null, "журнал ещё не начался — молчим");
assert.equal(plan({ ok: false }, at(16, 30)), null);

/* пуш шифруется для подписки с настоящими P-256-ключами (как у телефона) */
const ecdh = crypto.createECDH("prime256v1"); ecdh.generateKeys();
const keys = { p256dh: ecdh.getPublicKey().toString("base64url"), auth: crypto.randomBytes(16).toString("base64url") };
const v = webpush.generateVAPIDKeys();
webpush.setVapidDetails("mailto:t@example.com", v.publicKey, v.privateKey);
const d = webpush.generateRequestDetails({ endpoint: "https://web.push.apple.com/QWERTYUIOP1234567890", keys }, JSON.stringify({ title: "x" }), { TTL: 1500, urgency: "high" });
assert.equal(d.method, "POST"); assert.ok(d.body.length > 20); assert.match(d.headers.Authorization, /^vapid /);
console.log("push: всё прошло");
