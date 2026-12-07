# 🛡️ Sakhi Guardian - Women's Safety App with AI

A comprehensive women's safety application featuring real-time risk assessment, intelligent AI safety advice, and emergency response capabilities.

> **Status: hackathon prototype.** The risk model is trained in the browser on synthetic data, and several screens are UI mock-ups. It is not a tested safety product. Do not rely on it in an emergency.

## ✨ Features

### Working
- **On-device risk score (TensorFlow.js):** a small dense network (10 → 8 → 1) outputs a 0–100% risk score from 4 binary signals: off-route, night, speed drop, secluded area
- **Live GPS tracking** in the browser through the Geolocation API
- **SOS by SMS:** the backend (`api/sos.js`) sends an alert with location to saved contacts through Twilio, once Twilio credentials are configured
- **AI safety advice:** the backend (`api/ai.js`) asks the OpenAI API (`gpt-4o-mini` by default) for short contextual advice; it needs an API key

### UI only (not implemented yet)
- Safe-route suggestions, silent audio recording, the weekly safety score and learned routines appear in the interface with placeholder data. No routing, recording or pattern-learning logic is behind them yet.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn
- OpenAI API key (for ChatGPT features)

### Installation

1. **Clone & Install**
```bash
cd sakhi-app
npm install
```

2. **Get API Keys**
   - Google Maps API: [console.cloud.google.com](https://console.cloud.google.com)
   - OpenAI API: [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
   - Twilio SMS: [twilio.com](https://twilio.com)

3. **Configure Environment**
Edit `.env` file:
```env
VITE_GOOGLE_MAPS_API_KEY=your_key_here
OPENAI_API_KEY=your_openai_api_key_here
TWILIO_SID=your_sid
TWILIO_TOKEN=your_token
TWILIO_NUMBER=your_phone
```

4. **Run Development Server**
```bash
# Terminal 1 - Backend API
npm run server

# Terminal 2 - Frontend
npm run dev
```

Visit `http://localhost:5173`

---

## 📚 AI System Guide

### How AI Risk Prediction Works

The TensorFlow.js model analyzes 4 factors:

```
Input: [offRoute, night, speedDrop, secluded]
         ↓
    Neural Network
         ↓
Output: Risk Score (0-1)
```

**Risk Levels:**
- 🟢 **0-30%**: Safe (GREEN)
- 🟡 **30-60%**: Medium Risk (YELLOW)
- 🔴 **60-85%**: High Risk (ORANGE)
- 🚨 **85-100%**: Critical (RED)

### Training Data

There is no real-world training data. On startup, `generateDemoData()` in `src/ai/model.js` samples random 0/1 feature vectors, and a hand-written formula (`syntheticRiskRule`, with small random noise) labels them. The network therefore learns to approximate that formula; any accuracy it reports is agreement with the formula, not real-world predictive accuracy. Roughly:

```javascript
[0, 0, 0, 0] → ~8%   // nothing unusual
[1, 1, 1, 1] → ~100% // off-route + night + speed drop + secluded
```

Replacing this with real, labelled incident data is the main open problem.

### Getting Safety Advice

When risk is detected:

```javascript
import { getAISafetyAdvice } from "./utils/ai-safety";

const advice = await getAISafetyAdvice(
  "Detected in secluded area at night",
  "HIGH"
);
// Returns: "Move to a well-lit area immediately..."
```

---

## 🧪 Testing AI Features

Run tests in browser console:

```javascript
// Load test suite
import { runAllTests } from "./ai/tests.js";

// Run all tests
runAllTests();

// Or test individually:
testAIModel()
testRiskPredictions()
testAISafetyAdvice()
```

---

## 💾 File Structure

```
sakhi-app/
├── src/
│   ├── ai/
│   │   ├── model.js          # TensorFlow model & training
│   │   └── tests.js          # AI test suite
│   ├── utils/
│   │   └── ai-safety.js      # AI safety utilities
│   ├── App.jsx               # Main app with AI integration
│   └── main.jsx
├── api/
│   ├── sos.js                # Emergency alert handler
│   └── ai.js                 # OpenAI integration
├── server.js                 # Express backend
├── .env                      # Environment variables
├── AI_SETUP.md              # Detailed AI setup guide
└── package.json
```

---

## 🔧 Configuration

### Model Parameters (src/ai/model.js)
```javascript
// Adjust training intensity
epochs: 200           // More = closer fit to the synthetic rule, slower training
batchSize: 4          // Batch size for training
learningRate: 0.01    // Adam optimizer learning rate
```

### Risk Thresholds (src/App.jsx)
```javascript
if (riskProb > 0.7) {
  // Get AI advice
}
if (riskProb > 0.85) {
  // Suggest SOS activation
}
```

---

## 💰 Costs

| Service | Cost | Monthly* |
|---------|------|----------|
| **TensorFlow.js** | FREE | - |
| **Google Maps** | FREE (with API) | - |
| **OpenAI API** | $0.002-0.01/request | $1-5 |
| **Twilio SMS** | $0.0075/SMS | $0.75-5 |
| **Total** | - | **$2-10** |

*Based on 100-200 API calls/month

---

## 🔐 Privacy & Security

✅ **On-Device Processing:**
- TensorFlow model runs locally
- Location data cached locally
- No cloud backup of personal metrics

✅ **Encrypted Transmission:**
- All API calls use HTTPS
- API keys in `.env` (not committed)
- SOS alerts encrypted

---

## 📞 Support

### Troubleshooting

**"OPENAI_API_KEY not found"**
- Verify `.env` file has the key
- Restart dev server after updating

**"AI model not initialized"**
- Check console for training errors
- Ensure `await trainModel()` completes

**"API calls failing"**
- Check API key validity
- Verify account has credits
- Check network connection

### Debug Logs

Open browser console (F12) to see:
```
✅ AI Model Created
✅ Model Trained Successfully
⚠️ High Risk Detected: 78%
```

---

## 🎯 Next Steps

1. [ ] Set up `.env` with all API keys
2. [ ] Run `npm run server` & `npm run dev`
3. [ ] Test AI predictions in console
4. [ ] Customize risk thresholds
5. [ ] Train model with real data
6. [ ] Deploy to production

---

## 📖 Documentation

- [AI Setup Guide](./AI_SETUP.md) - Detailed AI configuration
- [Model Documentation](./src/ai/model.js) - TensorFlow model details
- [API Reference](./api/ai.js) - OpenAI integration

---

## 🛠️ Built With

- **React 19** - UI Framework
- **TensorFlow.js** - ML Model
- **Framer Motion** - Animations
- **Google Maps API** - Location services
- **OpenAI GPT-4** - Safety advice
- **Twilio** - SMS alerts
- **Express** - Backend server

---

## 📄 License

MIT License - See LICENSE file

---

## 🙏 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create feature branch
3. Submit pull request

---

**Stay Safe, Stay Smart! 🛡️✨**
