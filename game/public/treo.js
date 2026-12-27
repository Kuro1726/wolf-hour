// Đủ 7 vote ở Hành Quyết, diễn từng bước: lá quyết định bay ra giữa rồi đập xuống ghế, số nhảy lên 7, trời sập tối, lá vai úp bay ra, im một nhịp.
// Ván hết thì lá lật. Ván còn tiếp thì lá giữ úp, vì luật không cho lộ vai người chết.
// Trong lúc diễn, bàn vẫn vẽ theo tin cũ (xem canh()), nên tin mới đã sang đêm hay hết ván mà màn chưa nhảy.
const taoTreo = ({ esc, keu, rung, ve, xong }) => {
  let S = null, hen = [], dang = []; const NHE = matchMedia('(prefers-reduced-motion:reduce)'), ghe = j => document.querySelector(`.gh[data-x="${j}"]`);
  const sau = (ms, f) => hen.push(setTimeout(() => { if (S) f(); }, ms)), giuaO = e => { const r = e?.getBoundingClientRect(); return r?.width ? [r.x + r.width / 2, r.y + r.height / 2, r.width, r.height] : null; };
  const dong = (e, khung, kieu) => { if (NHE.matches || !e) return null; const a = e.animate(khung, kieu); dang.push(a); return a; };
  const o = ([x, y], k = 1, r = 0) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${k}) rotate(${r}deg)`;
  // Nước vừa làm đủ 7: lá nào, của ai, từ đâu bay tới.
  function nuocCuoi(moi, j) {
    const x = moi.findLast(x => x.t === 'epvote' || x.t === 'danh'); if (!x) return null; if (x.t === 'epvote') return { la: 'vote', tu: x.a, ai: x.a };
    return x.la === 'diembao' ? { la: 'vote', tu: x.a, ai: x.i, chuyen: true } : x.la === 'kepharoi' ? { la: x.la2, tu: x.a, ai: x.i, chuyen: true } : x.b === undefined || x.a === j ? { la: x.la, tu: x.i, ai: x.i } : null;
  }
  // Giữa khung: tâm của bàn ghế. Màn thấp thì lá nhỏ lại để còn chỗ cho chữ bên dưới.
  function san() { const m = document.getElementById('man').getBoundingClientRect(), tren = Math.max(0, m.top), cao = Math.min(innerHeight, m.bottom) - tren, w = Math.min(210, m.width * .46, cao * .3); return { x: m.x + m.width / 2, y: tren + cao * .4, w, chu: tren + cao * .4 + w * .75 + 14, m }; }
  // Chữ né ghế: lúc lá bay thì nằm dưới bàn, lúc đủ vote thì nằm giữa hai hàng ghế, sau đó nằm dưới lá vai.
  function choChu() { const v = document.querySelector('.vong')?.getBoundingClientRect(), g = document.querySelector('.giuaban')?.getBoundingClientRect(), s = S.san; return S.buoc === 'danh' && v ? Math.min(Math.max(s.chu, v.bottom + 8), innerHeight - 130) : S.buoc === 'du' && g?.height ? g.y + g.height / 2 - 24 : s.chu; }
  function noi(to, nho = '', lop = '') { const c = S.e.querySelector('.treochu'); c.className = `treochu ${lop}`; c.innerHTML = `<span class="lon">${to}</span><span class="nho">${nho}</span>`; dong(c, [{ opacity: 0, transform: 'translate(-50%,8px)' }, { opacity: 1, transform: 'translate(-50%,0)' }], { duration: 200, easing: 'ease-out' }); }
  function dat() { const s = S.san = san(); S.e.style.cssText = `--x:${s.x}px;--y:${s.y}px;--w:${s.w}px;--chu:${choChu()}px;--rong:${s.m.width}px`; }
  const buoc = b => { S.buoc = b; document.body.dataset.treo = b; dat(); };
  function bat(cu, m, tre = 0) {
    tat(); const H = m.hq, c = cu?.hq; if (!c || cu.pha !== 'ngay' || document.hidden || tre > 2500) return false;
    const moi = H.nk.slice(Math.max(0, H.nk.length - (H.nkN - c.nkN))), chet = moi.find(x => x.t === 'chet' && x.vi === 'duvote'); if (!chet) return false; const j = chet.i, n = nuocCuoi(moi, j); if (!n) return false;
    const T = (i, giua) => i === m.toi ? giua ? 'bạn' : 'Bạn' : esc(m.nguoi[i].ten), het = m.pha === 'ket', vai = het ? H.vaiHet[j] : null, soi = vai && VAIHQ[vai][1] === 'soi', luc = Date.now();
    S = { j, n, cu, toi: m.toi, tay: H.tay, vote: c.ai[j].vote, luc, e: document.createElement('div') }; S.e.id = 'treo'; S.e.setAttribute('role', 'status');
    S.e.innerHTML = `<div class="treola"><div><img alt="" src="${TRANH.lung}"><img alt="" src="${TRANH[vai || 'lung']}"></div></div><div class="treochu"></div><p class="treobo">Chạm để bỏ qua</p>`; document.body.append(S.e); buoc('danh');
    // 1. Lá quyết định ra giữa bàn, đứng lại cho cả bàn đọc, rồi đập xuống ghế.
    sau(60, () => {
      noi(n.chuyen ? `${T(n.ai)} chuyển ${LAHQ[n.la][0]}` : `${T(n.ai)} đánh ${LAHQ[n.la][0]}`, `lên ${n.ai === j ? 'chính mình' : T(j, true)}`); keu('danh', { cao: .85 }); keu('nhip', { tre: 480 });
      const a = giuaO(n.tu === m.toi && !n.chuyen ? document.querySelector('.tay') || ghe(n.tu) : ghe(n.tu)), b = giuaO(ghe(j)), g = [S.san.x, S.san.y]; if (!b || !a || NHE.matches) return;
      const e = S.la = document.createElement('div'); e.className = 'labay treobay'; e.innerHTML = `<div class="lato"><img alt="" src="${LATO(n.la)}">${DAULUC(n.la)}<b>${LAHQ[n.la][0]}</b></div>`; document.body.append(e); const k = S.san.w / 118 * .92;
      dong(e, [{ transform: o(a, .25, -14), opacity: 0, easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: o(g, k), opacity: 1, offset: .26, easing: 'linear' }, { transform: o(g, k * 1.05, -2), opacity: 1, offset: .8, easing: 'cubic-bezier(.6,0,.9,.5)' }, { transform: o(b, b[2] / 118 * .8, 3), opacity: 1 }], { duration: 1240, fill: 'both' });
    });
    // 2. Chạm xuống: số nhảy, bảy vạch đỏ hết, ghế và cả bàn giật.
    sau(1300, () => {
      S.la?.remove(); S.vote = Math.max(7, H.ai[j].vote); buoc('du'); ve(); keu('danh', { cao: .7 }); keu('do', { to: 1 }); rung(j === m.toi ? [90, 50, 200] : 60); noi('Đủ 7 vote', '', 'do');
      const e = ghe(j); dong(e, [{ transform: 'none' }, { transform: 'translateY(7px) scale(.93)', offset: .2 }, { transform: 'scale(1.09) rotate(-1.5deg)', offset: .5 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); dong(e?.querySelector('.sovote i'), [{ transform: 'scale(2.6)' }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,1.5,.4,1)' });
      e?.querySelectorAll('.vt s').forEach((v, k) => dong(v, [{ transform: 'none', filter: 'none' }, { transform: 'scaleY(2.6)', filter: 'brightness(1.8)' }, { transform: 'none', filter: 'none' }], { duration: 300, delay: k * 45, easing: 'ease-out' })); dong(document.getElementById('man'), [0, -7, 6, -4, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 300 });
    });
    // 3. Tối hẳn, nhạc tắt, lá vai úp bay từ ghế ra giữa. Hai nhịp tim rồi im.
    sau(2150, () => {
      buoc('im'); ve(); const b = giuaO(ghe(j)), l = S.e.querySelector('.treola'); noi(`${T(j)} chết`, 'Sói hay Dân?'); keu('bo'); keu('nhip', { tre: 260 }); keu('nhip', { tre: 860, to: 1.2 });
      if (b) dong(l, [{ transform: `translate(${b[0] - S.san.x}px,${b[1] - S.san.y}px) scale(${b[2] / S.san.w * .7})`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.3,.9,.3,1)' });
    });
    // 4. Lật, hoặc nhấc lên rồi úp lại.
    sau(3750, () => {
      const l = S.e.querySelector('.treola>div');
      if (het) {
        buoc(soi ? 'soi' : 'nham'); ve(); keu('lat'); keu(soi ? 'hu' : 'chet', { tre: 200, to: soi ? .85 : 1 }); rung(j === m.toi ? [120, 60, 260] : 80); noi(`${T(j)} là ${VAIHQ[vai][0]}`, soi && m.kq.ketQua === 'Dân thắng' ? 'Con Sói cuối cùng!' : soi ? '' : 'Treo nhầm rồi.', soi ? 'do' : '');
        if (vai === 'phanboi') S.e.querySelector('.treochu .nho').textContent = '';
        dong(l, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(196deg)', offset: .75 }, { transform: 'rotateY(180deg)' }], { duration: 520, easing: 'ease-in-out' });
      } else {
        dong(l, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(38deg)', offset: .5, easing: 'ease-in' }, { transform: 'rotateY(0)' }], { duration: 620, easing: 'ease-out' }); keu('lat', { to: .6 });
        sau(600, () => { buoc('tiep'); keu('bo'); keu('dem', { tre: 80 }); noi('Ván chưa hết', `Vai của ${T(j, true)} giữ kín tới cuối ván.`); });
      }
    });
    S.han = luc + 5700; sau(5700, () => het_(false)); return true;
  }
  function don() { hen.forEach(clearTimeout); hen = []; dang.forEach(a => a.cancel()); dang = []; S.e.remove(); S.la?.remove(); delete document.body.dataset.treo; }
  function het_(boQua) { const con = S.han - Date.now(); don(); S = null; document.body.classList.add('latxong'); setTimeout(() => document.body.classList.remove('latxong'), 1400); xong(boQua ? Math.max(0, con) : 0); }
  function tat() { if (S) don(); S = null; }
  // Tin dùng để vẽ trong lúc diễn: bàn lúc chưa đủ vote, không ai bấm được gì.
  function canh(m) { const { nuoc, hoi, ...c } = S.cu.hq; return { ...S.cu, nguoi: m.nguoi, chat: m.chat, han: null, hq: { ...c, tay: S.tay, ai: c.ai.map((x, i) => i === S.j ? { ...x, vote: S.vote } : x) } }; }
  function ap() { if (!S) return; for (const e of document.querySelectorAll('.gh')) { const i = +e.dataset.x; e.classList.toggle('nan', i === S.j); e.classList.toggle('tay2', i === S.n.ai || i === S.n.tu); } }
  document.addEventListener('click', e => { if (!S || e.target.closest('#dau button,dialog')) return; e.stopPropagation(); e.preventDefault(); if (Date.now() - S.luc > 900) het_(true); }, true);
  document.addEventListener('keydown', e => { if (S && ['Escape', 'Enter', ' '].includes(e.key) && !e.target.closest?.('#dau,dialog')) { e.preventDefault(); if (Date.now() - S.luc > 900) het_(true); } });
  addEventListener('resize', () => { if (S) dat(); });
  return { bat, tat, ap, canh, dang: () => !!S, toi: () => !!S && !['danh', 'du'].includes(S.buoc), im: () => S?.buoc === 'im' || S?.buoc === 'tiep' };
};
