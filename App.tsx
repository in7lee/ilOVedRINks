
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { DrinkEntry, DailyLog } from './types';
import { MONTH_NAMES, WEEK_DAYS, THEME_COLORS } from './constants';
import DrinkForm from './components/DrinkForm';
import StatsView from './components/StatsView';
import { getDrinkAdvice } from './services/geminiService';

const App: React.FC = () => {
  const [logs, setLogs] = useState<DailyLog>(() => {
    const saved = localStorage.getItem('drink-logs-2026');
    return saved ? JSON.parse(saved) : {};
  });

  const [currentMonth, setCurrentMonth] = useState(new Date().getFullYear() === 2026 ? new Date().getMonth() : 0);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showStats, setShowStats] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string>('');
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);

  useEffect(() => {
    localStorage.setItem('drink-logs-2026', JSON.stringify(logs));
  }, [logs]);

  const year = 2026;
  
  const generateDays = (month: number) => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let d = 1; d <= daysInMonth; d++) days.push(d);
    return days;
  };

  const handleSaveDrink = (newDrink: Omit<DrinkEntry, 'id' | 'timestamp'>) => {
    if (!selectedDate) return;
    const entry: DrinkEntry = {
      ...newDrink,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    };
    setLogs(prev => ({
      ...prev,
      [selectedDate]: [...(prev[selectedDate] || []), entry].slice(0, 2)
    }));
    setSelectedDate(null);
  };

  const removeDrink = (dateKey: string, id: string) => {
    setLogs(prev => ({
      ...prev,
      [dateKey]: prev[dateKey].filter(d => d.id !== id)
    }));
  };

  const currentMonthEntries = useMemo(() => {
    const entries: DrinkEntry[] = [];
    Object.keys(logs).forEach(key => {
      const [y, m] = key.split('-').map(Number);
      if (y === 2026 && m === currentMonth) {
        entries.push(...logs[key]);
      }
    });
    return entries;
  }, [logs, currentMonth]);

  const allEntries = useMemo(() => Object.values(logs).flat(), [logs]);

  const monthlyTotalSpent = useMemo(() => 
    currentMonthEntries.reduce((sum, e) => sum + (e.price || 0), 0)
  , [currentMonthEntries]);

  const handleExportCSV = () => {
    if (allEntries.length === 0) {
      alert("目前沒有紀錄可以匯出喔！");
      return;
    }

    const headers = ["日期", "店家", "品項", "價格", "冰塊", "甜度"];
    const rows = Object.entries(logs).flatMap(([dateKey, entries]) => 
      entries.map(e => [
        dateKey,
        e.storeName,
        e.itemName,
        e.price,
        e.ice,
        e.sweetness
      ].join(","))
    );

    const csvContent = "\uFEFF" + headers.join(",") + "\n" + rows.join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const timestamp = new Date().toISOString().split('T')[0];
    
    link.setAttribute("href", url);
    link.setAttribute("download", `2026_我超愛喝手搖紀錄匯出_${timestamp}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const fetchAdvice = useCallback(async () => {
    setIsLoadingAdvice(true);
    const advice = await getDrinkAdvice(currentMonthEntries);
    setAiAdvice(advice);
    setIsLoadingAdvice(false);
  }, [currentMonthEntries]);

  const dateToKey = (day: number) => `${year}-${currentMonth}-${day}`;

  return (
    <div className="min-h-screen max-w-2xl mx-auto pb-24 shadow-2xl bg-[#fff5f7] relative">
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md px-6 py-4 border-b border-pink-100 flex items-center justify-between gap-2">
        <h1 className="text-xl md:text-2xl font-black text-pink-600 tracking-tight whitespace-nowrap">
          我超愛喝手搖 <span className="text-pink-300">2026</span>
        </h1>
        <div className="flex gap-2">
          <button 
            onClick={handleExportCSV}
            title="匯出報表"
            className="p-2 bg-white text-pink-400 border border-pink-100 rounded-full hover:bg-pink-50 transition-all shadow-sm flex items-center justify-center"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </button>
          <button 
            onClick={() => setShowStats(!showStats)}
            className={`px-3 md:px-4 py-2 rounded-full font-bold text-sm transition-all flex items-center gap-2 ${showStats ? 'bg-pink-400 text-white shadow-lg' : 'bg-pink-50 text-pink-400'}`}
          >
            {showStats ? (
              <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="15 18 9 12 15 6"/></svg> <span className="hidden md:inline">返回日曆</span></>
            ) : (
              <><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> <span className="hidden md:inline">年度報表</span></>
            )}
          </button>
        </div>
      </header>

      <main className="p-4 md:p-6">
        {!showStats ? (
          <>
            <div className="flex items-center justify-between mb-6 bg-white p-2 rounded-3xl shadow-sm border border-pink-50">
              <button onClick={() => setCurrentMonth(prev => (prev > 0 ? prev - 1 : 11))} className="p-2 hover:bg-pink-50 rounded-2xl transition-colors text-pink-300">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="15 18 9 12 15 6"/></svg>
              </button>
              <h2 className="text-xl font-black text-pink-600">{MONTH_NAMES[currentMonth]}</h2>
              <button onClick={() => setCurrentMonth(prev => (prev < 11 ? prev + 1 : 0))} className="p-2 hover:bg-pink-50 rounded-2xl transition-colors text-pink-300">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            </div>

            <div className="bg-white rounded-[3rem] p-6 shadow-xl border border-pink-50 mb-8">
              <div className="grid grid-cols-7 mb-4">
                {WEEK_DAYS.map(day => (
                  <div key={day} className="text-center text-[10px] font-black text-pink-200 py-1 uppercase">{day}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-3">
                {generateDays(currentMonth).map((day, idx) => {
                  if (day === null) return <div key={`empty-${idx}`} />;
                  const key = dateToKey(day);
                  const dayEntries = logs[key] || [];
                  const isToday = new Date().toDateString() === new Date(year, currentMonth, day).toDateString();
                  return (
                    <button
                      key={day}
                      onClick={() => setSelectedDate(key)}
                      className={`relative aspect-square rounded-[1.25rem] flex flex-col items-center justify-center transition-all ${isToday ? 'bg-pink-400 text-white shadow-lg scale-110 z-10' : 'bg-pink-50/50 hover:bg-pink-100 text-pink-700'}`}
                    >
                      <span className={`text-sm font-black ${isToday ? 'text-white' : 'text-pink-600'}`}>{day}</span>
                      <div className="mt-1 flex gap-0.5">
                        {dayEntries.map((_, i) => (
                          <div key={i} className={`w-1 h-1 rounded-full ${isToday ? 'bg-white' : 'bg-pink-400'}`} />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-pink-500 p-6 rounded-[2.5rem] shadow-xl text-white">
                <p className="text-[10px] font-bold opacity-70 uppercase mb-1 tracking-widest">Month Spending</p>
                <p className="text-2xl font-black">${monthlyTotalSpent.toLocaleString()}</p>
              </div>
              <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-pink-100 flex flex-col justify-center">
                <p className="text-[10px] font-bold text-pink-200 uppercase mb-1 tracking-widest">Month Cups</p>
                <p className="text-2xl font-black text-pink-500">{currentMonthEntries.length} <span className="text-xs font-bold">杯</span></p>
              </div>
            </div>
          </>
        ) : (
          <StatsView entries={allEntries} logs={logs} />
        )}
      </main>

      {selectedDate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-pink-100/40 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-pink-50">
            <div className="p-8 bg-pink-50/30 border-b border-pink-50 flex justify-between items-center">
              <div>
                <h3 className="text-2xl font-black text-pink-600">{selectedDate.replace(/-/g, '/')}</h3>
                <p className="text-xs text-pink-300 font-bold uppercase tracking-widest mt-1">Daily Log ({ (logs[selectedDate] || []).length }/2)</p>
              </div>
              <button onClick={() => setSelectedDate(null)} className="p-2 text-pink-200 hover:text-pink-400 transition-colors">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div className="p-8 overflow-y-auto max-h-[70vh] custom-scrollbar">
               { (logs[selectedDate] || []).map((drink, idx) => (
                  <div key={drink.id} className="bg-pink-50/20 p-5 rounded-[2.5rem] border border-pink-50 mb-4 flex justify-between items-center group">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="bg-pink-400 text-white text-[10px] px-3 py-1 rounded-full font-black">#0{idx+1}</span>
                        <span className="font-black text-pink-700">{drink.itemName}</span>
                      </div>
                      <div className="flex gap-2 mb-1">
                        <span className="text-[10px] bg-pink-100 text-pink-500 px-2 py-0.5 rounded-full font-bold">{drink.ice}</span>
                        <span className="text-[10px] bg-pink-100 text-pink-500 px-2 py-0.5 rounded-full font-bold">{drink.sweetness}</span>
                      </div>
                      <p className="text-xs text-pink-300 font-bold">{drink.storeName} • NT${drink.price}</p>
                    </div>
                    <button onClick={() => removeDrink(selectedDate, drink.id)} className="p-2 text-pink-100 hover:text-pink-500 transition-all opacity-0 group-hover:opacity-100">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                    </button>
                  </div>
               ))}
               <DrinkForm 
                onSave={handleSaveDrink} 
                onCancel={() => setSelectedDate(null)} 
                canAdd={(logs[selectedDate] || []).length < 2}
               />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
