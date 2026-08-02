#!/usr/bin/env node

/**
 * 🚀 SAKHI GUARDIAN - AI INTEGRATION QUICKSTART
 * 
 * This guide walks you through setting up the complete AI system
 * with TensorFlow.js and OpenAI integration.
 * 
 * Follow these steps in order!
 */

// Color codes for terminal
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function header(title) {
  console.log('');
  log('═'.repeat(60), 'cyan');
  log(`  ${title}`, 'bright');
  log('═'.repeat(60), 'cyan');
  console.log('');
}

function section(title) {
  log(`\n📌 ${title}`, 'blue');
  log('─'.repeat(60), 'blue');
}

// Main guide
header('🛡️ SAKHI GUARDIAN - AI QUICKSTART GUIDE');

section('STEP 1: Get OpenAI API Key (5 minutes)');
log('\n1. Go to: https://platform.openai.com/api-keys', 'yellow');
log('2. Click "Create new secret key"', 'yellow');
log('3. Copy the key (starts with sk-proj-)', 'yellow');
log('4. Save it safely - you\'ll need it next', 'yellow');

section('STEP 2: Configure Environment Variables (2 minutes)');
log('\n1. Open file: .env', 'yellow');
log('2. Find line: OPENAI_API_KEY=your_openai_api_key_here');
log('3. Replace with your actual key:', 'yellow');
log('   OPENAI_API_KEY=paste_your_real_key_here', 'green');
log('\n✅ Save the file', 'green');

section('STEP 3: Start Development Server (1 minute)');
log('\nOpen TWO terminals:\n', 'yellow');
log('Terminal 1 - Backend API:', 'cyan');
log('$ npm run server', 'green');
log('\nTerminal 2 - Frontend:', 'cyan');
log('$ npm run dev', 'green');
log('\n✅ Both should show success messages', 'green');

section('STEP 4: Access the App (1 minute)');
log('\n1. Open: http://localhost:5173', 'yellow');
log('2. You should see the Sakhi Guardian app', 'yellow');
log('3. Status indicator shows: ✅ SAFE', 'yellow');

section('STEP 5: Test AI Features (2 minutes)');
log('\n1. Open browser console: Press F12', 'yellow');
log('2. Go to "Console" tab', 'yellow');
log('3. Paste and run this command:', 'yellow');
log('\n   window.sakhiAITests.runAllTests()', 'green');
log('\n4. Watch the tests run:', 'cyan');
log('   ✅ AI Model Created', 'green');
log('   ✅ Model Trained Successfully', 'green');
log('   ✅ Risk Predictions working', 'green');
log('   ✅ Safety Advice from ChatGPT', 'green');

section('FEATURES NOW AVAILABLE');
log('\n✨ Local AI Risk Prediction', 'green');
log('   - Analyzes 4 safety factors');
log('   - Returns risk score (0-100%)');
log('   - Runs 100% on your device');

log('\n💬 ChatGPT Safety Advice', 'green');
log('   - Get contextual safety tips');
log('   - Activated on high-risk detection');
log('   - Fast and intelligent responses');

log('\n📊 Real-time Monitoring', 'green');
log('   - Tracks location (with permission)');
log('   - Monitors time, speed, route');
log('   - Automatic risk assessment');

section('TESTING INDIVIDUAL FEATURES');
log('\nIn browser console, try:\n', 'yellow');
log('window.sakhiAITests.testAIModel()', 'green');
log('→ Verify TensorFlow model works\n');

log('window.sakhiAITests.testRiskPredictions()', 'green');
log('→ See risk scores for different scenarios\n');

log('window.sakhiAITests.testAISafetyAdvice()', 'green');
log('→ Get ChatGPT responses (requires API key)\n');

section('WHAT YOU SHOULD SEE');
log('\n🟢 Green Status = Safe (0-30% risk)', 'green');
log('🟡 Yellow Status = Medium (30-60%)', 'yellow');
log('🔴 Red Status = High Risk (60-85%)', 'red');
log('🚨 Flashing = Critical (85-100%)', 'red');

section('COSTS & PRICING');
log('\n💰 Free Components:', 'green');
log('   • TensorFlow.js - FREE (local AI)');
log('   • Google Maps - FREE (with API key)');

log('\n💳 Paid Components:', 'yellow');
log('   • OpenAI API - ~$0.002 per request');
log('   • Testing budget: ~$2-5/month');

log('\n📊 What you get:', 'cyan');
log('   • 100-200 API requests per month');
log('   • Unlimited local risk predictions');
log('   • Full emergency response system');

section('NEXT STEPS');
log('\n1. ✅ Get OpenAI API key', 'cyan');
log('2. ✅ Add to .env file', 'cyan');
log('3. ✅ Run npm run server & npm run dev', 'cyan');
log('4. ✅ Test with window.sakhiAITests.runAllTests()', 'cyan');
log('5. ✅ Try the app features');
log('6. ✅ Check browser console for AI logs\n');

section('TROUBLESHOOTING');
log('\n❌ "OPENAI_API_KEY not set"', 'red');
log('→ Check .env file has the correct key\n');

log('❌ "Model training failed"', 'red');
log('→ Restart dev server (Ctrl+C, then run again)\n');

log('❌ "API calls timing out"', 'red');
log('→ Check internet connection\n');

log('❌ "Risk always shows 0%"', 'red');
log('→ Wait for model training to complete (~10 seconds)\n');

section('DOCUMENTATION');
log('\n📚 Read these files for more info:', 'cyan');
log('   • AI_SETUP.md - Detailed setup guide', 'green');
log('   • README.md - Full documentation', 'green');
log('   • src/ai/model.js - Model explanation', 'green');
log('   • src/utils/ai-safety.js - Helper functions', 'green');

section('SUPPORT');
log('\n🔍 Check browser console (F12) for:', 'cyan');
log('   • Real-time AI logs', 'green');
log('   • Risk predictions', 'green');
log('   • API responses', 'green');
log('   • Error messages\n');

log('📞 Common issues:', 'cyan');
log('   1. Clear browser cache (Ctrl+Shift+Delete)', 'yellow');
log('   2. Restart dev servers', 'yellow');
log('   3. Verify API key is valid', 'yellow');
log('   4. Check network connection\n');

header('🎉 YOU\'RE ALL SET! LET\'S GO!');

log('Quick checklist before testing:', 'cyan');
log('□ OpenAI API key obtained', 'white');
log('□ .env file updated', 'white');
log('□ npm run server started', 'white');
log('□ npm run dev started', 'white');
log('□ Browser console ready (F12)', 'white');
log('□ http://localhost:5173 loading', 'white');

log('\n✨ Happy coding and stay safe! ✨\n', 'green');

log('Need help? Read:', 'cyan');
log('• AI_SETUP.md for detailed instructions', 'yellow');
log('• README.md for full documentation', 'yellow');
log('• Console logs for debugging', 'yellow');

console.log('');
