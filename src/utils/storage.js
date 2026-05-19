const API = '/api';

function getDateKey(date = new Date()) {
  return date.toISOString().split('T')[0];
}

function getUserId() {
  return localStorage.getItem('fitUserId') || '';
}

function authHeaders() {
  return { 'Content-Type': 'application/json', 'x-user-id': getUserId() };
}

async function get(url) {
  const res = await fetch(`${API}${url}`, { headers: { 'x-user-id': getUserId() } });
  return res.json();
}

async function put(url, body) {
  const res = await fetch(`${API}${url}`, { method: 'PUT', headers: authHeaders(), body: JSON.stringify(body) });
  return res.json();
}

async function post(url, body) {
  const res = await fetch(`${API}${url}`, { method: 'POST', headers: authHeaders(), body: JSON.stringify(body) });
  return res.json();
}

async function del(url) {
  const res = await fetch(`${API}${url}`, { method: 'DELETE', headers: { 'x-user-id': getUserId() } });
  return res.json();
}

// ===== USER MANAGEMENT =====
export async function getUsers() {
  const res = await fetch(`${API}/users`);
  return res.json();
}

export async function createUser(name, avatar) {
  const res = await fetch(`${API}/users`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, avatar }) });
  return res.json();
}

export async function deleteUser(id) {
  const res = await fetch(`${API}/users/${id}`, { method: 'DELETE' });
  return res.json();
}

export function loginUser(userId) {
  localStorage.setItem('fitUserId', userId);
}

export function logoutUser() {
  localStorage.removeItem('fitUserId');
}

export function getLoggedInUserId() {
  return localStorage.getItem('fitUserId') || null;
}

// --- Daily Status ---
export async function getDayStatus(date = new Date()) {
  return get(`/daily/${getDateKey(date)}`);
}

export async function saveDayStatus(date, status) {
  return put(`/daily/${getDateKey(date)}`, status);
}

export async function getAllDayStatuses() {
  return get('/daily');
}

// --- Food Log ---
export async function getFoodLog(date = new Date()) {
  return get(`/food/${getDateKey(date)}`);
}

export async function addFoodEntry(date, entry) {
  return post(`/food/${getDateKey(date)}`, entry);
}

export async function removeFoodEntry(date, entryId) {
  return del(`/food/${getDateKey(date)}/${entryId}`);
}

export async function getAllFoodLogs() {
  return get('/food');
}

// --- Custom Weights ---
export async function getCustomWeights() {
  return get('/weights/custom');
}

export async function setCustomWeight(exerciseName, weight) {
  return put(`/weights/custom/${encodeURIComponent(exerciseName)}`, { weight });
}

// --- Body Weight ---
export async function getWeightLog() {
  return get('/weights/body');
}

export async function addWeightEntry(weight, date = new Date()) {
  return post('/weights/body', { date: getDateKey(date), weight });
}

export async function deleteWeightEntry(dateStr) {
  return del(`/weights/body/${dateStr}`);
}

// --- Streak ---
export async function calculateStreak() {
  const statuses = await getAllDayStatuses();
  let streak = 0;
  const d = new Date();

  for (let i = 0; i < 60; i++) {
    const key = getDateKey(d);
    const s = statuses[key];
    const dow = d.getDay();
    const isRest = dow === 0 || dow === 1;

    if (s?.workoutDone) {
      streak++;
    } else if (isRest) {
      // rest day — skip without breaking
    } else {
      break;
    }
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

// --- Custom Foods Search ---
export async function searchCustomFoods(query) {
  if (!query || query.length < 2) return [];
  return get(`/customfoods/search?q=${encodeURIComponent(query)}`);
}

// --- Bulk food log (for "On Plan" auto-fill) ---
export async function bulkAddFoodEntries(date, entries) {
  const results = [];
  for (const entry of entries) {
    const r = await post(`/food/${getDateKey(date)}`, entry);
    results.push(r);
  }
  return results.length > 0 ? results[results.length - 1] : [];
}

// --- Clear food log for a date ---
export async function clearFoodLog(date) {
  return del(`/food/${getDateKey(date)}`);
}

// --- Settings ---
export async function getSettings() {
  return get('/settings');
}

export async function updateSettings(settings) {
  return put('/settings', settings);
}

// --- Combos (saved meal presets) ---
export async function getCombos() {
  return get('/combos');
}

export async function saveCombo(name, items) {
  return post('/combos', { name, items });
}

export async function updateCombo(id, payload) {
  return put(`/combos/${id}`, payload);
}

export async function deleteCombo(id) {
  return del(`/combos/${id}`);
}

// --- Reset ---
export async function resetAllData() {
  return del('/data');
}

export { getDateKey };
