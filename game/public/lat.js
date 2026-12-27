// Nhịp chung của hai đoạn diễn (lat.js, treo.js): 1 là nhịp gốc, lớn hơn là chậm hơn. Cú đập, cú rung không nhân, chậm thì mất lực. Đổi số này thì đổi cả hqTreo, hqTreoHu trong gio.mjs.
const NHIP = 1.25;
// Chuyển động phải bắt đầu và kết thúc ở tốc độ 0, không bẻ hướng đột ngột, không thì mắt thấy giật dù máy vẫn đủ khung hình.
const DEU = 'cubic-bezier(.37,0,.63,1)', RA = 'cubic-bezier(.35,0,.15,1)'; // DEU đối xứng: đúng nửa thời gian thì lá đứng cạnh
const mau = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)); // lấy mẫu một đường cong trơn thành khung hình
const RUNG = mau(24, t => ({ transform: `translateX(${(-6 * Math.sin(t * Math.PI * 5) * (1 - t) ** 2).toFixed(2)}px)` })); // cả bàn rung rồi tắt dần
// Đang diễn (lat.js, treo.js) thì không cho bỏ qua: cả bàn cùng xem một lúc, không ai biết kết quả trước. Nuốt mọi cú chạm, trừ nút loa và chat.
// Diễn xong còn nuốt thêm một nhịp, khỏi trúng nút vừa hiện ra bên dưới. Khoá máy rồi mở lại khi đã hết giờ diễn thì vào thẳng kết quả.
const chanCham = ({ dang, han, het }) => {
  let xong = 0; const nuot = e => { if (!dang() && Date.now() - xong > 700 || e.target.closest?.('#dau button,#chat,dialog')) return; e.stopPropagation(); e.preventDefault(); };
  document.addEventListener('click', nuot, true); document.addEventListener('keydown', e => { if (['Enter', ' '].includes(e.key)) nuot(e); }, true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && dang() && Date.now() > han()) het(); });
  return { xong: () => { xong = Date.now(); } };
};
// Lật kết quả One Night từng bước: ai chỉ ai, người bị treo bước ra giữa, im một nhịp, lật lá, rồi cả bàn lật theo.
// Màn kết quả thật đã vẽ sẵn bên dưới; body[data-lat] che những chỗ chưa tới lượt, nên xong thì chỉ việc bỏ che, bàn không nhảy.
const taoLat = ({ esc, keu, rung, loa, tenLa, laSoi, ve, xong }) => {
  let S = null, hen = []; const NHE = matchMedia('(prefers-reduced-motion:reduce)'), man = () => document.getElementById('man'), khoi = k => man().querySelector(`[data-k=${k}]`), o = k => man().querySelector(`[data-o="${k}"]`);
  const sau = (ms, f) => hen.push(setTimeout(() => { if (S) f(); }, ms * NHIP)), tieng = (t, x) => { if (loa()) keu(t, x); };
  const dong = (e, khung, kieu) => NHE.matches ? null : e?.animate(khung, kieu);
  // Người đang ít phiếu được lộ phiếu trước, nên lá quyết định luôn nằm cuối.
  function xepPhieu(k) {
    const con = {}, dem = {}, ra = []; k.phieu.forEach((j, i) => { if (j !== null && j !== undefined) (con[j] ??= []).push(i); });
    for (;;) {
      const ds = Object.keys(con).map(Number).filter(j => con[j].length); if (!ds.length) return ra;
      const j = ds.sort((a, b) => (dem[a] || 0) - (dem[b] || 0) || k.chet.includes(a) - k.chet.includes(b) || a - b)[0]; dem[j] = (dem[j] || 0) + 1; ra.push([con[j].shift(), j, dem[j]]);
    }
  }
  const noi = (to, nho = '', lop = '') => { S.chu = [to, nho, lop]; veChu(true); };
  function veChu(moi) {
    const b = khoi('ndnhac'); if (!b || !S) return; let e = b.querySelector('.latchu'); if (!e) { e = document.createElement('div'); e.setAttribute('role', 'status'); b.append(e); moi = true; }
    const [to, nho, lop] = S.chu; e.className = `latchu ${lop}`; e.innerHTML = `<span class="lon">${to}</span><span class="nho">${nho}</span>`;
    if (moi) dong(e.firstChild, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 180, easing: 'ease-out' });
  }
  // Mỗi lần game vẽ lại (tin nhắn mới, có người rớt mạng) thì gắn lại phần của mình.
  function ap() {
    if (!S) return; veChu(false); const l = khoi('ndluoi'); if (!l) return;
    for (const e of l.querySelectorAll('.mng')) { e.classList.toggle('lo', S.lo.has(e.dataset.o)); e.classList.toggle('goi', S.goi.has(e.dataset.o)); if (!e.querySelector('.lung')) e.querySelector('.mla').insertAdjacentHTML('beforeend', `<img class="lung" alt="" src="${TRANH.lung}">`); }
    for (const [j, d] of Object.entries(S.dem)) datDem(j, d);
    if (S.svg && S.svg.parentNode !== l) l.append(S.svg);
  }
  function datDem(j, d) { const m = o('n' + j)?.querySelector('.mla'); if (!m) return null; let e = m.querySelector('.latdem'); if (!e) { m.insertAdjacentHTML('beforeend', '<i class="mphieu latdem"></i>'); e = m.lastElementChild; } e.textContent = d; return e; }
  function phieu(i, j, d) {
    const l = khoi('ndluoi'), a = o('n' + i)?.querySelector('.mla'), b = o('n' + j)?.querySelector('.mla'); if (!l || !a || !b) return;
    noi(`${S.ten(i)} chỉ ${S.ten(j, true)}`);
    if (a.offsetHeight && !NHE.matches) {
      const g = l.getBoundingClientRect(), A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), nhan = b.nextElementSibling?.getBoundingClientRect().bottom || B.bottom, x1 = A.x + A.width / 2 - g.x, y1 = A.y + A.height / 2 - g.y, x2 = B.x + B.width / 2 - g.x, y2 = B.y + B.height / 2 - g.y;
      const dx = x2 - x1, dy = y2 - y1, dd = Math.hypot(dx, dy) || 1, cong = Math.min(46, dd * .2), mx = (x1 + x2) / 2 - dy / dd * cong, my = (y1 + y2) / 2 + dx / dd * cong, kep = (v, a, b) => Math.max(a, Math.min(b, v)), w = B.width;
      // Từ dưới lên thì dừng dưới tên; từ trên xuống thì tránh số phiếu ở góc trái; cùng hàng thì dừng ở cạnh lá.
      const [ex, ey] = Math.abs(dy) < B.height / 2 ? [x2 - Math.sign(dx) * (w / 2 - 5), y2 + kep((my - y2) * .4, -B.height / 4, B.height / 4)] : [x2 + kep((mx - x2) * .22, dy > 0 ? -.06 * w : -.42 * w, .42 * w), dy > 0 ? B.y - g.y + 7 : nhan - g.y + 5], goc = Math.atan2(ey - my, ex - mx) * 180 / Math.PI;
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'g'), d1 = `M${x1} ${y1}Q${mx} ${my} ${ex} ${ey}`; s.dataset.den = j;
      s.innerHTML = `<path class="vien" pathLength="1" d="${d1}"/><path class="net" pathLength="1" d="${d1}"/><path class="mui" d="M4 0L-13 -8.500L-9 0L-13 8.500Z" transform="translate(${ex} ${ey}) rotate(${goc})"/>`; S.svg.append(s); if (S.svg.parentNode !== l) l.append(S.svg);
      for (const p of s.querySelectorAll('.net,.vien')) dong(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 190 * NHIP, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'backwards' });
      dong(s.lastChild, [{ opacity: 0 }, { opacity: 0, offset: .8 }, { opacity: 1 }], { duration: 200 * NHIP, fill: 'backwards' });
      dong(a, [{ transform: 'none' }, { transform: 'scale(.94)' }, { transform: 'none' }], { duration: 200 });
    }
    sau(NHE.matches ? 0 : 180, () => {
      S.dem[j] = d; const e = datDem(j, d), dx = b.getBoundingClientRect().x - a.getBoundingClientRect().x; tieng('danh', { cao: .78 + .16 * d, to: Math.min(1, .5 + .14 * d) }); if (j === S.toi) rung(60);
      dong(e, [{ transform: 'scale(1.9)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,1.4,.4,1)' });
      dong(b, [{ transform: 'none' }, { transform: `translateX(${Math.sign(dx) * 5}px) rotate(${(Math.sign(dx) || 1) * (1.5 + d)}deg) scale(1.05)`, offset: .3 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
    });
  }
  function lat(k, dai = 420) {
    const m = o(k)?.querySelector('.mla'); if (!m || S.lo.has(k)) return; const mo = () => { S.lo.add(k); o(k)?.classList.add('lo'); }; if (NHE.matches) return mo();
    // Hai mặt quay cùng lúc, mỗi mặt tự khuất khi quay lưng, nên không có chỗ nối giữa vòng.
    o(k).classList.add('dangLat'); const g = a => `perspective(700px) rotateY(${a}deg)`, kieu = { duration: dai * NHIP, easing: DEU, fill: 'both' }, mat = dong(m.querySelector('img:not(.lung)'), [{ transform: g(-180) }, { transform: g(0) }], kieu); dong(m.querySelector('.lung'), [{ transform: g(0) }, { transform: g(180) }], kieu);
    sau(dai * .5, mo); if (mat) mat.onfinish = () => { mat.cancel(); o(k)?.classList.remove('dangLat'); };
  }
  // Lá của người bị treo bay ra giữa bàn, to gấp mấy lần; trả lại chỗ cũ khi tới người kế tiếp.
  function raGiua(j) {
    const e = o('n' + j), m = e?.querySelector('.mla'), l = khoi('ndluoi'); if (!m || NHE.matches || !m.offsetHeight) return; const g = l.getBoundingClientRect(), r = m.getBoundingClientRect(), k = Math.min(g.height * .72 / r.height, g.width * .62 / r.width, 2.9);
    e.classList.add('giua'); S.bay = [e, m, `translate(${g.x + g.width / 2 - r.x - r.width / 2}px,${g.y + g.height / 2 - r.y - r.height / 2}px) scale(${k})`]; dong(m, [{ transform: 'none' }, { transform: S.bay[2] }], { duration: 560 * NHIP, easing: RA, fill: 'forwards' });
  }
  function veCho() { if (!S.bay) return; const [e, m, t] = S.bay; S.bay = null; e.style.zIndex = 5; m.getAnimations().forEach(a => a.cancel()); const x = dong(m, [{ transform: t }, { transform: 'none' }], { duration: 340 * NHIP, easing: DEU }); const ve = () => { e.classList.remove('giua'); e.style.zIndex = ''; }; if (x) x.onfinish = ve; else ve(); }
  function loMat(j, k) {
    lat('n' + j, 800); const v = k.cuoi[j], soi = laSoi(v), chan = v === 'chandoi', dau = k.goc[j], doi = dau !== k.bai[j].vai;
    sau(NHE.matches ? 0 : 500, () => {
      noi(`${S.ten(j)} là ${tenLa(k.bai[j])}`, doi ? `Lúc đầu là ${tenLa({ vai: dau })}.` : soi ? 'Bắt đúng rồi!' : chan ? 'Đúng ý họ rồi.' : 'Treo nhầm rồi.', soi ? 'do' : ''); document.body.dataset.lat = soi ? 'soi' : 'nham';
      tieng('do'); tieng(soi ? 'hu' : chan ? 'tim' : 'chet', { tre: 60, to: soi ? .85 : 1 }); rung(j === S.toi ? [120, 60, 260] : soi ? [90] : 40);
      const l = khoi('ndluoi'); if (soi) dong(l, RUNG, { duration: 420 });
    });
  }
  function bat(m, tre = 0) {
    tat(); const k = m.kq, n = m.nguoi.length, ds = xepPhieu(k), buoc = Math.min(490, 3400 / Math.max(1, ds.length)), soi = j => laSoi(k.cuoi[j]) ? 1 : 0, chet = [...k.chet].sort((a, b) => soi(a) - soi(b) || a - b); // Sói lật sau cùng
    S = { toi: m.toi, ten: (j, giua) => j === m.toi ? giua ? 'bạn' : 'Bạn' : esc(m.nguoi[j].ten), lo: new Set(), goi: new Set(), dem: {}, chu: ['Ai chỉ ai?', '', ''], luc: Date.now(), svg: document.createElementNS('http://www.w3.org/2000/svg', 'svg') };
    S.svg.setAttribute('class', 'latnet'); S.svg.setAttribute('aria-hidden', 'true'); document.body.dataset.lat = 'phieu';
    let t = 700 - Math.min(500, tre); ds.forEach(([i, j, d], x) => sau(t + x * buoc, () => phieu(i, j, d))); t += ds.length * buoc + 420;
    if (!chet.length) { sau(t, () => { noi('Không ai chết', ds.length ? 'Phiếu chia đều cả bàn.' : 'Không ai bỏ phiếu.'); document.body.dataset.lat = 'goi'; ve(true); tieng('bo'); }); t += 1500; }
    else {
      sau(t, () => { for (const j of chet) S.goi.add('n' + j); for (const g of S.svg.children) g.classList.toggle('do', chet.includes(+g.dataset.den)); noi(chet.length > 3 ? `${chet.length} người chết` : chet.map(j => S.ten(j)).join(', ').replace(/, ([^,]*)$/, ' và $1') + ' chết', '', 'do'); document.body.dataset.lat = 'goi'; ap(); ve(true); tieng('do'); });
      t += 850;
      chet.forEach((j, x) => { const im = x ? 300 : 1000; sau(t, () => { veCho(); document.body.dataset.lat = 'im'; noi(`${S.ten(j)} là…`); raGiua(j); if (!x) { tieng('nhip', { tre: 180 * NHIP }); tieng('nhip', { tre: 700 * NHIP, to: 1.2 }); } }); t += 420 + im; sau(t, () => loMat(j, k)); t += x < chet.length - 1 ? 1700 : 2000; });
      sau(t, veCho); t += 260;
    }
    sau(t, () => { document.body.dataset.lat = 'het'; noi('Cả bàn lật bài'); [...man().querySelectorAll('[data-o]')].map(e => e.dataset.o).filter(q => !S.lo.has(q)).forEach((q, x) => sau(x * 75, () => { lat(q, 520); tieng('lat', { cao: .9 + x * .05, to: .8 }); })); });
    t += (n + (m.soGiua || 3)) * 75 + 640; S.han = Date.now() + t * NHIP; sau(t, () => het());
  }
  function don() { hen.forEach(clearTimeout); hen = []; const e = man(); delete document.body.dataset.lat; e.querySelectorAll('.latchu,.latnet,.lung,.latdem').forEach(x => x.remove()); e.querySelectorAll('.lo,.goi,.giua,.dangLat').forEach(x => { x.classList.remove('lo', 'goi', 'giua', 'dangLat'); x.style.zIndex = ''; }); e.querySelectorAll('.mla,.mla>img,[data-k=ndluoi]').forEach(x => x.getAnimations().forEach(a => a.cancel())); }
  function het() { don(); S = null; chan.xong(); document.body.classList.add('latxong'); setTimeout(() => document.body.classList.remove('latxong'), 1400); xong(); }
  function tat() { if (S) don(); S = null; }
  const chan = chanCham({ dang: () => !!S, han: () => S.han, het });
  return { bat, tat, ap, dang: () => !!S, im: () => !!S && document.body.dataset.lat !== 'phieu' };
};
