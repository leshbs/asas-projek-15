import { firebaseConfig } from './firebase-config.js';

const sessionId = decodeURIComponent(location.hash.slice(1));
const queueKey = 'asas15-phaser-sync-v1';
let active = false;
let readySent = false;
let lastStatus = null;
let uid = '';
let database, dbRef, dbSet;
let connecting = false;
let flushing = false;

function notify(type, detail = {}) {
  window.dispatchEvent(new CustomEvent(`lazarus:${type}`, { detail }));
}

function readQueue() {
  try {
    const raw = localStorage.getItem(queueKey);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function writeQueue(queue) {
  localStorage.setItem(queueKey, JSON.stringify(queue));
}

function queueStatus(status) {
  if (!status || !status.sessionId) return;
  const queue = readQueue();
  const previous = queue[status.sessionId] || {};
  queue[status.sessionId] = {
    owner: previous.owner || uid,
    record: {
      playerName: status.playerName,
      questsCompleted: status.questsCompleted,
      totalQuests: status.totalQuests,
      status: status.status,
      elapsedMilliseconds: status.status === 'completed' ? status.elapsedMilliseconds : 0
    }
  };
  writeQueue(queue);
}

async function connectFirebase() {
  if (uid || connecting) return;
  connecting = true;
  try {
    const appSdk = await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js');
    const authSdk = await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js');
    const dbSdk = await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js');
    const app = appSdk.getApps().length ? appSdk.getApp() : appSdk.initializeApp(firebaseConfig);
    database = dbSdk.getDatabase(app);
    dbRef = dbSdk.ref;
    dbSet = dbSdk.set;
    uid = (await authSdk.signInAnonymously(authSdk.getAuth(app))).user.uid;
    notify('sync', { state: 'connected' });
  } catch (error) {
    notify('sync', { state: 'offline', message: error.message });
  } finally {
    connecting = false;
  }
}

async function flushQueue() {
  if (!uid || flushing) return;
  flushing = true;
  try {
    const queue = readQueue();
    for (const [id, item] of Object.entries(queue)) {
      if (item.owner && item.owner !== uid) continue;
      item.owner = uid;
      writeQueue(queue);
      await dbSet(dbRef(database, `sessions/${uid}/${id}`), item.record);
      const current = readQueue();
      if (current[id] && JSON.stringify(current[id].record) === JSON.stringify(item.record)) {
        delete current[id];
        writeQueue(current);
      }
    }
    notify('sync', { state: Object.keys(readQueue()).length ? 'pending' : 'synced' });
  } catch (error) {
    notify('sync', { state: 'offline', message: error.message });
  } finally {
    flushing = false;
  }
}

async function sendEvent(event, questId = '') {
  if (!sessionId) throw new Error('ID sesi tidak ditemukan. Buka game dari Lazarus.');
  const response = await fetch('/api/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, event, questId })
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || 'Event ditolak oleh aplikasi.');
  return result;
}

async function refreshStatus() {
  try {
    const response = await fetch('/api/status', { cache: 'no-store' });
    const status = await response.json();
    active = Boolean(status.active && status.sessionId === sessionId);
    if (!lastStatus || JSON.stringify(status) !== JSON.stringify(lastStatus)) {
      notify('status', status);
      if (status.sessionId === sessionId && ['playing', 'completed', 'cancelled'].includes(status.status)) queueStatus(status);
      lastStatus = status;
    }
    if (!active) notify('inactive', status);
  } catch (error) {
    notify('sync', { state: 'offline', message: error.message });
  }
}

async function startGame() {
  if (readySent) return;
  await sendEvent('game-ready');
  readySent = true;
}

window.LazarusBridge = {
  sessionId,
  startGame,
  completeQuest: (questId) => sendEvent('quest-completed', questId),
  completeGame: () => sendEvent('game-completed'),
  getStatus: () => lastStatus,
  isActive: () => active
};

refreshStatus();
connectFirebase();
setInterval(refreshStatus, 800);
setInterval(connectFirebase, 15000);
setInterval(flushQueue, 1500);
