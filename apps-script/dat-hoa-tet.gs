// Nhận đơn từ trang /dat-hoa-tet: ghi Google Sheet, lưu PDF vào Drive, gửi email.
// Chạy trong tài khoản Google của vườn. Cách cài: xem apps-script/README.md.

const EMAIL = "elanorchids@gmail.com"; // tài khoản chạy script và gửi thư, khách trả lời về đây
const BAO_DON = "hathanhorchids@gmail.com"; // nhận thông báo có khách đặt hoa
const ZALO = "https://zalo.me/0922696969";
const TEN = "Đơn hoa Tết 2027";
const COT = ["Mã đơn", "Lúc đặt", "Cửa hàng", "Người liên hệ", "Điện thoại", "Địa chỉ", "Ngày nhận", "Hoa đặt", "Tổng cây", "Ghi chú", "File PDF", "Đã gửi email", "Email khách"];
const MAU = { "hong-trang": "Hồng & Trắng", "vang-xanh": "Vàng & Xanh", cam: "Cam", "tim-dot-bien": "Tím & Đột biến", mini: "Mini" };

/** Chạy tay một lần để cấp quyền; tạo một đơn thử đi qua đủ các bước. */
function chayThu() {
  luuDon(docDon(JSON.stringify({
    id: "TET-" + Utilities.getUuid().slice(0, 8).toUpperCase(),
    shop: "ĐƠN THỬ", name: "Kiểm tra", phone: "0922696969", address: "Đà Lạt", date: "2027-01-25", note: "Xóa được", email: EMAIL,
    items: [{ code: "71303", qty: 20, bloom: "5-6", color: "hong-trang" }],
  })));
}

function doPost(e) {
  let ok = false;
  try {
    luuDon(docDon(e.postData.contents));
    ok = true;
  } catch (err) {
    console.error(err);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(ContentService.MimeType.JSON);
}

/** Kiểm tra dữ liệu khách gửi; sai thì báo lỗi. */
function docDon(text) {
  if (text.length > 20000) throw new Error("Đơn quá dài");
  const o = JSON.parse(text);
  if (o.website) throw new Error("Bot");
  const chu = (k, max, min) => {
    const s = String(o[k] || "").trim();
    if (s.length < min || s.length > max) throw new Error("Sai ô " + k);
    return k === "note" ? s : s.replace(/\s+/g, " ");
  };
  const don = {
    id: chu("id", 12, 12), shop: chu("shop", 120, 1), name: chu("name", 80, 1), phone: chu("phone", 16, 9),
    address: chu("address", 250, 1), date: chu("date", 10, 10), note: chu("note", 1000, 0),
    email: chu("email", 120, 0),
  };
  if (!/^TET-[0-9A-F]{8}$/.test(don.id)) throw new Error("Sai mã đơn");
  if (!/^[0-9+ .\-]+$/.test(don.phone)) throw new Error("Sai số điện thoại");
  if (don.email && !/^[^\s@,;<>]+@[^\s@,;<>]+$/.test(don.email)) throw new Error("Sai email");
  if (!/^\d{4}-\d\d-\d\d$/.test(don.date)) throw new Error("Sai ngày nhận");
  if (!Array.isArray(o.items) || !o.items.length || o.items.length > 200) throw new Error("Chưa chọn hoa");
  don.items = o.items.map(({ code, qty, bloom, color }) => {
    if (!/^[\p{L}\p{N}-]{1,20}$/u.test(code) || !Number.isInteger(qty) || qty < 1 || qty > 100000) throw new Error("Sai mã hoa hoặc số lượng");
    if (typeof bloom !== "string" || !bloom.trim() || bloom.length > 60) throw new Error("Sai độ nở");
    if (!Object.keys(MAU).includes(color)) throw new Error("Sai nhóm màu");
    return { code, qty, bloom: bloom.trim(), color };
  });
  don.total = don.items.reduce((sum, i) => sum + i.qty, 0);
  don.date = don.date.split("-").reverse().join("/");
  return don;
}

/** Bước nào xong thì ghi vào Sheet, nên khách gửi lại cùng mã đơn chỉ làm tiếp bước còn thiếu. */
function luuDon(don) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const { folder, sheet } = noiLuu();
    const cu = sheet.getRange("A:A").createTextFinder(don.id).matchEntireCell(true).findNext();
    const luc = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "dd/MM/yyyy HH:mm");
    if (!cu) {
      const hoa = don.items.map((i) => i.code + " × " + i.qty + " (nở " + i.bloom + " bông)").join("\n");
      // Dấu ' giữ số 0 đầu điện thoại và chặn công thức do khách nhập.
      sheet.appendRow([don.id, luc, don.shop, don.name, don.phone, don.address, don.date, hoa].map((s) => "'" + s)
        .concat(don.total, "'" + don.note, "", "", "'" + don.email));
    }
    const dong = cu ? cu.getRow() : sheet.getLastRow();
    const oPdf = sheet.getRange(dong, COT.indexOf("File PDF") + 1);
    const oMail = sheet.getRange(dong, COT.indexOf("Đã gửi email") + 1);
    if (oMail.getValue()) return;
    const pdf = Utilities.newBlob(trangDon(don, luc, "data:image/jpeg;base64," + LOGO), "text/html", don.id + ".html").getAs("application/pdf")
      .setName(don.id + " - " + don.shop.replace(/[\\/:*?"<>|]/g, " ") + ".pdf");
    if (!oPdf.getValue()) oPdf.setValue(folder.createFile(pdf).getUrl());
    const chung = {
      name: "E'lan – Hoa Lan Nghĩa Hưng Đà Lạt",
      inlineImages: { logo: Utilities.newBlob(Utilities.base64Decode(LOGO), "image/jpeg", "logo.jpg") },
      attachments: [pdf],
    };
    const phieu = trangDon(don, luc, "cid:logo");
    const chu = ["Cửa hàng: " + don.shop, "Liên hệ: " + don.name + " – " + don.phone, "Địa chỉ: " + don.address, "Ngày nhận: " + don.date,
      "Email: " + (don.email || "không"), "Ghi chú: " + (don.note || "không"), "",
      don.items.map((i) => i.code + ": " + i.qty + " cây, nở " + i.bloom + " bông").join("\n"), "Tổng: " + don.total + " cây"].join("\n");
    MailApp.sendEmail({
      ...chung,
      to: BAO_DON,
      replyTo: don.email || EMAIL,
      subject: "Có khách đặt hoa lan Tết: " + don.shop + " – " + don.total + " cây – " + don.id,
      body: chu + "\n\nPDF: " + oPdf.getValue(),
      htmlBody: moDau(`<b>Có khách đặt hoa lan Tết.</b><br>${an(don.shop)} (${an(don.name)}) đặt ${don.total} cây, muốn nhận ngày ${don.date}.`,
        [["Gọi khách " + don.phone, "tel:" + don.phone.replace(/[^0-9+]/g, "")], ["Mở PDF trong Drive", oPdf.getValue()]]) + phieu,
    });
    oMail.setValue("'" + luc);
    if (don.email) oMail.setValue("'" + luc + (guiKhach(don, chung, phieu, chu) ? " – đã gửi khách" : " – CHƯA gửi được khách"));
  } finally {
    SpreadsheetApp.flush();
    lock.releaseLock();
  }
}

/** Gửi phiếu cho khách. Lỗi ở đây không làm hỏng đơn vì vườn đã nhận được rồi. */
function guiKhach(don, chung, phieu, chu) {
  try {
    // Form mở công khai: chặn việc dùng nó để dội thư vào một địa chỉ, và chừa lượt gửi trong ngày cho email báo vườn.
    const nho = CacheService.getScriptCache();
    const khoa = "khach:" + don.email.toLowerCase();
    const lan = Number(nho.get(khoa) || 0);
    if (lan >= 5 || MailApp.getRemainingDailyQuota() < 30) return false;
    const chao = "Vườn E'lan đã nhận được yêu cầu đặt hoa Tết của bạn. Vui lòng nhắn Zalo 0922 696 969 kèm mã đơn " + don.id + " để trao đổi chi tiết và nhận báo giá.";
    MailApp.sendEmail({
      ...chung,
      to: don.email,
      replyTo: EMAIL,
      subject: "Vườn E'lan đã nhận yêu cầu đặt hoa Tết " + don.id,
      body: chao + "\n" + ZALO + "\n\n" + chu,
      htmlBody: moDau(`Chào ${an(don.name)},<br>${chao}`, [["Nhắn Zalo 0922 696 969", ZALO], ["Gọi 0922 696 969", "tel:0922696969"]]) + phieu,
    });
    nho.put(khoa, String(lan + 1), 21600);
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
}

/** Thư mục Drive và Google Sheet, tự tạo ở lần đầu. */
function noiLuu() {
  const nho = PropertiesService.getScriptProperties();
  if (!nho.getProperty("sheet")) {
    const folder = DriveApp.createFolder(TEN);
    const file = SpreadsheetApp.create(TEN);
    file.getSheets()[0].appendRow(COT);
    file.getSheets()[0].setFrozenRows(1);
    DriveApp.getFileById(file.getId()).moveTo(folder);
    nho.setProperties({ folder: folder.getId(), sheet: file.getId() });
  }
  const sheet = SpreadsheetApp.openById(nho.getProperty("sheet")).getSheets()[0];
  // Sheet tạo từ bản cũ chưa có tên cột cuối.
  sheet.getRange(1, COT.length).setValue(COT[COT.length - 1]);
  return { folder: DriveApp.getFolderById(nho.getProperty("folder")), sheet };
}

const an = (s) => String(s).replace(/[&<>"]/g, (c) => "&#" + c.charCodeAt(0) + ";").replace(/\n/g, "<br>");

/** Lời mở đầu và các nút bấm ở đầu email, phía trên phiếu đơn. */
function moDau(loi, nut) {
  return `<div style="max-width: 720px; margin: 0 auto 20px; font-family: Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #33413a">
    <p style="margin: 0 0 14px">${loi}</p>
    ${nut.map(([chu, link]) => `<a href="${link}" style="display: inline-block; margin: 0 8px 8px 0; padding: 12px 22px; border-radius: 24px; background: #5f7738; color: #ffffff; font-weight: bold; text-decoration: none">${chu}</a>`).join("")}
  </div>`;
}

/** Phiếu đơn dùng chung cho PDF và email. Dàn trang bằng bảng vì cả hai không hiểu flex hay grid. */
function trangDon(don, luc, logo) {
  const so = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const dong = (a, b) => `<tr><td class="nhan">${a}</td><td>${an(b || "–")}</td></tr>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    .phieu { max-width: 720px; margin: 0 auto; font-family: Arial, sans-serif; font-size: 10pt; line-height: 1.45; color: #33413a }
    .phieu table { width: 100%; border-collapse: collapse } .phieu td, .phieu th { vertical-align: top; text-align: left }
    .phieu .dau, .phieu .chan { background: #33413a } .phieu .dau td { color: #f6f9ef; padding: 16px 20px; vertical-align: middle; font-size: 9pt } .phieu a { color: inherit; text-decoration: none }
    .phieu .vach { background: #b8924a; height: 4px; font-size: 1px; line-height: 4px }
    .phieu h1 { margin: 22px 0 2px; font-family: 'Times New Roman', serif; font-size: 24pt; font-weight: normal; color: #5f7738 }
    .phieu .ma { font-size: 13pt; font-weight: bold } .phieu .cho { background: #fbf3df; color: #7a5a1c; padding: 9px 12px; font-weight: bold }
    .phieu h2 { margin: 0 0 6px; font-size: 10pt; color: #5f7738; text-transform: uppercase; letter-spacing: 1px }
    .phieu .o { background: #f6f9ef; padding: 12px 14px } .phieu .o td { padding: 3px 0 } .phieu .nhan { width: 92px; color: #66756b }
    .phieu .hoa thead { background: #5f7738 } .phieu .hoa th { color: #fff; padding: 8px; font-size: 9pt } .phieu .hoa td { padding: 8px; border-bottom: 1px solid #d5dec4 }
    .phieu .hoa .so { text-align: right } .phieu .hoa .tong { background: #eef3e2 } .phieu .hoa .tong td { border-bottom: 2px solid #5f7738; font-weight: bold; font-size: 11pt }
    .phieu .chan td { color: #dfe7d3; padding: 14px 20px; font-size: 8.5pt } .phieu tr { page-break-inside: avoid }
  </style></head><body><div class="phieu">
    <table class="dau"><tr><td><img src="${logo}" width="170" alt="E'lan – The Essence of Dalat"></td>
      <td style="text-align: right"><b>CÔNG TY TNHH HOA LAN NGHĨA HƯNG ĐÀ LẠT</b><br>Mã số thuế: 5801580457<br>Hotline / Zalo: 0922 696 969<br>${EMAIL}</td></tr></table>
    <div class="vach">&nbsp;</div>
    <h1>Đơn đặt hoa Tết 2027</h1>
    <table style="margin-bottom: 14px"><tr><td><span class="ma">${don.id}</span><br>Đặt lúc ${luc}</td>
      <td style="width: 330px"><div class="cho">Liên hệ Zalo <a href="${ZALO}">0922 696 969</a> để trao đổi chi tiết và nhận báo giá</div></td></tr></table>
    <table style="margin-bottom: 18px"><tr>
      <td class="o" style="width: 49%"><h2>Khách hàng</h2><table>${dong("Cửa hàng", don.shop)}${dong("Liên hệ", don.name)}${dong("Điện thoại", don.phone)}${dong("Email", don.email)}</table></td>
      <td style="width: 2%"></td>
      <td class="o" style="width: 49%"><h2>Giao hàng</h2><table>${dong("Ngày nhận", don.date)}${dong("Địa chỉ", don.address)}${dong("Ghi chú", don.note)}</table></td></tr></table>
    <table class="hoa"><thead><tr><th>STT</th><th>Mã hoa</th><th>Nhóm màu</th><th>Độ nở (bông)</th><th class="so">Số cây</th></tr></thead><tbody>
      ${don.items.map((i, n) => `<tr><td>${n + 1}</td><td><b>${an(i.code)}</b></td><td>${an(MAU[i.color])}</td><td>${an(i.bloom)}</td><td class="so">${so(i.qty)}</td></tr>`).join("")}
      <tr class="tong"><td colspan="4">Tổng cộng: ${don.items.length} mã</td><td class="so">${so(don.total)}</td></tr></tbody></table>
    <p style="margin: 14px 0 28px">Phiếu này ghi nhận yêu cầu đặt hoa, chưa phải hóa đơn. Đơn có hiệu lực sau khi vườn xác nhận giá và còn hàng.</p>
    <div class="vach">&nbsp;</div>
    <table class="chan"><tr><td style="width: 50%"><b>Vườn lạnh</b><br>476, thôn R'Chai 2, xã Đức Trọng, tỉnh Lâm Đồng</td>
      <td><b>Vườn nóng</b><br>Xã Bàu Lâm, TP. Hồ Chí Minh</td><td style="text-align: right"><b>Website</b><br><a href="https://elanorchids.com">elanorchids.com</a></td></tr></table>
  </div></body></html>`;
}

// Logo ảnh JPEG nền xanh đậm, nằm sẵn trong script để PDF không phải tải từ web.
const LOGO = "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";
