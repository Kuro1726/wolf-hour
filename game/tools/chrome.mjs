// Mở Chrome ẩn với hồ sơ riêng và tự xóa hồ sơ đó. Mọi bài thử, script quay, script xuất ảnh đều mở Chrome qua đây.
// Mỗi hồ sơ nặng khoảng 90 MB, để lại vài trăm cái là đầy ổ đĩa.
// Chạy xong, hỏng hay bấm Ctrl+C đều xóa. Bị tắt ngang (timeout, tắt máy) thì không kịp xóa, nên lần mở sau quét nốt hồ sơ của những lần chạy đã chết.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(f => fs.existsSync(f));
export const KHO = path.join(os.tmpdir(), 'wolf-hour-chrome'); // mỗi hồ sơ tên là <số tiến trình node>-<thứ tự>

const dang = new Map(), thuMuc = new Set(); let so = 0, daGan = false;
// Chrome vừa tắt thì Windows còn giữ file thêm chừng 0,3 giây. maxRetries của rmSync không chờ trong trường hợp này (báo EPERM ngay), nên tự chờ rồi thử lại.
const ngu = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const xoa = (d, cho = 8000) => { for (const t = Date.now(); ; ngu(150)) { try { fs.rmSync(d, { recursive: true, force: true }); return true; } catch { if (Date.now() - t >= cho) return false; } } };
const conSong = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const donRacCu = () => { let ds = []; try { ds = fs.readdirSync(KHO); } catch {} for (const t of ds) { const m = /^(\d+)-\d+$/.exec(t); if (m && !conSong(+m[1])) xoa(path.join(KHO, t), 0); } };
function ganDon() {
  if (daGan) return; daGan = true;
  process.on('exit', () => { for (const cr of [...dang.keys()]) dongChrome(cr); for (const d of thuMuc) xoa(d); });
  for (const t of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) try { process.once(t, () => process.exit(130)); } catch {}
}

// Xóa thư mục tạm này khi script kết thúc, kể cả khi hỏng.
export const xoaKhiThoat = d => { ganDon(); thuMuc.add(d); return d; };

export function moChrome(co) {
  if (!daGan) donRacCu(); ganDon();
  const hs = path.join(KHO, `${process.pid}-${++so}`); xoa(hs); fs.mkdirSync(hs, { recursive: true });
  const cr = spawn(exe, ['--headless=new', '--mute-audio', '--user-data-dir=' + hs, '--no-first-run', ...co, 'about:blank'], { stdio: 'ignore' }); dang.set(cr, hs); return cr;
}

// Tắt cả cây tiến trình Chrome rồi mới xóa, vì tiến trình con còn giữ file thì Windows không cho xóa.
export function dongChrome(cr) {
  const hs = dang.get(cr); if (!hs) return; dang.delete(cr);
  if (cr.pid && cr.exitCode === null && cr.signalCode === null) { if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(cr.pid), '/T', '/F'], { stdio: 'ignore' }); else cr.kill('SIGKILL'); }
  if (!xoa(hs)) console.error('Chưa xóa được hồ sơ Chrome, lần chạy sau sẽ xóa: ' + hs);
}
