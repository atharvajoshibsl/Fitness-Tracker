// Express app exported as a Vercel serverless function.
// All routes live under /api/* (Vercel routes /api/(.*) here via vercel.json).

import express from 'express';
import cors from 'cors';
import {
  DEFAULT_USER_DATA, DEFAULT_SETTINGS,
  getAllUsers, ensureSeedUser, userExists, createUser, deleteUser,
  getUserData, saveUserData, withUserData,
} from '../lib/db.js';

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: '512kb' }));

// --- Auth middleware ---
async function requireUser(req, res, next) {
  try {
    const userId = req.headers['x-user-id'];
    if (!userId) return res.status(400).json({ error: 'Missing x-user-id header' });
    if (!(await userExists(userId))) return res.status(404).json({ error: 'User not found' });
    req.userId = userId;
    next();
  } catch (e) {
    console.error('requireUser', e);
    res.status(500).json({ error: 'Auth check failed' });
  }
}

// =================== USER MANAGEMENT ===================

app.get('/api/users', async (req, res) => {
  try {
    res.json(await ensureSeedUser());
  } catch (e) {
    console.error('GET users', e);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    const { name, avatar } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
    const user = await createUser(name.trim(), avatar || '');
    res.json(user);
  } catch (e) {
    console.error('POST users', e);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    const users = await getAllUsers();
    if (users.length <= 1) return res.status(400).json({ error: 'Cannot delete the last user' });
    await deleteUser(req.params.id);
    const remaining = users.filter(u => u.id !== req.params.id);
    res.json(remaining);
  } catch (e) {
    console.error('DELETE user', e);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// =================== USER-SCOPED ENDPOINTS ===================

// --- Daily Status ---
app.get('/api/daily/:date', requireUser, async (req, res) => {
  try {
    const data = await getUserData(req.userId);
    res.json(data.daily?.[req.params.date] || { workoutDone: false, waterLiters: 0 });
  } catch (e) {
    console.error('GET daily/:date', e);
    res.status(500).json({ error: 'Failed' });
  }
});

app.put('/api/daily/:date', requireUser, async (req, res) => {
  try {
    await withUserData(req.userId, d => {
      d.daily = { ...(d.daily || {}), [req.params.date]: req.body };
    });
    res.json(req.body);
  } catch (e) {
    console.error('PUT daily/:date', e);
    res.status(500).json({ error: 'Failed' });
  }
});

app.get('/api/daily', requireUser, async (req, res) => {
  try {
    const data = await getUserData(req.userId);
    res.json(data.daily || {});
  } catch (e) {
    console.error('GET daily', e);
    res.status(500).json({ error: 'Failed' });
  }
});

// --- Food Log ---
app.get('/api/food/:date', requireUser, async (req, res) => {
  try {
    const data = await getUserData(req.userId);
    res.json(data.foodLog?.[req.params.date] || []);
  } catch (e) {
    console.error('GET food/:date', e);
    res.status(500).json({ error: 'Failed' });
  }
});

app.post('/api/food/:date', requireUser, async (req, res) => {
  try {
    let resultList;
    await withUserData(req.userId, d => {
      const key = req.params.date;
      const list = Array.isArray(d.foodLog?.[key]) ? d.foodLog[key] : [];
      const entry = {
        ...req.body,
        id: Date.now() + Math.floor(Math.random() * 1000),
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      };
      list.push(entry);
      d.foodLog = { ...(d.foodLog || {}), [key]: list };
      if (entry.name && (entry.protein > 0 || entry.calories > 0)) {
        const foodKey = entry.name.toLowerCase().trim();
        d.customFoods = {
          ...(d.customFoods || {}),
          [foodKey]: { name: entry.name, protein: entry.protein || 0, calories: entry.calories || 0 },
        };
      }
      resultList = list;
    });
    res.json(resultList);
  } catch (e) {
    console.error('POST food/:date', e);
    res.status(500).json({ error: 'Failed' });
  }
});

app.delete('/api/food/:date/:id', requireUser, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    let list = [];
    await withUserData(req.userId, d => {
      const key = req.params.date;
      list = (d.foodLog?.[key] || []).filter(e => e.id !== id);
      d.foodLog = { ...(d.foodLog || {}), [key]: list };
    });
    res.json(list);
  } catch (e) {
    console.error('DELETE food entry', e);
    res.status(500).json({ error: 'Failed' });
  }
});

app.get('/api/food', requireUser, async (req, res) => {
  try {
    const data = await getUserData(req.userId);
    res.json(data.foodLog || {});
  } catch (e) {
    console.error('GET food', e);
    res.status(500).json({ error: 'Failed' });
  }
});

app.delete('/api/food/:date', requireUser, async (req, res) => {
  try {
    await withUserData(req.userId, d => {
      d.foodLog = { ...(d.foodLog || {}), [req.params.date]: [] };
    });
    res.json([]);
  } catch (e) {
    console.error('DELETE food day', e);
    res.status(500).json({ error: 'Failed' });
  }
});

// --- Custom Foods ---
app.get('/api/customfoods', requireUser, async (req, res) => {
  try {
    const data = await getUserData(req.userId);
    res.json(data.customFoods || {});
  } catch (e) {
    console.error('GET customfoods', e);
    res.status(500).json({ error: 'Failed' });
  }
});

app.get('/api/customfoods/search', requireUser, async (req, res) => {
  try {
    const q = (req.query.q || '').toLowerCase().trim();
    if (q.length < 2) return res.json([]);
    const data = await getUserData(req.userId);
    const results = Object.values(data.customFoods || {})
      .filter(f => f.name.toLowerCase().includes(q))
      .slice(0, 8);
    res.json(results);
  } catch (e) {
    console.error('GET customfoods/search', e);
    res.status(500).json({ error: 'Failed' });
  }
});

// --- Custom Weights ---
app.get('/api/weights/custom', requireUser, async (req, res) => {
  try {
    const data = await getUserData(req.userId);
    res.json(data.customWeights || {});
  } catch (e) {
    console.error('GET weights/custom', e);
    res.status(500).json({ error: 'Failed' });
  }
});

app.put('/api/weights/custom/:exercise', requireUser, async (req, res) => {
  try {
    let cw;
    await withUserData(req.userId, d => {
      d.customWeights = { ...(d.customWeights || {}), [req.params.exercise]: req.body.weight };
      cw = d.customWeights;
    });
    res.json(cw);
  } catch (e) {
    console.error('PUT weights/custom', e);
    res.status(500).json({ error: 'Failed' });
  }
});

// --- Body Weight Log ---
app.get('/api/weights/body', requireUser, async (req, res) => {
  try {
    const data = await getUserData(req.userId);
    res.json(data.weightLog || []);
  } catch (e) {
    console.error('GET weights/body', e);
    res.status(500).json({ error: 'Failed' });
  }
});

app.post('/api/weights/body', requireUser, async (req, res) => {
  try {
    const { date, weight } = req.body;
    let log;
    await withUserData(req.userId, d => {
      log = [...(d.weightLog || [])];
      const idx = log.findIndex(e => e.date === date);
      if (idx >= 0) log[idx] = { date, weight };
      else log.push({ date, weight });
      log.sort((a, b) => a.date.localeCompare(b.date));
      d.weightLog = log;
    });
    res.json(log);
  } catch (e) {
    console.error('POST weights/body', e);
    res.status(500).json({ error: 'Failed' });
  }
});

app.delete('/api/weights/body/:date', requireUser, async (req, res) => {
  try {
    let log;
    await withUserData(req.userId, d => {
      log = (d.weightLog || []).filter(e => e.date !== req.params.date);
      d.weightLog = log;
    });
    res.json(log);
  } catch (e) {
    console.error('DELETE weights/body', e);
    res.status(500).json({ error: 'Failed' });
  }
});

// --- Settings ---
app.get('/api/settings', requireUser, async (req, res) => {
  try {
    const data = await getUserData(req.userId);
    res.json({ ...DEFAULT_SETTINGS, ...(data.settings || {}) });
  } catch (e) {
    console.error('GET settings', e);
    res.status(500).json({ error: 'Failed' });
  }
});

app.put('/api/settings', requireUser, async (req, res) => {
  try {
    let settings;
    await withUserData(req.userId, d => {
      settings = { ...DEFAULT_SETTINGS, ...(d.settings || {}), ...req.body };
      d.settings = settings;
    });
    res.json(settings);
  } catch (e) {
    console.error('PUT settings', e);
    res.status(500).json({ error: 'Failed' });
  }
});

// --- Combos ---
app.get('/api/combos', requireUser, async (req, res) => {
  try {
    const data = await getUserData(req.userId);
    res.json(data.combos || []);
  } catch (e) {
    console.error('GET combos', e);
    res.status(500).json({ error: 'Failed' });
  }
});

app.post('/api/combos', requireUser, async (req, res) => {
  try {
    const { name, items } = req.body;
    if (!name || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Name and at least one item required' });
    }
    const combo = { id: Date.now(), name: name.trim(), items, createdAt: new Date().toISOString() };
    await withUserData(req.userId, d => {
      d.combos = [...(d.combos || []), combo];
    });
    res.json(combo);
  } catch (e) {
    console.error('POST combos', e);
    res.status(500).json({ error: 'Failed' });
  }
});

app.put('/api/combos/:id', requireUser, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    let updated;
    await withUserData(req.userId, d => {
      const list = [...(d.combos || [])];
      const idx = list.findIndex(c => c.id === id);
      if (idx < 0) {
        updated = null;
        return;
      }
      list[idx] = { ...list[idx], ...req.body, id };
      d.combos = list;
      updated = list[idx];
    });
    if (!updated) return res.status(404).json({ error: 'Combo not found' });
    res.json(updated);
  } catch (e) {
    console.error('PUT combos/:id', e);
    res.status(500).json({ error: 'Failed' });
  }
});

app.delete('/api/combos/:id', requireUser, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    let list;
    await withUserData(req.userId, d => {
      list = (d.combos || []).filter(c => c.id !== id);
      d.combos = list;
    });
    res.json(list);
  } catch (e) {
    console.error('DELETE combos/:id', e);
    res.status(500).json({ error: 'Failed' });
  }
});

// --- Reset (user-scoped) ---
app.delete('/api/data', requireUser, async (req, res) => {
  try {
    await saveUserData(req.userId, { ...DEFAULT_USER_DATA });
    res.json({ ok: true });
  } catch (e) {
    console.error('DELETE data', e);
    res.status(500).json({ error: 'Failed' });
  }
});

// --- Health check ---
app.get('/api/health', (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

export default app;
