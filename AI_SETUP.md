# 🤖 Sakhi AI Integration Guide

This document explains the complete AI integration in the Sakhi Guardian app.

## ✨ What's New

Your project now includes:
1. **TensorFlow.js Local Risk Prediction** - Instant, device-side risk assessment
2. **OpenAI ChatGPT Integration** - Contextual safety advice when needed
3. **Real-time AI Monitoring** - Continuous background safety analysis

---

## 🧠 System Architecture

### 1. Local AI Model (TensorFlow.js)
**File:** `src/ai/model.js`

**Purpose:** Predicts safety risk (0-100%) based on 4 factors:
- `offRoute` - User deviated from expected path
- `night` - Hour is between 9 PM - 5 AM
- `speedDrop` - Movement speed dropped suddenly
- `secluded` - Location is in low-population area

**Key Functions:**
```javascript
createModel()        // Create & compile neural network
trainModel()         // Train on synthetic rule-labelled data
predictRisk(input)   // Get risk probability (0-1)
getRiskLevel(prob)   // Get human-readable risk status
```

**Cost:** ✅ FREE - Runs 100% on device

---

### 2. OpenAI ChatGPT Integration
**File:** `api/ai.js` & `server.js`

**Purpose:** Provides intelligent safety advice when risk detected

**Cost:** ~$0.002-0.01 per request (5-20 requests/month = $1-2/month for small testing)

---

### 3. App Integration
**File:** `src/App.jsx`

**What happens automatically:**
```
User Position + Time + Speed + Location
        ↓
  TensorFlow Model
        ↓
   Risk Score (0-1)
        ↓
  If Risk > 0.7 → Request ChatGPT for advice
        ↓
  Display Safety Alert + Recommendations
```

---

## 🚀 Setup Instructions

### Step 1: Install Dependencies ✅ (Already Done)
```bash
npm install @tensorflow/tfjs
```

### Step 2: Get OpenAI API Key
1. Go to https://platform.openai.com/api-keys
2. Create a new API key
3. Copy the key (starts with `sk-proj-`)

### Step 3: Add API Key to .env
Edit `/Users/kushagragupta/sakhi-app/.env` and replace:
```
OPENAI_API_KEY=your_openai_api_key_here
```

With your actual key:
```
OPENAI_API_KEY=paste_your_real_key_here
```

### Step 4: Run the App
```bash
# Terminal 1 - Start backend API
npm run server

# Terminal 2 - Start frontend
npm run dev
```

---

## 📊 How Risk Prediction Works

### Training Data

The model has no real-world training data. It is trained in the browser on random 0/1 inputs labelled by a hand-written formula (`syntheticRiskRule` in `src/ai/model.js`), so it learns to copy that formula. For example, `[0, 0, 0, 0]` gives about 8% and `[1, 1, 1, 1]` about 100%. See the README for details.

### Risk Levels:
```
0-30%   → ✅ LOW RISK - Normal operations
30-60%  → ⚠️ MEDIUM RISK - Stay alert, monitor situation
60-85%  → 🚨 HIGH RISK - Get AI advice, alert contacts
85-100% → 🚨 CRITICAL - Activate SOS immediately
```

---

## 💬 Example: AI Safety Advice

**Scenario:** High risk detected at 11 PM in secluded area

**User Input (to ChatGPT):**
```
Risk Level: HIGH (78%)
Situation: User detected in secluded area at night with slow movement
```

**AI Response (Example):**
```
"Stay calm. Move toward a well-lit, populated area immediately. 
Call a trusted contact or security. Keep your phone charged."
```

---

## 🔧 Usage in Components

### Get AI Advice When Risk is High:
```javascript
import { getAISafetyAdvice } from "./utils/ai-safety";

const riskProb = predictRisk([0, 1, 0, 1]); // about 61% (night + secluded)

if (riskProb > 0.7) {
  const advice = await getAISafetyAdvice(
    "Detected in secluded area at night",
    "HIGH"
  );
  console.log(advice); // Shows ChatGPT response
}
```

### Check Safety Action Recommendations:
```javascript
import { assessSafetyAction } from "./utils/ai-safety";

const assessment = assessSafetyAction(0.82); // HIGH RISK

// Response:
// {
//   action: "HIGH",
//   recommend: "Get AI advice and alert contacts",
//   priority: "⚠️ HIGH"
// }
```

---

## 🔍 Monitoring & Logging

The AI system logs important events:

```
✅ AI Model Created
✅ Model Trained Successfully
⚠️ High Risk Detected: 78%
🚨 Critical Risk: Get SOS ready
```

Check browser console (F12 → Console tab) for real-time AI logs.

---

## 💰 Cost Breakdown

| Component | Cost | Notes |
|-----------|------|-------|
| **TensorFlow.js** | FREE | Runs on device |
| **Google Maps** | FREE (with API key) | Geolocation |
| **OpenAI API** | $0.002-0.01/request | ~$1-2/month for 100-200 requests |
| **Twilio SMS** | $0.0075/SMS | Only on SOS activation |

**For light testing:** ~$2-5/month

---

## 🛡️ Privacy & Security

✅ **What stays on device:**
- TensorFlow risk model
- Location data (geolocation)
- Personal safety metrics

✅ **What goes to servers:**
- High-risk safety requests (to OpenAI)
- SOS alerts (to Twilio)
- Never full location history

---

## 📝 API Endpoints

### /api/ai (POST)
Get AI safety advice
```json
{
  "context": "User in secluded area at night",
  "riskLevel": "HIGH"
}
```

Response:
```json
{
  "success": true,
  "advice": "Move to a safe area immediately...",
  "timestamp": "2024-05-04T10:30:00Z"
}
```

### /api/sos (POST)
Send emergency alert
```json
{
  "lat": 12.843720,
  "lng": 80.151804
}
```

---

## 🐛 Troubleshooting

**Issue:** "OPENAI_API_KEY not set"
- **Solution:** Check `.env` file has the API key set correctly

**Issue:** AI predictions always return 0
- **Solution:** Make sure `await trainModel()` completes before predictions

**Issue:** API calls failing
- **Solution:** Check console (F12) for error messages, verify API key is valid

---

## 🚀 Next Steps

1. ✅ Get OpenAI API key from platform.openai.com
2. ✅ Add key to `.env` file
3. ✅ Run `npm run server` (backend)
4. ✅ Run `npm run dev` (frontend)
5. ✅ Test by going to Map screen and triggering high-risk conditions
6. ✅ Check console logs to see AI predictions

---

## 📞 Support

For issues:
- Check browser console (F12 → Console)
- Review API keys in `.env`
- Verify OpenAI API has credits
- Check server logs in Terminal 1

**Happy Safe Travels! 🛡️✨**
