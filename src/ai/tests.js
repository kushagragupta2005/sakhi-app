/**
 * 🧪 AI Integration Test Suite
 * 
 * Run these functions in the browser console to test AI features:
 * 
 * 1. testAIModel()          - Test TensorFlow model
 * 2. testRiskPredictions()  - Test various risk scenarios
 * 3. testAISafetyAdvice()   - Test OpenAI integration
 */

import { createModel, trainModel, predictRisk, getRiskLevel } from "./model.js";
import { getAISafetyAdvice, assessSafetyAction } from "../utils/ai-safety.js";

// Test 1: Create & Train Model
export const testAIModel = async () => {
  console.log("🧪 Testing AI Model Creation...");
  
  try {
    createModel();
    console.log("✅ Model created");
    
    await trainModel();
    console.log("✅ Model trained");
    
    return true;
  } catch (error) {
    console.error("❌ Model test failed:", error);
    return false;
  }
};

// Test 2: Risk Predictions
export const testRiskPredictions = () => {
  console.log("\n🧪 Testing Risk Predictions...\n");
  
  const scenarios = [
    {
      name: "Safe (Day, on-route, normal speed, populated)",
      input: [0, 0, 0, 0],
      expectedRange: [0, 0.3]
    },
    {
      name: "Medium Risk (Night, on-route, normal speed, populated)",
      input: [0, 1, 0, 0],
      expectedRange: [0.2, 0.4]
    },
    {
      name: "High Risk (Off-route, night, stopped, secluded)",
      input: [1, 1, 1, 1],
      expectedRange: [0.8, 1]
    },
    {
      name: "Critical Risk (All danger signs)",
      input: [1, 1, 1, 1],
      expectedRange: [0.85, 1]
    }
  ];

  scenarios.forEach(scenario => {
    const risk = predictRisk(scenario.input);
    const riskPercent = (risk * 100).toFixed(1);
    const level = getRiskLevel(risk);
    
    console.log(`
📊 ${scenario.name}
   Input: [${scenario.input.join(", ")}]
   Risk: ${riskPercent}%
   Level: ${level.label} - ${level.status}
   Color: ${level.color}
    `);
  });

  return true;
};

// Test 3: AI Safety Advice (requires API key)
export const testAISafetyAdvice = async () => {
  console.log("\n🧪 Testing AI Safety Advice...\n");
  
  const scenarios = [
    { situation: "Walking alone at night in a secluded area", risk: "HIGH" },
    { situation: "Stopped suddenly on a dark road", risk: "CRITICAL" },
    { situation: "Unexpectedly deviated from usual route", risk: "MEDIUM" }
  ];

  for (const scenario of scenarios) {
    try {
      console.log(`⏳ Getting advice for: "${scenario.situation}"`);
      const advice = await getAISafetyAdvice(scenario.situation, scenario.risk);
      console.log(`✅ Advice: ${advice}\n`);
    } catch (error) {
      console.error(`❌ Failed to get advice: ${error.message}\n`);
    }
  }

  return true;
};

// Test 4: Safety Action Assessment
export const testSafetyActions = () => {
  console.log("\n🧪 Testing Safety Action Assessment...\n");
  
  const riskLevels = [0.1, 0.4, 0.7, 0.9];
  
  riskLevels.forEach(risk => {
    const assessment = assessSafetyAction(risk);
    console.log(`
Risk: ${(risk * 100).toFixed(0)}%
Action: ${assessment.action}
Recommendation: ${assessment.recommend}
Priority: ${assessment.priority}
    `);
  });

  return true;
};

// Run All Tests
export const runAllTests = async () => {
  console.log("========================================");
  console.log("🚀 SAKHI AI INTEGRATION TEST SUITE");
  console.log("========================================\n");

  console.log("Test 1: AI Model");
  const modelTest = await testAIModel();
  
  if (modelTest) {
    console.log("\n✅ Model test passed!\n");
    
    console.log("Test 2: Risk Predictions");
    testRiskPredictions();
    
    console.log("\nTest 3: Safety Action Assessment");
    testSafetyActions();
    
    console.log("\nTest 4: AI Safety Advice (requires API)");
    console.log("⏳ Attempting to get AI advice...");
    await testAISafetyAdvice();
  } else {
    console.log("\n❌ Model test failed. Check console for errors.");
  }

  console.log("\n========================================");
  console.log("✅ TEST SUITE COMPLETE");
  console.log("========================================");
};

// Export for browser console
if (typeof window !== 'undefined') {
  window.sakhiAITests = {
    testAIModel,
    testRiskPredictions,
    testAISafetyAdvice,
    testSafetyActions,
    runAllTests
  };
  console.log("✅ Sakhi AI tests available in console as window.sakhiAITests");
}
