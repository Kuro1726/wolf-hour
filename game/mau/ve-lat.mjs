// Dựng trang bấm thử đoạn lật kết quả One Night, dùng đúng mã của game, máy chủ được thay bằng ván soạn sẵn.
// node mau/ve-lat.mjs <thư mục ra>
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import * as P from '../phong.mjs';
const ra = process.argv[2], pub = fileURLToPath(new URL('../public/', import.meta.url)), TEN = ['An', 'Mèo Mun', 'Cú Già', 'Bà Ngoại', 'Chú Cuội', 'Thỏ Trắng', 'Bình', 'Linh', 'Nam', 'Hà'];
let hat = 5; const rng = () => (hat = hat * 16807 % 2147483647) / 2147483647;
// goc: lá lúc đầu; doi: cặp chỗ bị tráo trong đêm; phieu: ai chỉ ai.
const VAN = {
  bat: ['Phiếu bạn quyết định', { goc: ['trom', 'soi', 'dan', 'tientri', 'gayroi'], giua: ['soi', 'dan', 'say'], phieu: [1, 3, 1, 1, 3] }],
  oan: ['Treo nhầm', { goc: ['dan', 'soi', 'tientri', 'trom', 'gayroi'], giua: ['dan', 'soi', 'say'], phieu: [2, 2, 3, 2, 2] }],
  minh: ['Bạn thành Sói', { goc: ['gayroi', 'soi', 'trom', 'tientri', 'dan'], doi: [[0, 1]], giua: ['soi', 'dan', 'say'], phieu: [3, 0, 0, 0, 3] }],
  hoa: ['Bàn 7 người', { goc: ['dan', 'soi', 'trom', 'tientri', 'gayroi', 'soi', 'dan'], giua: ['say', 'dan', 'dan'], phieu: [1, 3, 1, 1, 3, 3, 0] }],
  khong: ['Có thể không ai chết', { goc: ['dan', 'soi', 'trom', 'tientri', 'gayroi'], giua: ['soi', 'dan', 'say'], phieu: [1, 2, 3, 4, 0] }],
  dong: ['Bàn 10 người', { goc: ['dan', 'soi', 'trom', 'tientri', 'gayroi', 'soi', 'dan', 'thosan', 'say', 'hoikin'], giua: ['hoikin', 'dan', 'dan'], phieu: [7, 7, 5, 5, 7, 7, 7, 5, 5, 0] }]
}, ds = {};
for (const [k, [ten, v]] of Object.entries(VAN)) {
  const n = v.goc.length, now = 1e12; let t = now; const p = P.tao('MEOM', now); for (let i = 0; i < n; i++) P.vao(p, { tk: i.toString(16).repeat(32), ten: TEN[i], xa: false }, t);
  p.cau = { ...p.cau, tuDong: false, bo: [...v.goc, ...v.giua], phut: 5 }; if (!P.nhan(p, 0, { t: 'batdau' }, t, rng)) throw new Error('không chia được: ' + k);
  const la = v.goc.map((vai, id) => ({ id, vai })); for (const [a, b] of v.doi || []) [la[a], la[b]] = [la[b], la[a]]; p.ban = { n, nguoi: la, giua: v.giua.map((vai, i) => ({ id: n + i, vai })), goc: [...v.goc] };
  const chay = q => { for (let i = 0; i < 400 && p.pha !== q; i++) { t = Math.max(t + 60, P.hen(p) ?? t + 60); P.tick(p, t, rng); } if (p.pha !== q) throw new Error(k + ' không tới ' + q); };
  for (let i = 0; i < n; i++) P.nhan(p, i, { t: 'san' }, t, rng); 
  chay('ban'); p.ban.nguoi = la; p.ban.giua = v.giua.map((vai, i) => ({ id: n + i, vai })); P.nhan(p, 0, { t: 'bophieu' }, t, rng); chay('phieu'); t = p.tu + 9000;
  v.phieu.forEach((j, i) => { if (i) P.nhan(p, i, { t: 'phieu', j }, t, rng); }); const truoc = P.xem(p, 0, t), ket = {};
  // Mỗi người bạn có thể chỉ là một kết quả, đều do luật thật tính.
  for (let j = 1; j < n; j++) { const q = structuredClone(p), t2 = t + 200; P.nhan(q, 0, { t: 'phieu', j }, t2, rng); for (let i = 0, u = t2; i < 50 && q.pha !== 'ket'; i++) { u = Math.max(u + 60, P.hen(q) ?? u + 60); P.tick(q, u, rng); } if (q.pha !== 'ket') throw new Error(k + ' không ra kết quả'); ket[j] = P.xem(q, 0, t2); }
  ds[k] = { ten, phieu: truoc, ket, goc: v.phieu[0] };
}
const GIA = `<script>const VANMAU=${JSON.stringify(ds).replace(/</g, '\\u003c')};
{let ws=null,k='bat',doi=0;const gui=m=>ws&&ws.onmessage&&ws.onmessage({data:JSON.stringify(m)}),lui=(v,ms)=>{const a=structuredClone(v),d=Date.now()-a.now;a.now+=d;a.tu=Date.now()-ms;if(a.han)a.han=Date.now()+3e5;a.loa=0;return a};
const lay=window.fetch;window.fetch=(u,...x)=>/^tieng\\/(?!nho\\/|nen-(phieu|th)|ket-)/.test(u)?Promise.resolve({ok:false}):lay(u,...x);
window.WebSocket=class{constructor(){ws=this;this.readyState=1;setTimeout(()=>this.onopen&&this.onopen())}send(s){if(s==='ping')return this.onmessage({data:'pong'});const m=JSON.parse(s);if(m.t==='vao')gui(lui(VANMAU[k].phieu,9000));if(m.t==='phieu')setTimeout(()=>gui(lui(VANMAU[k].ket[m.j],0)),160);if(m.t==='vanmoi')VAN(k)}close(){}};
window.VAN=x=>{k=x;document.querySelectorAll('#mauvan button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));gui(lui(VANMAU[k].phieu,9000))};window.KET=j=>gui(lui(VANMAU[k].ket[j||VANMAU[k].goc],0));
try{localStorage.setItem('wolfhour-ten','An')}catch{}if(!location.hash)history.replaceState(null,'','#MEOM');}</script>`;
const THANH = `<div id="mauvan">${Object.entries(ds).map(([k, v]) => `<button data-v="${k}" aria-pressed="${k === 'bat'}" onclick="VAN('${k}')">${v.ten}</button>`).join('')}</div>
<style>#mauvan{position:fixed;inset:0 0 auto;z-index:50;display:flex;gap:6px;overflow-x:auto;padding:7px 10px;background:#071312;scrollbar-width:none}#mauvan button{flex:none;min-height:38px;padding:0 13px;border:1px solid #ffffff2e;border-radius:19px;background:#14302c;color:#eef0dc;font:600 15px "Alegreya Sans",system-ui,sans-serif;box-shadow:none;white-space:nowrap}#mauvan button[aria-pressed=true]{background:#efc56a;color:#17140a}main,body>main{padding-top:52px!important}body.m main{box-sizing:border-box}</style><script>vaoPhong('MEOM')</script>`;
// Chỉ chép tệp trang thử cần: lá có trong các ván mẫu, tiếng của đoạn lật. Thư mục cũ dọn tay nếu đổi ván mẫu.
fs.mkdirSync(ra, { recursive: true }); for (const d of ['la', 'tieng/nho']) fs.mkdirSync(path.join(ra, d), { recursive: true });
const CAN = ['lung', ...fs.readdirSync(path.join(pub, 'la')).map(f => f.replace('.webp', '')).filter(v => v !== 'lung' && JSON.stringify(ds).includes(`"${v}"`))];
for (const v of CAN) fs.copyFileSync(path.join(pub, 'la', v + '.webp'), path.join(ra, 'la', v + '.webp'));
for (const f of ['nen-phieu', 'nen-thang', 'nen-thua', 'ket-dan', 'ket-soi', 'ket-khong', 'ket-chandoi', ...['danh', 'do', 'nhip', 'lat', 'hu', 'chet', 'chon', 'bam', 'chinh', 'loi', 'bo', 'tic', 'toiluot'].map(x => 'nho/' + x)]) fs.copyFileSync(path.join(pub, 'tieng', f + '.mp3'), path.join(ra, 'tieng', f + '.mp3'));
for (const f of fs.readdirSync(pub)) if (/\.(js|css|png)$|^voi/.test(f)) fs.copyFileSync(path.join(pub, f), path.join(ra, f));
let h = fs.readFileSync(path.join(pub, 'index.html'), 'utf8'); h = h.replace(/<title>[^<]*<\/title>/, '<title>Wolf Hour lật kết quả</title><meta name="claude:search" content="Trang bấm thử đoạn lật kết quả của game Ma Sói Wolf Hour, chế độ One Night. Chạm một người để bỏ phiếu rồi xem ai chỉ ai, lá người bị treo bay ra giữa và lật. Hàng nút trên cùng đổi ván mẫu. Hình cổ tích u ám, trăng và rừng.">').replace('<script src="qr.js">', GIA.replace(/\$/g, '$$$$') + '<script src="qr.js">').replace('</body>', THANH + '</body>').replace(/<link rel="manifest"[^>]*>/, ''); if (!h.includes('mauvan')) h += THANH;
{ const g = path.join(ra, 'game.js'), t = fs.readFileSync(g, 'utf8'), a = 'for (const s of [...Object.values(TRANH), ...Object.keys(LAHQ).map(LATO)])'; if (!t.includes(a)) throw new Error('chỗ nạp trước hình đã đổi'); fs.writeFileSync(g, t.replace(a, `for (const s of ${JSON.stringify(CAN.map(v => `la/${v}.webp`))})`)); }
fs.writeFileSync(path.join(ra, 'index.html'), h); console.log('Đã dựng', ra, Object.entries(ds).map(([k, v]) => `${k}: ` + Object.entries(v.ket).map(([j, x]) => `${j}→${x.kq.ketQua} (chết ${x.kq.chet})`).join(', ')).join('\n'));
