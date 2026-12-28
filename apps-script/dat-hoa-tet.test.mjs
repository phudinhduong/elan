// Chạy: node --test apps-script/   (thay các dịch vụ Google bằng bản giả)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const code = readFileSync(new URL("./dat-hoa-tet.gs", import.meta.url), "utf8");
const order = {
  id: "TET-0A1B2C3D", shop: "Hoa <b>Mai</b>", name: "An", phone: "0922696969", address: "Đà Lạt", date: "2027-01-25", note: "=1+1", email: "an@gmail.com",
  items: [{ code: "71303", qty: 20, bloom: "5-6", color: "hong-trang" }, { code: "ĐỎỚT", qty: 5, bloom: "<i>7", color: "cam" }],
};

function load() {
  const rows = [], files = [], mails = [], html = [], props = {}, cache = {};
  const cell = (r, c) => ({ getValue: () => rows[r - 1][c - 1] ?? "", setValue: (v) => { rows[r - 1][c - 1] = v; } });
  const sheet = {
    appendRow: (r) => rows.push([...r]), setFrozenRows() {}, getLastRow: () => rows.length,
    getRange: (r, c) => c ? cell(r, c) : {
      createTextFinder: (id) => ({ matchEntireCell: () => ({ findNext: () => {
        const i = rows.findIndex((x) => x[0] === "'" + id);
        return i < 0 ? null : { getRow: () => i + 1 };
      } }) }),
    },
  };
  const env = {
    fail: false, quota: 100, console: { error() {} },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k], setProperties: (p) => Object.assign(props, p) }) },
    DriveApp: {
      createFolder: () => ({ getId: () => "f" }), getFileById: () => ({ moveTo() {} }),
      getFolderById: () => ({ createFile: (f) => { files.push(f.name); return { getUrl: () => "https://drive/x" }; } }),
    },
    SpreadsheetApp: { create: () => ({ getSheets: () => [sheet], getId: () => "s" }), openById: () => ({ getSheets: () => [sheet] }), flush() {} },
    Utilities: {
      base64Decode: (x) => x,
      formatDate: () => "28/12/2026 10:00",
      newBlob: (h) => { html.push(h); return { getAs: () => ({ setName: (name) => ({ name }) }) }; },
    },
    MailApp: { sendEmail: (m) => { if (env.fail || m.to === env.failTo) throw new Error("quota"); mails.push(m); }, getRemainingDailyQuota: () => env.quota },
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] ?? null, put: (k, v) => { cache[k] = v; } }) },
    ContentService: { MimeType: {}, createTextOutput: (s) => ({ setMimeType: () => JSON.parse(s) }) },
  };
  vm.runInNewContext(code, env);
  return { env, rows, files, mails, html, post: (o) => env.doPost({ postData: { contents: JSON.stringify(o) } }).ok };
}

test("saves one row, one PDF and one email each to farm and customer, even when sent twice", () => {
  const s = load();
  assert.equal(s.post(order), true);
  assert.equal(s.post(order), true);
  assert.deepEqual([s.rows.length, s.files.length, s.mails.length], [2, 1, 2]);
  assert.equal(s.rows[1][4], "'0922696969");
  assert.equal(s.rows[1][8], 25);
  assert.equal(s.rows[1][9], "'=1+1");
  assert.equal(s.rows[1][7], "'71303 × 20 (nở 5-6 bông)\nĐỎỚT × 5 (nở <i>7 bông)");
  assert.deepEqual(s.rows[1].slice(12), ["'an@gmail.com"]);
  assert.equal(s.rows[0].length, 13);
  assert.equal(s.mails[0].replyTo, "an@gmail.com");
  assert.equal(s.mails[0].to, "hathanhorchids@gmail.com");
  assert.ok(!s.mails[0].htmlBody.includes("<b>Mai"));
  assert.ok(s.html[0].includes("25/01/2027") && !s.html[0].includes("<b>Mai") && !s.html[0].includes("<i>7") && s.html[0].includes("Hồng &#38; Trắng"));
});

test("a retry after an email failure sends the email without a second row or PDF", () => {
  const s = load();
  s.env.fail = true;
  assert.equal(s.post(order), false);
  s.env.fail = false;
  assert.equal(s.post(order), true);
  assert.deepEqual([s.rows.length, s.files.length, s.mails.length], [2, 1, 2]);
});

test("email is optional", () => {
  const s = load();
  assert.equal(s.post({ ...order, email: "" }), true);
  assert.equal(s.mails[0].replyTo, "elanorchids@gmail.com");
});

test("the customer gets a copy without the Drive link, and cannot be flooded", () => {
  const s = load();
  for (let i = 0; i < 7; i++) s.post({ ...order, id: "TET-0000000" + i });
  const sent = s.mails.filter((m) => m.to === "an@gmail.com");
  assert.equal(sent.length, 5);
  assert.equal(sent[0].replyTo, "elanorchids@gmail.com");
  assert.equal(sent[0].attachments.length, 1);
  assert.ok(sent[0].htmlBody.includes('href="https://zalo.me/0922696969"'));
  assert.ok(!(sent[0].htmlBody + sent[0].body).includes("https://drive"));
  assert.equal(s.mails.filter((m) => m.to === "hathanhorchids@gmail.com").length, 7);
});

test("the order stands when the customer's copy cannot be sent", () => {
  const s = load();
  s.env.failTo = "an@gmail.com";
  assert.equal(s.post(order), true);
  assert.match(s.rows[1][11], /CHƯA/);
  s.env.failTo = "";
  s.env.quota = 10;
  assert.equal(s.post({ ...order, id: "TET-00000001" }), true);
  assert.equal(s.mails.length, 2);
});

test("rejects bad input", () => {
  const s = load();
  for (const bad of [{ website: "x" }, { shop: " " }, { phone: "abcdefghi" }, { id: "1" }, { date: "tomorrow!!" }, { items: [] }, { email: "abc" }, { items: [{ code: "71303", qty: 1, bloom: " ", color: "cam" }] }, { items: [{ code: "71303", qty: 1, bloom: "5", color: "toString" }] },
    { items: [{ code: "71303", qty: 0, bloom: "5", color: "cam" }] }, { items: [{ code: "<script>", qty: 1, bloom: "5", color: "cam" }] }]) {
    assert.equal(s.post({ ...order, ...bad }), false, JSON.stringify(bad));
  }
  assert.equal(s.rows.length, 0);
});
