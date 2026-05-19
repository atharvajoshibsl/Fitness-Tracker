const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());

const DEFAULT_USER_DATA = { daily: {}, foodLog: {}, customWeights: {}, weightLog: [], customFoods: {}, settings: {}, combos: [] };

const DEFAULT_SETTINGS = {
  mealSuggest: true,
  deficitAlert: true,
  cheatTracker: true,
  proteinReminder: true
};

function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const initial = {
        users: [{ id: 'default', name: 'Atharv', avatar: '💪', createdAt: new Date().toISOString() }],
        userData: { default: { ...DEFAULT_USER_DATA } }
      };
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
      return initial;
    }
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (!data.users) {
      return migrateOldData(data);
    }
    return data;
  } catch {
    return {
      users: [{ id: 'default', name: 'Atharv', avatar: '💪', createdAt: new Date().toISOString() }],
      userData: { default: { ...DEFAULT_USER_DATA } }
    };
  }
}

function migrateOldData(old) {
  const userData = {
    daily: old.daily || {},
    foodLog: old.foodLog || {},
    customWeights: old.customWeights || {},
    weightLog: old.weightLog || [],
    customFoods: old.customFoods || {},
    settings: old.settings || {}
  };
  const migrated = {
    users: [{ id: 'default', name: 'Atharv', avatar: '💪', createdAt: new Date().toISOString() }],
    userData: { default: userData }
  };
  fs.writeFileSync(DATA_FILE, JSON.stringify(migrated, null, 2));
  return migrated;
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function getUserData(data, userId) {
  if (!data.userData[userId]) {
    data.userData[userId] = { ...DEFAULT_USER_DATA, foodLog: {}, daily: {}, customFoods: {}, combos: [] };
  }
  if (!data.userData[userId].customFoods) data.userData[userId].customFoods = {};
  if (!data.userData[userId].combos) data.userData[userId].combos = [];
  return data.userData[userId];
}

// Middleware: extract userId from header
function requireUser(req, res, next) {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(400).json({ error: 'Missing x-user-id header' });
  const data = readData();
  if (!data.users.find(u => u.id === userId)) return res.status(404).json({ error: 'User not found' });
  req.userId = userId;
  next();
}

// ===== USER MANAGEMENT =====
app.get('/api/users', (req, res) => {
  const data = readData();
  res.json(data.users);
});

app.post('/api/users', (req, res) => {
  const data = readData();
  const { name, avatar } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
  const id = name.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + Date.now();
  const user = { id, name: name.trim(), avatar: avatar || '🏋️', createdAt: new Date().toISOString() };
  data.users.push(user);
  data.userData[id] = { ...DEFAULT_USER_DATA, foodLog: {}, daily: {}, customFoods: {} };
  writeData(data);
  res.json(user);
});

app.delete('/api/users/:id', (req, res) => {
  const data = readData();
  if (data.users.length <= 1) return res.status(400).json({ error: 'Cannot delete the last user' });
  const id = req.params.id;
  data.users = data.users.filter(u => u.id !== id);
  delete data.userData[id];
  writeData(data);
  res.json(data.users);
});

// ===== ALL USER-SCOPED ENDPOINTS =====

// --- Daily Status ---
app.get('/api/daily/:date', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  res.json(ud.daily[req.params.date] || { workoutDone: false, waterLiters: 0 });
});

app.put('/api/daily/:date', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  ud.daily[req.params.date] = req.body;
  writeData(data);
  res.json(req.body);
});

app.get('/api/daily', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  res.json(ud.daily);
});

// --- Food Log ---
app.get('/api/food/:date', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  res.json(ud.foodLog[req.params.date] || []);
});

app.post('/api/food/:date', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  const key = req.params.date;
  if (!ud.foodLog[key]) ud.foodLog[key] = [];
  const entry = { ...req.body, id: Date.now(), timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) };
  ud.foodLog[key].push(entry);

  if (entry.name && (entry.protein > 0 || entry.calories > 0)) {
    const foodKey = entry.name.toLowerCase().trim();
    ud.customFoods[foodKey] = { name: entry.name, protein: entry.protein || 0, calories: entry.calories || 0 };
  }

  writeData(data);
  res.json(ud.foodLog[key]);
});

app.delete('/api/food/:date/:id', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  const key = req.params.date;
  if (ud.foodLog[key]) {
    ud.foodLog[key] = ud.foodLog[key].filter(e => e.id !== parseInt(req.params.id));
    writeData(data);
  }
  res.json(ud.foodLog[key] || []);
});

app.get('/api/food', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  res.json(ud.foodLog);
});

app.delete('/api/food/:date', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  ud.foodLog[req.params.date] = [];
  writeData(data);
  res.json([]);
});

// --- Custom Foods ---
app.get('/api/customfoods', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  res.json(ud.customFoods);
});

app.get('/api/customfoods/search', requireUser, (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  if (q.length < 2) return res.json([]);
  const data = readData();
  const ud = getUserData(data, req.userId);
  const results = Object.values(ud.customFoods)
    .filter(f => f.name.toLowerCase().includes(q))
    .slice(0, 8);
  res.json(results);
});

// --- Custom Weights ---
app.get('/api/weights/custom', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  res.json(ud.customWeights);
});

app.put('/api/weights/custom/:exercise', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  ud.customWeights[req.params.exercise] = req.body.weight;
  writeData(data);
  res.json(ud.customWeights);
});

// --- Body Weight Log ---
app.get('/api/weights/body', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  res.json(ud.weightLog);
});

app.post('/api/weights/body', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  const { date, weight } = req.body;
  const idx = ud.weightLog.findIndex(e => e.date === date);
  if (idx >= 0) ud.weightLog[idx].weight = weight;
  else {
    ud.weightLog.push({ date, weight });
    ud.weightLog.sort((a, b) => a.date.localeCompare(b.date));
  }
  writeData(data);
  res.json(ud.weightLog);
});

app.delete('/api/weights/body/:date', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  ud.weightLog = ud.weightLog.filter(e => e.date !== req.params.date);
  writeData(data);
  res.json(ud.weightLog);
});

// --- Settings ---
app.get('/api/settings', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  res.json({ ...DEFAULT_SETTINGS, ...(ud.settings || {}) });
});

app.put('/api/settings', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  ud.settings = { ...DEFAULT_SETTINGS, ...(ud.settings || {}), ...req.body };
  writeData(data);
  res.json(ud.settings);
});

// --- Combos (saved meal presets) ---
app.get('/api/combos', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  res.json(ud.combos);
});

app.post('/api/combos', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  const { name, items } = req.body;
  if (!name || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Name and at least one item required' });
  }
  const combo = { id: Date.now(), name: name.trim(), items, createdAt: new Date().toISOString() };
  ud.combos.push(combo);
  writeData(data);
  res.json(combo);
});

app.put('/api/combos/:id', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  const id = parseInt(req.params.id);
  const idx = ud.combos.findIndex(c => c.id === id);
  if (idx < 0) return res.status(404).json({ error: 'Combo not found' });
  ud.combos[idx] = { ...ud.combos[idx], ...req.body, id };
  writeData(data);
  res.json(ud.combos[idx]);
});

app.delete('/api/combos/:id', requireUser, (req, res) => {
  const data = readData();
  const ud = getUserData(data, req.userId);
  const id = parseInt(req.params.id);
  ud.combos = ud.combos.filter(c => c.id !== id);
  writeData(data);
  res.json(ud.combos);
});

// --- Reset (user-scoped) ---
app.delete('/api/data', requireUser, (req, res) => {
  const data = readData();
  data.userData[req.userId] = { ...DEFAULT_USER_DATA, foodLog: {}, daily: {}, customFoods: {} };
  writeData(data);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Fitness Tracker API running on http://localhost:${PORT}`);
});
