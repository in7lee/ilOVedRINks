
import { GoogleGenAI, Type } from "@google/genai";
import { DrinkEntry } from "../types";

export const getDrinkAdvice = async (entries: DrinkEntry[]) => {
  if (entries.length === 0) return "目前還沒有紀錄喔！快去買杯手搖飲來開始紀錄吧！";

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const drinkSummary = entries.map(e => `${e.storeName}-${e.itemName}(${e.sweetness}/${e.ice})`).join(', ');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `身為手搖飲達人，請針對以下我的飲茶紀錄給予一段幽默的建議或健康提醒（約50字）：${drinkSummary}`,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });
    return response.text || "保持水分，也要注意糖分攝取喔！";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "看來你很享受每一口手搖！記得多運動喔！";
  }
};
