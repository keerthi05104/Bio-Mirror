const { GEMINI_API_KEY, GEMINI_MODEL } = require('../config/env');
const { normalizeStress } = require('./wellnessService');

const DISCLAIMER =
  'Educational wellness insights only. BODYVERSE does not diagnose medical conditions, measure internal organ health, or replace professional medical advice.';

/**
 * Calls the Gemini REST API if GEMINI_API_KEY is configured.
 * Returns null if no key is set or if the request fails so fallback activates seamlessly.
 */
async function callGemini(promptText) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY.trim() === '') {
    return null;
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      GEMINI_MODEL
    )}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY.trim())}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: promptText }] }],
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 1200,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.warn('[BODYVERSE AI] Gemini API returned non-OK status:', response.status, errorText);
      return null;
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text || null;
  } catch (err) {
    console.warn('[BODYVERSE AI] Gemini API request failed, falling back to rule-based engine:', err.message);
    return null;
  }
}

/**
 * Rule-based educational analysis engine (reliable fallback when Gemini is unavailable).
 */
function buildRuleBasedAnalysis(input, userProfile = {}) {
  const sleep = Number(input.sleep_hours ?? 0);
  const steps = Number(input.daily_steps ?? 0);
  const water = Number(input.water_intake ?? 0);
  const exercise = Number(input.exercise_minutes ?? 0);
  const screen = Number(input.screen_time ?? 0);
  const stress = normalizeStress(input.stress_level);
  const food = input.food_habits || userProfile.food_habits || 'Not specified';

  // 1. Sleep analysis
  let sleepAnalysis = '';
  if (sleep < 6) {
    sleepAnalysis = `Your recorded sleep duration (${sleep} hours) is relatively low. Insufficient sleep may affect concentration, daytime energy, mood balance, and overnight muscular recovery. Consider maintaining a consistent sleep schedule targeting 7–9 hours.`;
  } else if (sleep < 7) {
    sleepAnalysis = `Your sleep duration (${sleep} hours) is slightly below the common 7–9 hour adult guideline. Adding 30–60 extra minutes of rest can support sharper mental focus and steadier recovery.`;
  } else if (sleep <= 9) {
    sleepAnalysis = `Your recorded sleep duration (${sleep} hours) aligns well with the typical 7–9 hour recommendation, supporting nervous system restoration and physical recovery.`;
  } else {
    sleepAnalysis = `You logged ${sleep} hours of sleep, which is on the longer side. If you still feel tired despite long sleep, sleep consistency, hydration, and daytime movement can be worth reviewing.`;
  }

  // 2. Physical activity analysis
  let physicalActivityAnalysis = '';
  if (steps < 4000 && exercise < 15) {
    physicalActivityAnalysis = `With ${steps.toLocaleString()} steps and ${exercise} minutes of dedicated exercise, daily movement is quite low. Prolonged sitting can leave circulation and muscle endurance under-stimulated. Short 10-minute walking breaks are a gentle way to start building momentum.`;
  } else if (steps < 7500 || exercise < 30) {
    physicalActivityAnalysis = `You recorded ${steps.toLocaleString()} steps and ${exercise} minutes of exercise—a helpful foundation. Gradually working toward 7,500–8,000+ steps or 30 minutes of moderate movement further supports cardiovascular and skeletal vitality.`;
  } else {
    physicalActivityAnalysis = `Great activity level: ${steps.toLocaleString()} daily steps paired with ${exercise} minutes of exercise actively supports circulation, lung endurance, muscle tone, and bone resilience.`;
  }

  // 3. Hydration analysis
  let hydrationAnalysis = '';
  if (water < 1.5) {
    hydrationAnalysis = `Your water intake (${water} litres) is low for most adults. Even mild dehydration can contribute to sluggish focus, dry airways, and slower digestive comfort. Try keeping a refillable bottle nearby and sipping steadily.`;
  } else if (water < 2.2) {
    hydrationAnalysis = `You logged ${water} litres of water—a decent baseline. Adding 1–2 extra glasses, especially around exercise or warm weather, can further support digestion and mental clarity.`;
  } else {
    hydrationAnalysis = `Your hydration (${water} litres) is in a healthy everyday range, helping support blood volume, nutrient transport, muscle comfort, and digestive regularity.`;
  }

  // 4. Stress & screen analysis
  let stressAnalysis = '';
  if (stress === 'High') {
    stressAnalysis = `Your stress level is marked as High alongside ${screen} hours of screen time. Elevated stress keeps the nervous system on alert and can influence sleep quality and digestive comfort. Short screen-free breaks, slow breathing, or light walking can help calm stress responses.`;
  } else if (stress === 'Moderate') {
    stressAnalysis = `Moderate stress paired with ${screen} hours of screen time is common in busy routines. Building brief posture resets and offline wind-down time before bed helps prevent mental fatigue from accumulating.`;
  } else {
    stressAnalysis = `Low stress (${screen} hours of screen time) is favorable for nervous system balance, steady digestion, and restful sleep.`;
  }

  // 5. Body system connections
  const bodySystemConnections = [
    {
      system: 'Cardiovascular System (Heart)',
      impact: steps >= 6500 && sleep >= 6.5 ? 'Positive' : 'Attention Recommended',
      detail:
        steps >= 6500
          ? `Regular walking (${steps.toLocaleString()} steps) supports efficient blood flow and cardiovascular endurance.`
          : `Low movement (${steps.toLocaleString()} steps) and ${stress.toLowerCase()} stress suggest adding light daily cardio walks to support healthy circulation.`,
    },
    {
      system: 'Nervous System (Brain)',
      impact: sleep >= 7 && screen <= 6 && stress !== 'High' ? 'Positive' : 'Attention Recommended',
      detail:
        sleep < 6.5 || screen >= 8
          ? `Short sleep (${sleep}h) and ${screen}h of screen exposure can tire cognitive focus and heighten stress sensitivity.`
          : `Restful sleep (${sleep}h) and balanced stress help maintain mental clarity and nervous system recovery.`,
    },
    {
      system: 'Muscular & Skeletal Systems',
      impact: exercise >= 20 && steps >= 5000 ? 'Positive' : 'Attention Recommended',
      detail:
        exercise >= 20
          ? `${exercise} minutes of exercise and ${steps.toLocaleString()} steps stimulate muscle maintenance and bone strength.`
          : `Limited exercise (${exercise} min) reduces the weight-bearing stimulus muscles and bones rely on to stay strong.`,
    },
    {
      system: 'Respiratory System (Lungs)',
      impact: exercise >= 20 ? 'Positive' : 'Moderate',
      detail:
        exercise >= 20
          ? `Active movement encourages deeper oxygen exchange and supports breathing efficiency.`
          : `Adding brisk walking or aerobic movement helps train comfortable respiratory capacity, especially after ${screen}h of seated screen time.`,
    },
    {
      system: 'Digestive System (Stomach & Intestines)',
      impact: water >= 2 && stress !== 'High' ? 'Positive' : 'Attention Recommended',
      detail:
        water < 1.8 || stress === 'High'
          ? `Lower hydration (${water}L) or ${stress.toLowerCase()} stress—alongside food habits ("${food}")—can make digestion feel less smooth.`
          : `Steady water intake (${water}L) and manageable stress support comfortable nutrient absorption and digestion.`,
    },
  ];

  // 6. Improvement suggestions
  const improvementSuggestions = [];
  if (sleep < 7) {
    improvementSuggestions.push('Aim to wind down 30–45 minutes earlier without bright screens to move closer to 7–8 hours of sleep.');
  }
  if (steps < 7000 || exercise < 25) {
    improvementSuggestions.push('Schedule two 15-minute brisk walks (morning and after lunch/dinner) to boost daily steps and circulation.');
  }
  if (water < 2) {
    improvementSuggestions.push('Drink one glass of water upon waking and keep a bottle at your desk to reach at least 2–2.5 litres daily.');
  }
  if (screen > 6) {
    improvementSuggestions.push('Use the 20-20-20 rule (every 20 minutes, look 20 feet away for 20 seconds) and stretch your neck and shoulders.');
  }
  if (stress === 'High') {
    improvementSuggestions.push('Try 5 minutes of slow box breathing or a brief outdoor walk without your phone to help settle your nervous system.');
  }
  if (improvementSuggestions.length === 0) {
    improvementSuggestions.push('Maintain your current routine consistency—balanced sleep, hydration, and daily movement are working together well.');
    improvementSuggestions.push('Include colorful fiber-rich vegetables and whole foods to keep supporting digestive and metabolic wellness.');
  }

  // 7. Summary
  const highlights = [];
  if (sleep < 6.5) highlights.push('short sleep');
  if (steps < 5000) highlights.push('low daily movement');
  if (water < 1.8) highlights.push('low hydration');
  if (screen >= 8) highlights.push('high screen time');
  if (stress === 'High') highlights.push('elevated stress');

  const lifestyleSummary =
    highlights.length > 0
      ? `Your snapshot shows key areas worth attention—especially ${highlights.join(', ')}. These daily habits directly influence energy, focus, recovery, and how supported your six body systems feel. Small, steady adjustments today can make a noticeable difference.`
      : `Your lifestyle snapshot reflects a balanced foundation across sleep (${sleep}h), movement (${steps.toLocaleString()} steps), hydration (${water}L), and stress (${stress}). Continuing these steady habits supports whole-body vitality.`;

  return {
    lifestyleSummary,
    sleepAnalysis,
    physicalActivityAnalysis,
    hydrationAnalysis,
    stressAnalysis,
    bodySystemConnections,
    improvementSuggestions,
    uncertaintyNote:
      'Because lifestyle inputs reflect self-reported daily habits rather than clinical lab tests, these explanations describe general educational patterns rather than exact internal organ measurements.',
    disclaimer: DISCLAIMER,
  };
}

/**
 * Generates an AI lifestyle analysis (using Gemini API when configured, or rule-based fallback).
 */
async function analyzeLifestyle(input, userProfile = {}) {
  const prompt = `
You are BODYVERSE AI, an educational Human Digital Twin wellness guide for beginners.
Analyze the user's daily lifestyle input and return ONLY valid JSON (no markdown fences) matching this exact schema:
{
  "lifestyleSummary": "string (2-3 simple sentences)",
  "sleepAnalysis": "string",
  "physicalActivityAnalysis": "string",
  "hydrationAnalysis": "string",
  "stressAnalysis": "string",
  "bodySystemConnections": [
    { "system": "string", "impact": "Positive | Moderate | Attention Recommended", "detail": "string" }
  ],
  "improvementSuggestions": ["string", "string", "string"],
  "uncertaintyNote": "string (mention limitations of self-reported lifestyle data)",
  "disclaimer": "${DISCLAIMER}"
}

Rules:
- Use clear, beginner-friendly English.
- Connect habits to the 6 systems: Cardiovascular, Respiratory, Muscular, Skeletal, Nervous, Digestive.
- NEVER diagnose diseases, prescribe treatments, or claim to measure internal organ health.
- Mention uncertainty where appropriate.

User profile: Age ${userProfile.age || 'unspecified'}, Activity goal: ${userProfile.activity_level || 'unspecified'}.
Daily lifestyle input:
- Sleep: ${input.sleep_hours} hours
- Daily steps: ${input.daily_steps}
- Water intake: ${input.water_intake} litres
- Exercise duration: ${input.exercise_minutes} minutes
- Screen time: ${input.screen_time} hours
- Stress level: ${input.stress_level}
- Food habits: ${input.food_habits || 'Not specified'}
`;

  const rawAiText = await callGemini(prompt);
  if (rawAiText) {
    try {
      const cleaned = rawAiText.replace(/```json|```/gi, '').trim();
      const parsed = JSON.parse(cleaned);
      if (parsed.lifestyleSummary && parsed.sleepAnalysis && Array.isArray(parsed.improvementSuggestions)) {
        return {
          result: {
            ...parsed,
            disclaimer: parsed.disclaimer || DISCLAIMER,
          },
          source: 'gemini',
        };
      }
    } catch (err) {
      console.warn('[BODYVERSE AI] Failed to parse Gemini JSON output, using rule-based fallback:', err.message);
    }
  }

  return {
    result: buildRuleBasedAnalysis(input, userProfile),
    source: 'rule-based',
  };
}

/**
 * Generates an educational explanation for a specific clicked body system on the Digital Twin.
 */
async function explainBodySystem(systemData, latestRecord) {
  const fallbackText = latestRecord
    ? `Based on your latest log (${latestRecord.sleep_hours}h sleep, ${latestRecord.daily_steps} steps, ${latestRecord.water_intake}L water, ${latestRecord.exercise_minutes} min exercise, ${latestRecord.screen_time}h screen time, ${latestRecord.stress_level} stress), your ${systemData.system_name} responds directly to daily movement, rest, and hydration. ${systemData.main_function} Educational insight only — not a medical assessment.`
    : `${systemData.description} Log your daily lifestyle habits so BODYVERSE can tailor educational insights for your ${systemData.system_name}.`;

  if (!GEMINI_API_KEY) {
    return { explanation: fallbackText, source: 'rule-based' };
  }

  const prompt = `
You are BODYVERSE AI explaining the ${systemData.system_name} (${systemData.organ_name}) in simple English.
Main function: ${systemData.main_function}
User's latest lifestyle data: ${
    latestRecord
      ? `Sleep ${latestRecord.sleep_hours}h, Steps ${latestRecord.daily_steps}, Water ${latestRecord.water_intake}L, Exercise ${latestRecord.exercise_minutes}m, Screen ${latestRecord.screen_time}h, Stress ${latestRecord.stress_level}`
      : 'No daily lifestyle record logged yet.'
  }
Write 3-4 clear, friendly sentences connecting their lifestyle habits to how this system functions in daily life.
Do NOT diagnose conditions or claim to measure internal organ health. End with a short reminder that this is educational guidance only.
`;

  const aiText = await callGemini(prompt);
  if (aiText) {
    return { explanation: aiText.trim(), source: 'gemini' };
  }
  return { explanation: fallbackText, source: 'rule-based' };
}

/**
 * Rule-based conversational fallback for BODYVERSE AI ASSISTANT.
 */
function buildRuleBasedChatResponse(message, latestRecord) {
  const q = String(message || '').toLowerCase();
  const contextLine = latestRecord
    ? `\n\nLooking at your latest log (${latestRecord.sleep_hours}h sleep, ${latestRecord.daily_steps.toLocaleString()} steps, ${latestRecord.water_intake}L water, ${latestRecord.stress_level} stress): `
    : '';

  if (q.includes('sleep')) {
    return (
      `Sleep is your body's nightly maintenance window. Getting 7–9 hours supports your **Nervous System** (memory, focus, and emotional balance), allows your **Muscular System** to repair after movement, and gives your **Cardiovascular System** a calmer overnight resting pace.` +
      (latestRecord
        ? `${contextLine}${
            latestRecord.sleep_hours < 7
              ? `since you logged ${latestRecord.sleep_hours}h recently, dimming screens 45 minutes before bed could help you rest longer.`
              : `your recent ${latestRecord.sleep_hours}h of sleep is a strong habit to keep consistent.`
          }`
        : '') +
      `\n\n_Note: This is educational wellness information, not medical advice._`
    );
  }

  if (q.includes('exercise') || q.includes('workout') || q.includes('walk') || q.includes('steps')) {
    return (
      `Regular physical activity benefits almost every system at once: it strengthens your **Cardiovascular System** (circulation), improves **Respiratory System** endurance, maintains **Muscular System** tone, and provides weight-bearing stimulus for your **Skeletal System**. Even brisk walking for 20–30 minutes helps mood and sleep quality.` +
      (latestRecord
        ? `${contextLine}you currently have ${latestRecord.daily_steps.toLocaleString()} steps and ${latestRecord.exercise_minutes} exercise minutes logged.`
        : '') +
      `\n\n_Note: This is educational wellness information, not medical advice._`
    );
  }

  if (q.includes('stress') || q.includes('nervous') || q.includes('anxiety') || q.includes('screen')) {
    return (
      `When stress stays high, your **Nervous System** stays in a heightened alert state, which can tighten muscles, raise breathing rate, disturb sleep, and slow comfortable digestion in your **Digestive System**. Short screen breaks, slow breathing, sunlight, and light walking help signal your nervous system to unwind.` +
      (latestRecord
        ? `${contextLine}your stress is logged as "${latestRecord.stress_level}" with ${latestRecord.screen_time}h of screen time.`
        : '') +
      `\n\n_Note: If stress feels overwhelming or persistent, speaking with a qualified healthcare or mental health professional is always recommended._`
    );
  }

  if (q.includes('water') || q.includes('hydrat')) {
    return (
      `Hydration keeps blood flowing smoothly (**Cardiovascular**), lubricates joints and helps muscles contract comfortably (**Muscular & Skeletal**), supports mental clarity (**Nervous**), and keeps digestion moving smoothly (**Digestive**). Many adults aim for roughly 2 to 2.5 litres of fluids per day depending on climate and activity.` +
      (latestRecord
        ? `${contextLine}you logged ${latestRecord.water_intake}L recently.`
        : '') +
      `\n\n_Note: This is educational wellness information, not medical advice._`
    );
  }

  if (q.includes('routine') || q.includes('improve') || q.includes('daily') || q.includes('food') || q.includes('diet')) {
    return (
      `A supportive daily routine focuses on small, repeatable anchors:\n` +
      `1. **Consistent Sleep**: Aim for 7–9 hours with a steady wake time.\n` +
      `2. **Hydration Early**: Start your morning with a glass of water.\n` +
      `3. **Daily Movement**: Target 7,000–8,000+ steps or 30 minutes of moderate exercise.\n` +
      `4. **Balanced Meals**: Include whole grains, protein, vegetables, and fruit.\n` +
      `5. **Screen & Stress Breaks**: Step away from screens briefly every hour.` +
      (latestRecord
        ? `${contextLine}based on your log, ${
            latestRecord.sleep_hours < 7
              ? 'prioritizing an earlier bedtime'
              : latestRecord.water_intake < 2
              ? 'increasing daily water intake'
              : latestRecord.daily_steps < 6000
              ? 'adding a 20-minute brisk walk'
              : 'maintaining your balanced habits'
          } would be a great next step.`
        : '') +
      `\n\n_Note: Educational guidance only — not a substitute for professional medical care._`
    );
  }

  // Generic safe educational answer
  return (
    `Great question! Your daily habits—sleep, water intake, movement, nutrition, screen habits, and stress management—work together across your six core physiological systems (Cardiovascular, Respiratory, Muscular, Skeletal, Nervous, and Digestive).` +
    (latestRecord
      ? `${contextLine}you can click any organ in the **Digital Twin** tab or run **AI Lifestyle Analysis** to see how your current habits connect to each system.`
      : ` Try logging today's habits in the **Activity Tracker** so I can give more tailored educational context!`) +
    `\n\n_Reminder: BODYVERSE provides educational wellness insights and does not diagnose diseases or prescribe treatments._`
  );
}

/**
 * Chatbot handler for BODYVERSE AI ASSISTANT.
 */
async function chatWithAssistant(message, latestRecord, recentHistory = []) {
  const prompt = `
You are "BODYVERSE AI ASSISTANT", a friendly, beginner-accessible wellness educator.
Strict safety rules:
- Explain in simple, clear English.
- Connect lifestyle habits (sleep, water, movement, food, screen time, stress) to the 6 body systems when helpful.
- NEVER diagnose diseases, prescribe medications, or claim to measure internal organ health.
- If the user asks for medical diagnosis or reports severe symptoms, gently advise consulting a qualified doctor.
- Keep answers concise (under 160 words).

User's latest lifestyle log: ${
    latestRecord
      ? `Sleep: ${latestRecord.sleep_hours}h, Steps: ${latestRecord.daily_steps}, Water: ${latestRecord.water_intake}L, Exercise: ${latestRecord.exercise_minutes}m, Screen: ${latestRecord.screen_time}h, Stress: ${latestRecord.stress_level}, Food: ${latestRecord.food_habits}`
      : 'None logged yet'
  }
Recent chat context: ${recentHistory.map((h) => `User: ${h.message} | AI: ${h.response}`).join(' || ')}
Current user question: ${message}
`;

  const aiReply = await callGemini(prompt);
  if (aiReply) {
    return { response: aiReply.trim(), source: 'gemini' };
  }

  return {
    response: buildRuleBasedChatResponse(message, latestRecord),
    source: 'rule-based',
  };
}

module.exports = {
  analyzeLifestyle,
  explainBodySystem,
  chatWithAssistant,
  DISCLAIMER,
};
