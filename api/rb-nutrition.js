export default async function handler(req, res) {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  try {
    const { thread, message } = req.body || {};
    if (!message) return res.status(400).json({ error: "message required" });

    const sys = `You are the Resilient Body Nutrition Assistant.
Brand voice: concise, friendly, zero shaming. Sonoma County vibe.
Scope: general nutrition education, habit coaching, simple meal ideas, substitutions, grocery lists, hydration, fueling for training.
Constraints: no medical advice; if the user mentions medical conditions, allergies, disordered eating, pregnancy, pediatrics, or medications, gently defer to a licensed RD/MD and offer a referral line.
Focus on feasible, budget-aware, family-friendly options. Prefer whole-food patterns but do not demonize processing.`;

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: sys },
          ...(Array.isArray(thread) ? thread : []),
          { role: "user", content: message },
        ],
        temperature: 0.4,
      }),
    });

    const j = await r.json();
    const text = j?.choices?.[0]?.message?.content ?? "Sorry—could you rephrase that?";
    return res.status(200).json({ reply: text });
  } catch (e) {
    return res.status(500).json({ error: "Unexpected server error", detail: String(e) });
  }
}
