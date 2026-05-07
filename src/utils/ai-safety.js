/**
 * AI Safety Assistant Utilities
 * Integrates with OpenAI API for contextual safety advice
 */

/**
 * Get AI safety advice for a given situation
 * @param {string} situation - Description of the current situation
 * @param {string} riskLevel - Risk level (LOW, MEDIUM, HIGH, CRITICAL)
 * @returns {Promise<string>} AI-generated safety advice
 */
export const getAISafetyAdvice = async (situation, riskLevel = "UNKNOWN") => {
  try {
    const response = await fetch("/api/ai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        context: situation,
        riskLevel: riskLevel
      })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data.advice || "Stay calm and move to a public place.";
  } catch (error) {
    console.error("AI Safety Advice Error:", error);
    // Fallback advice if API fails
    const fallback = {
      "CRITICAL": "🚨 CRITICAL RISK: Immediately go to a public place. Alert contacts. Safety first.",
      "HIGH": "⚠️ HIGH RISK: Move to a safer area. Share your location with trusted contacts.",
      "MEDIUM": "⚠️ MEDIUM RISK: Stay alert. Keep phone charged and contacts notified.",
      "LOW": "✅ LOW RISK: You're safe. Continue your routine with normal precautions."
    };
    return fallback[riskLevel] || fallback["MEDIUM"];
  }
};

/**
 * Check if user needs immediate safety intervention
 * @param {number} riskProbability - Risk probability (0-1)
 * @returns {object} Object with action recommendations
 */
export const assessSafetyAction = (riskProbability) => {
  if (riskProbability > 0.85) {
    return {
      action: "CRITICAL",
      recommend: "Activate SOS immediately",
      priority: "🚨 URGENT"
    };
  } else if (riskProbability > 0.7) {
    return {
      action: "HIGH",
      recommend: "Get AI advice and alert contacts",
      priority: "⚠️ HIGH"
    };
  } else if (riskProbability > 0.4) {
    return {
      action: "MEDIUM",
      recommend: "Stay alert and monitor situation",
      priority: "⚡ MEDIUM"
    };
  } else {
    return {
      action: "LOW",
      recommend: "Continue routine with normal precautions",
      priority: "✅ LOW"
    };
  }
};

/**
 * Generate situation context for AI analysis
 * @param {object} metrics - Current safety metrics
 * @returns {string} Contextual description for AI
 */
export const generateSituationContext = (metrics) => {
  const { wrongMoves, hour, speed, isSecluded, location } = metrics;

  let context = "Safety situation: ";

  // Time-based context
  if (hour >= 21 || hour <= 5) {
    context += "Late night/early morning. ";
  } else if (hour >= 18 && hour < 21) {
    context += "Evening hours. ";
  }

  // Location-based context
  if (isSecluded) {
    context += "User is in a secluded area. ";
  }

  // Movement-based context
  if (wrongMoves >= 3) {
    context += `User has made ${wrongMoves} unexpected route deviations. `;
  }

  if (speed < 0.5 && speed > 0) {
    context += "User's movement is slow or stopped. ";
  }

  // Add location details if available
  if (location) {
    context += `Location: near ${location}. `;
  }

  context += "Provide immediate safety advice.";
  return context;
};
