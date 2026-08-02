import { API_URL } from '../constants/api';

export interface RiskLevel {
  id: 'safe' | 'medium' | 'high';
  label: string;
  status: string;
  color: string;
  description: string;
}

export function getRiskLevel(probability: number): RiskLevel {
  if (probability >= 0.7) {
    return {
      id: 'high',
      label: 'High',
      status: 'SOS recommended',
      color: '#ef4444',
      description: 'Multiple risk signals match dangerous historical patterns.',
    };
  }
  if (probability >= 0.38) {
    return {
      id: 'medium',
      label: 'Medium',
      status: 'Warning active',
      color: '#f59e0b',
      description: 'Some unusual movement or context has been detected.',
    };
  }
  return {
    id: 'safe',
    label: 'Safe',
    status: 'Normal route',
    color: '#10b981',
    description: 'Current context looks similar to safe routine patterns.',
  };
}

// Logic-based risk calculation (fallback for local AI)
export function calculateRisk(metrics: {
  offRoute: boolean;
  night: boolean;
  speedDrop: boolean;
  secluded: boolean;
}): number {
  const { offRoute, night, speedDrop, secluded } = metrics;

  let score = 0.08;
  if (offRoute) score += 0.25;
  if (night) score += 0.2;
  if (speedDrop) score += 0.22;
  if (secluded) score += 0.23;

  // Interaction terms
  if (offRoute && secluded) score += 0.13;
  if (night && secluded) score += 0.1;

  return Math.min(1, score);
}

export async function fetchAIAdvice(context: string, riskLevel: string) {
  try {
    const response = await fetch(`${API_URL}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ context, riskLevel }),
    });
    return await response.json();
  } catch (error) {
    console.error('AI Advice Error:', error);
    return { advice: "Stay alert and keep moving toward a well-lit public area." };
  }
}
