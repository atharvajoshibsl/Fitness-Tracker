import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronLeft, ChevronRight, Flame, Droplets, Bed, X, Plus, Minus, Search,
  Check, Info, Pencil, Timer, Utensils, Dumbbell, ChevronDown, ChevronUp,
  RotateCcw, BookmarkPlus, Bookmark, Trash2, Zap
} from 'lucide-react';
import { workoutPlan, dayOrder } from '../data/workoutPlan';
import { dailyTargets } from '../data/mealPlan';
import { searchIndianFood, quickAddItems } from '../data/indianFoodDb';
import {
  getDayStatus, saveDayStatus, getFoodLog, addFoodEntry,
  removeFoodEntry, getCustomWeights, setCustomWeight, calculateStreak,
  searchCustomFoods, bulkAddFoodEntries, clearFoodLog,
  getCombos, saveCombo, deleteCombo
} from '../utils/storage';
import Tooltip from '../components/Tooltip';
import SmartInsights from '../components/SmartInsights';
import { useAuth } from '../contexts/AuthContext';

function Dashboard() {
  const { currentUser } = useAuth();
  const [searchParams] = useSearchParams();
  const [selectedDate, setSelectedDate] = useState(() => {
    const dateParam = searchParams.get('date');
    if (dateParam) {
      const d = new Date(dateParam + 'T00:00:00');
      if (!isNaN(d.getTime())) return d;
    }
    return new Date();
  });
  const [dayStatus, setDayStatus] = useState({ workoutDone: false, waterLiters: 0 });
  const [foodLog, setFoodLog] = useState([]);
  const [customWeights, setCustomWeightsState] = useState({});
  const [combos, setCombos] = useState([]);
  const [streak, setStreak] = useState(0);
  const [editingWeight, setEditingWeight] = useState(null);
  const [editWeightValue, setEditWeightValue] = useState('');
  const [expandedEx, setExpandedEx] = useState(null);
  const [quickSearch, setQuickSearch] = useState('');
  const [quickResults, setQuickResults] = useState([]);
  const [savingCombo, setSavingCombo] = useState(false);
  const [comboName, setComboName] = useState('');
  const [showAllChips, setShowAllChips] = useState(false);
  const [loading, setLoading] = useState(true);

  const dayName = dayOrder[selectedDate.getDay() === 0 ? 6 : selectedDate.getDay() - 1];
  const todayPlan = workoutPlan[dayName];
  const isToday = selectedDate.toDateString() === new Date().toDateString();

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      const [status, food, weights, str, allCombos] = await Promise.all([
        getDayStatus(selectedDate), getFoodLog(selectedDate),
        getCustomWeights(), calculateStreak(), getCombos()
      ]);
      if (cancelled) return;
      setDayStatus(status);
      setFoodLog(food);
      setCustomWeightsState(weights);
      setStreak(str);
      setCombos(allCombos);
      setQuickSearch('');
      setQuickResults([]);
      setSavingCombo(false);
      setComboName('');
      setShowAllChips(false);
      setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, [selectedDate]);

  function navigateDay(offset) {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + offset);
    setSelectedDate(d);
  }
  function goToToday() { setSelectedDate(new Date()); }

  async function toggleWorkout() {
    const updated = { ...dayStatus, workoutDone: !dayStatus.workoutDone };
    setDayStatus(updated);
    await saveDayStatus(selectedDate, updated);
    setStreak(await calculateStreak());
  }

  async function adjustWater(amount) {
    const updated = { ...dayStatus, waterLiters: Math.max(0, Math.min(5, (dayStatus.waterLiters || 0) + amount)) };
    setDayStatus(updated);
    await saveDayStatus(selectedDate, updated);
  }

  // Remove a single food item
  async function handleRemoveFood(id) {
    const updated = await removeFoodEntry(selectedDate, id);
    setFoodLog(updated);
  }

  // Reset all food for the day
  async function handleResetFood() {
    await clearFoodLog(selectedDate);
    setFoodLog([]);
    setSavingCombo(false);
    setComboName('');
  }

  // Quick search (Indian food DB + custom foods)
  async function handleQuickSearch(value) {
    setQuickSearch(value);
    if (value.length >= 2) {
      const [custom, indian] = await Promise.all([searchCustomFoods(value), Promise.resolve(searchIndianFood(value))]);
      const merged = [...custom];
      for (const item of indian) {
        if (!merged.some(m => m.name.toLowerCase() === item.name.toLowerCase())) merged.push(item);
      }
      setQuickResults(merged.slice(0, 8));
    } else {
      setQuickResults([]);
    }
  }

  async function quickAddFood(food) {
    const updated = await addFoodEntry(selectedDate, {
      name: food.name, protein: food.protein, calories: food.calories,
      category: food.category || 'other'
    });
    setFoodLog(updated);
    setQuickSearch('');
    setQuickResults([]);
  }

  // Apply a saved combo — bulk-add all its items
  async function handleApplyCombo(combo) {
    const entries = combo.items.map(it => ({
      name: it.name, protein: it.protein, calories: it.calories, category: it.category || 'other'
    }));
    const updated = await bulkAddFoodEntries(selectedDate, entries);
    setFoodLog(updated);
  }

  // Save current logged items as a new combo
  async function handleSaveCombo() {
    if (!comboName.trim() || foodLog.length === 0) return;
    const items = foodLog.map(f => ({
      name: f.name, protein: f.protein, calories: f.calories, category: f.category || 'other'
    }));
    await saveCombo(comboName.trim(), items);
    const all = await getCombos();
    setCombos(all);
    setSavingCombo(false);
    setComboName('');
  }

  async function handleDeleteCombo(id) {
    const updated = await deleteCombo(id);
    setCombos(updated);
  }

  // Workout weight
  async function handleWeightUpdate(exerciseName) {
    if (editWeightValue && !isNaN(editWeightValue)) {
      const updated = await setCustomWeight(exerciseName, parseFloat(editWeightValue));
      setCustomWeightsState(updated);
    }
    setEditingWeight(null);
    setEditWeightValue('');
  }

  function getExerciseWeight(exercise) {
    return customWeights[exercise.name] ?? exercise.defaultWeight;
  }

  // --- Computed ---
  const totalProtein = foodLog.reduce((s, f) => s + (f.protein || 0), 0);
  const totalCalories = foodLog.reduce((s, f) => s + (f.calories || 0), 0);
  const proteinPercent = Math.min(100, (totalProtein / dailyTargets.protein) * 100);
  const caloriePercent = Math.min(100, (totalCalories / dailyTargets.calories) * 100);
  const waterPercent = Math.min(100, ((dayStatus.waterLiters || 0) / dailyTargets.water) * 100);
  const hasFood = foodLog.length > 0;
  const proteinGap = Math.max(0, dailyTargets.protein - totalProtein);
  const visibleChips = showAllChips ? quickAddItems : quickAddItems.slice(0, 8);

  if (loading) return <div className="page dashboard-v2"><div className="loading">Loading...</div></div>;

  return (
    <div className="page dashboard-v2">
      {/* Header */}
      <header className="dash-header-v3">
        <div className="dh3-top">
          <div className="dh3-greeting">
            <span className="dh3-hi">Hi, {currentUser?.name}</span>
            <h1>{isToday ? 'Today' : dayName}</h1>
            <span className="dh3-date">
              {selectedDate.toLocaleDateString('en-IN', { weekday: isToday ? 'long' : undefined, day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>
          <div className="dh3-streak"><Flame size={16} /><span>{streak}</span></div>
        </div>
        <div className="dh3-carousel">
          <button className="dh3-arrow" onClick={() => navigateDay(-1)}><ChevronLeft size={16} /></button>
          <div className="dh3-carousel-label" onClick={isToday ? undefined : goToToday}>
            <span className="dh3-day-label">{todayPlan.label}</span>
            {!isToday && <span className="dh3-tap-today">tap to go to today</span>}
          </div>
          <button className="dh3-arrow" onClick={() => navigateDay(1)}><ChevronRight size={16} /></button>
        </div>
      </header>

      {/* Smart Insights */}
      <SmartInsights foodLog={foodLog} selectedDate={selectedDate} />

      {/* Status Rings */}
      <div className="status-rings">
        <div className="ring-item">
          <svg viewBox="0 0 36 36" className="ring-svg">
            <path className="ring-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <path className="ring-fill protein-ring" strokeDasharray={`${proteinPercent}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
          </svg>
          <div className="ring-label"><span className="ring-value">{totalProtein}g</span><span className="ring-text">Protein</span></div>
        </div>
        <div className="ring-item">
          <svg viewBox="0 0 36 36" className="ring-svg">
            <path className="ring-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <path className="ring-fill calorie-ring" strokeDasharray={`${caloriePercent}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
          </svg>
          <div className="ring-label"><span className="ring-value">{totalCalories}</span><span className="ring-text">Calories</span></div>
        </div>
        <div className="ring-item">
          <svg viewBox="0 0 36 36" className="ring-svg">
            <path className="ring-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <path className="ring-fill water-ring" strokeDasharray={`${waterPercent}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
          </svg>
          <div className="ring-label"><span className="ring-value">{dayStatus.waterLiters || 0}L</span><span className="ring-text">Water</span></div>
        </div>
        <div className={`ring-item workout-status ${dayStatus.workoutDone ? 'done' : ''}`} onClick={todayPlan.type !== 'rest' ? toggleWorkout : undefined}>
          {todayPlan.type === 'rest' ? <div className="rest-icon"><Bed size={24} /></div> : (
            <div className={`workout-check ${dayStatus.workoutDone ? 'checked' : ''}`}>
              {dayStatus.workoutDone ? <Check size={24} /> : <Dumbbell size={24} />}
            </div>
          )}
          <div className="ring-label">
            <span className="ring-value">{todayPlan.type === 'rest' ? 'Rest' : dayStatus.workoutDone ? 'Done!' : 'Gym'}</span>
            <span className="ring-text">{todayPlan.label}</span>
          </div>
        </div>
      </div>

      {/* Water */}
      <div className="water-quick">
        <Droplets size={16} className="water-icon-sm" />
        <div className="water-bar-track"><div className="water-bar-fill" style={{ width: `${waterPercent}%` }} /></div>
        <div className="water-btns">
          <button onClick={() => adjustWater(-0.25)}><Minus size={14} /></button>
          <span>{dayStatus.waterLiters || 0}L</span>
          <button onClick={() => adjustWater(0.25)}><Plus size={14} /></button>
        </div>
      </div>

      {/* Workout */}
      {todayPlan.type !== 'rest' && (
        <section className="section-block">
          <div className="section-title">
            <Dumbbell size={16} /><h2>{todayPlan.label}</h2>
            {todayPlan.notes && <Tooltip text={todayPlan.notes.join(' • ')}><Info size={14} className="info-icon" /></Tooltip>}
          </div>
          <div className="exercise-cards">
            {todayPlan.exercises.map((ex, i) => {
              const w = getExerciseWeight(ex);
              const isEditing = editingWeight === ex.name;
              const isExpanded = expandedEx === i;
              return (
                <div key={i} className={`ex-card ${isExpanded ? 'expanded' : ''}`}>
                  <div className="ex-card-header" onClick={() => setExpandedEx(isExpanded ? null : i)}>
                    <span className="ex-group">{ex.group}</span>
                    <span className="ex-name">{ex.name}</span>
                    <span className="ex-expand-hint">{isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}</span>
                  </div>
                  {isExpanded && (
                    <div className="ex-detail">
                      <div className="ex-detail-row">
                        <span className="ex-detail-label">Sets × Reps</span>
                        <span className="ex-detail-val">{ex.sets} × {ex.reps}</span>
                      </div>
                      <div className="ex-detail-row">
                        <span className="ex-detail-label">Weight</span>
                        {isEditing ? (
                          <div className="weight-edit">
                            <input type="number" value={editWeightValue} onChange={e => setEditWeightValue(e.target.value)}
                              onKeyDown={e => e.key === 'Enter' && handleWeightUpdate(ex.name)} onBlur={() => handleWeightUpdate(ex.name)} autoFocus placeholder="kg" />
                          </div>
                        ) : (
                          <span className="ex-detail-weight" onClick={e => { e.stopPropagation(); setEditingWeight(ex.name); setEditWeightValue(w || ''); }}>
                            {w > 0 ? `${w} kg` : 'Bodyweight'}<Pencil size={10} className="edit-hint" />
                          </span>
                        )}
                      </div>
                      {ex.tip && <p className="ex-tip">{ex.tip}</p>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {todayPlan.cardio && (
            <div className="cardio-block">
              <Timer size={14} />
              {todayPlan.cardio.map((c, i) => <Tooltip key={i} text={c.detail}><span className="cardio-chip">{c.name} · {c.duration}</span></Tooltip>)}
            </div>
          )}
        </section>
      )}
      {todayPlan.type === 'rest' && (
        <section className="section-block rest-section"><Bed size={32} /><h2>Rest Day</h2><p>{todayPlan.tip}</p></section>
      )}

      {/* ===== NUTRITION ===== */}
      <section className="section-block">
        <div className="section-title">
          <Utensils size={16} /><h2>Nutrition</h2>
          <div className="nutrition-summary">
            <span className="prot-badge">{totalProtein}g / {dailyTargets.protein}g P</span>
            <span className="cal-badge">{totalCalories} kcal</span>
          </div>
        </div>

        {/* Macro Bars */}
        <div className="macro-bars">
          <div className="macro-row">
            <span className="macro-label">Protein</span>
            <div className="macro-track"><div className="macro-fill protein-fill" style={{ width: `${proteinPercent}%` }} /></div>
            <span className="macro-val prot">{totalProtein}g</span>
          </div>
          <div className="macro-row">
            <span className="macro-label">Calories</span>
            <div className="macro-track"><div className="macro-fill calorie-fill" style={{ width: `${caloriePercent}%` }} /></div>
            <span className="macro-val cal-text">{totalCalories}</span>
          </div>
          {proteinGap > 0 && hasFood && (
            <p className="protein-gap-hint"><Zap size={11} /> {proteinGap}g protein left to hit target</p>
          )}
        </div>

        {/* === MY COMBOS === */}
        {combos.length > 0 && (
          <div className="combos-section">
            <div className="cs-title">
              <Bookmark size={12} />
              <span>My Combos</span>
              <span className="cs-count">{combos.length}</span>
            </div>
            <div className="combos-grid">
              {combos.map(combo => {
                const cP = combo.items.reduce((s, i) => s + (i.protein || 0), 0);
                const cC = combo.items.reduce((s, i) => s + (i.calories || 0), 0);
                return (
                  <div key={combo.id} className="combo-chip">
                    <button className="combo-add" onClick={() => handleApplyCombo(combo)} title={combo.items.map(i => i.name).join(', ')}>
                      <Plus size={12} />
                      <span className="combo-name">{combo.name}</span>
                      <span className="combo-stats">{cP}g · {cC}cal</span>
                    </button>
                    <button className="combo-del" onClick={() => handleDeleteCombo(combo.id)} title="Delete combo">
                      <Trash2 size={11} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* === QUICK ADD CHIPS === */}
        <div className="quickadd-section">
          <div className="cs-title">
            <Zap size={12} />
            <span>Quick Add</span>
          </div>
          <div className="qa-grid">
            {visibleChips.map((f, i) => (
              <button key={i} className="qa-chip" onClick={() => quickAddFood(f)}>
                <span className="qa-name">{f.name}</span>
                <span className="qa-stats"><span className="prot">{f.protein}g P</span><span className="cal-text">{f.calories} cal</span></span>
              </button>
            ))}
          </div>
          {quickAddItems.length > 8 && (
            <button className="qa-toggle" onClick={() => setShowAllChips(!showAllChips)}>
              {showAllChips ? <>Show less <ChevronUp size={12} /></> : <>Show {quickAddItems.length - 8} more <ChevronDown size={12} /></>}
            </button>
          )}
        </div>

        {/* === Search food === */}
        <div className="quick-add-section">
          <div className="quick-search-bar">
            <Search size={14} />
            <input type="text" placeholder="Search anything... (paratha, biryani, samosa, pizza)"
              value={quickSearch} onChange={e => handleQuickSearch(e.target.value)} />
            {quickSearch && <button onClick={() => { setQuickSearch(''); setQuickResults([]); }}><X size={14} /></button>}
          </div>
          {quickResults.length > 0 && (
            <div className="quick-results">
              {quickResults.map((f, i) => (
                <button key={i} className="quick-result-item" onClick={() => quickAddFood(f)}>
                  <span className="qr-name">{f.name}</span>
                  <span className="qr-stats"><span className="prot">{f.protein}g P</span><span className="cal-text">{f.calories} cal</span></span>
                  <Plus size={14} className="qr-add" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* === TODAY'S LOG === */}
        {hasFood && (
          <div className="todays-log">
            <div className="tl-header">
              <span className="tl-title">Today · {foodLog.length} {foodLog.length === 1 ? 'item' : 'items'}</span>
              <span className="tl-totals">{totalProtein}g P · {totalCalories} cal</span>
            </div>
            <div className="tl-items">
              {foodLog.map(entry => (
                <div key={entry.id} className="tl-item">
                  <span className="tl-time">{entry.timestamp}</span>
                  <span className="tl-name">{entry.name}</span>
                  <span className="tl-stats">
                    <span className="prot">{entry.protein}g</span>
                    <span className="cal-text">{entry.calories}</span>
                  </span>
                  <button className="tl-remove" onClick={() => handleRemoveFood(entry.id)} title="Remove"><X size={12} /></button>
                </div>
              ))}
            </div>
            <div className="tl-actions">
              {!savingCombo ? (
                <>
                  <button className="tl-save-combo" onClick={() => setSavingCombo(true)}>
                    <BookmarkPlus size={13} /> Save as Combo
                  </button>
                  <button className="tl-reset" onClick={handleResetFood}>
                    <RotateCcw size={13} /> Reset Day
                  </button>
                </>
              ) : (
                <div className="save-combo-form">
                  <input
                    type="text"
                    placeholder="Combo name (e.g. My Breakfast)"
                    value={comboName}
                    onChange={e => setComboName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSaveCombo()}
                    autoFocus
                    maxLength={30}
                  />
                  <div className="scf-actions">
                    <button className="scf-cancel" onClick={() => { setSavingCombo(false); setComboName(''); }}><X size={12} /></button>
                    <button className="scf-save" onClick={handleSaveCombo} disabled={!comboName.trim()}><Bookmark size={12} /> Save</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
