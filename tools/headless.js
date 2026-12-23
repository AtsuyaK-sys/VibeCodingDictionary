/* 画面なしの Edge / Chrome を開く部品。tools/sheet.js など、見本を撮る・測る道具はすべてここから開く。
   PC を止めないための決まり（2026-12-23、同時に5つ動いて PC が固まったため）：
   1. 同時に動くのは、この PC 全体で3つまで（VD_MAX で減らせる）。ほかは順番を待つ（一時フォルダの vd-headless.lock・-2・-3）。重さを測る時（perf）は、ほかが終わるのを待って1つだけで動く
   2. 開く時は1つずつ、間をあける。空きメモリ・空きディスクが足りない間は始めない。優先度は「通常以下」にする（重さを測る時だけ通常）
   3. ブラウザとはパイプでつなぐ。この道具が強制終了されても、パイプが切れてブラウザも終わる
   4. 1回の実行に上限の時間を付ける。終わる時はブラウザが止まり、プロフィールが消えたことまで確かめる
   使い方: const b = await open({ perf, limitMin }); await b.send('Page.enable', {}, sessionId); b.on((method, params) => …); await b.close(); */
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const TMP = os.tmpdir(), MAX = Math.min(3, Math.max(1, +process.env.VD_MAX || 3)), PRE = 'vd-sheet-prof-', GB = 1073741824;
const at = (n) => path.join(TMP, `vd-headless${n}.lock`), SLOTS = ['', '-2', '-3'].map(at), ALONE = at('-perf'), START = at('-start');   // 撮影の札3枚／重さを測る人の札／起動中の札
const MEM = +process.env.VD_MIN_MEM_GB || 1.5, DISK = 3;   // GB
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const find = () => process.env.VD_BROWSER || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(fs.existsSync);
const alive = (p) => { try{ process.kill(p, 0); return true; }catch(e){ return e.code === 'EPERM'; } };
const read = (f) => { try{ return JSON.parse(fs.readFileSync(f, 'utf8')); }catch(e){ return null; } };
const booted = () => Date.now() - os.uptime() * 1000;

// 札を1枚取る。取れたら true。持ち主がもう居ない札（途中で止められた・PC が落ちた）は片づける
const dead = (f) => { const o = read(f); if (o) return !alive(o.node) || o.at < booted() - 5000; try{ return Date.now() - fs.statSync(f).mtimeMs > 10000; }catch(e){ return false; } };
function take(f){
  for (let i = 0; i < 2; i++){
    try{ fs.writeFileSync(f, JSON.stringify({ node:process.pid, at:Date.now() }), { flag:'wx' }); return true; }catch(e){ if (e.code !== 'EEXIST' && e.code !== 'EPERM') throw e; }
    if (!dead(f)) return false;
    const mine = f + '.' + process.pid; try{ fs.renameSync(f, mine); if (!dead(mine)) fs.linkSync(mine, f); }catch(e){} fs.rmSync(mine, { force:true });   // 動かす間に新しい持ち主へ替わっていたら、元へもどす
  }
  return false;
}
const held = (f) => fs.existsSync(f) && !dead(f), mineIs = (f) => { const o = read(f); return !!o && o.node === process.pid; };
const give = (f) => { if (mineIs(f)) try{ fs.rmSync(f, { force:true }); }catch(e){} }, giveTurn = () => [START, ...SLOTS, ALONE].forEach(give);
async function waitFor(ok, end, say){ for (let told = false; !ok(); await sleep(700 + Math.random() * 600)){ if (!told){ console.error(say); told = true; } if (Date.now() > end) throw new Error('待っても順番が来ませんでした。時間をおいて動かしてください'); } }
async function takeTurn(waitMin, perf){
  const end = Date.now() + waitMin * 60000;
  if (!perf) return waitFor(() => !held(ALONE) && SLOTS.slice(0, MAX).some(take), end, 'ほかの撮影が動いているので、順番を待っています');
  await waitFor(() => take(ALONE), end, 'ほかの測定が動いているので、順番を待っています');   // これがある間、新しい撮影は始まらない
  for (const f of SLOTS) await waitFor(() => take(f), end, '重さは1つだけで測るので、ほかの撮影が終わるのを待っています');
}

async function enough(){
  const others = () => SLOTS.some(f => held(f) && !mineIs(f)), need = () => MEM + (others() ? .5 : 0);   // ほかが動いている間は、多めに残し、終わるまであきらめずに待つ
  for (let i = 0; os.freemem() < need() * GB; i++){ if (others() && i > 1) i = 1; if (i === 0) console.error(`空きメモリが ${(os.freemem() / GB).toFixed(1)}GB しかないので、${need()}GB になるまで待っています`); if (i > 60) throw new Error(`空きメモリが足りないので始めませんでした（${(os.freemem() / GB).toFixed(1)}GB）。ほかのアプリを閉じてから動かしてください`); await sleep(5000); }
  const s = fs.statfsSync(TMP), free = s.bavail * s.bsize / GB; if (free < DISK) throw new Error(`ディスクの空きが足りないので始めませんでした（${free.toFixed(1)}GB）`);
}
// 消えるまで確かめながら消す。消えたら true
async function wipe(dir, sec = 12){ for (const end = Date.now() + sec * 1000; ; await sleep(400)){ try{ fs.rmSync(dir, { recursive:true, force:true }); }catch(e){} if (!fs.existsSync(dir)) return true; if (Date.now() > end) return false; } }
// 名前にこのプロフィールが入っている物だけを止める（ふだん使いのブラウザには触れない）
function killBy(names){ if (names.length && process.platform === 'win32') cp.spawnSync('powershell', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process -Filter "Name='msedge.exe' or Name='chrome.exe' or Name='msedgewebview2.exe'" | Where-Object { $_.CommandLine -match '${names.join('|')}' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }`], { stdio:'ignore', timeout:30000, windowsHide:true }); }
// 前に残ったプロフィール。順番を取った後に呼ぶので、持ち主が生きている物（古い版の道具）以外はすべて残り物
async function sweep(){ const old = fs.readdirSync(TMP).filter(n => /^vd-sheet-prof-\w+$/.test(n)).filter(n => { const o = read(path.join(TMP, n, 'owner.json')); return !o || !alive(o.node); }).slice(0, 40); if (!old.length) return; killBy(old); for (const n of old) await wipe(path.join(TMP, n), 3); }

async function open({ perf = false, limitMin = 15, waitMin = 60 } = {}){
  process.on('exit', giveTurn);
  try{ await takeTurn(waitMin, perf); await waitFor(() => take(START), Date.now() + waitMin * 60000, 'ほかの撮影が起動しているので、少し待っています'); await enough(); await sweep(); }catch(e){ giveTurn(); throw e; }
  if (!perf) try{ os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}   // 開いたブラウザにも引きつがれる
  const prof = fs.mkdtempSync(path.join(TMP, PRE)), name = path.basename(prof); fs.writeFileSync(path.join(prof, 'owner.json'), JSON.stringify({ node:process.pid }));
  const br = cp.spawn(find(), ['--headless=new', '--remote-debugging-pipe', '--user-data-dir=' + prof, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--hide-scrollbars', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-extensions', '--disable-sync', '--disable-background-networking', '--disable-component-update', '--disable-breakpad', '--disable-crash-reporter', '--disk-cache-size=33554432', ...(perf ? ['--use-angle=d3d11'] : []), 'about:blank'], { stdio:['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], windowsHide:true });
  const pend = new Map(), subs = []; let id = 0, over = false, buf = [];
  const lost = (m) => { over = true; for (const p of pend.values()) p[1](new Error(m)); pend.clear(); };
  br.on('exit', () => lost('ブラウザが終わりました')); br.on('error', (e) => lost('ブラウザが起動しませんでした：' + e.message)); br.stdio[3].on('error', () => {}); br.stdio[4].on('error', () => {});
  br.stdio[4].on('data', (c) => { let s = 0, k; while ((k = c.indexOf(0, s)) >= 0){ buf.push(c.subarray(s, k)); const d = JSON.parse(Buffer.concat(buf).toString('utf8')); buf = []; s = k + 1; if (d.id){ const p = pend.get(d.id); pend.delete(d.id); if (p) d.error ? p[1](new Error(d.error.message)) : p[0](d.result); } else for (const f of subs) f(d.method, d.params); } if (s < c.length) buf.push(c.subarray(s)); });
  const send = (method, params = {}, sessionId, sec = 180) => new Promise((a, b) => { if (over) return b(new Error('ブラウザはもう終わっています')); const i = ++id, tm = setTimeout(() => { pend.delete(i); b(new Error(`ブラウザから${sec}秒返事がありません（${method}）。もう一度動かしてください`)); }, sec * 1000);
    pend.set(i, [(v) => { clearTimeout(tm); a(v); }, (e) => { clearTimeout(tm); b(e); }]); br.stdio[3].write(JSON.stringify({ id:i, method, params, sessionId }) + '\0'); });
  let closing = null; const close = () => closing || (closing = (async () => {
    clearTimeout(limit); if (!over) await send('Browser.close', {}, undefined, 3).catch(() => {}); for (let i = 0; i < 15 && !over; i++) await sleep(200);
    if (!over && br.pid) cp.spawnSync('taskkill', ['/PID', String(br.pid), '/T', '/F'], { stdio:'ignore', windowsHide:true });
    if (!await wipe(prof, 5)){ killBy([name]); if (!await wipe(prof, 12)) console.error('一時フォルダが消し切れませんでした（次の実行で消します）：' + prof); }
    giveTurn(); })());
  const stop = async (m) => { console.error(m); await close(); process.exit(1); };
  const limit = setTimeout(() => stop(`${limitMin}分をこえたので打ち切りました。項目を分けて動かしてください`), limitMin * 60000);
  for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) try{ process.on(s, () => stop('途中で止められたので、片づけて終わります')); }catch(e){}
  try{ await send('Browser.getVersion', {}, undefined, 60); }catch(e){ await close(); throw e; }
  setTimeout(() => give(START), 6000).unref();   // 開いたページがメモリを使い始めてから、次を起動させる
  return { send, on:(f) => subs.push(f), close, prof, pid:br.pid };
}
module.exports = { open, sleep };
