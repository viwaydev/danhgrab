{
const C = CAU_HINH, $ = id => document.getElementById(id);
const tien = n => n.toLocaleString("vi-VN") + "đ";
const the = (loai, chu, lop) => { const e = document.createElement(loai); if (chu) e.textContent = chu; if (lop) e.className = lop; return e; };

$("loi-chao").textContent = (C.ten ? C.ten + ", tài xế của bạn," : "Tài xế của bạn") + " xin phép xúc động 3 giây.";

// Nhạc: chỉ tải trình phát chính thức khi khách bấm (trình duyệt chặn tự phát có tiếng)
let bai = 0;
function phat() {
  const b = C.nhac[bai], k = $("khung-nhac"), f = the("iframe"), hang = the("div", "", "nut");
  f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.id)}?autoplay=1&playsinline=1&rel=0`;
  f.title = "Drake - " + b.ten; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.referrerPolicy = "strict-origin-when-cross-origin";
  const doi = the("button", "Đổi bài"), mo = the("a", "Mở trên YouTube");
  doi.type = "button"; doi.onclick = () => { bai = (bai + 1) % C.nhac.length; phat(); k.querySelector("button").focus(); };
  mo.href = "https://www.youtube.com/watch?v=" + encodeURIComponent(b.id); mo.target = "_blank"; mo.rel = "noopener";
  hang.append(doi, mo); k.replaceChildren(f, hang);
}
$("nut-nhac").onclick = () => {
  const k = $("khung-nhac"), mo = k.hidden;
  k.hidden = !mo;
  mo ? phat() : k.replaceChildren();
  $("nut-nhac").setAttribute("aria-expanded", mo);
  $("nut-nhac").textContent = mo ? "Tắt nhạc, đang ở chỗ đông người" : "Bật Drake lên cho sang";
};

const LOI = ["1 sao? Chắc tại xe xóc nên trượt tay.", "2 sao. Mình ghi nhận, về nhà nằm nghĩ.", "3 sao. Nửa vui nửa buồn, như nhạc Drake.", "4 sao! Sao còn lại chắc bạn để quên trên yên xe.", "5 sao! Mình đang cười toe toét trong nón bảo hiểm."];
for (let i = 1; i <= 5; i++) {
  const b = the("button"); b.type = "button"; b.setAttribute("aria-label", i + " sao"); b.setAttribute("aria-pressed", "false");
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.7l-6.3 3.6 1.5-7.1L1.8 9.4 9 8.6z"/></svg>';
  b.onclick = () => { [...$("sao").children].forEach((x, j) => { x.classList.toggle("bat", j < i); x.setAttribute("aria-pressed", j + 1 === i); }); $("loi-sao").textContent = LOI[i - 1]; };
  $("sao").append(b);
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
  c.setAttribute("role", "img"); c.setAttribute("aria-label", "Mã VietQR để chuyển khoản");
  return c;
}
function chon(sotien, nut) {
  for (const b of $("muc").children) b.setAttribute("aria-pressed", b === nut);
  const k = $("ck"); k.replaceChildren();
  if (!C.bin || !C.soTaiKhoan) { k.append(the("div", "Mã chuyển khoản sẽ hiện ở đây", "trong"), the("p", "Bản mẫu, chưa gắn số tài khoản.", "nho")); return; }
  const c = veQR(vietqr(sotien));
  const chep = the("button", "Chép STK"), luu = the("button", "Lưu mã QR"), hang = the("div", "", "nut");
  chep.onclick = async () => { try { await navigator.clipboard.writeText(C.soTaiKhoan); chep.textContent = "Đã chép"; } catch { chep.textContent = "Nhấn giữ số để chép"; } };
  luu.onclick = () => c.toBlob(async bl => {
    const f = new File([bl], "tip-tai-xe.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} return; }
    const a = the("a"); a.href = URL.createObjectURL(bl); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  hang.append(chep, luu);
  k.append(c, the("p", C.soTaiKhoan, "stk"), the("p", [C.nganHang, C.chuTaiKhoan].filter(Boolean).join(", ")), hang, the("p", "Lưu mã rồi mở app ngân hàng, chọn quét QR từ ảnh.", "nho"));
}
for (const m of C.mucTip) { const b = the("button", m ? tien(m) : "Tuỳ tâm"); b.type = "button"; b.setAttribute("aria-pressed", "false"); b.onclick = () => chon(m, b); $("muc").append(b); }
}
