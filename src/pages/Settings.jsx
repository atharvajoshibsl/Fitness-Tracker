import { useState, useEffect } from 'react';
import { Trash2, AlertTriangle, RotateCcw, Brain, Lightbulb, TrendingDown, Cookie, Zap, LogOut, User } from 'lucide-react';
import {
  resetAllData, getWeightLog, deleteWeightEntry, getCustomWeights,
  getSettings, updateSettings
} from '../utils/storage';
import { workoutPlan, dayOrder } from '../data/workoutPlan';
import { useAuth } from '../contexts/AuthContext';

const FEATURES = [
  { key: 'mealSuggest', label: 'Smart Meal Suggestions', desc: 'Suggests high-protein foods based on yesterday\'s intake to help you hit your daily target.', icon: Lightbulb, color: 'accent' },
  { key: 'deficitAlert', label: 'Calorie Deficit Alert', desc: 'Warns you if your 7-day average calories dip below 1800 or exceed 2600.', icon: TrendingDown, color: 'orange' },
  { key: 'cheatTracker', label: 'Cheat Day Tracker', desc: 'Counts how many days this week had junk/extras logged.', icon: Cookie, color: 'red' },
  { key: 'proteinReminder', label: 'Protein Gap Reminder', desc: 'After 5 PM, nudges you if protein is below 80g with food suggestions.', icon: Zap, color: 'blue' },
];

function Settings() {
  const { currentUser, logout } = useAuth();
  const [showReset, setShowReset] = useState(false);
  const [status, setStatus] = useState('');
  const [weightLog, setWeightLog] = useState([]);
  const [customWeights, setCustomWeightsState] = useState({});
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [wl, cw, s] = await Promise.all([getWeightLog(), getCustomWeights(), getSettings()]);
      setWeightLog(wl);
      setCustomWeightsState(cw);
      setSettings(s);
      setLoading(false);
    }
    load();
  }, []);

  async function handleToggle(key) {
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    await updateSettings({ [key]: next[key] });
  }

  async function handleReset() {
    await resetAllData();
    setShowReset(false);
    setWeightLog([]);
    setCustomWeightsState({});
    flash('All data reset!');
  }

  async function handleDeleteWeight(date) {
    const updated = await deleteWeightEntry(date);
    setWeightLog(updated);
  }

  function flash(msg) {
    setStatus(msg);
    setTimeout(() => setStatus(''), 2500);
  }

  if (loading) {
    return <div className="page settings-v2"><div className="loading">Loading...</div></div>;
  }

  return (
    <div className="page settings-v2">
      <header className="dash-header"><h1>Settings</h1></header>

      {/* User Profile */}
      <section className="prog-card user-profile-card">
        <div className="up-row">
          <div className="up-avatar"><User size={22} /></div>
          <div className="up-info">
            <span className="up-name">{currentUser?.name}</span>
            <span className="up-since">Joined {new Date(currentUser?.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
          </div>
          <button className="s-btn up-logout" onClick={logout}><LogOut size={14} /> Logout</button>
        </div>
      </section>

      {/* Smart Features */}
      <section className="prog-card">
        <h3><Brain size={14} /> Smart Features</h3>
        <p className="hint-text">Toggle intelligent insights on your Dashboard. Powered by your food log and the Indian food database.</p>
        <div className="feature-toggles">
          {FEATURES.map(f => {
            const Icon = f.icon;
            return (
              <div key={f.key} className={`feature-toggle-row ${settings[f.key] ? 'active' : ''}`}>
                <div className={`ft-icon ft-${f.color}`}><Icon size={16} /></div>
                <div className="ft-info">
                  <span className="ft-label">{f.label}</span>
                  <span className="ft-desc">{f.desc}</span>
                </div>
                <button className={`toggle-pill ${settings[f.key] ? 'on' : ''}`} onClick={() => handleToggle(f.key)}>
                  <span className="toggle-knob" />
                </button>
              </div>
            );
          })}
        </div>
        {status && <p className="flash-msg">{status}</p>}
      </section>

      {/* Current Weights */}
      <section className="prog-card">
        <h3>Current Weights</h3>
        <p className="hint-text">These are your current working weights. Edit them from the Dashboard by tapping any weight.</p>
        {dayOrder.filter(d => workoutPlan[d].exercises?.length > 0).map(day => (
          <div key={day} className="weights-day">
            <h4>{day} — {workoutPlan[day].label}</h4>
            {workoutPlan[day].exercises.filter(e => e.defaultWeight > 0).map(ex => (
              <div key={ex.name} className="weight-row">
                <span>{ex.name}</span>
                <span className="wr-val">{customWeights[ex.name] ?? ex.defaultWeight} kg</span>
              </div>
            ))}
          </div>
        ))}
      </section>

      {/* Body Weight Entries */}
      {weightLog.length > 0 && (
        <section className="prog-card">
          <h3>Body Weight Entries</h3>
          <div className="weight-entries">
            {weightLog.slice().reverse().slice(0, 20).map(e => (
              <div key={e.date} className="we-row">
                <span>{new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                <span className="we-val">{e.weight} kg</span>
                <button onClick={() => handleDeleteWeight(e.date)}><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Danger Zone */}
      <section className="prog-card danger">
        <h3>Danger Zone</h3>
        {!showReset ? (
          <button className="s-btn red" onClick={() => setShowReset(true)}><Trash2 size={16} /> Reset All Data</button>
        ) : (
          <div className="reset-box">
            <p><AlertTriangle size={14} /> This will permanently delete everything.</p>
            <div className="reset-btns">
              <button className="s-btn red" onClick={handleReset}>Delete Everything</button>
              <button className="s-btn" onClick={() => setShowReset(false)}><RotateCcw size={14} /> Cancel</button>
            </div>
          </div>
        )}
      </section>

      {/* About */}
      <section className="prog-card">
        <h3>About</h3>
        <p className="hint-text">Personalized Fitness & Nutrition Tracker. Built for fat loss + muscle gain with a 1 PM – 10 PM shift schedule. All data stored in server/data.json — persists permanently.</p>
      </section>
    </div>
  );
}

export default Settings;
