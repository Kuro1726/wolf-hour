// Có người chết ở Hành Quyết, diễn từng bước: lá quyết định bay ra giữa rồi đập xuống ghế, trời sập tối, lá vai úp bay ra, im một nhịp.
// Dùng cho đủ 7 vote, đủ 3 dấu nguyền, Sói Hú (nhiều vote nhất, hòa vote, không ai chết), Quan Tòa xử, và người chết đêm cuối cùng.
// Ván hết thì lá lật. Ván còn tiếp thì lá giữ úp, vì luật không cho lộ vai người chết.
// Trong lúc diễn, bàn vẫn vẽ theo tin cũ (xem canh()), nên tin mới đã sang đêm hay hết ván mà màn chưa nhảy.
const taoTreo = ({ esc, keu, rung, ve, xong }) => {
  let S = null, hen = [], dang = []; const NHE = matchMedia('(prefers-reduced-motion:reduce)'), ghe = j => document.querySelector(`.gh[data-x="${j}"]`);
  const LAT = 1050, NGUA = 2100; // lá lật bao lâu, để ngửa bao lâu, chưa nhân NHIP (lat.js)
  const sau = (ms, f) => hen.push(setTimeout(() => { if (S) f(); }, ms * NHIP)), giuaO = e => { const r = e?.getBoundingClientRect(); return r?.width ? [r.x + r.width / 2, r.y + r.height / 2, r.width, r.height] : null; };
  const dong = (e, khung, kieu) => { if (NHE.matches || !e) return null; const a = e.animate(khung, kieu); dang.push(a); return a; };
  const o = ([x, y], k = 1, r = 0) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${k}) rotate(${r}deg)`, T = (i, giua) => i === S.toi ? giua ? 'bạn' : 'Bạn' : esc(S.nguoi[i].ten), noiTen = ds => ds.map((j, k) => T(j, k > 0)).join(', ').replace(/, ([^,]*)$/, ' và $1');
  // Hai mặt lá vẽ sẵn ra canvas, vì để <img> thì trình duyệt giải nén lại đúng lúc lá đang quay, khựng ngay giữa vòng lật. Máy không hỗ trợ thì vẫn còn <img>.
  async function veSan(img) { try { await img.decode(); const w = Math.round(img.offsetWidth * Math.min(3, devicePixelRatio) * 1.07), b = await createImageBitmap(img, { resizeWidth: w, resizeHeight: Math.round(w * 1.5), resizeQuality: 'high' }), c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('bitmaprenderer').transferFromImageBitmap(b); img.replaceWith(c); } catch {} }
  // Nước vừa đánh: lá nào, của ai, từ đâu bay tới đâu. den: số ghế, hoặc 'bo' là chồng bỏ.
  function nuocCuoi(moi) {
    const x = moi.findLast(x => ['epvote', 'danh', 'huy', 'xu'].includes(x.t)); if (!x) return null;
    if (x.t === 'epvote') return { la: 'vote', tu: x.a, ai: x.a, den: x.b, chu: 'đánh' }; if (x.t === 'xu') return { la: 'quantoa', tu: x.i, ai: x.i, den: x.a, chu: 'xử', xu: true }; if (x.t === 'huy') return { la: x.la, tu: x.i, ai: x.i, den: 'bo', chu: 'bỏ' };
    if (x.la === 'diembao' || x.la === 'kepharoi') return { la: x.la === 'diembao' ? 'vote' : x.la2, tu: x.a, ai: x.i, den: x.b, chu: 'chuyển' };
    return { la: x.la, tu: x.i, ai: x.i, den: x.a !== undefined && (LAHQ[x.la][4] || ['vote', 'thitruong', 'daobac', 'nhansoi', 'phuthuy'].includes(x.la)) ? x.a : 'bo', chu: 'đánh', len: x.a };
  }
  // Số vote lúc Hành Quyết: người bị ngắm cộng thêm nửa số vote của Thợ Săn, giống phieuCuoi() trong hanhquyet.mjs.
  function nhieuNhat(H, song) { const p = H.ai.map((x, i) => song[i] ? x.vote : 0), tho = H.ai.findIndex((x, i) => song[i] && x.truoc.some(l => l.la === 'thosan')); if (tho >= 0 && H.dich !== null && song[H.dich]) p[H.dich] += Math.floor(p[tho] / 2); const m = Math.max(...p); return m ? p.map((x, i) => x === m ? i : -1).filter(i => i >= 0) : []; }
  // Giữa khung: tâm của bàn ghế. Màn thấp hay nhiều người chết thì lá nhỏ lại để còn chỗ cho chữ bên dưới.
  function san() { const m = document.getElementById('man').getBoundingClientRect(), tren = Math.max(0, m.top), cao = Math.min(innerHeight, m.bottom) - tren, n = Math.max(1, S.chet.length), w = Math.min(210, m.width * .46, cao * .3), w1 = Math.min(w, (m.width - 28) / n - 10); return { x: m.x + m.width / 2, y: tren + cao * .4, w, w1, chu: tren + cao * .4 + w1 * .75 + (n > 1 ? 58 : 14), m }; }
  // Chữ né ghế: lúc lá bay thì nằm dưới bàn, lúc đủ vote thì nằm giữa hai hàng ghế, sau đó nằm dưới lá vai.
  function choChu() { const v = document.querySelector('.vong')?.getBoundingClientRect(), g = document.querySelector('.giuaban')?.getBoundingClientRect(), s = S.san; return S.buoc === 'danh' && v ? Math.min(Math.max(s.y + s.w * .75 + 14, v.bottom + 8), innerHeight - 130) : S.buoc === 'du' && g?.height ? g.y + g.height / 2 - (S.haiDong ? 38 : 24) : s.chu; }
  function noi(to, nho = '', lop = '') { S.haiDong = !!nho; dat(); const c = S.e.querySelector('.treochu'); c.className = `treochu ${lop}`; c.innerHTML = `<span class="lon">${to}</span><span class="nho">${nho}</span>`; dong(c, [{ opacity: 0, transform: 'translate(-50%,8px)' }, { opacity: 1, transform: 'translate(-50%,0)' }], { duration: 320, easing: 'ease-out' }); }
  function dat() { const s = S.san = san(); S.e.style.cssText = `--x:${s.x}px;--y:${s.y}px;--w:${s.w1}px;--chu:${choChu()}px;--rong:${s.m.width}px`; }
  const buoc = b => { S.buoc = b; document.body.dataset.treo = S.e.dataset.treo = b; dat(); };
  // Lá vừa chạm đích thì mờ đi chứ không biến mất, che luôn khoảnh khắc bàn vẽ lại.
  const tanLa = () => { const e = S.la; if (!e) return; const a = dong(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-out', fill: 'forwards' }); if (a) a.onfinish = () => e.remove(); else e.remove(); };
  // Lá phóng to ở giữa cho cả bàn đọc. Có đích thì đập xuống đích, không thì tan ra tại chỗ.
  function bay(la, tu, den, dai) {
    S.la?.remove(); const a = giuaO(tu === 'rut' ? document.querySelector('.chong.rut') : tu === S.toi && document.querySelector('.tay') || ghe(tu)), b = den === null ? null : giuaO(den === 'bo' ? document.querySelector('.chong.bo') : ghe(den)), g = [S.san.x, S.san.y]; if (!a || NHE.matches) return;
    const e = S.la = document.createElement('div'), k = S.san.w / 118 * .92; e.className = 'labay treobay'; e.innerHTML = `<div class="lato"><img alt="" src="${LATO(la)}">${DAULUC(la)}<b>${LAHQ[la][0]}</b></div>`; document.body.append(e);
    dong(e, [{ transform: o(a, .25, -14), opacity: 0, easing: RA }, { transform: o(g, k), opacity: 1, offset: .32, easing: DEU }, { transform: o(g, k * 1.05, -2), opacity: 1, offset: .76, easing: 'cubic-bezier(.55,0,.85,.5)' }, b ? { transform: o(b, b[2] / 118 * .8, 3), opacity: 1 } : { transform: o(g, k * 1.2), opacity: 0 }], { duration: dai * NHIP, fill: 'both' });
  }
  function bat(cu, m, tre = 0) {
    tat(); const H = m.hq, c = cu?.hq; if (!c || document.hidden || tre > 2500) return false; const demCuoi = cu.pha === 'toi' && m.pha === 'ket'; if (cu.pha !== 'ngay' && !demCuoi) return false;
    const moi = H.nk.slice(Math.max(0, H.nk.length - (H.nkN - c.nkN))), ds = moi.filter(x => x.t === 'chet'), khong = moi.find(x => x.t === 'khongchet'), vi = ds[0]?.vi || khong?.vi; if (!vi) return false;
    const het = m.pha === 'ket', chet = ds.map(x => x.i), hu = moi.some(x => x.t === 'hu'), n = demCuoi ? null : nuocCuoi(moi), song = c.ai.map(x => x.song), luc = Date.now(), vai = j => het ? H.vaiHet[j] : null, laSoi = j => het && VAIHQ[H.vaiHet[j]][1] === 'soi', coSoi = chet.some(laSoi);
    const dich = ['nhieuvote', 'hoa', 'boctham', 'cungchet'].includes(vi) ? nhieuNhat(H, song) : chet;
    S = { cu, toi: m.toi, nguoi: m.nguoi, tay: H.tay, ai: c.ai, chet, nan: new Set(vi === 'duvote' || vi === 'phuthuy' || vi === 'quantoa' ? chet : []), lam: new Set(n ? [n.ai, n.tu] : []), demCuoi, luc, buoc: 'danh', e: document.createElement('div') }; S.e.id = 'treo'; S.e.setAttribute('role', 'status');
    S.e.innerHTML = `<div class="treola">${chet.map(j => `<div class="treomot${laSoi(j) ? ' lasoi' : ''}" data-j="${j}"><div class="treoquay"><img alt="" src="${TRANH.lung}"><img alt="" src="${TRANH[vai(j) || 'lung']}"></div>${chet.length > 1 ? `<b>${T(j)}</b>` : ''}</div>`).join('')}</div><div class="treochu"></div>`; document.body.append(S.e); buoc(demCuoi ? 'im' : 'danh'); sau(demCuoi ? 0 : 600, () => S.e.querySelectorAll('.treoquay img').forEach(veSan)); // lúc lá đang dừng giữa bàn, máy rảnh
    let t = 60;
    // 1. Lá quyết định. Sói Hú thì lá vừa đánh về chỗ trước, rồi Sói Hú hiện ra.
    if (n) {
      const chinh = !hu && n.den !== 'bo' && ['duvote', 'phuthuy', 'quantoa'].includes(vi), dai = chinh ? 1240 : 1000, len = n.den === 'bo' ? n.len : n.den;
      sau(t, () => { noi(n.xu ? `Quan Tòa ${T(n.ai, true)}` : `${T(n.ai)} ${n.chu} ${LAHQ[n.la][0]}`, len === undefined ? '' : n.xu ? `xử ${len === n.ai ? 'chính mình' : T(len, true)}` : `lên ${len === n.ai && n.chu === 'đánh' ? 'chính mình' : T(len, true)}`); keu('danh', { cao: .85 }); if (chinh) keu('nhip', { tre: 480 * NHIP }); bay(n.la, n.tu, n.den, dai); }); t += dai;
      if (!chinh) sau(t, () => { tanLa(); S.ai = H.ai; ve(); keu('bo'); });
    }
    if (hu) { sau(t, () => { S.lam = new Set(); ve(); keu('hu', { to: .85 }); rung([90, 60, 160]); noi('Sói Hú', 'Hết ngày. Ai nhiều vote nhất thì chết.', 'do'); bay('soihu', 'rut', null, 1900); }); t += 1900; }
    // 2. Chạm xuống: số nhảy, các vạch vote đỏ lên, ghế và cả bàn giật.
    const CHU = { duvote: ['Đủ 7 vote'], phuthuy: ['Đủ 3 dấu nguyền'], quantoa: ['Quan Tòa đã chọn'], nhieuvote: ['Nhiều vote nhất'], cungchet: ['Hòa vote', 'Cùng chết'], boctham: ['Hòa vote', 'Bốc thăm một người'], hoa: ['Hòa vote'], khongvote: ['Không ai bị vote'] }[vi];
    if (!demCuoi) {
      sau(t, () => {
        tanLa(); S.ai = H.ai; S.lam = new Set(); S.nan = new Set(dich); buoc('du'); ve(); keu('danh', { cao: .7 }); if (chet.length) keu('do'); rung(chet.includes(m.toi) ? [90, 50, 200] : 60); noi(CHU[0], CHU[1] || '', dich.length ? 'do' : '');
        for (const j of dich) { const e = ghe(j); dong(e, mau(24, t => ({ transform: `scale(${(1 - .09 * Math.sin(t * Math.PI * 3) * (1 - t) ** 1.6).toFixed(4)})` })), { duration: 520 }); if (vi === 'phuthuy' || vi === 'quantoa') continue; dong(e?.querySelector('.sovote i'), [{ transform: 'scale(2.6)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,1.5,.4,1)' });
          e?.querySelectorAll('.vt s.co').forEach((v, k) => dong(v, mau(12, t => ({ transform: `scaleY(${(1 + 1.6 * Math.sin(t * Math.PI) ** 2).toFixed(3)})` })), { duration: 380, delay: k * 45 })); }
        dong(document.getElementById('man'), RUNG, { duration: 420 });
      }); t += vi === 'duvote' ? 850 : 1250;
    }
    if (!chet.length) { sau(t, () => { buoc('tiep'); ve(); keu('bo'); keu('dem', { tre: 80 }); noi('Không ai chết', 'Đêm xuống rồi.'); }); t += 1800; }
    else {
      // 3. Tối hẳn, nhạc tắt, lá vai úp bay từ ghế ra giữa. Hai nhịp tim rồi im.
      sau(t, () => {
        const cho = chet.map(j => giuaO(ghe(j))); buoc('im'); ve(); noi(chet.length > 3 ? `${chet.length} người chết` : `${noiTen(chet)} chết`, demCuoi ? vi === 'soitrang' ? 'Dính Sói Trắng trong đêm.' : 'Nhận Vuốt Sói trong đêm.' : 'Sói hay Dân?'); keu('bo'); keu('nhip', { tre: 260 * NHIP }); keu('nhip', { tre: 860 * NHIP, to: 1.2 });
        S.e.querySelectorAll('.treoquay').forEach((l, k) => { const b = cho[k], r = giuaO(l.parentNode); dong(l, b && r ? [{ transform: `translate(${b[0] - r[0]}px,${b[1] - r[1]}px) scale(${b[2] / r[2] * .7})`, opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }] : [{ transform: 'scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620 * NHIP, easing: RA }); });
      }); t += 1600;
      // 4. Lật, hoặc nhấc lên rồi úp lại.
      const quay = (khung, dai, easing = 'linear') => S.e.querySelectorAll('.treoquay').forEach(l => { S.quay = dong(l, khung, { duration: dai * NHIP, easing }); });
      // Máy đứng hình một lúc thì lá quay trễ hơn đồng hồ: chờ lá ngửa quá nửa rồi mới nói vai.
      const khiNgua = f => { const a = S.quay; if (a?.playState === 'running' && a.currentTime < LAT * NHIP * .56) sau(25, () => khiNgua(f)); else f(); };
      if (het) {
        sau(t, () => { buoc('lat'); keu('lat', { cao: .8 }); quay(mau(32, t => ({ transform: `scale(${(1 + .07 * Math.sin(t * Math.PI) ** 2).toFixed(4)}) rotateY(${(90 - 90 * Math.cos(t * Math.PI)).toFixed(2)}deg)` })), LAT); S.e.querySelector('.treochu .nho').textContent = ''; }); t += LAT * .62; // mặt lá vừa hiện ra thì mới nói là ai
        sau(t, () => khiNgua(() => {
          buoc(coSoi ? 'soi' : 'nham'); ve(); keu(coSoi ? 'hu' : 'chet', { to: coSoi ? .85 : 1 }); rung(chet.includes(m.toi) ? [120, 60, 260] : 80); const v = vai(chet[0]), hetSoi = m.kq.ketQua === 'Dân thắng', nham = ['phuthuy', 'vuotsoi', 'soitrang'].includes(vi) ? '' : 'Treo nhầm rồi.';
          if (chet.length === 1) noi(`${T(chet[0])} là ${VAIHQ[v][0]}`, v === 'soi' ? hetSoi ? 'Con Sói cuối cùng!' : '' : v === 'thiensu' && !hetSoi && nham ? 'Thiên Sứ chết thì Dân thua.' : v === 'phanboi' ? '' : nham, coSoi ? 'do' : '');
          else { for (const e of S.e.querySelectorAll('.treomot')) e.querySelector('b').insertAdjacentHTML('beforeend', `<small class="${laSoi(+e.dataset.j) ? 'soi' : ''}">${VAIHQ[vai(+e.dataset.j)][0]}</small>`); noi(coSoi ? hetSoi ? 'Hết Sói rồi' : 'Có Sói trong đó' : 'Treo nhầm rồi', '', coSoi ? 'do' : ''); }
        })); t += LAT * .38 + NGUA;
      } else {
        sau(t, () => { quay(mau(28, t => ({ transform: `rotateY(${(38 * Math.sin(t * Math.PI) ** 2).toFixed(2)}deg)` })), 880); keu('lat', { to: .6, cao: .8 }); }); t += 880;
        sau(t, () => { buoc('tiep'); keu('bo'); keu('dem', { tre: 80 }); noi('Ván chưa hết', chet.length > 1 ? 'Vai của họ giữ kín tới cuối ván.' : `Vai của ${T(chet[0], true)} giữ kín tới cuối ván.`); }); t += 1800;
      }
    }
    S.han = luc + t * NHIP; sau(t, () => xongTreo()); return true;
  }
  // Hết đoạn thì lớp tối mờ dần để lộ màn kế tiếp, không cắt cứng.
  function mo() { const e = S.e; if (NHE.matches) return e.remove(); e.classList.add('tan'); e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, easing: DEU, fill: 'forwards' }).onfinish = () => e.remove(); }
  function don(em) { hen.forEach(clearTimeout); hen = []; dang.forEach(a => a.cancel()); dang = []; if (em) mo(); else S.e.remove(); S.la?.remove(); delete document.body.dataset.treo; }
  function xongTreo() { don(true); S = null; chan.xong(); document.body.classList.add('latxong'); setTimeout(() => document.body.classList.remove('latxong'), 1400); xong(); }
  function tat() { if (S) don(); S = null; }
  // Tin dùng để vẽ trong lúc diễn: bàn lúc chưa ai chết, không ai bấm được gì.
  function canh(m) { const { nuoc, hoi, ...c } = S.cu.hq; return { ...S.cu, nguoi: m.nguoi, chat: m.chat, han: null, hq: { ...c, tay: S.tay, ai: S.ai.map((x, i) => ({ ...x, song: S.cu.hq.ai[i].song })) } }; }
  function ap() { if (!S) return; for (const e of document.querySelectorAll('.gh')) { const i = +e.dataset.x; e.classList.toggle('nan', S.nan.has(i)); e.classList.toggle('tay2', S.lam.has(i)); } }
  const chan = chanCham({ dang: () => !!S, han: () => S.han, het: xongTreo });
  addEventListener('resize', () => { if (S) dat(); });
  return { bat, tat, ap, canh, dang: () => !!S, toi: () => !!S && !['danh', 'du'].includes(S.buoc), dem: () => !!S && (S.demCuoi || S.buoc === 'tiep'), im: () => ['im', 'lat', 'tiep'].includes(S?.buoc) };
};
