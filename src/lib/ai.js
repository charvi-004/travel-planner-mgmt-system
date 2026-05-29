/**
 * Lightweight AI helpers — uses OpenAI-compatible API when OPENAI_API_KEY is set.
 * Falls back to rule-based suggestions for demos without an API key.
 */

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

async function chatCompletion(system, userPrompt) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const res = await fetch(OPENAI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: system },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 800,
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || null;
}

export async function suggestItinerary({ destination, days, budget }) {
  const ai = await chatCompletion(
    "You are a travel planner. Return a concise day-by-day itinerary as JSON array with fields: day, title, activities (array of strings). No markdown.",
    `Create a ${days}-day itinerary for ${destination}. Total budget around ₹${budget} INR (Indian Rupees).`
  );

  if (ai) {
    try {
      const parsed = JSON.parse(ai.replace(/```json|```/g, "").trim());
      return { source: "ai", suggestions: parsed };
    } catch {
      return { source: "ai", suggestions: ai };
    }
  }

  const suggestions = Array.from({ length: Math.min(days, 7) }, (_, i) => ({
    day: i + 1,
    title: `Day ${i + 1} in ${destination}`,
    activities: [
      "Morning: local breakfast & neighborhood walk",
      "Afternoon: main attraction visit",
      "Evening: regional cuisine experience",
    ],
  }));

  return { source: "fallback", suggestions };
}

export async function recommendDestinations({ interests, season }) {
  const ai = await chatCompletion(
    "Suggest 5 travel destinations as JSON array: name, country, reason, estimatedDailyBudget (number in INR). No markdown.",
    `Interests: ${interests}. Season: ${season}.`
  );

  if (ai) {
    try {
      return { source: "ai", destinations: JSON.parse(ai.replace(/```json|```/g, "").trim()) };
    } catch {
      return { source: "ai", destinations: ai };
    }
  }

  const pool = [
    { name: "Kyoto", country: "Japan", reason: "Culture & temples", estimatedDailyBudget: 10000 },
    { name: "Lisbon", country: "Portugal", reason: "Coastal charm & food", estimatedDailyBudget: 7500 },
    { name: "Manali", country: "India", reason: "Mountains & trekking", estimatedDailyBudget: 4500 },
    { name: "Marrakech", country: "Morocco", reason: "Markets & architecture", estimatedDailyBudget: 6000 },
    { name: "Goa", country: "India", reason: "Beaches & nightlife", estimatedDailyBudget: 5500 },
  ];

  return { source: "fallback", destinations: pool };
}

export async function estimateBudget({ destination, days, travelers, style }) {
  const ai = await chatCompletion(
    "Return JSON only: { dailyEstimate, totalEstimate, breakdown: { accommodation, food, transport, activities } }. All amounts in INR.",
    `Estimate ${style || "mid-range"} budget in Indian Rupees (INR) for ${travelers} traveler(s), ${days} days in ${destination}.`
  );

  if (ai) {
    try {
      return { source: "ai", ...JSON.parse(ai.replace(/```json|```/g, "").trim()) };
    } catch {
      return { source: "ai", raw: ai };
    }
  }

  const daily = style === "luxury" ? 25000 : style === "budget" ? 3500 : 10000;
  const total = daily * days * travelers;
  return {
    source: "fallback",
    dailyEstimate: daily,
    totalEstimate: total,
    breakdown: {
      accommodation: Math.round(total * 0.35),
      food: Math.round(total * 0.25),
      transport: Math.round(total * 0.2),
      activities: Math.round(total * 0.2),
    },
  };
}
