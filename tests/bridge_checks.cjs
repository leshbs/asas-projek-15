const fs = require('fs');
const vm = require('vm');
const path = require('path');
const assert = require('assert');
const source = fs.readFileSync(path.join(__dirname, '../games/main-game/bridge.js'), 'utf8')
  .replace(/^import .*?;\s*/, '')
  .replace(/refreshStatus\(\);\s*connectFirebase\(\);\s*setInterval\(refreshStatus, 800\);\s*setInterval\(connectFirebase, 15000\);\s*setInterval\(flushQueue, 1500\);\s*$/, '');
const data = new Map();
const localStorage = {getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,String(v))};
let status = {active:true, sessionId:'session-1', playerName:'Tester', questsCompleted:0, totalQuests:3, status:'playing', elapsedMilliseconds:0};
let uploaded = [];
function makeContext() {
  const labels = {status:{textContent:''}, 'sync-status':{textContent:''}, finish:{addEventListener(){}}};
  const c = vm.createContext({localStorage, firebaseConfig:{}, location:{hash:'#session-1'},
    document:{getElementById:id=>labels[id], querySelectorAll:()=>[]},
    fetch:async (url) => ({ok:true, json:async()=>url === '/api/status' ? structuredClone(status) : {success:true}}),
    setTimeout: fn=>fn(), setInterval:()=>0, CustomEvent: class { constructor(type, init) { this.type=type; this.detail=init.detail; } },
    window:{dispatchEvent:()=>{}, close:()=>{}}, console});
  vm.runInContext(source, c);
  c.labels=labels;
  return c;
}
async function run() {
  let c=makeContext();
  await vm.runInContext('refreshStatus()',c);
  assert.equal(JSON.parse(data.get('asas15-phaser-sync-v1'))['session-1'].record.status,'playing');
  status.questsCompleted=3;
  await vm.runInContext('refreshStatus()',c);
  status.status='completed'; status.elapsedMilliseconds=12345;
  await vm.runInContext('refreshStatus()',c);
  assert.equal(JSON.parse(data.get('asas15-phaser-sync-v1'))['session-1'].record.status,'completed');
  // Browser restart: the in-memory state is new but the persisted queue remains.
  c=makeContext();
  assert.equal(vm.runInContext('readQueue()[sessionId].record.elapsedMilliseconds',c),12345);
  c.upload = async (record) => { uploaded.push(record); };
  vm.runInContext("uid='user-1'; database={}; dbRef=(db,key)=>key; dbSet=async (key,record)=>upload(record)",c);
  await vm.runInContext('flushQueue()',c);
  assert.equal(uploaded[0].status,'completed');
  assert.equal(Object.keys(JSON.parse(data.get('asas15-phaser-sync-v1'))).length,0);
  // A cancelled snapshot supplied by Lazarus is queued instead of losing it.
  status={active:false,sessionId:'session-1',playerName:'Tester',questsCompleted:1,totalQuests:3,status:'cancelled',elapsedMilliseconds:0};
  c=makeContext(); await vm.runInContext('refreshStatus()',c);
  assert.equal(JSON.parse(data.get('asas15-phaser-sync-v1'))['session-1'].record.status,'cancelled');
  console.log('PASS: antrean bertahan saat browser dibuka kembali');
  console.log('PASS: hasil disinkronkan setelah koneksi tersedia');
  console.log('PASS: pembatalan terkonfirmasi masuk antrean');
}
run().catch(error=>{ console.error(error); process.exitCode=1; });
