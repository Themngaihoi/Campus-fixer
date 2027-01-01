const CATEGORIES = ["Electrical", "Water", "Internet", "Furniture", "Cleanliness", "Other"];
const PRIORITIES = ["Low", "Medium", "High"];

export async function analyse({ title, description }) {
  const fallback = { category: "Other", priority: "Medium", summary: title };
  try {
    const prompt = `Classify this hostel complaint. Reply only with JSON: {"category": one of ${CATEGORIES.join(", ")}, "priority": one of ${PRIORITIES.join(", ")} (High means a safety risk or no water/power), "summary": "one short sentence"}.
Title: ${title}
Description: ${description}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
        signal: AbortSignal.timeout(15000),
      }
    );
    if (!res.ok) throw new Error(`Gemini error ${res.status}`);
    const data = await res.json();
    const out = JSON.parse(data.candidates[0].content.parts[0].text);
    return {
      category: CATEGORIES.includes(out.category) ? out.category : fallback.category,
      priority: PRIORITIES.includes(out.priority) ? out.priority : fallback.priority,
      summary: out.summary || title,
    };
  } catch (err) {
    console.error("AI failed:", err.message);
    return fallback;
  }
}
