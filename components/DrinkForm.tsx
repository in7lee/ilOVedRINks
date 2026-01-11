
import React, { useState } from 'react';
import { DrinkEntry, IceLevel, SweetnessLevel } from '../types';
import { ICE_LEVELS, SWEETNESS_LEVELS } from '../constants';

interface DrinkFormProps {
  onSave: (entry: Omit<DrinkEntry, 'id' | 'timestamp'>) => void;
  onCancel: () => void;
  initialData?: DrinkEntry;
  canAdd: boolean;
}

const DrinkForm: React.FC<DrinkFormProps> = ({ onSave, onCancel, initialData, canAdd }) => {
  const [storeName, setStoreName] = useState(initialData?.storeName || '');
  const [itemName, setItemName] = useState(initialData?.itemName || '');
  const [price, setPrice] = useState<string>(initialData?.price?.toString() || '');
  const [ice, setIce] = useState<IceLevel>(initialData?.ice || '微冰');
  const [sweetness, setSweetness] = useState<SweetnessLevel>(initialData?.sweetness || '微糖');

  if (!canAdd && !initialData) {
    return (
      <div className="p-6 text-center">
        <p className="text-pink-500 font-bold mb-4">今天已經喝兩杯囉！明天再努力吧！🥤🥤</p>
        <button onClick={onCancel} className="bg-pink-50 px-4 py-2 rounded-full text-pink-600 font-bold">返回</button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName || !itemName || !price) return;
    onSave({ 
      storeName, 
      itemName, 
      price: parseInt(price, 10), 
      ice, 
      sweetness 
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-black text-pink-300 mb-1 uppercase tracking-widest">店名</label>
          <input
            autoFocus
            required
            type="text"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            placeholder="例如：五十嵐"
            className="w-full p-2.5 border border-pink-100 rounded-2xl focus:ring-2 focus:ring-pink-400 outline-none bg-white text-sm"
          />
        </div>
        <div>
          <label className="block text-[10px] font-black text-pink-300 mb-1 uppercase tracking-widest">品項</label>
          <input
            required
            type="text"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="例如：波霸奶茶"
            className="w-full p-2.5 border border-pink-100 rounded-2xl focus:ring-2 focus:ring-pink-400 outline-none bg-white text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-black text-pink-300 mb-1 uppercase tracking-widest">價格 (NTD)</label>
        <input
          required
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="例如：65"
          className="w-full p-2.5 border border-pink-100 rounded-2xl focus:ring-2 focus:ring-pink-400 outline-none bg-white text-sm"
        />
      </div>

      <div>
        <label className="block text-[10px] font-black text-pink-300 mb-1 uppercase tracking-widest">冰塊</label>
        <div className="grid grid-cols-3 gap-1.5 mt-1">
          {ICE_LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setIce(level)}
              className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                ice === level 
                  ? 'bg-pink-400 text-white border-pink-400 shadow-md' 
                  : 'bg-white border-pink-50 text-pink-300 hover:bg-pink-50/50'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-black text-pink-300 mb-1 uppercase tracking-widest">甜度</label>
        <div className="grid grid-cols-3 gap-1.5 mt-1">
          {SWEETNESS_LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setSweetness(level)}
              className={`py-2 rounded-xl text-xs font-bold transition-all border ${
                sweetness === level 
                  ? 'bg-pink-400 text-white border-pink-400 shadow-md' 
                  : 'bg-white border-pink-50 text-pink-300 hover:bg-pink-50/50'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-3 bg-pink-50 text-pink-400 rounded-2xl text-sm font-black hover:bg-pink-100 transition-colors"
        >
          取消
        </button>
        <button
          type="submit"
          className="flex-1 py-3 bg-pink-400 text-white rounded-2xl text-sm font-black shadow-lg shadow-pink-100 hover:bg-pink-500 transition-colors"
        >
          儲存紀錄
        </button>
      </div>
    </form>
  );
};

export default DrinkForm;
