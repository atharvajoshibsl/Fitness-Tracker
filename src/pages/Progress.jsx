import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Plus, Scale, TrendingDown, TrendingUp as TrendUp, Calendar } from 'lucide-react';
import {
  getWeightLog, addWeightEntry, getAllDayStatuses,
  getAllFoodLogs, calculateStreak
} from '../utils/storage';
import { dayOrder } from '../data/workoutPlan';

function Progress() {
  const navigate = useNavigate();
  const [weightLog, setWeightLog] = useState([]);
  const [newWeight, setNewWeight] = useState('');
  const [tab, setTab] = useState('overview');
  const [streak, setStreak] = useState(0);
  const [allStatuses, setAllStatuses] = useState({});
  const [allFoodLogs, setAllFoodLogs] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [wl, str, statuses, foods] = await Promise.all([
        getWeightLog(), calculateStreak(), getAllDayStatuses(), getAllFoodLogs()
      ]);
      setWeightLog(wl);
      setStreak(str);
      setAllStatuses(statuses);
      setAllFoodLogs(foods);
      setLoading(false);
    }
    load();
  }, []);

  async function handleAddWeight() {
    if (!newWeight || isNaN(newWeight)) return;
    const updated = await addWeightEntry(parseFloat(newWeight));
    setWeightLog(updated);
    setNewWeight('');
  }

  const last30 = getLast30Days();
  const proteinHistory = getProteinHistory(allFoodLogs);

  if (loading) {
    return <div className="page progress-v2"><div className="loading">Loading...</div></div>;
  }

  return (
    <div className="page progress-v2">
      <header className="dash-header">
        <h1>Progress</h1>
        <div className="streak-pill large">
          <span className="streak-num">{streak}</span>
          <span>day streak</span>
        </div>
      </header>

      <div className="tabs">
        {['overview', 'weight', 'nutrition'].map(t => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <section className="prog-card">
            <h3><Calendar size={16} /> Last 30 Days</h3>
            <div className="cal-grid">
              {last30.map(day => {
                const s = allStatuses[day.key];
                const isRest = day.dow === 0 || day.dow === 1;
                let cls = 'empty';
                if (s?.workoutDone) cls = 'done';
                else if (isRest) cls = 'rest';
                else if (s) cls = 'missed';
                return (
                  <div key={day.key} className={`cal-cell ${cls} clickable`} title={`${day.label}: ${cls}`}
                    onClick={() => navigate(`/?date=${day.key}`)}>
                    <span>{day.num}</span>
                  </div>
                );
              })}
            </div>
            <div className="cal-legend">
              <span><span className="ldot done" /> Trained</span>
              <span><span className="ldot rest" /> Rest</span>
              <span><span className="ldot missed" /> Missed</span>
              <span><span className="ldot empty" /> No data</span>
            </div>
          </section>

          <section className="prog-card">
            <h3>Weekly Summary</h3>
            {getWeeklySummary(allStatuses).map((week, i) => (
              <div key={i} className="week-row">
                <span className="wk-label">{week.label}</span>
                <div className="wk-dots">
                  {week.days.map((d, j) => (
                    <div key={j} className={`wk-dot ${d.status} clickable`} title={d.title}
                      onClick={() => navigate(`/?date=${d.dateKey}`)}>
                      {dayOrder[j][0]}
                    </div>
                  ))}
                </div>
                <span className="wk-score">{week.trained}/{week.total}</span>
              </div>
            ))}
          </section>
        </>
      )}

      {tab === 'weight' && (
        <>
          <section className="prog-card">
            <div className="weight-add">
              <Scale size={18} />
              <input
                type="number" step="0.1" placeholder="Enter weight (kg)"
                value={newWeight} onChange={e => setNewWeight(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddWeight()}
              />
              <button onClick={handleAddWeight}><Plus size={16} /></button>
            </div>
          </section>

          {weightLog.length > 1 && (
            <section className="prog-card">
              <h3>Weight Trend</h3>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={weightLog.slice(-30)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#666' }} tickFormatter={d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} />
                  <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={{ fontSize: 10, fill: '#666' }} />
                  <RTooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #333', borderRadius: 8, fontSize: 12 }} />
                  <Line type="monotone" dataKey="weight" stroke="#4ade80" strokeWidth={2} dot={{ fill: '#4ade80', r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </section>
          )}

          {weightLog.length > 0 && (
            <section className="prog-card stats-row">
              <div className="mini-stat">
                <span className="ms-label">Current</span>
                <span className="ms-val">{weightLog[weightLog.length - 1].weight} kg</span>
              </div>
              {weightLog.length > 7 && (
                <div className="mini-stat">
                  <span className="ms-label">7-Day</span>
                  <span className={`ms-val ${getChange(weightLog, 7) <= 0 ? 'green' : 'red'}`}>
                    {getChange(weightLog, 7) > 0 ? '+' : ''}{getChange(weightLog, 7).toFixed(1)} kg
                    {getChange(weightLog, 7) <= 0 ? <TrendingDown size={14} /> : <TrendUp size={14} />}
                  </span>
                </div>
              )}
              {weightLog.length > 1 && (
                <div className="mini-stat">
                  <span className="ms-label">Total</span>
                  <span className={`ms-val ${(weightLog[weightLog.length - 1].weight - weightLog[0].weight) <= 0 ? 'green' : 'red'}`}>
                    {(weightLog[weightLog.length - 1].weight - weightLog[0].weight).toFixed(1)} kg
                  </span>
                </div>
              )}
            </section>
          )}
        </>
      )}

      {tab === 'nutrition' && (
        <>
          {proteinHistory.length > 0 && (
            <section className="prog-card">
              <h3>Daily Protein (Last 14 Days)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={proteinHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#666' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#666' }} />
                  <RTooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #333', borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="protein" fill="#fb923c" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </section>
          )}
          {proteinHistory.length > 0 && (
            <section className="prog-card">
              <h3>Daily Calories (Last 14 Days)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={proteinHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#666' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#666' }} />
                  <RTooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #333', borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="calories" fill="#60a5fa" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </section>
          )}
          {proteinHistory.length === 0 && (
            <p className="empty-hint">Log food on the Dashboard to see nutrition trends here.</p>
          )}
        </>
      )}
    </div>
  );
}

function getLast30Days() {
  const days = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    days.push({
      key: d.toISOString().split('T')[0], num: d.getDate(), dow: d.getDay(),
      label: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
    });
  }
  return days;
}

function getWeeklySummary(statuses) {
  const weeks = [];
  const today = new Date();
  for (let w = 0; w < 4; w++) {
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay() + 1 - w * 7);
    const days = [];
    let trained = 0, total = 0;
    for (let d = 0; d < 7; d++) {
      const dt = new Date(start); dt.setDate(start.getDate() + d);
      const key = dt.toISOString().split('T')[0];
      const s = statuses[key];
      const isRest = dt.getDay() === 0 || dt.getDay() === 1;
      if (!isRest) total++;
      let status = 'empty';
      if (s?.workoutDone) { status = 'done'; trained++; }
      else if (isRest) status = 'rest';
      else if (s) status = 'missed';
      days.push({ status, title: `${dayOrder[d]} — ${status}`, dateKey: key });
    }
    weeks.push({ label: start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), days, trained, total });
  }
  return weeks;
}

function getProteinHistory(foodLogs) {
  const data = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    const entries = foodLogs[key] || [];
    if (entries.length === 0 && i > 0) continue;
    data.push({
      label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      protein: entries.reduce((s, e) => s + (e.protein || 0), 0),
      calories: entries.reduce((s, e) => s + (e.calories || 0), 0),
    });
  }
  return data;
}

function getChange(log, days) {
  if (log.length < days + 1) return 0;
  return log[log.length - 1].weight - log[log.length - 1 - days].weight;
}

export default Progress;
