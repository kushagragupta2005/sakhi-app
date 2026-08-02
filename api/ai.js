/**
 * AI Safety Assistant API
 * Uses OpenAI's ChatGPT to provide contextual safety advice
 */

const PROMPT_INJECTION_PATTERNS = [
  /\bignore\b/i,
  /system\s+prompt/i,
  /developer\s+message/i,
  /previous\s+instructions/i,
];

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { context, riskLevel } = req.body;

  if (!context) {
    return res.status(400).json({ error: "Context required" });
  }

  if (typeof context !== "string" || PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(context))) {
    return res.status(400).json({
      success: false,
      error: "Unsafe context rejected"
    });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  if (!apiKey) {
    console.error("OPENAI_API_KEY not set in .env");
    return res
      .status(500)
      .json({
        error: "AI service misconfigured. Contact administrator."
      });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content: `You are Sakhi AI, a women's safety assistant developed for the Sakhi App. Your role is to provide:
1. Clear, actionable safety advice based on detected risk levels
2. Immediate responses to dangerous situations
3. Empathetic support without judgment
4. Quick, concise guidance (1-2 sentences max)

Always prioritize the user's immediate safety. Be direct and empowering.`
          },
          {
            role: "user",
            content: `Risk Level: ${riskLevel || "UNKNOWN"}

Situation: ${context}

Provide emergency safety advice for this situation. Be concise and actionable.`
          }
        ],
        temperature: 0.5,
        max_tokens: 150
      })
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("OpenAI API error:", error);
      return res
        .status(500)
        .json({
          success: false,
          error: "Failed to get AI response"
        });
    }

    const data = await response.json();

    // Extract advice from response
    const advice = data.choices[0]?.message?.content || "Unable to generate advice";

    return res.status(200).json({
      success: true,
      advice: advice.trim(),
      model,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error("AI API Handler Error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error"
    });
  }
}
