/* Холодильники: журнал температуры, как бумажный — начало и конец смены, ФИО и подпись (кто внёс с сайта и во сколько). */
/* ════════════ Холодильники ════════════
   Только ручной ввод: пустое остаётся пустым. Бармен вносит и поправляет только текущий день — с 14:00 (открытие) до 14:00
   по Астане; в 14:00 он закрывается, и запоздавшее показание не пройдёт даже из очереди. Без связи показание ждёт на телефоне
   и уйдёт само. Прошедший день исправляет только бар-менеджер (вход в «Менеджере»): показание или «не работали» — с причиной,
   в журнале видно, кто, когда и почему. Рабочие дни (чт–сб) присылает таблица: пустое в прошедший рабочий день — «пропуск».
   QR на холодильнике — ссылка #fridge-<id>: после входа в «Бартендерам» сразу открывается этот холодильник.
   Названия, зоны, нормы и схемы — здесь: таблица получает этот список с каждым запросом и по нему строит лист месяца.
   Схема (parts — слева направо): door — дверь, drawers — ящики (n штук, h — доли высоты); справа блок с решёткой и табло,
   unit:"bottom" — решётка снизу во всю ширину, табло слева; tall — винный: высокий шкаф со стеклянной дверью и полками. Норма: lo/hi (°C), у склада ещё hlo/hhi (влажность, %);
   нет нормы — не подсвечиваем. w — где стоит (в списке, карточке, на наклейке и в листе месяца). room — помещение (кафе, клуб, мансарда, склад), как бланк склада: один замер в день (время, температура,
   влажность), день — тот же, с 14:00 до 14:00. frz — морозильник: поле сразу с минусом. До FR_START внести нельзя — карточка говорит, когда начало. */
const FR_ZONES = [["cafe", "Кафе"], ["vip", "VIP"], ["club", "Клуб"], ["mans", "Мансарда"], ["room", "Температура/влажность"]];
const FR_FIO = ["Вавилин", "Иванов", "Журавлев", "Фахрутдинов"];
const FR = [
  {id: "caf1", z: "cafe", n: "Холодильник Хайколд Кафе 1", w: "у мойки", parts: [{t: "door"}, {t: "drawers", n: 2, h: [1.1, 1]}]},
  {id: "caf2", z: "cafe", n: "Морозильник Хайколд Кафе 2", w: "у кофемашины", frz: 1, parts: [{t: "door"}, {t: "door"}, {t: "drawers", n: 3}]},
  {id: "caf3", z: "cafe", n: "Холодильник Хайколд Кафе 3", w: "у кассы", parts: [{t: "door"}, {t: "drawers", n: 3}]},
  {id: "wcaf", z: "cafe", n: "Винный холодильник Касо Кафе", w: "у окна, рядом с пальмой", tall: 1},
  {id: "wvip", z: "vip", n: "Винный холодильник Касо VIP", w: "рядом с раковиной", tall: 1},
  {id: "clb1", z: "club", n: "Холодильник Хайколд Клуб 1", w: "дальний от входа, справа", parts: [{t: "door"}, {t: "drawers", n: 2, h: [1.5, 1]}, {t: "drawers", n: 2, h: [1.5, 1]}]},
  {id: "clb2", z: "club", n: "Холодильник Хайколд Клуб 2", w: "у премиксов", parts: [{t: "door"}, {t: "drawers", n: 2, h: [1.5, 1]}, {t: "drawers", n: 2, h: [1.5, 1]}]},
  {id: "clb3", z: "club", n: "Морозильник Хайколд Клуб 3", w: "у кассы", frz: 1, parts: [{t: "door"}, {t: "drawers", n: 3}]},
  {id: "clb4", z: "club", n: "Морозильник Хайколд Клуб 4", w: "ближний ко входу, справа", frz: 1, parts: [{t: "door"}, {t: "door"}, {t: "drawers", n: 3}, {t: "drawers", n: 3}]},
  {id: "clb5", z: "club", n: "Холодильник Хайколд Клуб 5", w: "у сервера", unit: "bottom", parts: [{t: "door"}, {t: "drawers", n: 2, h: [1.2, 1]}, {t: "drawers", n: 2, h: [1.2, 1]}]},
  {id: "man1", z: "mans", n: "Холодильник Хайколд Мансарда 1", w: "у кассы", unit: "bottom", parts: [{t: "door"}, {t: "drawers", n: 2, h: [1.6, 1]}]},
  {id: "man2", z: "mans", n: "Морозильник Хайколд Мансарда 2", w: "у мойки", frz: 1, unit: "bottom", parts: [{t: "door"}, {t: "door"}, {t: "drawers", n: 2, h: [1.2, 1]}]},
  {id: "man3", z: "mans", n: "Холодильник Хайколд Мансарда 3", w: "на нём ноутбук", unit: "bottom", parts: [{t: "door"}, {t: "drawers", n: 2, h: [1.2, 1]}]},
  {id: "wman", z: "mans", n: "Винный холодильник Касо Мансарда", w: "у шторы, рядом с усилителем", tall: 1},
  /* температура и влажность — четыре места в заведении (zal — прежний «Зал клуба»: QR на наклейке тот же) */
  {id: "rcafe", z: "room", n: "Кафе", room: 1},
  {id: "zal", z: "room", n: "Клуб", room: 1},
  {id: "rmans", z: "room", n: "Мансарда", room: 1},
  {id: "sklad", z: "room", n: "Склад", room: 1}
];
const FR_START = "2026-11-01", FR_FROM = FR_START.slice(0, 7);   // журнал на сайте — с 1 ноября (тот же день — в Code.gs); октябрь и раньше — бумажный архив
const FR_MON = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
const FRS = "mechty-fr", FRQ = "mechty-frq", FRZ = "mechty-fr-z", FRF = "mechty-fr-fio";
/* «Обход» — порядок, в котором бармен идёт по заведению: холодильники кафе → влажность кафе → винный кафе → склад →
   влажность клуба → холодильники клуба → VIP → винный мансарды → влажность мансарды → холодильники мансарды */
const FR_WALK = ["caf1", "caf2", "caf3", "rcafe", "wcaf", "sklad", "zal", "clb1", "clb2", "clb3", "clb4", "clb5", "wvip", "wman", "rmans", "man1", "man2", "man3"];
let frSt = null, frAsk = {}, frZone = "cafe", frId = "", frM = "", frWant = "", frBusy = false, frState = "load", frLost = [], frTimer = 0, frRetry = 0;
let frWalk = "", frSending = [], frBatch = true;   // обход: "s" — начало смены, "e" — конец; frSending — показания, которые уходят сейчас
try { const z = localStorage.getItem(FRZ); if (FR_ZONES.some(x => x[0] === z)) frZone = z; } catch (e) {}

/* день холодильников: с 14:00 (открытие) до 14:00 по Астане (UTC+5); с 6:00 до 14:00 ещё идёт вчерашний */
const frDayNow = () => new Date(Date.now() + 5 * 3600e3 - 14 * 3600e3).toISOString().slice(0, 10);
const frMorning = () => { const h = new Date(Date.now() + 5 * 3600e3).getUTCHours(); return h >= 6 && h < 14; };
const frWork = day => ((frSt && frSt.work) || []).indexOf(new Date(day + "T12:00:00Z").getUTCDay()) >= 0;
/* пропуск: прошедший рабочий день, холодильник уже вели (есть записи раньше), показания нет и не «не работали» */
const frGap = (id, day, r) => day < frDayNow() && frWork(day) && !!frSt.fst && !!frSt.fst[id] && day >= frSt.fst[id] && !r.off;
const frKs = f => f.room ? ["s"] : ["s", "e"];                                    // у склада один замер
const frSlot = (f, k) => f && f.room ? "замер" : k === "s" ? "начало смены" : "конец смены";
const frEarly = () => frDayNow() < FR_START;
const frCurM = () => frEarly() ? FR_FROM : frDayNow().slice(0, 7);          // месяц журнала, который открыт сейчас
const frStartTx = () => Number(FR_START.slice(8, 10)) + " " + ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"][Number(FR_START.slice(5, 7)) - 1];
const frMgr = () => typeof mgrKey === "function" && !!mgrKey();
const frFmt = n => n == null || n === "" ? "" : (n < 0 ? "−" : "") + String(Math.abs(n)).replace(".", ",");
const frZn = z => (FR_ZONES.find(x => x[0] === z) || [z, z])[1];
const frGet = id => FR.find(f => f.id === id);
const frOut = (v, lo, hi) => v != null && ((lo != null && v < lo) || (hi != null && v > hi));
const frBad = (f, x) => !!x && (frOut(x.t, f.lo, f.hi) || (f.room && frOut(x.h, f.hlo, f.hhi)));
const frSig = n => (n > 0 ? "+" : n < 0 ? "−" : "") + String(Math.abs(n)).replace(".", ",");
const frNormOne = (lo, hi, u) => lo == null && hi == null ? "" : lo != null && hi != null ? frSig(lo) + "…" + frSig(hi) + " " + u
  : (lo != null ? "не ниже " + frSig(lo) : "не выше " + frSig(hi)) + " " + u;
const frNorm = f => [frNormOne(f.lo, f.hi, "°C"), f.room ? frNormOne(f.hlo, f.hhi, "%") : ""].filter(Boolean).join(", ");
const frNul = v => v == null ? null : v;
const frMeta = () => FR.map(f => [f.id, f.n, frZn(f.z), frNul(f.lo), frNul(f.hi), f.room ? 1 : 0, frNul(f.hlo), frNul(f.hhi), f.w || ""]);
/* «4,1» → 4.1, «−18» → −18; не число или вне пределов — null (так же проверяет таблица) */
function frNum(v, lo, hi){
  const s = String(v).trim().replace(",", ".").replace(/^(\d.*)[-−–]$/, "-$1").replace(/^[−–]/, "-");   // «11−» — тоже минус
  if (!/^-?\d{1,3}(\.\d{1,2})?$/.test(s)) return null;
  const n = Math.round(Number(s) * 10) / 10;
  return n >= lo && n <= hi ? n : null;
}
const frWdDay = day => CK_WD[new Date(day + "T12:00:00Z").getUTCDay()] + ", " + day.slice(8, 10) + "." + day.slice(5, 7);

/* схема: силуэт с дверями, ящиками, решёткой радиатора и табло (на табло — последнее показание) */
function fridgeSvg(f, txt){
  if (f.tall) return fridgeTallSvg(f, txt);
  const W = 360, H = 190, top = 14, base = 172, x0 = 10, x1 = W - 10, gap = 4;
  const low = f.unit === "bottom", plinth = low ? 34 : 0;
  const parts = f.parts.concat(low ? [] : [{t: "unit"}]);
  const units = parts.map(p => p.t === "door" ? 1.15 : p.t === "drawers" ? 1 : 0.95), sum = units.reduce((a, b) => a + b, 0);
  const inner = x1 - x0 - 8, y = top + 16, h = base - y - 6 - plinth;
  let x = x0 + 4, s = "";
  const grill = (gx, gy, gw, gh, c) => {
    let g = "";
    for (let r = 0; r * c < gh - 4; r++) for (let q = 0; q * c < gw - 4; q++){
      const cx = gx + q * c, cy = gy + r * c, hor = (r + q) % 2 === 0;
      for (let m = 0; m < 3; m++) g += hor ? '<line x1="' + (cx + 2) + '" y1="' + (cy + 3 + m * 3.5) + '" x2="' + (cx + c - 3) + '" y2="' + (cy + 3 + m * 3.5) + '" class="fs-grill"/>'
                                         : '<line x1="' + (cx + 3 + m * 3.5) + '" y1="' + (cy + 2) + '" x2="' + (cx + 3 + m * 3.5) + '" y2="' + (cy + c - 3) + '" class="fs-grill"/>';
    }
    return g;
  };
  const disp = (dx, dy) => '<rect x="' + dx + '" y="' + dy + '" width="32" height="13" rx="2" class="fs-disp"/><text x="' + (dx + 16) + '" y="' + (dy + 10) + '" class="fs-num">' + esc(txt || "--") + '</text>';
  s += '<rect x="' + (x0 - 4) + '" y="' + top + '" width="' + (x1 - x0 + 8) + '" height="10" rx="2" class="fs-top"/>';
  s += '<rect x="' + x0 + '" y="' + (top + 10) + '" width="' + (x1 - x0) + '" height="' + (base - top - 10) + '" rx="3" class="fs-body"/>';
  parts.forEach((p, i) => {
    const w = (inner - gap * (parts.length - 1)) * units[i] / sum;
    if (p.t === "door"){
      s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" class="fs-panel"/>';
      s += '<rect x="' + (x + w * .3) + '" y="' + (y + 8) + '" width="' + (w * .4) + '" height="7" rx="2" class="fs-handle"/>';
    } else if (p.t === "drawers"){
      const k = p.h || Array(p.n).fill(1), tot = k.reduce((a, b) => a + b, 0), room = h - gap * (k.length - 1);
      let yy = y;
      k.forEach(v => {
        const dh = room * v / tot;
        s += '<rect x="' + x + '" y="' + yy + '" width="' + w + '" height="' + dh + '" rx="3" class="fs-panel"/>';
        s += '<rect x="' + (x + w * .32) + '" y="' + (yy + 7) + '" width="' + (w * .36) + '" height="6" rx="2" class="fs-handle"/>';
        yy += dh + gap;
      });
    } else {
      s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" class="fs-unit"/>' + disp(x + w - 46, y + 6);
      s += '<rect x="' + (x + w - 12) + '" y="' + (y + 8) + '" width="6" height="8" rx="1.5" class="fs-handle"/>' + grill(x + 8, y + 26, w - 16, h - 34, 14);
    }
    x += w + gap;
  });
  if (low){
    const py = base - 6 - plinth + gap;
    s += '<rect x="' + (x0 + 4) + '" y="' + py + '" width="' + inner + '" height="' + (plinth - gap) + '" rx="3" class="fs-unit"/>' + disp(x0 + 12, py + 5);
    s += grill(x0 + 52, py + 3, inner - 56, plinth - gap - 4, 12);
  }
  s += '<line x1="' + (x0 + 6) + '" y1="' + base + '" x2="' + (x0 + 6) + '" y2="' + (base + 8) + '" class="fs-leg"/><line x1="' + (x1 - 6) + '" y1="' + base + '" x2="' + (x1 - 6) + '" y2="' + (base + 8) + '" class="fs-leg"/>';
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Схема: ' + esc(f.n) + '">' + s + '</svg>';
}

/* винный: высокий шкаф, сверху панель с табло, стеклянная дверь с полками, ручка слева, посередине — панель второй камеры */
function fridgeTallSvg(f, txt){
  const W = 360, H = 190, cw = 100, x0 = (W - cw) / 2, top = 6, base = 178, gx = x0 + 7, gw = cw - 14, gy = top + 24, gh = base - gy - 6;
  let s = '<rect x="' + x0 + '" y="' + top + '" width="' + cw + '" height="' + (base - top) + '" rx="4" class="fs-body"/>';
  s += '<rect x="' + (x0 + 5) + '" y="' + (top + 4) + '" width="' + (cw - 10) + '" height="15" rx="2" class="fs-unit"/>' +
    '<rect x="' + (x0 + cw / 2 - 16) + '" y="' + (top + 5.5) + '" width="32" height="12" rx="2" class="fs-disp"/><text x="' + (x0 + cw / 2) + '" y="' + (top + 14.5) + '" class="fs-num">' + esc(txt || "--") + '</text>';
  s += '<rect x="' + gx + '" y="' + gy + '" width="' + gw + '" height="' + gh + '" rx="3" class="fs-glass"/>';
  const mid = gy + gh * 0.55;
  for (const k of [0.16, 0.32, 0.46, 0.68, 0.84]) s += '<line x1="' + (gx + 4) + '" y1="' + (gy + gh * k) + '" x2="' + (gx + gw - 4) + '" y2="' + (gy + gh * k) + '" class="fs-shelf"/>';
  s += '<rect x="' + (gx + 3) + '" y="' + (mid - 3) + '" width="' + (gw - 6) + '" height="6" rx="1.5" class="fs-unit"/>';
  s += '<rect x="' + (gx - 4) + '" y="' + (gy + 22) + '" width="4" height="46" rx="2" class="fs-handle"/>';
  s += '<line x1="' + (x0 + 6) + '" y1="' + base + '" x2="' + (x0 + 6) + '" y2="' + (base + 6) + '" class="fs-leg"/><line x1="' + (x0 + cw - 6) + '" y1="' + base + '" x2="' + (x0 + cw - 6) + '" y2="' + (base + 6) + '" class="fs-leg"/>';
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Схема: ' + esc(f.n) + '">' + s + '</svg>';
}

/* показания дня: ответ таблицы (или копия на телефоне) + неотправленные поверх */
function frRec(id, day){
  const m = frSt && frSt.m[day.slice(0, 7)], b = (m && m[id] && m[id][day]) || {}, v = {s: b.s || null, e: b.e || null};
  for (const q of ckj(FRQ, [])) if (q.id === id && q.d === day)
    v[q.k] = q.t === "" ? null : {t: Number(q.t), h: q.h === "" ? null : Number(q.h), f: q.f, w: q.w, at: ckTime(q.at), pend: 1};
  return v;
}
/* прошлое показание той же смены — начало к началу, конец к концу (у помещений — прошлый замер): подсказка серым
   в пустом поле, не сохраняется и не вносится. В первые дни месяца нужен прошлый месяц — догружается один раз */
const frPrevM = m => { const [y, mo] = m.split("-").map(Number); return new Date(Date.UTC(y, mo - 2, 1)).toISOString().slice(0, 7); };
function frPrev(f, k, day){
  for (const m of Object.keys(frSt.m).sort().reverse()){
    const r = frSt.m[m][f.id] || {};
    for (const d of Object.keys(r).filter(d => d < day).sort().reverse()) if (r[d][k]) return {x: r[d][k], d, k};
  }
  const pm = frPrevM(day.slice(0, 7));
  if (pm >= FR_FROM && !frSt.m[pm] && !frAsk[pm] && frState !== "net"){ frAsk[pm] = 1; setTimeout(() => frLoad(pm), 0); }
  return null;
}
const frPrevPh = (p, hum) => p && (hum ? p.x.h != null : p.x.t != null) ? "прошлое " + (hum ? frFmt(p.x.h) : frSig(p.x.t)) : "—";
const frPrevTx = (f, p) => p ? "Прошлое: " + frSig(p.x.t) + " °C" + (f.room && p.x.h != null ? ", " + frFmt(p.x.h) + " %" : "") + " — " +
  (p.d === frDayNow() ? "сегодня" : frWdDay(p.d)) + ", " + frSlot(f, p.k) + ". Впишите цифру с табло." : "";
function frPut(d){
  frEnsure();
  frSt.day = d.day; frSt.m[d.m] = d.r || {};
  if (d.fst) frSt.fst = d.fst;
  if (d.work) frSt.work = d.work;
  if (d.sigs) frSt.sigs = d.sigs;
  const keep = [d.day.slice(0, 7), frCurM(), frM, frPrevM(frCurM())].filter(Boolean);   // на телефоне — текущий, открытый и прошлый (подсказки)
  Object.keys(frSt.m).forEach(k => { if (keep.indexOf(k) < 0 && k !== d.m) delete frSt.m[k]; });
  cks(FRS, {day: frSt.day, fst: frSt.fst, work: frSt.work, sigs: frSt.sigs, m: {[frCurM()]: frSt.m[frCurM()] || {}}});
}
async function frPost(body){
  try {
    const r = await fetch(ENDPOINT, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"},
      body: JSON.stringify(Object.assign({token: TOKEN, meta: frMeta()}, body))});
    return await r.json();
  } catch (e) { return {error: "net"}; }
}

/* ── напоминания: пуш «не внесены температуры» ──
   Работает на iPhone (iOS 16.4+), если сайт добавлен на экран «Домой» и открыт оттуда; разрешение просим по нажатию кнопки.
   Подписка телефона — в лист «Пуш-подписки» (Apps Script), рассылает push/send.mjs по расписанию GitHub Actions. */
const PUSH_KEY = "BDADPDRlUpQEs9SI7dAYzJw4tZ-fxDTRvv42BDLh7LzS9IG-dE9_HLfmnHOi92ip1iwPoYwYpwhKPf2Xz8a_X40";
const frPushCan = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const frIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const frStandalone = () => navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
const frKey64 = s => Uint8Array.from(atob((s + "=".repeat((4 - s.length % 4) % 4)).replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
let frPushSynced = false, frPushMsg = "";
/* окно «включите уведомления»: на экране «Холодильники» без подписки закрыть нельзя; нет поддержки (не iPhone) — не мешаем */
function frGateDraw(g){
  const w = $("frGate");
  if (!g || sect !== "fr" || !R){ w.hidden = true; return; }
  $("frGateB").innerHTML = "<p>Чтобы продолжить работу, включите уведомления: так придёт напоминание, если температуры не внесены.</p>" + g;
  const was = w.hidden; w.hidden = false;
  if (was){ const b = $("frGateOn"); if (b) b.focus(); }
}
async function frPushDraw(){
  const box = $("frPush");
  if (!box) return;
  let h = "", g = "";
  if (!frPushCan()){
    if (frIos() && !frStandalone()) h = "Чтобы получать напоминания о температурах, добавьте сайт на экран «Домой» (кнопка «Поделиться» → «На экран Домой») и откройте его оттуда.";
    if (h) g = '<p class="frovm">' + h + "</p>";
  }
  else if (Notification.permission === "denied"){
    h = "Уведомления выключены в настройках телефона: Настройки → Уведомления → этот сайт.";
    g = '<p class="frovm">Вы запретили уведомления. Включите их в настройках телефона: <b>Настройки → Уведомления → это приложение</b> (на Android — значок сайта → Уведомления), затем вернитесь сюда.</p>';
  }
  else {
    let sub = null;
    try { sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); } catch (e) {}
    if (sub && Notification.permission === "granted"){
      if (!frPushSynced){ frPushSynced = true; frPost({push: "sub", sub: sub.toJSON(), who: me ? me.name : ""}); }          // адрес мог смениться — обновим в таблице
      h = "🔔 Напоминания о температурах включены на этом телефоне.";
    } else {
      g = '<button type="button" class="wogo" id="frGateOn">Включить</button>';
      h = '<button type="button" class="wogo" id="frPushOn">Включить напоминания о температурах</button><span class="frpushn">Придёт, если к вечеру не внесено начало смены или ночью — конец.</span>';
    }
  }
  if (frPushMsg){ h += ' <span class="frpushm" role="status">' + esc(frPushMsg) + "</span>"; if (g) g += '<p class="frovm" role="status">' + esc(frPushMsg) + "</p>"; }
  box.innerHTML = h; box.hidden = !h;
  frGateDraw(g);
}
async function frPushOn(){
  frPushMsg = "";
  try {
    if (await Notification.requestPermission() !== "granted"){ frPushMsg = "Без разрешения уведомления не придут."; return frPushDraw(); }
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: frKey64(PUSH_KEY)});
    const d = await frPost({push: "sub", sub: sub.toJSON(), who: me ? me.name : ""});
    if (!d.ok){ frPushMsg = d.error === "net" ? "Нет связи — попробуйте ещё раз." : "Таблица не приняла подписку: обновите Apps Script."; await sub.unsubscribe(); }
    else frPushSynced = true;
  } catch (e) { frPushMsg = "Не получилось включить: " + (e && e.message || e); }
  frPushDraw();
}
document.addEventListener("click", e => {
  const c = e.target.closest && e.target.closest("#frPushOn, #frGateOn, #frAttnGo, #frAttnX");
  if (!c) return;
  if (c.id === "frAttnGo"){ $("frAttn").hidden = true; showView("bt"); setSect("fr"); }
  else if (c.id === "frAttnX") $("frAttn").hidden = true;
  else frPushOn();
});

/* «Внимание»: при входе (и при возвращении в приложение, не чаще раза в 15 минут), если по времени смены температуры ещё не внесены.
   Начало смены — с 15:30 в чт–вс; конец — с 01:00 (чт, вс) или 04:00 (пт, сб). «Не работали» не считается */
let frAttnAt = 0;
function frDue(){
  if (!frSt || frEarly() || frSt.day !== frDayNow()) return null;
  const day = frDayNow(), dow = new Date(day + "T12:00:00Z").getUTCDay();
  if ([4, 5, 6, 0].indexOf(dow) < 0) return null;
  const t = new Date(Date.now() + 5 * 3600e3), m = t.getUTCHours() * 60 + t.getUTCMinutes(), since = m >= 840 ? m : m + 1440;
  const needS = since >= 930, needE = since >= ([4, 0].indexOf(dow) >= 0 ? 1500 : 1680), mo = frSt.m[day.slice(0, 7)] || {}, due = {s: 0, e: 0};
  for (const f of FR){
    if ((((mo[f.id] || {})[day]) || {}).off) continue;
    const r = frRec(f.id, day);
    if (needS && !r.s) due.s++;
    if (needE && !f.room && !r.e) due.e++;
  }
  return due;
}
async function frAttn(){
  if (!R || !me || sect === "fr" || !$("frAttn").hidden || Date.now() - frAttnAt < 15 * 60e3) return;
  await frLoad();
  if (frState !== "ok" || !R || sect === "fr" || !$("frAttn").hidden) return;
  const d = frDue();
  if (!d || !(d.s + d.e)) return;
  $("frAttnL").textContent = "Не внесено: " + [d.s ? "начало смены — " + d.s : "", d.e ? "конец смены — " + d.e : ""].filter(Boolean).join(", ") + ".";
  $("frAttn").hidden = false; frAttnAt = Date.now();
  $("frAttnGo").focus();
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) frAttn(); });

/* показания — в таблицу по порядку: несколько от одного бармена (обход) — одним запросом, одно — как раньше;
   старый Apps Script без пачки — по одному. День закрылся, пока ждали связи, — не пройдёт и покажется отдельно */
async function frFlush(){
  if (frBusy || !TOKEN || !me) return;
  frBusy = true;
  try {
    for (;;){
      const q = ckj(FRQ, []);
      if (!q.length) break;
      const part = frBatch ? q.filter(x => x.w === q[0].w).slice(0, 30) : [q[0]], a = part[0];
      frSending = part.map(x => x.n);
      const d = part.length > 1 ? await frPost({fr: "setm", rn: a.w, list: part.map(x => ({n: x.n, id: x.id, k: x.k, t: x.t, h: x.h, f: x.f, d: x.d}))})
        : await frPost({fr: "set", id: a.id, k: a.k, t: a.t, h: a.h, f: a.f, rn: a.w, d: a.d});
      frSending = [];
      if (d.error === "action" && part.length > 1){ frBatch = false; continue; }
      if (d.error === "net" || d.error === "busy" || d.error === "denied"){
        frState = "net";
        if (d.error !== "denied" && !frRetry) frRetry = setTimeout(() => { frRetry = 0; frFlush(); }, 15e3);
        break;
      }
      if (d.error === "action"){ frState = "old"; break; }
      cks(FRQ, ckj(FRQ, []).filter(x => !part.some(y => y.n === x.n)));
      if (d.ok){
        frPut(d); frState = "ok";
        (d.bad || []).forEach(b => { const x = part.find(y => y.n === b.n); if (x) frLost.push(Object.assign({why: b.why === "closed" || b.why === "early" ? b.why : "bad"}, x)); });
      } else part.forEach(x => frLost.push(Object.assign({why: d.error === "closed" || d.error === "early" ? d.error : "bad"}, x)));
    }
  } finally { frBusy = false; frSending = []; frDraw(); }
}
async function frLoad(m){
  if (!TOKEN || !me) return;
  if (ckj(FRQ, []).length) await frFlush();
  if (frBusy) return;
  const d = await frPost({fr: "get", m: m || frCurM()});
  if (d.ok){ frPut(d); frState = "ok"; }
  else frState = d.error === "action" ? "old" : "net";
  frDraw();
}
const frEnsure = () => { if (!frSt) frSt = ckj(FRS, null); if (!frSt || !frSt.m) frSt = {day: "", m: {}}; };
function frInit(){
  frEnsure(); frAsk = {};
  if (frWant){ const f = frGet(frWant); frWant = ""; if (f){ frZone = f.z; frId = f.id; frM = ""; frWalkOff(); } }
  frDraw(); frLoad(); frPushDraw();
  if (frM && frM !== frCurM()) frLoad(frM);
  if (!frTimer){
    frTimer = setInterval(() => { if (sect === "fr" && R && !document.hidden && !frBusy && !frTyping()) frLoad(); }, 60e3);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && sect === "fr" && R) frLoad(); });
  }
}
/* QR на холодильнике: #fridge-<id> — бармену (вошёл или вход сохранён на телефоне) сразу этот холодильник для ввода;
   без входа — открытый журнал (проверка), оттуда бармен может войти */
async function frRoute(id){
  const bt = () => { frWant = id; sect = "fr"; history.replaceState(null, "", location.pathname + location.search + "#bartenders"); };   // тот же QR ещё раз — снова сработает
  if (!frGet(id)){ bt(); return goBt(); }
  if (R){ bt(); showView("bt"); setSect("fr"); return; }
  const s = await loadSession();
  if (s){ bt(); return enter(s.p, s.name, s.email); }
  frPubOpen(id);
}
const frTyping = () => { const a = document.activeElement; return !!a && a.closest && !!a.closest("#frOne, #frWalk") && a.tagName === "INPUT"; };

/* ФИО: выбранное на этом телефоне, иначе — по фамилии входа */
function frFio(){
  let v = "";
  try { v = localStorage.getItem(FRF) || ""; } catch (e) {}
  if (FR_FIO.indexOf(v) >= 0) return v;
  const n = me ? String(me.name).toLowerCase().replace(/ё/g, "е") : "";
  return FR_FIO.find(x => n.indexOf(x.toLowerCase()) >= 0) || "";
}

function frDraw(){
  if (!$("secFr")) return;
  frEnsure();
  const day = frDayNow(), recs = FR.map(f => frRec(f.id, day)), fr = FR.filter(f => !f.room), rooms = FR.filter(f => f.room);
  const sN = fr.filter(f => recs[FR.indexOf(f)].s).length, eN = fr.filter(f => recs[FR.indexOf(f)].e).length, pend = ckj(FRQ, []).length;
  $("frInfo").innerHTML = frEarly() ? "Журнал на сайте начнётся <b>" + frStartTx() + " в 14:00</b>. До этого — бумажный журнал." +
    (frState === "old" ? " Журнал заработает после обновления Apps Script." : "") : "День — <b>" + frWdDay(day) + "</b>, до 14:00" + (frSt.work && !frWork(day) ? " (не рабочий)" : "") +
    ". Начало смены внесено у <b>" + sN + " из " + fr.length + "</b> холодильников, конец — у <b>" + eN + "</b>" +
    (rooms.length ? "; температура и влажность (" + rooms.map(f => f.n.toLowerCase()).join(", ") + ") — <b>" + rooms.filter(f => recs[FR.indexOf(f)].s).length + " из " + rooms.length + "</b>" : "") + "." +
    (frMorning() ? " <b>До 14:00 идёт ещё вчерашний день</b> — сюда конец его смены; начало новой — после 14:00." : "") +
    (pend && frState === "net" ? " Нет связи — " + pend + " " + (pend === 1 ? "показание уйдёт" : "показания уйдут") + ", когда появится." :
     pend ? " Отправляем…" : frState === "net" ? " Нет связи — показаны сохранённые данные." :
     frState === "old" ? " Журнал заработает после обновления Apps Script." : "");
  $("frLost").hidden = !frLost.length;
  if (frLost.length) $("frLostT").innerHTML = "<b>Не записалось</b> — " + (frLost.some(x => x.why === "closed") ? "день уже закрыт в 14:00" : frLost.some(x => x.why === "early") ? "журнал ещё не начался" : "таблица не приняла число") + ": " +
    frLost.map(x => { const f = frGet(x.id); return esc(f ? f.n : x.id) + ", " + frSlot(f, x.k) + " " + frWdDay(x.d) + " — " + (x.t === "" ? "стереть" : frFmt(Number(x.t)) + " °C"); }).join("; ") +
    ". Исправить может бар-менеджер — с причиной.";
  $("frZones").innerHTML = FR_ZONES.map(([z, t]) => {
    const list = FR.filter(f => f.z === z), n = list.filter(f => recs[FR.indexOf(f)].s).length;
    return '<button type="button" data-z="' + z + '" aria-pressed="' + (z === frZone) + '">' + t + ' <b>' + n + "/" + list.length + '</b></button>';
  }).join("");
  if (frWalk && frEarly()) frWalkOff();
  $("frList").hidden = !!frId || !!frWalk; $("frOne").hidden = !frId; $("frTools").hidden = !!frId || !!frWalk;
  $("frZones").hidden = !!frWalk; $("frWalk").hidden = !frWalk; $("frWalkBar").hidden = !!frId || !!frWalk || frEarly();
  if (frWalk) return frWalkDraw();
  if (frId) return frDrawOne();
  frSigsDraw();
  $("frList").innerHTML = FR.filter(f => f.z === frZone).map(f => {
    const r = recs[FR.indexOf(f)], last = r.e || r.s;
    const cell = (x, k) => '<span class="frv' + (frBad(f, x) ? " bad" : "") + (x && x.pend ? " pend" : "") + '"><small>' + (f.room ? "Замер" + (x && x.at ? " · " + esc(x.at) : "") : k === "s" ? "Начало" : "Конец") + '</small>' +
      (x ? frFmt(x.t) + "°" + (f.room && x.h != null ? " · " + frFmt(x.h) + "%" : "") : "—") + '</span>';
    return '<button type="button" class="frcard' + (f.room ? " room" : "") + '" data-id="' + f.id + '">' +
      (f.room ? "" : '<span class="frth" aria-hidden="true">' + fridgeSvg(f, last ? frFmt(last.t) : "") + '</span>') +
      '<span class="frtx"><b>' + esc(f.n) + '</b>' + (f.w ? '<span class="frw">' + esc(f.w) + '</span>' : "") + '<span class="frvs">' + frKs(f).map(k => cell(r[k], k)).join("") + '</span>' +
      (frBad(f, r.s) || frBad(f, r.e) ? '<em class="frbadt">вне нормы</em>' : "") + '</span></button>';
  }).join("");
}

/* карточка холодильника: схема, норма, ввод на сегодня и журнал месяца — как бумажный */
function frDrawOne(){
  const f = frGet(frId), box = $("frOne");
  if (!f){ frId = ""; return frDraw(); }
  const day = frDayNow(), r = frRec(f.id, day), last = r.e || r.s, ks = frKs(f), early = frEarly();
  if (box.dataset.id !== f.id || box.dataset.day !== day || box.dataset.mg !== String(frMgr()) || box.dataset.early !== String(early)){
    box.dataset.id = f.id; box.dataset.day = day; box.dataset.mg = String(frMgr()); box.dataset.early = String(early);
    const fio = frFio();
    const sh = k => {
      const lab = f.room ? "Замер — температура и влажность" : k === "s" ? "Начало смены" : "Конец смены";
      return '<div class="frsh" data-k="' + k + '"><p class="label">' + lab + '</p><div class="frin' + (f.room ? " two" : "") + '">' +
        '<button type="button" class="frpm" data-pm="' + k + '" aria-label="Плюс или минус">±</button>' +
        '<input id="frT' + k + '" type="text" inputmode="decimal" maxlength="6" autocomplete="off" enterkeyhint="done" placeholder="—" aria-label="' + lab + ': температура"><span class="fru">°C</span>' +
        (f.room ? '<input id="frH' + k + '" type="text" inputmode="decimal" maxlength="5" autocomplete="off" enterkeyhint="done" placeholder="—" aria-label="' + lab + ': влажность"><span class="fru">%</span>' : "") +
        '</div><button type="button" class="wogo frgo" data-go="' + k + '" id="frGo' + k + '">Внести</button><p class="frwho" id="frW' + k + '" role="status"></p></div>';
    };
    box.innerHTML = '<div class="result tcard frone"><div class="tname"><em>' + esc(frZn(f.z) + (f.w ? " · " + f.w : "")) + '</em><h3>' + esc(f.n) + '</h3></div>' +
      (f.room ? "" : '<div class="frsvg" id="frSvg"></div>') +
      '<p class="frnorm">' + (frNorm(f) ? "Норма: <b>" + esc(frNorm(f)) + "</b>" : "Норма пока не задана — выход за неё не подсвечивается.") + '</p>' +
      (early ? '<p class="frtoday frearly">Журнал на сайте начнётся <b>' + frStartTx() + ' в 14:00</b>. До этого показания — в бумажном журнале.</p>' :
      '<div class="frday"><p class="frtoday">Сегодня — <b>' + frWdDay(day) + '</b>. ' + (f.room ? "Один замер за день, время запишется само. " : "") + "Вносить и править можно до 14:00." +
        (frMorning() ? ' <b>Сейчас утро — это ещё вчерашний день</b>' + (f.room ? ": замер нового дня — после 14:00." : ": сюда конец его смены, начало новой — после 14:00.") : "") + '</p>' +
        '<label class="label" for="frFio">ФИО</label><select id="frFio"><option value="">— выберите —</option>' +
        FR_FIO.map(x => '<option' + (x === fio ? " selected" : "") + '>' + x + '</option>').join("") + '</select><div id="frSigOne"></div>' +
        ks.map(sh).join("") + '</div>') +
      '<div class="frmh"><button type="button" class="frmb" data-mm="-1" aria-label="Предыдущий месяц">‹</button><b id="frMt"></b>' +
        '<button type="button" class="frmb" data-mm="1" aria-label="Следующий месяц">›</button></div><div id="frTab"></div>' + frFixHtml(f) +
      '<div class="otools"><button type="button" class="link" id="frBack">← ' + (f.room ? "Назад" : "Все холодильники") + '</button><button type="button" class="link" id="frQr">QR-код для наклейки</button></div>' +
      '<div class="otools frpaper"><button type="button" class="link" id="frPaper">Журнал месяца — PNG (как бумажный)</button></div></div>';
    if (!early) ks.forEach(k => frSetIn(k, r[k]));
  } else if (!early) ks.forEach(k => { if (!frDirty(k)) frSetIn(k, r[k]); });
  if ($("frSvg")) $("frSvg").innerHTML = fridgeSvg(f, last ? frFmt(last.t) : "");
  if (!early) ks.forEach(k => { const x = r[k], w = $("frW" + k), p = frPrev(f, k, day);
    $("frT" + k).placeholder = frPrevPh(p);                                   // серым — прошлое; не вносится, «Внести» ждёт цифру
    if ($("frH" + k)) $("frH" + k).placeholder = frPrevPh(p, 1);
    if (w.dataset.msg) return;
    w.innerHTML = x ? (x.pend ? '<span class="frpend">ждёт отправки</span> · ' : "") +
      "внесено: <b>" + esc(x.w) + "</b> · " + esc(x.at) + " · ФИО: " + esc(x.f) +
      (frBad(f, x) ? ' · <span class="bad">вне нормы — сообщите менеджеру</span>' : "") : "Не внесено. " + esc(frPrevTx(f, p));
  });
  if (!early) frBtns();
  frTable(f); frFixSync(); frSigOneDraw();
}
/* поле показывает внесённое; dataset.v — что было внесено (поле поменяли — не затираем при обновлении) */
function frSetIn(k, x){
  const t = $("frT" + k), h = $("frH" + k);
  t.value = t.dataset.v = x ? frFmt(x.t) : "";
  if (h) h.value = h.dataset.v = x && x.h != null ? frFmt(x.h) : "";
}
const frDirty = k => { const t = $("frT" + k), h = $("frH" + k); return t.value !== t.dataset.v || (!!h && h.value !== h.dataset.v); };
function frBtns(){
  const f = frGet(frId), r = frRec(frId, frDayNow());
  frKs(f).forEach(k => {
    const b = $("frGo" + k), had = !!r[k], empty = !$("frT" + k).value.trim().replace(/^[-−]$/, ""), dirty = frDirty(k);
    b.classList.toggle("del", had && empty && dirty);
    b.classList.toggle("done", had && !dirty);
    b.disabled = !dirty || (!had && empty);
    b.textContent = !dirty ? (had ? "Внесено ✓" : "Внести") : had ? (empty ? "Стереть" : "Исправить") : "Внести";
  });
}
function frTable(f){
  const today = frDayNow(), cur = frCurM(), m = frM || cur, y = Number(m.slice(0, 4)), mo = Number(m.slice(5, 7));
  $("frMt").textContent = FR_MON[mo - 1] + " " + y;
  document.querySelectorAll("#frOne .frmb").forEach(b => { b.disabled = b.dataset.mm === "1" ? m >= cur : m <= FR_FROM; });
  if (!frSt.m[m] && !frAsk[m]){ frAsk[m] = 1; frLoad(m); }                       // месяц ещё не загружен — один раз
  if (!frSt.m[m]){ $("frTab").innerHTML = '<p class="oempty">' + (frState === "net" ? "Нет связи — журнал месяца загрузится, когда появится." : "Загружаем журнал…") + '</p>'; return; }
  const n = new Date(Date.UTC(y, mo, 0)).getUTCDate(), rows = [];
  const mg = frMgr();
  const cell = (x, gap) => x ? '<td class="v' + (frBad(f, x) ? " bad" : "") + (x.pend ? " pend" : "") + (x.m != null ? " fix" : "") + '">' + frFmt(x.t) +
    (f.room && x.h != null ? '<small>' + frFmt(x.h) + ' %</small>' : "") + '</td>' : gap ? '<td class="v gap">пропуск</td>' : '<td class="v nil">—</td>';
  const sig = x => x.m != null ? "исправил " + x.w + " " + (x.on || "") + " " + (x.at || "") + ": " + x.m : x.w + " " + x.at;
  for (let d = 1; d <= n; d++){
    const key = m + "-" + String(d).padStart(2, "0");
    if (key > today) break;
    const r = key === today ? frRec(f.id, key) : ((frSt.m[m][f.id] || {})[key] || {}), fio = [], sign = [], gap = frGap(f.id, key, r);
    [r.s, r.e].forEach(x => { if (!x) return; if (fio.indexOf(x.f) < 0) fio.push(x.f);
      const g = sig(x); if (sign.indexOf(g) < 0) sign.push(g); });
    const date = '<td class="d">' + frWdDay(key).replace(/^(\S+), (.*)$/, "$2<small>$1</small>") + '</td>';
    const tr = '<tr' + (key === today ? ' class="today"' : r.off && !r.s && !r.e ? ' class="off"' : "") + (mg && key < today ? ' data-day="' + key + '"' : "") + '>';
    if (r.off && !r.s && !r.e){
      rows.push(tr + date + '<td class="v nil">—</td><td class="v nil">—</td><td class="f">не работали<small>' + esc(r.off.why + " · " + r.off.w + " " + (r.off.on || "")) + '</small></td></tr>');
      continue;
    }
    const mid = f.room ? '<td class="v' + (r.s ? "" : " nil") + '">' + (r.s && r.s.m == null ? esc(r.s.at || "") : r.s ? "" : "—") + '</td>' + cell(r.s, gap) : cell(r.s, gap) + cell(r.e, gap);
    rows.push(tr + date + mid +
      '<td class="f">' + (fio.length ? esc(fio.join(" / ")) + '<small>' + esc(sign.join(" · ")) + '</small>' : '<span class="nil">—</span>') + '</td></tr>');
  }
  $("frTab").innerHTML = '<table class="frtab' + (mg ? " mg" : "") + '"><thead><tr><th>Дата</th>' + (f.room ? "<th>Время</th><th>Замер</th>" : "<th>Начало</th><th>Конец</th>") + '<th>ФИО · подпись</th></tr></thead><tbody>' +
    (rows.length ? rows.join("") : '<tr><td colspan="4" class="nil">Записей нет</td></tr>') + '</tbody></table>';
}

/* исправление бар-менеджером: прошедший день — показание (или стереть) либо «не работали»; причина обязательна */
function frFixHtml(f){
  if (frEarly()) return "";
  if (!frMgr()) return '<p class="frfixno">Пропущенный или ошибочный прошлый день исправляет бар-менеджер — с причиной (вход в разделе «Менеджер»).</p>';
  const today = frDayNow(), y = new Date(Date.parse(today + "T12:00:00Z") - 864e5).toISOString().slice(0, 10);
  return '<div class="frfix" id="frFix"><p class="label">Исправление бар-менеджера</p>' +
    '<p class="frfixno">Прошлый день: показание или «не работали». Причина обязательна — в журнале будет видно, кто, когда и почему исправил; прежняя запись останется в таблице. Нажмите на день в журнале — он подставится сюда.</p>' +
    '<div class="wo2"><div><label class="label" for="frFxD">День</label><input id="frFxD" type="date" min="' + FR_FROM + '-01" max="' + today + '" value="' + y + '"></div>' +
    '<div><label class="label" for="frFxK">Что</label><select id="frFxK">' + (f.room ? '<option value="s">Замер</option>' : '<option value="s">Начало смены</option><option value="e">Конец смены</option>') + '<option value="off">Не работали</option></select></div></div>' +
    '<div class="frin" id="frFxIn"><button type="button" class="frpm" data-pm="Fx" aria-label="Плюс или минус">±</button>' +
      '<input id="frTFx" type="text" inputmode="decimal" maxlength="6" autocomplete="off" placeholder="—" aria-label="Температура"><span class="fru">°C</span>' +
      (f.room ? '<input id="frHFx" type="text" inputmode="decimal" maxlength="5" autocomplete="off" placeholder="—" aria-label="Влажность"><span class="fru">%</span>' : "") + '</div>' +
    '<select id="frFxF" aria-label="ФИО"><option value="">ФИО — кто снимал показание</option>' + FR_FIO.map(x => '<option>' + x + '</option>').join("") + '</select>' +
    '<input id="frFxW" type="text" maxlength="140" autocomplete="off" placeholder="Причина — обязательно" aria-label="Причина исправления">' +
    '<button type="button" class="wogo" id="frFxGo">Сохранить исправление</button><p class="frwho" id="frFxM" role="status"></p></div>';
}
/* что сейчас записано в выбранный день — подсказка под формой и подпись кнопки */
function frFixSync(){
  if (!$("frFix")) return;
  const f = frGet(frId), d = $("frFxD").value, k = $("frFxK").value, m = d.slice(0, 7), off = k === "off";
  $("frFxIn").hidden = off; $("frFxF").hidden = off;
  const rec = frSt.m[m] ? ((frSt.m[m][f.id] || {})[d] || {}) : null, x = rec && !off ? rec[k] : null;
  $("frFxGo").textContent = off ? (rec && rec.off ? "Снять отметку «не работали»" : "Отметить «не работали»") : "Сохранить исправление";
  if (!$("frFxM").dataset.msg) $("frFxM").textContent = !/^\d{4}-\d{2}-\d{2}$/.test(d) ? "" : !rec ? "Загружаем этот месяц…" :
    off ? (rec.off ? "Отмечено «не работали»: " + rec.off.why : rec.s || rec.e ? "В этот день есть показания — отметка их не сотрёт." : "") :
    x ? "Сейчас записано: " + frFmt(x.t) + " °C" + (x.h != null ? ", " + frFmt(x.h) + " %" : "") + " · " + x.f + ". Пустое поле — стереть." : "Сейчас пусто.";
  if (/^\d{4}-\d{2}-\d{2}$/.test(d) && !frSt.m[m] && !frAsk[m]){ frAsk[m] = 1; frLoad(m); }   // один раз — без связи не зацикливаемся
}
async function frFix(){
  const f = frGet(frId), d = $("frFxD").value, k = $("frFxK").value, why = $("frFxW").value.trim(), msg = $("frFxM"), b = $("frFxGo");
  const say = (t, ok) => { msg.dataset.msg = "1"; msg.innerHTML = ok ? esc(t) : '<span class="bad">' + esc(t) + '</span>'; setTimeout(() => { delete msg.dataset.msg; }, 5000); };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > frDayNow() || d < FR_FROM + "-01") return say("Выберите день — не позже сегодняшнего.");
  if (why.length < 3) { $("frFxW").focus(); return say("Напишите причину исправления."); }
  const body = {fr: "fix", mk: mgrKey(), rn: me ? me.name : "", id: f.id, d, k, why};
  const rec = frSt.m[d.slice(0, 7)] ? ((frSt.m[d.slice(0, 7)][f.id] || {})[d] || {}) : {};
  if (k === "off") body.on = rec.off ? "0" : "1";
  else {
    const tv = $("frTFx").value.trim().replace(/^[-−]$/, ""), hv = f.room ? $("frHFx").value.trim() : "";
    let t = "", h = "";
    if (tv){ const v = frNum(tv, -40, 40); if (v === null) return say("Проверьте температуру — например, 4,1 или −18."); t = String(v); }
    if (hv){ const v = frNum(hv, 0, 100); if (v === null) return say("Проверьте влажность — число от 0 до 100."); h = String(v); }
    if (!t && h) return say("Сначала температура.");
    if (t && !$("frFxF").value) return say("Выберите ФИО — кто снимал показание.");
    if (!t && !rec[k]) return say("Впишите температуру.");
    if (!t && !confirm("Стереть показание за " + frWdDay(d) + "?")) return;
    Object.assign(body, {t, h, f: $("frFxF").value});
  }
  b.disabled = true; delete msg.dataset.msg; msg.textContent = "Сохраняем…";
  const r = await frPost(body);
  b.disabled = false;
  if (r.error === "mgr"){ if (typeof mgrExpired === "function") mgrExpired(); return say("Вход менеджера истёк — войдите в «Менеджере» заново."); }
  if (!r.ok) return say(r.error === "action" ? "Нужна новая версия Apps Script." : r.error === "bad" ? "Таблица не приняла — проверьте поля." : "Не сохранилось — нет связи. Нажмите ещё раз.");
  buzz(14); frPut(r);
  $("frFxW").value = ""; $("frTFx").value = ""; if ($("frHFx")) $("frHFx").value = "";
  say("Исправлено ✓ — " + frWdDay(d) + ".", true);
  frDraw(); frFixSync();
}

function frSave(k){
  const f = frGet(frId), day = frDayNow(), w = $("frW" + k);
  const say = m => { w.dataset.msg = "1"; w.innerHTML = '<span class="bad">' + m + '</span>'; setTimeout(() => { delete w.dataset.msg; }, 4000); };
  const tv = $("frT" + k).value.trim().replace(/^[-−]$/, ""), hv = f.room ? $("frH" + k).value.trim() : "", fio = $("frFio").value;
  let t = "", h = "";
  if (tv){ const v = frNum(tv, -40, 40); if (v === null) return say("Проверьте температуру — например, 4,1 или −18."); t = String(v); }
  if (hv){ const v = frNum(hv, 0, 100); if (v === null) return say("Проверьте влажность — число от 0 до 100."); h = String(v); }
  if (!t && h) return say("Сначала температура.");
  if (t && !fio){ $("frFio").focus(); return say("Выберите ФИО."); }
  if (!t && !frRec(f.id, day)[k]) return;
  if (!t && !confirm("Стереть " + frSlot(f, k) + " у «" + f.n + "»?")) return;
  if (!me) return;
  delete w.dataset.msg;
  /* прежнее неотправленное в ту же клетку — заменяем (кроме того, что уходит прямо сейчас) */
  const q = ckj(FRQ, []).filter(x => frSending.indexOf(x.n) >= 0 || !(x.id === f.id && x.k === k && x.d === day));
  q.push({id: f.id, k, t, h, f: fio, w: me.name, d: day, at: Date.now(), n: Math.random()});
  cks(FRQ, q);
  buzz(14);
  frSetIn(k, t === "" ? null : {t: Number(t), h: h === "" ? null : Number(h)});
  frDraw(); frFlush();
}

/* «Обход»: все точки одним списком в порядке FR_WALK — цифра с табло, «Далее» на клавиатуре, в конце «Сохранить всё».
   Пустое поле — пропустить (стереть внесённое — в карточке). У помещений один замер в день — он и в начале, и в конце. */
const frWalkList = () => { const a = FR_WALK.map(frGet).filter(Boolean); return a.concat(FR.filter(f => a.indexOf(f) < 0)); };
const frWk = f => f.room ? "s" : frWalk;
/* какая смена открывается: с 14:00 до 22:00 — начало (внесённое видно в полях, даже когда у всех уже внесено),
   с 22:00 до 14:00 (закрытие и утро) — конец */
const frWalkDef = () => { const h = new Date(Date.now() + 5 * 3600e3).getUTCHours(); return h >= 22 || h < 14 ? "e" : "s"; };
function frWalkOn(k){
  frWalk = k || frWalkDef(); frId = ""; frM = "";
  const one = $("frOne"); one.innerHTML = ""; delete one.dataset.id;               // у карточки те же id (ФИО, подпись)
  frSigOpen = ""; frDraw(); window.scrollTo({top: $("secFr").offsetTop - 12});
}
function frWalkOff(){
  frWalk = ""; const w = $("frWalk"); if (w){ w.innerHTML = ""; delete w.dataset.k; }
  frSigOpen = "";
}
const frWIn = (f, h) => $((h ? "frWH-" : "frWT-") + f.id);
const frWDirty = f => { const t = frWIn(f), h = frWIn(f, 1); return !!t && (t.value !== t.dataset.v || (!!h && h.value !== h.dataset.v)); };
function frWSet(f){
  const x = frRec(f.id, frDayNow())[frWk(f)], t = frWIn(f), h = frWIn(f, 1);
  t.value = t.dataset.v = x ? frFmt(x.t) : "";
  if (h) h.value = h.dataset.v = x && x.h != null ? frFmt(x.h) : "";
}
/* что в строке сейчас: внесено / ждёт отправки / вне нормы / неверное число — и подсказка «прошлое» в пустом поле */
function frWRow(f, err){
  const day = frDayNow(), k = frWk(f), x = frRec(f.id, day)[k], t = frWIn(f), h = frWIn(f, 1), st = $("frWS-" + f.id), row = t.closest(".frwrow");
  const p = frPrev(f, k, day);
  t.placeholder = frPrevPh(p); if (h) h.placeholder = frPrevPh(p, 1);
  const dirty = frWDirty(f), tv = t.value.trim().replace(/^[-−]$/, ""), hv = h ? h.value.trim() : "";
  const tn = tv ? frNum(tv, -40, 40) : null, hn = hv ? frNum(hv, 0, 100) : null;
  let m = "";
  if (err) m = '<span class="bad">' + esc(err) + '</span>';
  else if (dirty && (tv || hv)){
    m = tv && tn === null ? '<span class="bad">Проверьте температуру — например, 4,1 или −18</span>' : hv && hn === null ? '<span class="bad">Влажность — число от 0 до 100</span>' :
      !tv ? '<span class="bad">Сначала температура</span>' : (x ? "исправит внесённое" : "к сохранению") +
      (frBad(f, {t: tn, h: hn}) ? ' · <span class="bad">вне нормы — сообщите менеджеру</span>' : "");
  } else if (dirty && x) m = "пустое поле — останется как было; стереть — в карточке холодильника";
  else if (x) m = (x.pend ? '<span class="frpend">ждёт отправки</span> · ' : "✓ ") + "внесено " + esc(x.at || "") + " · " + esc(x.f) +
    (frBad(f, x) ? ' · <span class="bad">вне нормы — сообщите менеджеру</span>' : "");
  else if (p) m = "серым — " + (f.room ? "прошлый замер" : k === "s" ? "прошлое начало смены" : "прошлый конец смены") + ", " + frWdDay(p.d);   // откуда подсказка
  st.innerHTML = m;
  /* в конце смены — что внесли в начале (у помещений один замер — он и так в полях) */
  const ow = $("frWO-" + f.id), o = !f.room && k === "e" ? frRec(f.id, day).s : null;
  if (ow){ ow.hidden = !o; ow.innerHTML = o ? 'Начало смены: <b>' + esc(frSig(o.t)) + ' °C</b>' + (o.pend ? ' · <span class="frpend">ждёт отправки</span>' : " ✓") + " " + esc(o.at || "") + (o.f ? " · " + esc(o.f) : "") : ""; }
  const th = row.querySelector(".frwth"), tx = x ? frFmt(x.t) : "";                  // схема, как в списке; на табло — внесённое
  if (th && th.dataset.v !== tx){ th.dataset.v = tx; th.innerHTML = fridgeSvg(f, tx); }
  row.classList.toggle("done", !!x && !dirty); row.classList.toggle("dirty", dirty && !!(tv || hv));
}
function frWBtn(){
  const list = frWalkList(), day = frDayNow(), n = list.filter(f => { const t = frWIn(f), h = frWIn(f, 1); return frWDirty(f) && (t.value.trim() || (h && h.value.trim())); }).length;
  const got = list.filter(f => frRec(f.id, day)[frWk(f)]).length, b = $("frWSave");
  b.disabled = !n; b.textContent = n ? "Сохранить всё · " + n : got === list.length ? "Всё внесено ✓" : "Сохранить всё";
  b.classList.toggle("done", !n && got === list.length);
  $("frWGot").textContent = "внесено " + got + " из " + list.length;
}
function frWalkDraw(){
  const box = $("frWalk"), day = frDayNow(), list = frWalkList(), key = frWalk + "|" + day;
  if (box.dataset.k !== key){
    box.dataset.k = key;
    const fio = frFio(), last = list[list.length - 1];
    let place = "", rows = "";
    list.forEach(f => {
      const pl = f.room ? f.n : frZn(f.z);
      if (pl !== place){ place = pl; rows += '<h4 class="frwpl">' + esc(pl) + '</h4>'; }
      const lab = f.room ? "Температура и влажность" : f.n, hint = h => f === last && (!f.room || h) ? "done" : "next";
      rows += '<div class="frwrow' + (f.room ? " room" : "") + '" data-id="' + f.id + '"><div class="frwhd">' + (f.room ? "" : '<span class="frwth" aria-hidden="true"></span>') +
        '<p class="frwn"><b>' + esc(lab) + '</b><span class="frw">' + esc([f.w, frNorm(f) ? "норма " + frNorm(f) : ""].filter(Boolean).join(" · ")) + '</span></p></div>' +
        (f.room ? "" : '<p class="frwo" id="frWO-' + f.id + '"></p>') +
        '<div class="frin' + (f.room ? " two" : "") + '"><button type="button" class="frpm" data-wpm="' + f.id + '" aria-label="Плюс или минус" tabindex="-1">±</button>' +
        '<input id="frWT-' + f.id + '" type="text" inputmode="decimal" maxlength="6" autocomplete="off" enterkeyhint="' + hint(0) + '" aria-label="' + esc(f.n) + ': температура"><span class="fru">°C</span>' +
        (f.room ? '<input id="frWH-' + f.id + '" type="text" inputmode="decimal" maxlength="5" autocomplete="off" enterkeyhint="' + hint(1) + '" aria-label="' + esc(f.n) + ': влажность"><span class="fru">%</span>' : "") +
        '</div><p class="frwho" id="frWS-' + f.id + '" role="status"></p></div>';
    });
    box.innerHTML = '<div class="result tcard frwalk"><div class="tname"><em id="frWGot"></em><h3>Обход</h3></div><div class="frday frwb">' +
      '<div class="modes frwk" role="group" aria-label="Смена">' + [["s", "Начало смены"], ["e", "Конец смены"]].map(([k, t]) =>
        '<button type="button" data-wk="' + k + '" aria-pressed="' + (k === frWalk) + '">' + t + '</button>').join("") + '</div>' +
      '<p class="frtoday">День — <b>' + frWdDay(day) + '</b>, вносить и править можно до 14:00.' + (frMorning() ? " <b>Сейчас утро — это ещё вчерашний день</b>: сюда конец его смены." : "") +
      ' Смотрите на табло и вписывайте цифру — «Далее» на клавиатуре (на iPhone — стрелка над ней) переходит к следующему. Серым — прошлое показание той же смены (на открытии — прошлое начало, на закрытии — прошлый конец), оно не вносится. Пустое поле — пропустить. У помещений один замер за день.</p>' +
      '<label class="label" for="frFio">ФИО</label><select id="frFio"><option value="">— выберите —</option>' +
        FR_FIO.map(x => '<option' + (x === fio ? " selected" : "") + '>' + x + '</option>').join("") + '</select><div id="frSigOne"></div>' + rows + '</div></div>' +
      '<div class="frwfoot"><button type="button" class="wogo" id="frWSave">Сохранить всё</button><p class="frwho" id="frWMsg" role="status"></p>' +
        '<button type="button" class="link" id="frWBack">← Выйти из обхода</button></div>';
    list.forEach(frWSet);
  } else list.forEach(f => { if (!frWDirty(f)) frWSet(f); });
  list.forEach(f => frWRow(f));
  frWBtn(); frSigOneDraw();
}
function frWalkSave(){
  const day = frDayNow(), fio = $("frFio").value, msg = $("frWMsg"), items = [];
  const say = (m, ok) => { msg.innerHTML = ok ? esc(m) : '<span class="bad">' + esc(m) + '</span>'; };
  for (const f of frWalkList()){
    if (!frWDirty(f)) continue;
    const tv = frWIn(f).value.trim().replace(/^[-−]$/, ""), hv = f.room ? frWIn(f, 1).value.trim() : "";
    if (!tv && !hv) continue;                                               // пустое — пропустить
    const bad = m => { frWRow(f, m); frWIn(f).focus(); say("Проверьте: " + (f.room ? f.n + " — температура и влажность" : f.n) + "."); return true; };
    if (!tv) return bad("Сначала температура.");
    const t = frNum(tv, -40, 40);
    if (t === null) return bad("Проверьте температуру — например, 4,1 или −18.");
    const h = hv ? frNum(hv, 0, 100) : null;
    if (hv && h === null) return bad("Проверьте влажность — число от 0 до 100.");
    items.push({id: f.id, k: frWk(f), t: String(t), h: h === null ? "" : String(h)});
  }
  if (!items.length) return say("Нечего сохранять — впишите показания с табло.");
  if (!fio){ $("frFio").focus(); return say("Выберите ФИО."); }
  if (!me) return;
  const q = ckj(FRQ, []).filter(x => frSending.indexOf(x.n) >= 0 || !items.some(it => it.id === x.id && it.k === x.k && x.d === day)), at = Date.now();
  items.forEach(it => q.push(Object.assign(it, {f: fio, w: me.name, d: day, at, n: Math.random()})));
  cks(FRQ, q); buzz(14);
  items.forEach(it => frWSet(frGet(it.id)));
  say("Сохранено: " + items.length + " ✓ — уходит в таблицу.", true);
  frDraw(); frFlush();
}
const frWalkDirty = () => frWalk && frWalkList().some(f => { const t = frWIn(f), h = frWIn(f, 1); return frWDirty(f) && (t.value.trim() || (h && h.value.trim())); });

/* QR: ссылка на холодильник; наклейка — одна или все на листе A4 */
const frUrl = id => location.origin + location.pathname + "#fridge-" + id;
function frQrDraw(x, f, cx, top, size){
  const q = qrcode(0, "M"); q.addData(frUrl(f.id)); q.make();
  const n = q.getModuleCount(), c = Math.floor(size / (n + 8)), w = c * (n + 8), x0 = Math.round(cx - w / 2) + 4 * c, y0 = Math.round(top) + 4 * c;   // целые пиксели — без полос
  x.fillStyle = "#0E1014";
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(x0 + k * c, y0 + r * c, c, c);
  return top + w;
}
function frWrap(x, s, w){
  const lines = []; let cur = "";
  s.split(" ").forEach(wd => { const t = cur ? cur + " " + wd : wd; if (x.measureText(t).width > w && cur){ lines.push(cur); cur = wd; } else cur = t; });
  if (cur) lines.push(cur);
  return lines;
}
function frSticker(x, f, x0, y0, W, H){
  const cx = x0 + W / 2;
  x.fillStyle = "#fff"; x.fillRect(x0, y0, W, H);
  x.textAlign = "center"; x.textBaseline = "alphabetic";
  x.fillStyle = "#6b6f76"; x.font = "700 " + Math.round(W * .042) + "px Manrope, -apple-system, sans-serif";
  x.fillText(("Бар «Мечты» · " + frZn(f.z)).toUpperCase(), cx, y0 + H * .085);
  x.fillStyle = "#0E1014"; x.font = "800 " + Math.round(W * .062) + "px Manrope, -apple-system, sans-serif";
  const lines = frWrap(x, f.n.replace(/ (\S{1,3})$/, "\u00a0$1"), W * .86).slice(0, 2);   // номер не отрывается от слова
  lines.forEach((l, i) => x.fillText(l, cx, y0 + H * .16 + i * W * .072));
  let below = y0 + H * .16 + lines.length * W * .072;
  if (f.w){                                                                 // где стоит — чтобы наклеить на нужный
    x.fillStyle = "#6b6f76"; x.font = "600 " + Math.round(W * .044) + "px Manrope, -apple-system, sans-serif";
    x.fillText(f.w, cx, below - W * .01); below += W * .05;
  }
  const qTop = below - W * .03, qSize = Math.min(W * .78, H - (qTop - y0) - H * .13);
  const qEnd = frQrDraw(x, f, cx, qTop, qSize);
  x.fillStyle = "#0E1014"; x.font = "700 " + Math.round(W * .046) + "px Manrope, -apple-system, sans-serif";
  x.fillText(f.room ? "Температура и влажность" : "Температура", cx, qEnd + H * .035);
  x.fillStyle = "#6b6f76"; x.font = "500 " + Math.round(W * .038) + "px Manrope, -apple-system, sans-serif";
  x.fillText(f.room ? "один замер за смену — сканируйте" : "в начале и в конце смены — сканируйте", cx, qEnd + H * .085);
}
function frOneCanvas(f){
  const c = document.createElement("canvas"); c.width = 800; c.height = 1000;
  frSticker(c.getContext("2d"), f, 0, 0, 800, 1000);
  return c;
}
/* все наклейки на лист A4 (до 12 — 3 в ряд, больше — 4; 200 точек на дюйм), с пунктиром для резки */
function frSheetCanvas(){
  const c = document.createElement("canvas"), W = 1654, H = 2339, m = 70, cols = FR.length > 12 ? 4 : 3, rows = Math.ceil(FR.length / cols);
  c.width = W; c.height = H;
  const x = c.getContext("2d"), cw = (W - m * 2) / cols, ch = (H - m * 2) / rows;
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  FR.forEach((f, i) => frSticker(x, f, m + (i % cols) * cw + 12, m + Math.floor(i / cols) * ch + 12, cw - 24, ch - 24));
  x.strokeStyle = "#b9bcc2"; x.lineWidth = 2; x.setLineDash([14, 10]);
  for (let i = 0; i <= cols; i++){ x.beginPath(); x.moveTo(m + i * cw, m); x.lineTo(m + i * cw, H - m); x.stroke(); }
  for (let i = 0; i <= rows; i++){ x.beginPath(); x.moveTo(m, m + i * ch); x.lineTo(W - m, m + i * ch); x.stroke(); }
  return c;
}
function frDownload(c, name){
  c.toBlob(b => {
    if (!b) return;
    const a = document.createElement("a"), u = URL.createObjectURL(b);
    a.href = u; a.download = name;                                       // латиницей — кириллицу в имени файла теряют некоторые браузеры
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
  }, "image/png");
}
function frQrOpen(){
  const f = frGet(frId);
  if (!f || !window.qrcode) return;
  buzz(8);
  const c = frOneCanvas(f);
  c.setAttribute("role", "img"); c.setAttribute("aria-label", "QR-код: " + f.n);
  $("frQrT").textContent = f.n;
  $("frQrImg").replaceChildren(c);
  $("frQrL").textContent = frUrl(f.id);
  $("frQrDlg").showModal();
}

$("frZones").addEventListener("click", e => {
  const b = e.target.closest("button[data-z]");
  if (!b) return;
  buzz(8); frZone = b.dataset.z; frId = ""; frM = "";
  try { localStorage.setItem(FRZ, frZone); } catch (e2) {}
  frDraw();
});
$("frList").addEventListener("click", e => {
  const b = e.target.closest("button[data-id]");
  if (!b) return;
  buzz(8); frId = b.dataset.id; frM = "";
  frDraw(); window.scrollTo({top: $("secFr").offsetTop - 12});
});
$("frOne").addEventListener("click", e => {
  const go = e.target.closest("button[data-go]"), pm = e.target.closest("button[data-pm]"), mm = e.target.closest("button[data-mm]");
  if (go) return frSave(go.dataset.go);
  if (pm){
    const t = $("frT" + pm.dataset.pm), v = t.value.trim();
    t.value = /^[-−]/.test(v) ? v.replace(/^[-−]\s*/, "") : "−" + v;
    t.focus(); if (pm.dataset.pm !== "Fx") frBtns(); return;
  }
  if (mm){
    const [y, m] = (frM || frCurM()).split("-").map(Number), d = new Date(Date.UTC(y, m - 1 + Number(mm.dataset.mm), 1));
    frM = d.toISOString().slice(0, 7);
    if (frM === frCurM()) frM = "";
    buzz(8); frTable(frGet(frId));
    if (frM && !frSt.m[frM]) frLoad(frM);
    return;
  }
  if (e.target.closest("#frFxGo")) return frFix();
  const tr = e.target.closest("tr[data-day]");
  if (tr && $("frFix")){ buzz(8); $("frFxD").value = tr.dataset.day; delete $("frFxM").dataset.msg; frFixSync(); $("frFix").scrollIntoView({block: "nearest"}); return; }
  if (e.target.closest("#frBack")){ buzz(8); frId = ""; frM = ""; frDraw(); return; }
  if (e.target.closest("#frQr")) frQrOpen();
  if (e.target.closest("#frPaper")){ buzz(8); frPaperSave(); return; }
});
$("frOne").addEventListener("input", e => {
  const t = e.target;
  if (t.tagName !== "INPUT") return;
  if (/^frT(s|e|Fx)$/.test(t.id) && /^\d[\d.,]*[-−]$/.test(t.value)) t.value = "−" + t.value.slice(0, -1);   // курсор встал перед минусом
  if (/^frT[se]$|^frH[se]$/.test(t.id)) frBtns();
});
$("frOne").addEventListener("focusin", e => {
  const t = e.target;                                                     // морозильник: минус сразу в поле
  if (t.id && /^frT[se]$/.test(t.id) && !t.value && (frGet(frId) || {}).frz){
    t.value = "−";
    setTimeout(() => { try { if (t.value === "−") t.setSelectionRange(1, 1); } catch (e2) {} }, 0);   // курсор — после минуса; уже печатают — не трогаем
  }
});
$("frOne").addEventListener("focusout", e => {
  const t = e.target;
  if (t.id && /^frT[se]$/.test(t.id) && /^[-−]$/.test(t.value.trim())){ t.value = ""; frBtns(); }
});
$("frOne").addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.tagName === "INPUT" && /^fr[TH][se]$/.test(e.target.id)){ e.preventDefault(); const k = e.target.id.slice(-1); if (!$("frGo" + k).disabled) frSave(k); }
});
$("frOne").addEventListener("change", e => {
  if (e.target.id === "frFio"){ try { localStorage.setItem(FRF, e.target.value); } catch (e2) {} frSigOpen = ""; frSigOneDraw(); }
  if (e.target.id === "frFxD" || e.target.id === "frFxK"){ delete $("frFxM").dataset.msg; frFixSync(); }   // выбрали другое — подсказка о нём
});
$("frWalkGo").addEventListener("click", () => { buzz(8); frWalkOn(); });
$("frWalk").addEventListener("click", e => {
  const wk = e.target.closest("button[data-wk]"), pm = e.target.closest("button[data-wpm]");
  if (wk){
    if (wk.dataset.wk === frWalk) return;
    if (frWalkDirty() && !confirm("Не сохранённые показания пропадут. Переключить смену?")) return;
    buzz(8); frWalk = wk.dataset.wk; delete $("frWalk").dataset.k; frDraw(); return;
  }
  if (pm){
    const f = frGet(pm.dataset.wpm), t = frWIn(f), v = t.value.trim();
    t.value = /^[-−]/.test(v) ? v.replace(/^[-−]\s*/, "") : "−" + v;
    t.focus(); frWRow(f); frWBtn(); return;
  }
  if (e.target.closest("#frWSave")) return frWalkSave();
  if (e.target.closest("#frWBack")){
    if (frWalkDirty() && !confirm("Не сохранённые показания пропадут. Выйти из обхода?")) return;
    buzz(8); frWalkOff(); frDraw(); window.scrollTo({top: $("secFr").offsetTop - 12});
  }
});
$("frWalk").addEventListener("input", e => {
  const t = e.target, row = t.closest && t.closest(".frwrow");
  if (t.tagName !== "INPUT" || !row) return;
  if (/^frWT-/.test(t.id) && /^\d[\d.,]*[-−]$/.test(t.value)) t.value = "−" + t.value.slice(0, -1);   // курсор встал перед минусом
  frWRow(frGet(row.dataset.id)); frWBtn();
  $("frWMsg").textContent = "";
});
$("frWalk").addEventListener("focusin", e => {
  const t = e.target, row = t.closest && t.closest(".frwrow");                // морозильник: минус сразу в поле
  if (!row || !/^frWT-/.test(t.id) || t.value || !(frGet(row.dataset.id) || {}).frz) return;
  t.value = "−";
  setTimeout(() => { try { if (t.value === "−") t.setSelectionRange(1, 1); } catch (e2) {} }, 0);
});
$("frWalk").addEventListener("focusout", e => {
  const t = e.target, row = t.closest && t.closest(".frwrow");
  if (row && /^frWT-/.test(t.id) && /^[-−]$/.test(t.value.trim())){ t.value = ""; frWRow(frGet(row.dataset.id)); frWBtn(); }
});
/* «Далее» на клавиатуре: следующее поле по порядку обхода; после последнего — «Сохранить всё» */
$("frWalk").addEventListener("keydown", e => {
  if (e.key !== "Enter" || e.target.tagName !== "INPUT" || !e.target.closest(".frwrow")) return;
  e.preventDefault();
  const all = [...document.querySelectorAll("#frWalk .frwrow input")], i = all.indexOf(e.target), nx = all[i + 1];
  if (nx){ nx.focus(); nx.scrollIntoView({block: "center", behavior: "smooth"}); }
  else { e.target.blur(); $("frWSave").scrollIntoView({block: "center", behavior: "smooth"}); }
});
$("frWalk").addEventListener("change", e => {
  if (e.target.id === "frFio"){ try { localStorage.setItem(FRF, e.target.value); } catch (e2) {} frSigOpen = ""; frSigOneDraw(); }
});
$("frLostX").addEventListener("click", () => { frLost = []; frDraw(); });
$("frStick").addEventListener("click", () => { if (window.qrcode){ buzz(8); frDownload(frSheetCanvas(), "QR-holodilniki-A4.png"); } });
$("frQrDl").addEventListener("click", () => { const f = frGet(frId); if (f) frDownload(frOneCanvas(f), "QR-fridge-" + f.id + ".png"); });
$("frQrX").addEventListener("click", () => $("frQrDlg").close());
window.addEventListener("online", () => { if (R && ckj(FRQ, []).length) frFlush(); });

/* ════════════ Журнал месяца картинкой — как бумажный бланк ════════════
   Лист A4 (1240×1754): шапка с названием, столбцы как в бумажном журнале (у склада — время, влажность, ответственное
   лицо), все дни месяца, шрифт с засечками, чёрная сетка; ниже — график температуры за месяц. Одна картинка — и для
   бармена («Журнал месяца — PNG» в карточке), и для проверки по QR без пароля (свежая, из таблицы на момент открытия).
   get(day) → {s, e, off}: показание — {t, h, f (ФИО), w (кто внёс), at, fix (дата исправления)}. Пустое — пусто, как на бумаге. */
const frFmt1 = n => n == null || n === "" ? "" : (n < 0 ? "−" : "") + Math.abs(n).toFixed(1).replace(".", ",");   // как пишут в журнале: 4,0
const FR_SERIF = "'Times New Roman', Times, 'Liberation Serif', 'Noto Serif', serif";
const FR_MON_GEN = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
function frPaper(f, m, get, made, sigs){
  const W = 1240, H = 1754, L = 70, Rx = W - 70, y = Number(m.slice(0, 4)), mo = Number(m.slice(5, 7)), days = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d"), ink = "#111", red = "#B3261E", font = (w, s) => w + " " + s + "px " + FR_SERIF;
  x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
  const cols = f.room ? [["Дата"], ["Время"], ["Температура,", "°C"], ["Влажность,", "%"], ["Ответственное", "лицо"], ["Подпись"]]
                      : [["Дата"], ["Температура в", "начале смены"], ["Температура в", "конце смены"], ["ФИО"], ["Подпись"]];
  const cw = f.room ? [150, 120, 180, 180, 230, 240] : [170, 230, 230, 230, 240], cx = [L];
  cw.forEach((w, i) => cx.push(cx[i] + w));
  const txt = (t, x0, w, yy, fnt, col, align) => { x.font = fnt; x.fillStyle = col || ink; x.textAlign = align || "center";
    let s = String(t); while (s.length > 1 && x.measureText(s).width > w - 14) s = s.slice(0, -2) + "…";
    x.fillText(s, align === "left" ? x0 + 10 : x0 + w / 2, yy); x.textAlign = "left"; };
  /* шапка */
  x.font = font("italic", 22); x.fillStyle = "#444"; x.fillText("Журнал учёта температурного режима", L, 52);
  x.textAlign = "right"; x.fillText("Бар «Мечты»", Rx, 52); x.textAlign = "left";
  const top = 72, tH = 64, hH = 72, rH = 34, body = top + tH + hH, tabB = body + days * rH;
  txt(f.n + " · " + FR_MON[mo - 1] + " " + y, L, Rx - L, top + 42, font("bold", 30));
  cols.forEach((h, i) => h.forEach((ln, j) => txt(ln, cx[i], cw[i], top + tH + (h.length === 1 ? 44 : 30 + j * 26), font("bold", 21))));
  /* строки дней */
  const norm = (v, lo, hi) => v != null && ((lo != null && v < lo) || (hi != null && v > hi));
  /* подпись — кто внёс с сайта и во сколько; исправление бар-менеджера — с датой исправления */
  const sig = r => !r ? "" : r.fix != null ? String(r.w || "").replace(/ · менеджер$/, "") + ", испр. " + r.fix + (r.at ? " " + r.at : "") : (r.w || "") + (r.at ? " " + r.at : "");
  /* подпись: образец того, чья запись (как в бумажном), справа — время внесения; исправление менеджера и ФИО без
     образца — текстом, как раньше */
  const sigCell = (ent, x0, w, yy, fallback) => {
    ent = ent.filter(Boolean);
    const who = ent.map(v => v.f).filter((v, i, a) => v && a.indexOf(v) === i);
    if (!ent.length || ent.some(v => v.fix != null) || !who.length || !who.every(n => sigs && sigs[n])) return txt(fallback, x0, w, yy, font("", 16), "#333");
    const times = who.length === 1 ? ent.map(v => v.at).filter(Boolean).join(" · ") : "";
    x.font = font("", 15); const tw = times ? x.measureText(times).width + 14 : 0, each = (w - 16 - tw) / who.length;
    who.forEach((n, i) => frSigPath(x, sigs[n], x0 + 8 + i * each, yy - 22, each - 6, rH - 7));
    if (times){ x.fillStyle = "#555"; x.textAlign = "right"; x.fillText(times, x0 + w - 8, yy - 2); x.textAlign = "left"; }
  };
  const pts = {s: [], e: []};
  for (let d = 1; d <= days; d++){
    const key = m + "-" + String(d).padStart(2, "0"), r = get(key) || {}, yy = body + (d - 1) * rH + 24, s = r.s, e = r.e;
    txt(String(d).padStart(2, "0") + "." + m.slice(5, 7) + "." + y, cx[0], cw[0], yy, font("", 20));
    if (r.off && !s && !e){ txt("не работали", cx[1], cx[cx.length - 2] - cx[1], yy, font("italic", 20), "#666"); continue; }
    const tv = v => v ? frFmt1(v.t) : "", fio = [s, e].filter(Boolean).map(v => v.f).filter((v, i, a) => v && a.indexOf(v) === i).join(" / ");
    const sg = [s, e].filter(Boolean).map(sig).filter((v, i, a) => v && a.indexOf(v) === i).join("; ");
    if (f.room){
      txt(s ? s.at : "", cx[1], cw[1], yy, font("", 20));
      txt(tv(s), cx[2], cw[2], yy, font("", 23), s && norm(s.t, f.lo, f.hi) ? red : ink);
      txt(s && s.h != null ? frFmt(s.h) : "", cx[3], cw[3], yy, font("", 23), s && norm(s.h, f.hlo, f.hhi) ? red : ink);
      txt(fio, cx[4], cw[4], yy, font("", 20)); sigCell([s], cx[5], cw[5], yy, sg);
    } else {
      txt(tv(s), cx[1], cw[1], yy, font("", 23), s && norm(s.t, f.lo, f.hi) ? red : ink);
      txt(tv(e), cx[2], cw[2], yy, font("", 23), e && norm(e.t, f.lo, f.hi) ? red : ink);
      txt(fio, cx[3], cw[3], yy, font("", 20)); sigCell([s, e], cx[4], cw[4], yy, sg);
    }
    if (s) pts.s.push([d, s.t]);
    if (e) pts.e.push([d, e.t]);
  }
  /* сетка */
  x.strokeStyle = ink; x.lineWidth = 1.4;
  const hl = yy => { x.beginPath(); x.moveTo(L, yy); x.lineTo(Rx, yy); x.stroke(); };
  hl(top + tH); hl(body); for (let d = 1; d < days; d++) hl(body + d * rH);
  cx.slice(1, -1).forEach(v => { x.beginPath(); x.moveTo(v, top + tH); x.lineTo(v, tabB); x.stroke(); });
  x.lineWidth = 2.6; x.strokeRect(L, top, Rx - L, tabB - top);
  /* график: начало смены — сплошная, конец — пунктир; у склада один замер */
  const gT = tabB + 40, gB = H - 110, gL = L + 64, gR = Rx - 10, all = pts.s.concat(pts.e).map(p => p[1]);
  x.font = font("bold", 23); x.fillStyle = ink; x.fillText("Температура за месяц, °C", L, gT);
  if (!f.room){
    x.font = font("", 19); x.textAlign = "right";
    x.fillText("— начало смены    - - конец смены", Rx, gT); x.textAlign = "left";
  }
  const pT = gT + 22;
  let lo = all.length ? Math.min(...all) : 0, hi = all.length ? Math.max(...all) : 10;
  if (f.lo != null) lo = Math.min(lo, f.lo); if (f.hi != null) hi = Math.max(hi, f.hi);
  lo = Math.floor(lo - 1); hi = Math.ceil(hi + 1);
  const step = hi - lo > 24 ? 5 : hi - lo > 10 ? 2 : 1, X = d => gL + (d - 1) * (gR - gL) / Math.max(days - 1, 1), Y = v => gB - (v - lo) * (gB - pT) / (hi - lo || 1);
  if (f.lo != null || f.hi != null){ x.fillStyle = "#ececec"; const a = Y(f.hi != null ? f.hi : hi), b = Y(f.lo != null ? f.lo : lo); x.fillRect(gL, a, gR - gL, b - a); }
  x.strokeStyle = "#cfcfcf"; x.lineWidth = 1; x.font = font("", 17); x.fillStyle = "#333"; x.textAlign = "right";
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step){ x.beginPath(); x.moveTo(gL, Y(v)); x.lineTo(gR, Y(v)); x.stroke(); x.fillText(frFmt(v), gL - 10, Y(v) + 6); }
  x.textAlign = "center";
  for (let d = 1; d <= days; d += 2) x.fillText(String(d), X(d), gB + 26);
  x.textAlign = "left"; x.strokeStyle = ink; x.lineWidth = 1.6; x.strokeRect(gL, pT, gR - gL, gB - pT);
  const line = (p, dash, fill) => {
    if (!p.length) return;
    x.strokeStyle = ink; x.lineWidth = 2.4; x.setLineDash(dash); x.beginPath();
    p.forEach(([d, v], i) => { const prev = p[i - 1]; if (i && prev[0] === d - 1) x.lineTo(X(d), Y(v)); else x.moveTo(X(d), Y(v)); });
    x.stroke(); x.setLineDash([]);
    p.forEach(([d, v]) => { x.beginPath(); x.arc(X(d), Y(v), 5.5, 0, 7); x.fillStyle = fill; x.fill(); x.lineWidth = 2; x.stroke(); });
  };
  line(pts.s, [], ink); line(pts.e, [10, 7], "#fff");
  if (!all.length){ x.font = font("italic", 22); x.fillStyle = "#777"; x.textAlign = "center"; x.fillText("Показаний за месяц пока нет", (gL + gR) / 2, (pT + gB) / 2); x.textAlign = "left"; }
  /* подвал */
  x.font = font("", 18); x.fillStyle = "#444";
  x.fillText("Норма: " + (frNorm(f) || "не задана") + (f.w ? " · " + f.w : "") + " · " + frZn(f.z), L, H - 46);
  x.textAlign = "right"; x.fillText("Сформировано " + made + " (Астана) по журналу на сайте", Rx, H - 46); x.textAlign = "left";
  return c;
}
const frMade = () => { const d = new Date(Date.now() + 5 * 3600e3), p = n => String(n).padStart(2, "0");
  return p(d.getUTCDate()) + "." + p(d.getUTCMonth() + 1) + "." + d.getUTCFullYear() + " " + p(d.getUTCHours()) + ":" + p(d.getUTCMinutes()); };
async function frPngSave(c, name, title){
  const blob = await new Promise(ok => c.toBlob(ok, "image/png"));
  if (!blob) return;
  const file = new File([blob], name, {type: "image/png"});
  if (navigator.canShare && navigator.canShare({files: [file]})){
    try { await navigator.share({files: [file], title}); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  const a = document.createElement("a"), u = URL.createObjectURL(blob);
  a.href = u; a.download = name;                                         // латиницей — кириллицу в имени файла теряют некоторые браузеры
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}
/* карточка бармена: журнал открытого месяца — с неотправленными показаниями */
async function frPaperSave(){
  const f = frGet(frId), m = frM || frCurM();
  if (!f) return;
  try { await document.fonts.ready; } catch (e) {}
  const mm = frSt && frSt.m[m] && frSt.m[m][f.id] || {};
  const c = frPaper(f, m, day => Object.assign({off: !!(mm[day] && mm[day].off)}, frRec(f.id, day)), frMade(), frSigsNow());
  frPngSave(c, "zhurnal-" + f.id + "-" + m + ".png", f.n + " · " + FR_MON[Number(m.slice(5, 7)) - 1] + " " + m.slice(0, 4));
}

/* ════════════ Журнал по QR без пароля ════════════
   QR на холодильнике (#fridge-<id>): бармену с сохранённым входом — карточка для ввода, как раньше; всем остальным
   (проверка) — открытый журнал: свежая картинка-бланк месяца из таблицы, последнее показание крупно, месяцы стрелками,
   «Сохранить PNG». Внести без входа нельзя — «Я бармен — внести показание» ведёт ко входу. */
let fpId = "", fpM = "", fpData = null, fpTimer = 0, fpCanvas = null;
function frPubOpen(id){
  fpId = id; fpM = ""; fpData = null;
  showView("fr"); fpDraw(); fpLoad();
  if (!fpTimer) fpTimer = setInterval(() => { if (!$("viewFr").hidden && !document.hidden && fpId) fpLoad(); }, 60e3);
}
async function fpLoad(){
  const id = fpId, d = await api({frpub: 1, id, m: fpM || ""});
  if (id !== fpId) return;
  fpData = d.ok ? d : {error: d.error || "net"};
  if (d.ok && !fpM) fpM = d.m;
  fpDraw();
}
function fpDraw(){
  const f = frGet(fpId);
  if (!f) return;
  $("fpName").textContent = f.n;
  $("fpWhere").textContent = [frZn(f.z), f.w, frNorm(f) ? "норма " + frNorm(f) : ""].filter(Boolean).join(" · ");
  const d = fpData, cur = (d && d.day && d.day >= FR_START ? d.day : FR_START).slice(0, 7), m = fpM || cur;
  $("fpMon").textContent = FR_MON[Number(m.slice(5, 7)) - 1] + " " + m.slice(0, 4);
  $("fpPrev").disabled = m <= FR_FROM; $("fpNext").disabled = m >= cur;
  if (!d){ $("fpInfo").textContent = "Загружаем журнал…"; return; }
  if (d.error){ $("fpInfo").textContent = d.error === "bad" ? "Журнал этого холодильника пока недоступен." : "Нет связи с журналом. Повторим через минуту."; if (!fpCanvas) return; }
  else {
    /* последнее показание — крупно: проверке это важнее всего */
    const days = Object.keys(d.r).sort().reverse();
    let last = null;
    for (const k of days){ const r = d.r[k], x = r.e || r.s; if (x){ last = {day: k, x, k: r.e ? "e" : "s"}; break; } }
    $("fpToday").innerHTML = last ? '<span class="fpt">' + frFmt1(last.x.t) + '<small> °C</small></span><span class="fpw">Последнее показание: ' +
      (last.day === d.day ? "сегодня" : Number(last.day.slice(8, 10)) + " " + FR_MON_GEN[Number(last.day.slice(5, 7)) - 1]) + ", " + frSlot(f, last.k) +
      (last.x.at ? " · " + esc(last.x.at) : "") + (last.x.f ? " · " + esc(last.x.f) : "") + (f.room && last.x.h != null ? " · влажность " + frFmt(last.x.h) + " %" : "") + '</span>'
      : '<span class="fpw">' + (m === cur ? "В этом месяце показаний пока нет." : "Показаний за этот месяц нет.") + '</span>';
    $("fpInfo").textContent = "Данные из журнала на сайте на " + frMade().slice(-5) + ". Нажмите на лист, чтобы рассмотреть.";
    fpCanvas = frPaper(f, d.m, day => d.r[day], frMade(), d.sigs || {});
  }
  $("fpImg").src = fpCanvas.toDataURL("image/png");
  $("fpImg").alt = "Журнал температуры: " + f.n + ", " + $("fpMon").textContent;
}
$("fpPrev").addEventListener("click", () => { const [y, m] = (fpM || fpData.m).split("-").map(Number), d = new Date(Date.UTC(y, m - 2, 1)); fpM = d.toISOString().slice(0, 7); fpData = null; fpCanvas = null; fpDraw(); fpLoad(); });
$("fpNext").addEventListener("click", () => { const [y, m] = (fpM || fpData.m).split("-").map(Number), d = new Date(Date.UTC(y, m, 1)); fpM = d.toISOString().slice(0, 7); fpData = null; fpCanvas = null; fpDraw(); fpLoad(); });
$("fpSheet").addEventListener("click", () => { buzz(6); $("fpSheet").classList.toggle("zoom"); });
$("fpSave").addEventListener("click", () => { const f = frGet(fpId); if (fpCanvas && f) frPngSave(fpCanvas, "zhurnal-" + f.id + "-" + (fpM || "") + ".png", f.n + " · " + $("fpMon").textContent); });
$("fpBt").addEventListener("click", () => {
  frWant = fpId; sect = "fr";
  history.replaceState(null, "", location.pathname + location.search + "#bartenders");
  goBt();
});

/* ════════════ Образцы подписей ════════════
   Решение бар-менеджера: каждый из ФИО журнала один раз расписывается пальцем — его подпись встаёт в столбец «Подпись»
   у каждой его записи: в PNG из карточки и в открытом журнале по QR, как в бумажном. Хранятся в таблице (лист
   «Подписи»), заменить — расписаться заново. Штрихи ужимаются без полей вокруг в {w, h, s: [[x, y, …], …]} (до 600). */
let frSigOpen = "", frSgPts = [];
const frSigsNow = () => (frSt && frSt.sigs) || {};
function frSigPath(x, g, bx, by, bw, bh, col){
  if (!g || !Array.isArray(g.s)) return;
  const k = Math.min(bw / g.w, bh / g.h), ox = bx + (bw - g.w * k) / 2, oy = by + (bh - g.h * k) / 2;
  x.save(); x.strokeStyle = x.fillStyle = col || "#1d3a8f"; x.lineCap = x.lineJoin = "round"; x.lineWidth = Math.max(1.1, Math.min(3.2, 6 * k));
  for (const a of g.s){
    if (a.length === 2){ x.beginPath(); x.arc(ox + a[0] * k, oy + a[1] * k, x.lineWidth / 2, 0, 7); x.fill(); continue; }
    x.beginPath(); x.moveTo(ox + a[0] * k, oy + a[1] * k);
    for (let i = 2; i < a.length; i += 2) x.lineTo(ox + a[i] * k, oy + a[i + 1] * k);
    x.stroke();
  }
  x.restore();
}
function frSigPack(strokes){
  const all = strokes.flat();
  if (all.length < 8) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < all.length; i += 2){ x0 = Math.min(x0, all[i]); x1 = Math.max(x1, all[i]); y0 = Math.min(y0, all[i + 1]); y1 = Math.max(y1, all[i + 1]); }
  if (Math.max(x1 - x0, y1 - y0) < 24) return null;                                  // точка, а не подпись
  const pad = 3, w = x1 - x0 + 2 * pad, h = y1 - y0 + 2 * pad, k = 600 / Math.max(w, h);
  const s = strokes.map(a => { const o = []; let px = -99, py = -99;
    for (let i = 0; i < a.length; i += 2){
      const X = Math.round((a[i] - x0 + pad) * k), Y = Math.round((a[i + 1] - y0 + pad) * k);
      if (i && i < a.length - 2 && Math.hypot(X - px, Y - py) < 4) continue;          // лишние точки — прочь, форма та же
      o.push(X, Y); px = X; py = Y;
    }
    return o; });
  return {w: Math.round(w * k), h: Math.round(h * k), s};
}
const frSigPadHtml = fio => '<div class="frsigpad" data-fio="' + esc(fio) + '"><p class="label wolab">Подпись — ' + esc(fio) +
  ' <button type="button" class="link" data-sgclr="1">Очистить</button></p>' +
  '<div class="wosig"><canvas class="frsigc" aria-label="Поле для подписи пальцем или мышью"></canvas><span class="wosighint">Распишитесь здесь</span></div>' +
  '<p class="cknote">Подпись встанет в журнал у каждой записи «' + esc(fio) + '», как в бумажном, — её видно и в журнале по QR.</p>' +
  '<p class="warn frsgmsg" role="status"></p><div class="refbtns"><button type="button" class="wogo" data-sgsave="1">Сохранить подпись</button>' +
  '<button type="button" class="link" data-sgcx="1">Отмена</button></div></div>';
function frSigPadInit(box){
  const c = box && box.querySelector(".frsigc");
  if (!c) return;
  const dpr = window.devicePixelRatio || 1, cw = c.getBoundingClientRect().width || 300;
  c.width = Math.round(cw * dpr); c.height = Math.round(170 * dpr);
  const x = c.getContext("2d");
  x.scale(dpr, dpr); x.lineCap = x.lineJoin = "round"; x.lineWidth = 2.4; x.strokeStyle = x.fillStyle = "#1d3a8f";
  frSgPts = [];
  let on = false;
  const pt = e => { const b = c.getBoundingClientRect(); return [Math.round((e.clientX - b.left) * 10) / 10, Math.round((e.clientY - b.top) * 10) / 10]; };
  c.onpointerdown = e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (e2) {} on = true; const p = pt(e); frSgPts.push(p);
    x.beginPath(); x.arc(p[0], p[1], 1.2, 0, 7); x.fill(); box.querySelector(".wosighint").hidden = true; };
  c.onpointermove = e => { if (!on) return; const a = frSgPts[frSgPts.length - 1], p = pt(e);
    x.beginPath(); x.moveTo(a[a.length - 2], a[a.length - 1]); x.lineTo(p[0], p[1]); x.stroke(); a.push(p[0], p[1]); };
  c.onpointerup = c.onpointercancel = () => { on = false; };
}
/* поле подписи не перерисовывается, пока в нём расписываются: обновление раз в минуту не сотрёт начатое */
const frSigBusy = root => !!frSigOpen && !!root.querySelector('.frsigpad[data-fio="' + CSS.escape(frSigOpen) + '"]');
function frSigsDraw(){
  const root = $("frSigs");
  if (!root || frSigBusy(root)) return;
  const sg = frSigsNow();
  root.innerHTML = '<div class="result tcard frsigs"><div class="tname"><em>есть у ' + FR_FIO.filter(n => sg[n]).length + " из " + FR_FIO.length + '</em><h3>Образцы подписей</h3></div>' +
    '<p class="cknote frsgnote">Каждый один раз расписывается пальцем — подпись встаёт в журнал у его записей, как в бумажном (и в журнале по QR).</p>' +
    '<ul class="olist frsgl">' + FR_FIO.map(n => '<li><div class="frsgrow"><span class="frsgn">' + esc(n) + '</span>' +
      (sg[n] ? '<canvas class="frsgv" data-fio="' + esc(n) + '" width="240" height="64" aria-label="Подпись: ' + esc(n) + '"></canvas>' : '<span class="frsgno">нет образца</span>') +
      '<button type="button" class="link" data-sg="' + esc(n) + '">' + (sg[n] ? "Заменить" : "Расписаться") + '</button></div>' + (frSigOpen === n ? frSigPadHtml(n) : "") + '</li>').join("") + '</ul></div>';
  root.querySelectorAll("canvas.frsgv").forEach(c => frSigPath(c.getContext("2d"), sg[c.dataset.fio], 4, 4, c.width - 8, c.height - 8));
  frSigPadInit(root.querySelector(".frsigpad"));
}
/* карточка: у выбранного ФИО нет образца — подсказка и поле прямо здесь */
function frSigOneDraw(){
  const root = $("frSigOne"), sel = $("frFio");
  if (!root || frSigBusy(root)) return;
  const fio = sel ? sel.value : "", has = !!frSigsNow()[fio];
  root.innerHTML = fio && !has ? '<p class="frsgask">У «' + esc(fio) + '» ещё нет образца подписи для журнала. <button type="button" class="link" data-sg="' + esc(fio) + '">Расписаться</button></p>' +
    (frSigOpen === fio ? frSigPadHtml(fio) : "") : "";
  frSigPadInit(root.querySelector(".frsigpad"));
}
const frSigRedraw = () => frId || frWalk ? frSigOneDraw() : frSigsDraw();
async function frSigSave(box){
  const fio = box.dataset.fio, g = frSigPack(frSgPts), msg = box.querySelector(".frsgmsg"), b = box.querySelector("[data-sgsave]");
  if (!g){ msg.textContent = "Распишитесь в поле — пока это не подпись."; return; }
  b.disabled = true; msg.textContent = "Сохраняем…";
  const d = await frPost({fr: "sig", fio, sig: g, rn: me ? me.name : ""});
  b.disabled = false;
  if (!d.ok){ msg.textContent = d.error === "action" ? "Подписи заработают после обновления Apps Script." : d.error === "bad" ? "Таблица не приняла подпись — распишитесь ещё раз." : "Нет связи — подпись не сохранена, попробуйте ещё раз."; return; }
  frEnsure(); frSt.sigs = d.sigs || {};
  cks(FRS, Object.assign(ckj(FRS, {}) || {}, {sigs: frSt.sigs}));
  buzz(14); frSigOpen = ""; frSigRedraw();
}
$("secFr").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.sg != null){
    buzz(8); frSigOpen = frSigOpen === b.dataset.sg ? "" : b.dataset.sg; frSigRedraw();
    const pad = frSigOpen && document.querySelector("#secFr .frsigpad");
    if (pad) pad.scrollIntoView({block: "nearest", behavior: "smooth"});
    return;
  }
  const box = b.closest(".frsigpad");
  if (!box) return;
  if (b.dataset.sgclr){ const c = box.querySelector(".frsigc"); c.getContext("2d").clearRect(0, 0, c.width, c.height); frSgPts = []; box.querySelector(".wosighint").hidden = false; return; }
  if (b.dataset.sgcx){ frSigOpen = ""; frSigRedraw(); return; }
  if (b.dataset.sgsave) frSigSave(box);
});
