import { useState, useEffect } from 'react';
import { Lightbulb, TrendingDown, TrendingUp, Cookie, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { getAllFoodLogs, getSettings } from '../utils/storage';
import { indianFoodDb } from '../data/indianFoodDb';
import { dailyTargets } from '../data/mealPlan';

const HIGH_PROTEIN_FOODS = indianFoodDb
  .filter(f => f.protein >= 10 && f.category !== 'junk')
  .sort((a, b) => (b.protein / b.calories) - (a.protein / a.calories));

function getDateKey(date) {
  return date.toISOString().split('T')[0];
}

function SmartInsights({ foodLog, selectedDate }) {
  const [settings, setSettings] = useState(null);
  const [allLogs, setAllLogs] = useState(null);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [s, logs] = await Promise.all([getSettings(), getAllFoodLogs()]);
      if (cancelled) return;
      setSettings(s);
      setAllLogs(logs);
    }
    load();
    return () => { cancelled = true; };
  }, [selectedDate]);

  if (!settings || !allLogs) return null;

  const anyOn = settings.mealSuggest || settings.deficitAlert || settings.cheatTracker || settings.proteinReminder;
  if (!anyOn) return null;

  const todayProtein = foodLog.reduce((s, f) => s + (f.protein || 0), 0);
  const todayCalories = foodLog.reduce((s, f) => s + (f.calories || 0), 0);

  const cards = [];

  // === Feature 1: Smart Meal Suggestion ===
  if (settings.mealSuggest) {
    const yesterday = new Date(selectedDate);
    yesterday.setDate(yesterday.getDate() - 1);
    const ydKey = getDateKey(yesterday);
    const ydLog = allLogs[ydKey] || [];
    const ydProtein = ydLog.reduce((s, f) => s + (f.protein || 0), 0);
    const gap = dailyTargets.protein - ydProtein;

    if (ydLog.length > 0 && gap > 20) {
      const suggestions = [];
      let remaining = gap;
      for (const food of HIGH_PROTEIN_FOODS) {
        if (remaining <= 0) break;
        if (suggestions.length >= 3) break;
        suggestions.push(food);
        remaining -= food.protein;
      }
      cards.push({
        id: 'meal-suggest',
        icon: Lightbulb,
        colorClass: 'insight-accent',
        title: `You had ${ydProtein}g protein yesterday`,
        detail: `${gap}g short of ${dailyTargets.protein}g target. Try adding:`,
        suggestions: suggestions.map(f => `${f.name} (${f.protein}g P)`),
      });
    }
  }

  // === Feature 2: Calorie Deficit Alert ===
  if (settings.deficitAlert) {
    const days = [];
    for (let i = 1; i <= 7; i++) {
      const d = new Date(selectedDate);
      d.setDate(d.getDate() - i);
      const key = getDateKey(d);
      const log = allLogs[key] || [];
      if (log.length > 0) {
        days.push(log.reduce((s, f) => s + (f.calories || 0), 0));
      }
    }

    if (days.length >= 3) {
      const avg = Math.round(days.reduce((s, c) => s + c, 0) / days.length);
      if (avg < 1800) {
        cards.push({
          id: 'deficit-alert',
          icon: TrendingDown,
          colorClass: 'insight-red',
          title: `Undereating — ${avg} cal/day avg`,
          detail: `Your ${days.length}-day average is below 1800 cal. This can slow metabolism and recovery. Aim for ${dailyTargets.calories} cal.`,
        });
      } else if (avg > 2600) {
        cards.push({
          id: 'deficit-alert',
          icon: TrendingUp,
          colorClass: 'insight-orange',
          title: `Overeating — ${avg} cal/day avg`,
          detail: `Your ${days.length}-day average exceeds 2600 cal. Consider cutting extras to stay near ${dailyTargets.calories} cal.`,
        });
      }
    }
  }

  // === Feature 3: Cheat Day Tracker ===
  if (settings.cheatTracker) {
    const today = selectedDate.getDay();
    const mondayOffset = today === 0 ? -6 : 1 - today;
    const monday = new Date(selectedDate);
    monday.setDate(monday.getDate() + mondayOffset);

    let cheatDays = 0;
    let totalDays = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(d.getDate() + i);
      if (d > new Date()) break;
      totalDays++;
      const key = getDateKey(d);
      const log = allLogs[key] || [];
      const hasJunk = log.some(f => f.category === 'junk');
      if (hasJunk) cheatDays++;
    }

    if (totalDays > 0) {
      cards.push({
        id: 'cheat-tracker',
        icon: Cookie,
        colorClass: cheatDays >= 4 ? 'insight-red' : cheatDays >= 2 ? 'insight-orange' : 'insight-accent',
        title: `Cheat days: ${cheatDays}/${totalDays} this week`,
        detail: cheatDays === 0
          ? 'Clean week so far — keep it up!'
          : cheatDays >= 4
            ? 'That\'s quite a few extra-food days. Try to stay on plan more.'
            : 'Some extras here and there — that\'s fine in moderation.',
      });
    }
  }

  // === Feature 4: Protein Gap Reminder ===
  if (settings.proteinReminder) {
    const now = new Date();
    const isToday = selectedDate.toDateString() === now.toDateString();
    const hour = now.getHours();

    if (isToday && hour >= 17 && todayProtein < 80 && foodLog.length > 0) {
      const gap = dailyTargets.protein - todayProtein;
      const picks = [];
      let remaining = gap;
      for (const food of HIGH_PROTEIN_FOODS) {
        if (remaining <= 5 || picks.length >= 3) break;
        picks.push(food);
        remaining -= food.protein;
      }
      cards.push({
        id: 'protein-reminder',
        icon: Zap,
        colorClass: 'insight-blue',
        title: `Only ${todayProtein}g protein so far`,
        detail: `You still need ~${gap}g. For dinner/snack, try:`,
        suggestions: picks.map(f => `${f.name} (${f.protein}g P, ${f.calories} cal)`),
      });
    }
  }

  if (cards.length === 0) return null;

  return (
    <div className="smart-insights">
      {cards.map(card => {
        const Icon = card.icon;
        const isExpanded = expanded[card.id];
        const hasSuggestions = card.suggestions && card.suggestions.length > 0;
        return (
          <div key={card.id} className={`insight-card ${card.colorClass}`} onClick={() => setExpanded(p => ({ ...p, [card.id]: !p[card.id] }))}>
            <div className="insight-header">
              <div className="insight-icon"><Icon size={16} /></div>
              <div className="insight-text">
                <span className="insight-title">{card.title}</span>
                <span className="insight-detail">{card.detail}</span>
              </div>
              {hasSuggestions && (
                <span className="insight-chevron">{isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}</span>
              )}
            </div>
            {hasSuggestions && isExpanded && (
              <div className="insight-suggestions">
                {card.suggestions.map((s, i) => (
                  <span key={i} className="insight-sug-item">{s}</span>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default SmartInsights;
