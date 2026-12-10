/* проверка без сети: выбор напоминания по времени и состоянию + шифрование пуша для настоящих ключей подписки */
import assert from "node:assert/strict";
import crypto from "node:crypto";
import webpush from "web-push";
import { kindAt, plan } from "./send.mjs";

const at = (h, m = 0) => new Date(Date.UTC(2026, 11, 10, h - 5, m));            // местное (Астана) → UTC
assert.equal(kindAt(at(15, 30)), "s"); assert.equal(kindAt(at(22, 40)), "s"); assert.equal(kindAt(at(23, 0)), "");
assert.equal(kindAt(at(1, 0)), "e"); assert.equal(kindAt(at(8, 0)), "e"); assert.equal(kindAt(at(9, 30)), ""); assert.equal(kindAt(at(14, 0)), "");

const st = (o = {}) => ({ ok: true, work: true, total: 12, missS: ["a", "b", "c"], missE: ["a"], subs: [], ...o });
assert.equal(plan(st(), at(16, 30)).kind, "s");
assert.match(plan(st(), at(16, 30)).body, /начала смены: 3 точки/);
assert.match(plan(st(), at(2, 0)).body, /конца смены: 1 точка/);
assert.equal(plan(st({ missS: [] }), at(16, 30)), null, "всё внесено — молчим");
assert.equal(plan(st({ missE: [] }), at(2, 0)), null);
assert.equal(plan(st({ work: false }), at(16, 30)), null, "нерабочий день — молчим");
assert.equal(plan(st(), at(12, 0)), null, "вне окон — молчим");
assert.equal(plan({ ok: false }, at(16, 30)), null);

/* пуш шифруется для подписки с настоящими P-256-ключами (как у телефона) */
const ecdh = crypto.createECDH("prime256v1"); ecdh.generateKeys();
const keys = { p256dh: ecdh.getPublicKey().toString("base64url"), auth: crypto.randomBytes(16).toString("base64url") };
const v = webpush.generateVAPIDKeys();
webpush.setVapidDetails("mailto:t@example.com", v.publicKey, v.privateKey);
const d = webpush.generateRequestDetails({ endpoint: "https://web.push.apple.com/QWERTYUIOP1234567890", keys }, JSON.stringify({ title: "x" }), { TTL: 1500, urgency: "high" });
assert.equal(d.method, "POST"); assert.ok(d.body.length > 20); assert.match(d.headers.Authorization, /^vapid /);
console.log("push: всё прошло");
