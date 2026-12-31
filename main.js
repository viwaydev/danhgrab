{
const C = CAU_HINH, $ = id => document.getElementById(id);
let L = "vi", T = NGON_NGU.vi, sao = 0, muc = null;
const tien = n => n.toLocaleString(L) + (L === "vi" ? "đ" : " ₫");
const the = (loai, chu, lop) => { const e = document.createElement(loai); if (chu) e.textContent = chu; if (lop) e.className = lop; return e; };

// Hiệu ứng: chỉ dùng transform/opacity cho nhẹ máy, tắt hết khi khách bật "giảm chuyển động"
const it = matchMedia("(prefers-reduced-motion:reduce)");
const SAO = "m12 2 3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.7l-6.3 3.6 1.5-7.1L1.8 9.4 9 8.6z";
function ban(goc, hinh, n) { // bắn sao hoặc tiền từ giữa một phần tử
  if (it.matches) return;
  const h = goc.getBoundingClientRect(), x = h.left + h.width / 2, y = h.top + h.height / 2;
  for (let i = 0; i < n; i++) {
    const e = the("div", "", "roi"), w = 20 + Math.random() * 20, mau = ["#ff6b8b", "#fff", "#3a0d2e", "#159a8c"][i % 4];
    e.innerHTML = hinh === "sao" ? `<svg width="${w}" height="${w}" viewBox="0 0 24 24"><path fill="${mau}" d="${SAO}"/></svg>`
      : `<svg width="${w * 1.7}" height="${w * .85}" viewBox="0 0 40 20"><rect width="40" height="20" rx="3" fill="${i % 2 ? "#159a8c" : "#ff6b8b"}"/><circle cx="20" cy="10" r="6" fill="#fff"/></svg>`;
    document.body.append(e);
    const goc2 = Math.random() * Math.PI * 2, xa = 70 + Math.random() * 130, dx = Math.cos(goc2) * xa, dy = Math.sin(goc2) * xa - 90, q = Math.random() * 720 - 360;
    e.animate([
      { transform: `translate(${x}px,${y}px) scale(.2)`, opacity: 1, easing: "cubic-bezier(.1,.8,.4,1)" },
      { transform: `translate(${x + dx}px,${y + dy}px) rotate(${q / 2}deg)`, opacity: 1, offset: .4, easing: "cubic-bezier(.5,0,.9,.6)" },
      { transform: `translate(${x + dx * 1.3}px,${y + dy + 420}px) rotate(${q}deg)`, opacity: 0 },
    ], { duration: 1300 + Math.random() * 600 }).finished.finally(() => e.remove());
  }
}
function bocDau() { // bấm vào xe là bốc đầu
  if (it.matches) return;
  $("boc").style.transformOrigin = "122px 226px";
  $("boc").animate([{ transform: "none" }, { transform: "rotate(-24deg)", offset: .35 }, { transform: "rotate(-20deg)", offset: .65 }, { transform: "none" }], { duration: 900, easing: "ease-in-out" });
}
$("canh").onclick = bocDau;

// Nhạc nền: tự phát khi mở trang; nếu trình duyệt chặn tự phát thì phát ngay ở cú chạm đầu tiên
const am = $("nhac-nen");
if (C.nhacNen && am.getAttribute("src") !== C.nhacNen) am.src = C.nhacNen;
am.volume = C.amLuong ?? 0.6;
let tuTat = false; // khách đã tự tắt nhạc thì đổi ngôn ngữ cũng không bật lại
function veNutNhac() {
  const dangPhat = !am.paused;
  $("canh").classList.toggle("quay", dangPhat);
  $("nut-nhac").setAttribute("aria-pressed", dangPhat);
  $("nut-nhac").textContent = dangPhat ? T.tatNhac : T.batNhac;
}
am.addEventListener("play", veNutNhac);
am.addEventListener("pause", veNutNhac);
function goChoCham() {
  for (const sk of ["click", "touchend", "keydown"]) document.removeEventListener(sk, phatKhiCham, true);
}
function phatKhiCham(ev) {
  if (tuTat || ev.target.closest?.("#nut-nhac")) return;
  thuPhat();
}
function thuPhat() {
  if (tuTat || !C.nhacNen) return;
  if (!am.paused) { goChoCham(); return; }
  am.play().then(goChoCham).catch(() => {
    for (const sk of ["click", "touchend", "keydown"]) document.addEventListener(sk, phatKhiCham, true);
  });
}
$("nut-nhac").onclick = () => {
  if (am.paused) {
    tuTat = false;
    am.play().then(goChoCham).catch(() => {});
    bocDau();
  } else {
    tuTat = true;
    am.pause();
    goChoCham();
  }
};

for (let i = 1; i <= 5; i++) {
  const b = the("button"); b.type = "button";
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + SAO + '"/></svg>';
  b.style.setProperty("--i", i);
  b.onclick = () => { sao = i; veSao(); if (i >= 4) ban($("sao"), "sao", i === 5 ? 26 : 8); };
  $("sao").append(b);
}
function veSao() {
  [...$("sao").children].forEach((x, j) => { x.classList.toggle("bat", j < sao); x.setAttribute("aria-pressed", j + 1 === sao); x.setAttribute("aria-label", T.nSao.replace("{n}", j + 1)); });
  $("loi-sao").textContent = sao ? T.loi[sao - 1] : T.bamThu;
}

// VietQR (chuẩn EMVCo của NAPAS), tạo ngay trên máy khách
const o = (ma, v) => ma + String(v.length).padStart(2, "0") + v;
function vietqr(sotien) {
  const s = o("00", "01") + o("01", sotien ? "12" : "11") + o("38", o("00", "A000000727") + o("01", o("00", C.bin) + o("01", C.soTaiKhoan)) + o("02", "QRIBFTTA")) + o("53", "704") + (sotien ? o("54", String(sotien)) : "") + o("58", "VN") + (sotien ? o("62", o("08", C.noiDung)) : "") + "6304";
  let crc = 0xffff;
  for (const ch of s) { crc ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff; }
  return s + crc.toString(16).toUpperCase().padStart(4, "0");
}
function veQR(chu) {
  const q = qrcode(0, "M"); q.addData(chu); q.make();
  const n = q.getModuleCount(), k = 12, c = the("canvas"); c.width = c.height = (n + 8) * k;
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#000";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + 4) * k, (y + 4) * k, k, k);
  c.setAttribute("role", "img"); c.setAttribute("aria-label", T.qr);
  return c;
}
function veTip() {
  $("muc").replaceChildren(...C.mucTip.map(m => {
    const b = the("button", m ? tien(m) : T.tuyTam); b.type = "button"; b.setAttribute("aria-pressed", m === muc);
    b.onclick = () => { muc = m; veTip(); $("muc").querySelector("[aria-pressed=true]").focus({ preventScroll: true }); ban($("muc").querySelector("[aria-pressed=true]"), "tien", 16); $("ck").className = "moi"; $("ck").scrollIntoView({ block: "nearest", behavior: it.matches ? "auto" : "smooth" }); };
    return b;
  }));
  const k = $("ck"); k.replaceChildren();
  if (muc === null || !C.bin || !C.soTaiKhoan) return;
  const c = veQR(vietqr(muc));
  const chep = the("button", T.chepSTK), luu = the("button", T.luuQR), hang = the("div", "", "nut");
  chep.onclick = async () => { try { await navigator.clipboard.writeText(C.soTaiKhoan); chep.textContent = T.daChep; } catch { chep.textContent = T.nhanGiu; } };
  luu.onclick = () => c.toBlob(async bl => {
    const f = new File([bl], "tip-tai-xe.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} return; }
    const a = the("a"); a.href = URL.createObjectURL(bl); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  hang.append(luu, chep);
  if (T.canApp) k.append(the("p", T.canApp, "can-app"));
  k.append(c, hang, the("p", T.cachDung, "nho"), the("p", C.soTaiKhoan, "stk"), the("p", [C.nganHang, C.chuTaiKhoan].filter(Boolean).join(", ")));
}

// Ngôn ngữ nằm ở đuôi link (#ko, #en...) nên tải lại trang vẫn giữ, nút Back quay về màn chọn
const MA = Object.keys(NGON_NGU);
const may = (navigator.languages || [navigator.language]).map(x => x.slice(0, 2).toLowerCase()).find(x => MA.includes(x)) || "en";
for (const ma of [may, ...MA.filter(x => x !== may)]) {
  const a = the("a", NGON_NGU[ma].ten); a.href = "#" + ma; a.lang = ma; a.hreflang = ma; a.style.setProperty("--i", $("tieng").children.length); $("tieng").append(a);
}
$("doi-tieng").onclick = () => { location.hash = ""; };
function doiTieng(ev) {
  const ma = location.hash.slice(1), dang = !MA.includes(ma);
  L = dang ? may : ma; T = NGON_NGU[L];
  if (L === "ko" && !$("jua")) { const f = the("link"); f.id = "jua"; f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Jua&display=swap"; document.head.append(f); }
  document.documentElement.lang = L; document.title = T.trang; document.body.className = dang ? "chon" : ""; void document.body.offsetWidth; document.body.classList.add("vao");
  $("canh").setAttribute("aria-label", T.canh);
  $("tieu-de").textContent = dang ? T.chon : T.camOn;
  $("doi-tieng").textContent = T.ten; $("doi-tieng").setAttribute("aria-label", T.doi + ": " + T.ten);
  $("loi-chao").textContent = T.chao.replace("{ten}", C.ten);
  for (const e of document.querySelectorAll("[data-t]")) e.textContent = T[e.dataset.t];
  $("buoc").replaceChildren(...T.buoc.map(x => the("li", x)));
  veNutNhac();
  if (!dang || !ev) thuPhat(); // thử phát khi mở trang; nếu bị chặn sẽ phát ở cú chạm đầu tiên (kể cả chọn ngôn ngữ)
  $("ck").className = ""; veSao(); veTip();
  if (ev) { scrollTo(0, 0); $("tieu-de").focus({ preventScroll: true }); }
}
addEventListener("hashchange", doiTieng);
doiTieng();
}
