
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid, PieChart, Pie } from 'recharts';
import { DrinkEntry, DailyLog } from '../types';
import { MONTH_NAMES, ICE_LEVELS, SWEETNESS_LEVELS } from '../constants';

interface StatsViewProps {
  entries: DrinkEntry[];
  logs: DailyLog;
}

const PIE_COLORS = ['#f472b6', '#fb7185', '#fda4af', '#fecdd3', '#fff1f2', '#fbcfdf'];

const StatsView: React.FC<StatsViewProps> = ({ entries, logs }) => {
  // 2026 年度每月花費統計
  const monthlySpending = useMemo(() => {
    const data = MONTH_NAMES.map((name, index) => ({
      name,
      amount: 0,
    }));

    Object.keys(logs).forEach(dateKey => {
      const [year, month] = dateKey.split('-').map(Number);
      if (year === 2026) {
        const dayTotal = logs[dateKey].reduce((sum, e) => sum + (e.price || 0), 0);
        data[month].amount += dayTotal;
      }
    });

    return data;
  }, [logs]);

  // 冰塊分佈統計
  const iceDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    ICE_LEVELS.forEach(l => counts[l] = 0);
    entries.forEach(e => counts[e.ice]++);
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .filter(d => d.value > 0);
  }, [entries]);

  // 甜度分佈統計
  const sweetnessDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    SWEETNESS_LEVELS.forEach(l => counts[l] = 0);
    entries.forEach(e => counts[e.sweetness]++);
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .filter(d => d.value > 0);
  }, [entries]);

  // 排行榜：最常喝的店
  const storeRanking = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach(e => counts[e.storeName] = (counts[e.storeName] || 0) + 1);
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [entries]);

  // 排行榜：最常喝的品項
  const itemRanking = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach(e => counts[e.itemName] = (counts[e.itemName] || 0) + 1);
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [entries]);

  const totalSpent = entries.reduce((sum, e) => sum + (e.price || 0), 0);
  const avgPrice = entries.length > 0 ? Math.round(totalSpent / entries.length) : 0;

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-pink-300 bg-white rounded-[3rem] shadow-sm border border-pink-50">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-4 opacity-40"><path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M2 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="M12 20v2"/><path d="m17.66 17.66 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/></svg>
        <p className="font-bold">2026 還沒有飲料紀錄喔，快去買一杯！</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* 財務摘要卡片 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-pink-400 to-rose-400 p-6 rounded-[2.5rem] shadow-xl text-white">
          <p className="text-xs font-bold opacity-80 mb-1 uppercase tracking-widest">Yearly Spending</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black">${totalSpent.toLocaleString()}</span>
            <span className="text-[10px] font-bold">TWD</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-pink-50">
          <p className="text-xs font-bold text-pink-300 mb-1 uppercase tracking-widest">Average Price</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-pink-500">${avgPrice}</span>
            <span className="text-[10px] text-pink-300 font-bold">TWD</span>
          </div>
        </div>
      </div>

      {/* 年度花費趨勢圖 */}
      <div className="bg-white p-6 rounded-[3rem] shadow-sm border border-pink-50">
        <h3 className="text-lg font-black text-pink-600 mb-6 flex items-center gap-2">
          <span className="bg-pink-100 p-1.5 rounded-xl text-pink-500">📈</span>
          2026 年度花費分析
        </h3>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlySpending} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fff1f2" />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#f472b6', fontWeight: 'bold' }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fill: '#f472b6' }}
              />
              <Tooltip 
                cursor={{ fill: '#fff1f2' }}
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', fontSize: '12px' }}
              />
              <Bar dataKey="amount" fill="#f472b6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 冰塊與甜度分析 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-pink-50">
          <h3 className="text-sm font-black text-pink-600 mb-4 text-center">❄️ 冰塊偏好</h3>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={iceDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name }) => name}
                >
                  {iceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-pink-50">
          <h3 className="text-sm font-black text-pink-600 mb-4 text-center">🍬 甜度分佈</h3>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sweetnessDistribution}>
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#f472b6' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#fb7185" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 店家排行榜 */}
        <div className="bg-white p-6 rounded-[3rem] shadow-sm border border-pink-50">
          <h3 className="text-md font-black text-pink-600 mb-4">🏪 常用店家 Top 5</h3>
          <div className="space-y-4">
            {storeRanking.map((store, idx) => (
              <div key={store.name} className="flex items-center gap-3">
                <span className={`w-6 h-6 flex items-center justify-center rounded-full text-[10px] font-black ${idx === 0 ? 'bg-pink-500 text-white' : 'bg-pink-50 text-pink-300'}`}>
                  {idx + 1}
                </span>
                <div className="flex-1">
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-gray-700">{store.name}</span>
                    <span className="text-pink-400">{store.count}次</span>
                  </div>
                  <div className="w-full bg-pink-50 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-pink-400 h-full rounded-full" style={{ width: `${(store.count / storeRanking[0].count) * 100}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 品項排行榜 */}
        <div className="bg-white p-6 rounded-[3rem] shadow-sm border border-pink-50">
          <h3 className="text-md font-black text-pink-600 mb-4">🥤 心頭好 Top 5</h3>
          <div className="space-y-3">
            {itemRanking.map((item, idx) => (
              <div key={item.name} className="flex justify-between items-center bg-pink-50/30 p-2.5 rounded-2xl">
                <div className="flex items-center gap-2">
                   <span className="text-pink-200 font-black italic">#0{idx+1}</span>
                   <span className="text-xs font-bold text-gray-700">{item.name}</span>
                </div>
                <span className="text-[10px] font-black bg-white px-2 py-1 rounded-full text-pink-500 shadow-sm">
                  {item.count} 杯
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsView;
