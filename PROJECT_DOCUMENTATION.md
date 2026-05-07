# 🛡️ Sakhi Guardian - Comprehensive Project Documentation

## 📋 Project Overview

**Sakhi Guardian** is a comprehensive women's safety application that combines real-time AI-powered risk assessment with emergency response capabilities. The app provides intelligent safety monitoring, instant AI advice, and multi-channel emergency alerts to protect users in potentially dangerous situations.

### Key Features
- **AI-Powered Risk Assessment**: Local TensorFlow.js model analyzes 4 critical safety factors
- **Real-Time Monitoring**: GPS tracking, speed analysis, and location-based risk evaluation
- **Emergency Response**: One-tap SOS with multi-contact notifications and live location sharing
- **Cross-Platform**: Web application and React Native mobile app
- **Privacy-First**: Core AI runs entirely on-device

---

## 🏗️ System Architecture

The application follows a hybrid architecture with local AI processing and cloud-based emergency services:

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Web App       │    │   Mobile App    │    │   Backend API   │
│   (React)       │    │   (React Native)│    │   (Express.js)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌────────────────────┐
                    │   Local AI Model   │
                    │ (TensorFlow.js)    │
                    └────────────────────┘
                                 │
                    ┌────────────────────┐
                    │   Risk Assessment  │
                    │   (0.0 - 1.0)      │
                    └────────────────────┘
                                 │
                    ┌────────────────────┐
                    │   Emergency        │
                    │   Services         │
                    │   (Twilio/OpenAI)  │
                    └────────────────────┘
```

### Data Flow
1. **Sensor Input**: GPS location, time, speed, population density
2. **AI Processing**: Local neural network evaluates risk factors
3. **Risk Scoring**: 0.0-1.0 scale with color-coded alerts
4. **Conditional Actions**: High-risk triggers AI advice and emergency prep
5. **Emergency Response**: SMS alerts, location sharing, audio recording

---

## 📁 Complete File Structure

```
sakhi-app/
│
├── 📄 Documentation Files
│   ├── AI_SETUP.md              # AI model setup and training guide
│   ├── COMPLETION_SUMMARY.md    # Project completion status
│   ├── README.md                # Main project README
│   ├── SYSTEM_OVERVIEW.md       # Detailed system architecture
│   └── PROJECT_DOCUMENTATION.md # This file
│
├── ⚙️ Configuration Files
│   ├── package.json             # Root dependencies and scripts
│   ├── vite.config.js           # Vite build configuration
│   ├── eslint.config.js         # ESLint configuration
│   ├── server.js                # Express server entry point
│   └── setup-ai.sh              # AI setup script
│
├── 🚀 Quick Start Scripts
│   ├── QUICKSTART.js            # Quick development setup
│   └── START_HERE.sh            # Initial setup guide
│
├── 🌐 Web Frontend (React)
│   ├── index.html               # Main HTML template
│   ├── src/
│   │   ├── main.jsx             # React app entry point
│   │   ├── App.jsx              # Main App component
│   │   ├── App.css              # Global styles
│   │   ├── index.css            # Additional styles
│   │   ├── ai/
│   │   │   ├── model.js         # TensorFlow.js neural network
│   │   │   └── tests.js         # AI model testing utilities
│   │   ├── assets/              # Static assets (images, icons)
│   │   └── utils/
│   │       └── ai-safety.js     # AI safety utilities
│   └── public/                  # Public static files
│
├── 📡 Backend API (Express.js)
│   ├── api/
│   │   ├── ai.js                # OpenAI ChatGPT integration
│   │   ├── sos.js               # Emergency SOS handling
│   │   └── store.js             # Data persistence layer
│   └── data/
│       └── sakhi-db.json        # Local JSON database
│
└── 📱 Mobile App (React Native/Expo)
    ├── sakhi-mobile/
    │   ├── app.json             # Expo app configuration
    │   ├── package.json         # Mobile app dependencies
    │   ├── README.md            # Mobile app documentation
    │   ├── tsconfig.json        # TypeScript configuration
    │   ├── eslint.config.js     # Mobile ESLint config
    │   ├── expo-env.d.ts        # Expo environment types
    │   ├── app/
    │   │   ├── _layout.tsx      # Root layout component
    │   │   ├── modal.tsx        # Modal component
    │   │   └── (tabs)/
    │   │       ├── _layout.tsx  # Tab navigation layout
    │   │       ├── index.tsx    # Home tab
    │   │       └── explore.tsx  # Explore tab
    │   ├── components/
    │   │   ├── ui/              # Reusable UI components
    │   │   │   ├── collapsible.tsx
    │   │   │   ├── icon-symbol.tsx
    │   │   │   └── icon-symbol.ios.tsx
    │   │   ├── external-link.tsx
    │   │   ├── haptic-tab.tsx
    │   │   ├── hello-wave.tsx
    │   │   ├── parallax-scroll-view.tsx
    │   │   ├── themed-text.tsx
    │   │   └── themed-view.tsx
    │   ├── constants/
    │   │   └── theme.ts         # App theme constants
    │   ├── hooks/
    │   │   ├── use-color-scheme.ts
    │   │   ├── use-color-scheme.web.ts
    │   │   └── use-theme-color.ts
    │   ├── assets/
    │   │   └── images/          # Mobile app images
    │   └── scripts/
    │       └── reset-project.js # Project reset script
```

---

## 📦 Dependencies & Technologies

### Root Project (Web + Backend)
**Runtime Dependencies:**
- `@tensorflow/tfjs`: ^4.22.0 - Local AI model execution
- `react`: ^19.2.5 - Frontend framework
- `react-dom`: ^19.2.5 - React DOM rendering
- `express`: ^4.18.2 - Backend web framework
- `cors`: ^2.8.5 - Cross-origin resource sharing
- `@googlemaps/js-api-loader`: ^2.0.2 - Google Maps integration
- `@react-google-maps/api`: ^2.20.8 - React Google Maps components
- `framer-motion`: ^12.38.0 - Animation library
- `lucide-react`: ^1.11.0 - Icon library
- `twilio`: ^6.0.0 - SMS emergency notifications
- `dotenv`: ^17.4.2 - Environment variable management

**Development Dependencies:**
- `vite`: ^8.0.10 - Build tool and dev server
- `@vitejs/plugin-react`: ^6.0.1 - React plugin for Vite
- `eslint`: ^10.2.1 - Code linting
- `@types/react`: ^19.2.14 - TypeScript types for React

### Mobile App (React Native/Expo)
**Runtime Dependencies:**
- `expo`: ~54.0.33 - Expo framework
- `react-native`: 0.81.5 - React Native core
- `expo-router`: ~6.0.23 - File-based routing
- `@react-navigation/native`: ^7.1.8 - Navigation library
- `react-native-maps`: ^1.27.2 - Maps component
- `@react-native-community/geolocation`: ^3.4.0 - Location services
- `expo-constants`: ~18.0.13 - App constants
- `expo-haptics`: ~15.0.8 - Haptic feedback

**Development Dependencies:**
- `typescript`: ~5.9.2 - TypeScript support
- `eslint-config-expo`: ~10.0.0 - Expo ESLint config

---

## 💻 Codebase Explanation

### Core AI System (`src/ai/model.js`)
The heart of the safety system is a TensorFlow.js neural network that runs entirely on-device:

```javascript
// Neural network architecture: 4 inputs → 10 → 8 → 1 output
model = tf.sequential({
  layers: [
    tf.layers.dense({ inputShape: [4], units: 10, activation: "relu" }),
    tf.layers.dense({ units: 8, activation: "relu" }),
    tf.layers.dense({ units: 1, activation: "sigmoid" })
  ]
});
```

**Input Features:**
- `offRoute`: Binary (0/1) - Is user off their usual route?
- `night`: Binary (0/1) - Is it nighttime?
- `speedDrop`: Binary (0/1) - Sudden speed reduction detected?
- `secluded`: Binary (0/1) - Is location sparsely populated?

**Output:** Risk score (0.0-1.0) mapped to safety levels:
- 0.0-0.3: 🟢 Low Risk
- 0.3-0.6: 🟡 Medium Risk  
- 0.6-0.85: 🔴 High Risk
- 0.85-1.0: 🚨 Critical Risk

### Backend API (`server.js`, `api/`)
Express.js server handling:
- **Authentication**: Bearer token validation
- **Health Checks**: Service status monitoring
- **AI Integration**: OpenAI ChatGPT for safety advice
- **Emergency Services**: Twilio SMS notifications
- **Data Persistence**: JSON-based storage for check-ins and risk data

### Web Frontend (`src/App.jsx`)
React application featuring:
- Real-time GPS tracking
- Interactive risk visualization
- Emergency controls
- Safety advice display
- Google Maps integration

### Mobile App (`sakhi-mobile/`)
Expo-based React Native app with:
- Native location services
- Tab-based navigation
- Themed components
- Cross-platform compatibility

---

## 🔄 Development Lifecycle

### 1. Initial Setup
```bash
# Clone repository
git clone <repository-url>
cd sakhi-app

# Install root dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your API keys (OpenAI, Twilio, etc.)

# Setup AI model
npm run setup-ai  # or ./setup-ai.sh
```

### 2. Development Environment
```bash
# Start development server (backend + frontend)
npm run dev

# Or run separately:
npm run server    # Backend on port 3001
npm run dev       # Frontend on port 5173
```

### 3. Mobile App Development
```bash
cd sakhi-mobile
npm install
npx expo start
# Choose platform: iOS, Android, or Web
```

### 4. Building for Production
```bash
# Build web app
npm run build

# Preview production build
npm run preview

# Build mobile app
cd sakhi-mobile
npx expo build:android  # or build:ios
```

### 5. Testing & Quality Assurance
```bash
# Run linting
npm run lint

# Test AI model
node src/ai/tests.js

# Manual testing checklist:
# - GPS location accuracy
# - Risk score calculation
# - Emergency SMS sending
# - AI advice generation
# - Cross-platform compatibility
```

### 6. Deployment
**Web App:**
- Deploy `dist/` folder to static hosting (Vercel, Netlify, etc.)
- Deploy backend to cloud (Heroku, Railway, etc.)
- Configure environment variables

**Mobile App:**
- Build and submit to app stores
- Configure push notifications
- Setup CI/CD pipeline

---

## 🚀 Key Scripts & Commands

### Root Package Scripts
- `npm run dev`: Start development servers (backend + frontend)
- `npm run server`: Start backend only
- `npm run build`: Build for production
- `npm run lint`: Run ESLint
- `npm run preview`: Preview production build

### Mobile App Scripts
- `npm start`: Start Expo development server
- `npm run android`: Start on Android emulator
- `npm run ios`: Start on iOS simulator
- `npm run web`: Start web version
- `npm run reset-project`: Reset to blank Expo project

### Custom Scripts
- `./START_HERE.sh`: Complete setup guide
- `./setup-ai.sh`: AI model setup and training
- `QUICKSTART.js`: Automated development setup

---

## 🔧 Configuration & Environment

### Environment Variables (`.env`)
```
# Required
OPENAI_API_KEY=your_openai_key
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=your_twilio_number

# Optional
PORT=3001
REQUIRE_API_AUTH=true
APP_AUTH_TOKEN=your_app_token
OPENAI_MODEL=gpt-4o-mini
GOOGLE_MAPS_API_KEY=your_maps_key
```

### Build Configuration
- **Vite**: `vite.config.js` - React plugin, build optimization
- **ESLint**: `eslint.config.js` - Code quality rules
- **Expo**: `app.json` - App metadata, permissions, icons

---

## 📈 Project Status & Roadmap

### Completed Features ✅
- Local AI risk assessment model
- Real-time GPS monitoring
- Emergency SOS system
- Cross-platform web and mobile apps
- OpenAI ChatGPT integration
- Twilio SMS notifications
- Google Maps integration

### In Development 🚧
- Audio recording during emergencies
- Advanced pattern recognition
- Multi-language support
- Offline functionality

### Future Enhancements 🎯
- Wearable device integration
- Community safety networks
- Advanced ML models
- Real-time video analysis

---

## 🤝 Contributing

### Development Workflow
1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/new-feature`)
3. **Develop** and test changes
4. **Commit** with descriptive messages
5. **Push** to your fork
6. **Create** a Pull Request

### Code Standards
- Use ESLint configuration
- Follow React best practices
- Write descriptive commit messages
- Test AI functionality thoroughly
- Maintain privacy-first approach

### Testing Checklist
- [ ] GPS accuracy within 10 meters
- [ ] Risk calculation matches expected ranges
- [ ] Emergency SMS sends within 5 seconds
- [ ] AI advice is contextually appropriate
- [ ] App works offline for core features
- [ ] No memory leaks in long-running sessions

---

## 🆘 Troubleshooting

### Common Issues
**AI Model Not Loading:**
- Ensure TensorFlow.js is properly imported
- Check browser console for WebGL errors
- Verify model training completed successfully

**GPS Not Working:**
- Check location permissions
- Verify HTTPS in production
- Test on actual device (not just emulator)

**API Authentication Failing:**
- Verify environment variables are set
- Check token format and expiration
- Ensure CORS is properly configured

**Build Failures:**
- Clear node_modules and reinstall
- Check Node.js version compatibility
- Verify all dependencies are installed

### Support
- Check `SYSTEM_OVERVIEW.md` for detailed architecture
- Review `AI_SETUP.md` for model training issues
- Test with `QUICKSTART.js` for fresh setup

---

## 📄 Additional Documentation

- `README.md`: Quick start guide and feature overview
- `SYSTEM_OVERVIEW.md`: Detailed technical architecture
- `AI_SETUP.md`: AI model training and configuration
- `COMPLETION_SUMMARY.md`: Project completion status

This documentation provides a complete reference for understanding, developing, and maintaining the Sakhi Guardian safety application. The project emphasizes privacy, real-time processing, and user safety through intelligent AI assistance.</content>
<parameter name="filePath">/Users/kushagragupta/sakhi-app/PROJECT_DOCUMENTATION.md