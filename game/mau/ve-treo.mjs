// Dựng trang bấm thử lúc có người chết ở Hành Quyết: vote thứ 7, Sói Hú, dấu nguyền, Quan Tòa, đêm cuối. Luật và người máy thật chạy ngay trong trang, nên đánh lá nào cũng được.
// node mau/ve-treo.mjs <thư mục ra>
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ra = process.argv[2], goc = fileURLToPath(new URL('../', import.meta.url)), pub = path.join(goc, 'public');
fs.mkdirSync(ra, { recursive: true }); for (const d of ['la', 'nv', 'tieng/nho', 'luat']) fs.mkdirSync(path.join(ra, d), { recursive: true });
// Luật: đổi đuôi .mjs thành .js để máy chủ tĩnh nào cũng trả đúng kiểu tệp.
for (const f of ['phong', 'phong-hq', 'phong-nd', 'hanhquyet', 'nguoimay', 'nguoimay-on', 'nguoimay-nd', 'gio', 'one-night']) { const t = f === 'one-night' ? path.join(goc, '../duyet-luat/one-night.js') : path.join(goc, f + '.mjs'); fs.writeFileSync(path.join(ra, 'luat', f + '.js'), fs.readFileSync(t, 'utf8').replace(/from '(?:\.\.\/duyet-luat|\.)\/([\w-]+)\.m?js'/g, "from './$1.js'") + (f === 'one-night' ? '\nexport default OneNight;' : '')); }
for (const f of fs.readdirSync(pub)) if (/\.(js|css|png)$|^voi/.test(f)) fs.copyFileSync(path.join(pub, f), path.join(ra, f));
const LA = ['lung', 'soi', 'dan', 'thiensu', 'phanboi', 'an', 'soingu', 'baove', 'tientri', 'cupid', 'phuthuy', 'thosan', 'gayroi', ...fs.readdirSync(path.join(pub, 'la')).filter(f => f.startsWith('hq-')).map(f => f.replace('.webp', ''))];
for (const f of LA) fs.copyFileSync(path.join(pub, 'la', f + '.webp'), path.join(ra, 'la', f + '.webp'));
{ const g = path.join(ra, 'game.js'), t = fs.readFileSync(g, 'utf8'), a = 'for (const s of [...Object.values(TRANH), ...Object.keys(LAHQ).map(LATO)])'; if (!t.includes(a)) throw new Error('chỗ nạp trước hình đã đổi'); fs.writeFileSync(g, t.replace(a, `for (const s of ${JSON.stringify(LA.map(v => `la/${v}.webp`))})`)); }
for (const f of fs.readdirSync(path.join(pub, 'tieng', 'nho'))) fs.copyFileSync(path.join(pub, 'tieng/nho', f), path.join(ra, 'tieng/nho', f));
for (const f of ['nen-ngay', 'nen-dem', 'nen-thang', 'nen-thua', 'ket-dan', 'ket-soi', 'hq-toi-chet', 'hq-toi-khong', 'hq-sang-chet', 'hq-sang-yen', 'luotban']) fs.copyFileSync(path.join(pub, 'tieng', f + '.mp3'), path.join(ra, 'tieng', f + '.mp3'));
// Ván mẫu: vai từng người, số vote đang có, người đang tới lượt, bài trên tay bạn. ke: máy đánh Vote lên người này cho tới khi đủ.
const VAN = {
  soi: ['Sói cuối cùng', { vai: ['dan', 'dan', 'soi', 'dan', 'dan'], vote: [1, 0, 6, 2, 0], luot: 0, tay: ['vote', 'anxa'] }],
  nham: ['Treo nhầm', { vai: ['dan', 'soi', 'dan', 'dan'].concat('dan'), chet: [4, 3], vote: [0, 2, 6, 0, 0], luot: 0, tay: ['vote', 'anxa'] }],
  tiep: ['Ván chưa hết', { vai: ['dan', 'soi', 'dan', 'soi', 'dan', 'dan', 'dan'], vote: [1, 0, 0, 2, 4, 1, 0], luot: 0, tay: ['vote', 'anxa'], ke: 4 }],
  minh: ['Bạn bị treo', { vai: ['dan', 'soi', 'dan', 'dan', 'dan', 'soi', 'dan'], vote: [6, 0, 2, 0, 1, 0, 0], luot: 5, tay: ['vote', 'anxa'], ke: 0 }],
  hu: ['Sói Hú', { vai: ['dan', 'soi', 'dan', 'soi', 'dan', 'dan', 'dan'], vote: [1, 0, 3, 2, 0, 1, 0], luot: 0, tay: ['vote', 'anxa'], hu: 1 }],
  cung: ['Hòa vote, cùng chết', { vai: ['dan', 'soi', 'dan', 'dan', 'dan', 'dan'], vote: [0, 3, 2, 0, 1, 0], luot: 0, tay: ['vote', 'anxa'], hu: 1, luat: { hoaVote: 'chet' } }],
  dem: ['Không ai chết, đêm cuối', { vai: ['dan', 'soi', 'dan', 'dan', 'dan'], chet: [3, 4], vote: [0, 2, 1, 0, 0], luot: 0, tay: ['vote', 'anxa'], hu: 1, vuot: 2 }],
  nguyen: ['3 dấu nguyền', { vai: ['dan', 'soi', 'dan', 'soi', 'dan', 'dan', 'dan'], vote: [1, 0, 2, 0, 0, 1, 0], nguyen: [0, 0, 0, 0, 2, 0, 0], luot: 0, tay: ['phuthuy', 'anxa'] }],
  toa: ['Quan Tòa', { vai: ['dan', 'dan', 'soi', 'dan', 'dan'], vote: [0, 2, 1, 0, 0], luot: 0, tay: ['vote', 'anxa'], hu: 1, truoc: { 0: 'quantoa' } }],
  chin: ['Bàn 9 người', { vai: ['dan', 'soi', 'dan', 'soi', 'dan', 'dan', 'dan', 'dan', 'dan'], vote: [1, 2, 0, 5, 0, 1, 0, 3, 0], luot: 0, tay: ['thitruong', 'anxa'] }]
};
const GIA = `<script type="module">import * as P from './luat/phong.js';import * as H from './luat/hanhquyet.js';
const VAN=${JSON.stringify(Object.fromEntries(Object.entries(VAN).map(([k, v]) => [k, v[1]])))},TEN=['An','Mèo Mun','Cú Già','Bà Ngoại','Chú Cuội','Thỏ Trắng','Bình','Linh','Nam'];
let p,k='soi',ws=null,ke;const rng=Math.random,gui=()=>(p.pha==='toi'&&VAN[k].vuot!==undefined&&(p.g.dem.vuot=VAN[k].vuot),ws)&&ws.onmessage&&ws.onmessage({data:JSON.stringify({...P.xem(p,0,Date.now()),soBan:undefined})});
function dung(x){k=x;const v=VAN[k],n=v.vai.length,now=Date.now();p=P.tao('MEOM',now);P.vao(p,{tk:'0'.repeat(32),ten:TEN[0],xa:false},now);P.nhan(p,0,{t:'mode',mode:'hq'},now,rng);for(let i=1;i<n;i++)P.nhan(p,0,{t:'may'},now,rng);p.nguoi.forEach((y,i)=>y.ten=TEN[i]);P.nhan(p,0,{t:'cau',luot:60},now,rng);P.nhan(p,0,{t:'batdau'},now,rng);if(!p.g)throw Error('không chia được bài');
const g=p.g;g.vai.splice(0,n,...v.vai);p.nghi.forEach?.(()=>{});P.nhan(p,0,{t:'san'},now,rng);for(let i=0,t=now;i<60&&p.pha!=='ngay';i++){t=Math.max(t+60,P.hen(p)??t+60);P.tick(p,t,rng)}
const kho=[...g.bai,...g.tay.flat(),...g.bo],lay=la=>{const i=kho.findIndex(l=>H.LA[l]===la);return i<0?null:kho.splice(i,1)[0]};g.truoc=g.truoc.map(()=>[]);g.bo=[];
v.vote.forEach((c,j)=>{while(c>0){let l=c>=2&&c%2===0&&j%2===0?lay('nhansoi'):null;if(l!==null)c-=2;else{l=lay('vote')??lay('daobac');c--}if(l===null)throw Error('hết lá vote');g.truoc[j].push(l)}});
g.tay=g.tay.map((_,i)=>i?[lay('vote')??lay('trucxuat'),lay('cam')??lay('baove')??lay('cobe')]:v.tay.map(lay));const hu=kho.findIndex(l=>H.LA[l]==='soihu');if(hu>=0){const x=kho.splice(hu,1)[0];v.hu?kho.unshift(x):kho.push(x)}g.bai=kho;for(const[j,la]of Object.entries(v.truoc||{}))g.truoc[j].push(lay(la));if(v.nguyen)g.cursed=[...v.nguyen];g.luat={...H.LUAT,...v.luat};for(const j of v.chet||[]){g.song[j]=false;g.truoc[j]=[]}
g.luot=v.luot;g.cho=null;g.nk=g.nk.filter(y=>y.t==='ngay');p.doc=g.nk.length;const t=Date.now();Object.assign(p,{tu:t-9000,han:t+60000,mayLuc:v.luot?t+3000:null,tieng:null});document.querySelectorAll('#mauvan button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k));gui()}
// Máy: ván có "ke" thì đánh thẳng Vote lên người đó, còn lại để máy tự nghĩ.
setInterval(()=>{if(!p||!ws||p.pha==='cho')return;const t=Date.now(),g=p.g,a=p.pha==='ngay'&&!g.cho?g.luot:null;if((P.hen(p)??Infinity)>t)return;const j=VAN[k].ke;
if(a&&j!==undefined&&g.ngay===1&&g.song[j]&&p.mayLuc<=t){let l=g.tay[a].find(y=>H.LA[y]==='vote');if(l===undefined){const i=g.bai.findIndex(y=>H.LA[y]==='vote');if(i>=0){l=g.bai[i];g.bai[i]=g.tay[a][0];g.tay[a][0]=l}}if(l!==undefined&&a!==j){p.nguoi[a].may=false;P.nhan(p,a,{t:'danh',l,m:{a:j}},t,rng);p.nguoi[a].may=true;return gui()}}P.tick(p,t,rng);gui()},120);
window.VAN=dung;window.PHONG=()=>p;dung(k);
window.WebSocket=class{constructor(){ws=this;this.readyState=1;setTimeout(()=>this.onopen&&this.onopen())}send(s){if(s==='ping')return this.onmessage({data:'pong'});const m=JSON.parse(s);if(m.t==='vao')return gui();if(m.t==='vanmoi')return dung(k);P.nhan(p,0,m,Date.now(),rng);setTimeout(gui,90)}close(){}};
window.vaoPhong?.('MEOM');</script><script>try{localStorage.setItem('wolfhour-ten','An')}catch{}if(!location.hash)history.replaceState(null,'','#MEOM');</script>`;
const THANH = `<div id="mauvan">${Object.entries(VAN).map(([k, v]) => `<button data-v="${k}" aria-pressed="${k === 'soi'}" onclick="VAN('${k}')">${v[0]}</button>`).join('')}</div>
<style>#mauvan{position:fixed;inset:0 0 auto;z-index:50;display:flex;gap:6px;overflow-x:auto;padding:7px 10px;background:#071312;scrollbar-width:none}#mauvan button{flex:none;min-height:38px;padding:0 13px;border:1px solid #ffffff2e;border-radius:19px;background:#14302c;color:#eef0dc;font:600 15px "Alegreya Sans",system-ui,sans-serif;box-shadow:none;white-space:nowrap}#mauvan button[aria-pressed=true]{background:#efc56a;color:#17140a}main,body>main{padding-top:52px!important}body.m main{box-sizing:border-box}</style>`;
let h = fs.readFileSync(path.join(pub, 'index.html'), 'utf8'); h = h.replace(/<title>[^<]*<\/title>/, '<title>Wolf Hour vote thứ 7</title><meta name="claude:search" content="Trang bấm thử lúc có người chết trong game Ma Sói Wolf Hour, chế độ Hành Quyết: đủ 7 vote, Sói Hú, 3 dấu nguyền, Quan Tòa. Đánh lá rồi xem lá đập xuống ghế, trời tối và lá vai lật ra. Hàng nút trên cùng đổi ván mẫu. Hình cổ tích u ám.">').replace(/<link rel="manifest"[^>]*>/, '');
h = h.includes('</body>') ? h.replace('</body>', () => THANH + GIA + '</body>') : h + THANH + GIA; fs.writeFileSync(path.join(ra, 'index.html'), h); console.log('Đã dựng', ra);
