// Chọn chỗ ngồi và vào gọi khi đang để "Cùng bàn": phải hỏi lại, rồi nghe được nhau. Mic bị chặn thì phải có lời chỉ dẫn.
// node test/manhinh-noi.mjs <thư mục ảnh> 0 <cao>
process.env.MIC = '1'; const { W, trang, doi, dong, loi, RONG } = await import('./dienthoai.mjs'); let ma = 0;
try {
  const a = await trang(1); await a.go('#tenToi', 'Tuấn'); await a.bam('[data-l=tao]'); await doi(() => a.co('.maLon'), 'tạo phòng'); const h = '#' + (await a.js('location.hash')).slice(1);
  const ds = []; for (const [k, t] of [[2, 'Chị Chim'], [3, 'Tú']]) { const x = await trang(k, h); await x.go('#tenToi', t); await x.bam('[data-l=vao]'); await doi(() => x.co('.maLon'), 'vào phòng'); ds.push(x); } const [c, b] = ds; // c ngồi cùng bàn và thành máy đọc to nên được gọi thẳng; b cùng bàn thứ hai thì bị hỏi lại
  await W(300); if (!(await b.co('.noiNgoi.chua')) || await b.js("document.querySelectorAll('.noiNgoi [aria-pressed=true]').length")) throw new Error('chưa chọn chỗ ngồi mà đã sáng một nút'); await b.js("document.querySelector('.noiNgoi').scrollIntoView({block:'center'})"); await b.chup('noi-1-chua-chon');
  await a.bam('[data-l=xa][data-x="1"]'); await W(300); await a.bam('#mic'); await doi(() => b.co('#goi button'), 'thấy Tuấn đang gọi', 6000); await b.js("document.querySelector('#chat').scrollIntoView({block:'end'})"); await b.chup('noi-2-dang-goi');
  await b.bam('#goi button'); await W(300); if (!(await b.co('#xemla[open] [data-l=xagoi]')) || await b.js('VOI.trong')) throw new Error('cùng bàn bấm gọi mà không hỏi lại: ' + await b.js("JSON.stringify([VOI.trong,VOI.ds(),document.getElementById('goi').innerHTML,document.getElementById('xemla').open,document.getElementById('bao').textContent])").catch(e => e.message)); await b.chup('noi-3-hoi');
  await b.bam('[data-l=xagoi]'); await doi(() => b.js("[...VOI.may.values()].some(x=>x.tt==='xong'&&x.loa&&!x.loa.paused)"), 'nối được sau khi đổi chỗ', 20000);
  const e = "(async()=>{const d=async()=>[...(await [...VOI.may.values()][0].pc.getStats()).values()].find(s=>s.type==='inbound-rtp')?.totalAudioEnergy||0,x=await d();await new Promise(r=>setTimeout(r,2200));return await d()-x})()"; if (!(await a.js(e) > 1e-4 && await b.js(e) > 1e-4)) throw new Error('nối rồi mà không nghe thấy nhau');
  // Người thứ ba bị chặn mic: vẫn vào nghe được, và được chỉ cách mở mic.
  await c.js("navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException('x','NotAllowedError'))"); await c.bam('#mic'); await doi(() => c.co('#xemla[open] .cach'), 'chỉ cách mở mic', 5000); await c.chup('noi-4-chan-mic'); await c.bam('#xemla button');
  await doi(() => c.js("[...VOI.may.values()].filter(x=>x.tt==='xong'&&x.loa&&!x.loa.paused).length===2"), 'bị chặn mic vẫn nghe', 20000);
  for (const x of [a, b, c]) if (await x.rong() > RONG) throw new Error('tràn ngang'); if (loi.length) throw new Error(loi.join('\n')); console.log('Đạt: chỗ ngồi và cuộc gọi');
} catch (e) { console.error('HỎNG', e.message, loi.join('\n')); ma = 1; } dong(); process.exit(ma);
