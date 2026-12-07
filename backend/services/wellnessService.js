/**
 * Computes an educational Lifestyle Wellness Estimate (0-100) and system-level
 * connection indicators from a user's logged lifestyle record.
 * NOTE: These are educational lifestyle estimates, NOT medical measurements.
 */

function normalizeStress(stressLevel) {
  const val = String(stressLevel || 'moderate').trim().toLowerCase();
  if (val === 'low') return 'Low';
  if (val === 'high') return 'High';
  return 'Moderate';
}

function calculateLifestyleScore(record) {
  if (!record) return null;

  const sleep = Number(record.sleep_hours ?? 0);
  const steps = Number(record.daily_steps ?? 0);
  const water = Number(record.water_intake ?? 0);
  const exercise = Number(record.exercise_minutes ?? 0);
  const screen = Number(record.screen_time ?? 0);
  const stress = normalizeStress(record.stress_level);

  // Sleep (max 22 pts): optimal 7-9h
  let sleepScore = 0;
  if (sleep >= 7 && sleep <= 9) sleepScore = 22;
  else if (sleep >= 6 && sleep < 7) sleepScore = 15;
  else if (sleep > 9 && sleep <= 10) sleepScore = 17;
  else if (sleep >= 5) sleepScore = 9;
  else sleepScore = 4;

  // Steps (max 20 pts): optimal >= 8000
  let stepsScore = Math.min(20, Math.round((steps / 8000) * 20));

  // Water (max 18 pts): optimal >= 2.2L
  let waterScore = Math.min(18, Math.round((water / 2.2) * 18));

  // Exercise (max 16 pts): optimal >= 30m
  let exerciseScore = Math.min(16, Math.round((exercise / 30) * 16));

  // Screen time (max 12 pts): <= 4h is best, > 9h lowers score
  let screenScore = 12;
  if (screen > 4) {
    screenScore = Math.max(2, Math.round(12 - (screen - 4) * 1.8));
  }

  // Stress (max 12 pts)
  const stressScore = stress === 'Low' ? 12 : stress === 'Moderate' ? 8 : 3;

  const total = Math.max(0, Math.min(100, sleepScore + stepsScore + waterScore + exerciseScore + screenScore + stressScore));

  let label = 'Needs Attention';
  if (total >= 80) label = 'Strong Balance';
  else if (total >= 60) label = 'Moderate Balance';

  return {
    score: total,
    label,
    breakdown: {
      sleep: sleepScore,
      steps: stepsScore,
      water: waterScore,
      exercise: exerciseScore,
      screen: screenScore,
      stress: stressScore,
    },
  };
}

/**
 * Evaluates how the user's latest lifestyle metrics relate educationally
 * to each of the 6 physiological systems.
 */
function evaluateBodySystemConnections(record) {
  if (!record) {
    return {
      cardiovascular: { status: 'No Data', tone: 'neutral', summary: 'Log your daily movement, sleep, and stress to see lifestyle connections.' },
      respiratory: { status: 'No Data', tone: 'neutral', summary: 'Log exercise and daily steps to view respiratory lifestyle factors.' },
      muscular: { status: 'No Data', tone: 'neutral', summary: 'Log exercise, water, and sleep to view muscular recovery connections.' },
      skeletal: { status: 'No Data', tone: 'neutral', summary: 'Log daily steps and screen posture breaks to explore skeletal support.' },
      nervous: { status: 'No Data', tone: 'neutral', summary: 'Log sleep, screen time, and stress to explore nervous system balance.' },
      digestive: { status: 'No Data', tone: 'neutral', summary: 'Log water intake, food habits, and stress to explore digestive connections.' },
    };
  }

  const sleep = Number(record.sleep_hours ?? 0);
  const steps = Number(record.daily_steps ?? 0);
  const water = Number(record.water_intake ?? 0);
  const exercise = Number(record.exercise_minutes ?? 0);
  const screen = Number(record.screen_time ?? 0);
  const stress = normalizeStress(record.stress_level);

  const cardioPositive = (steps >= 6500 || exercise >= 25) && sleep >= 6.5 && stress !== 'High';
  const cardioWarn = steps < 4000 && exercise < 15;
  const cardiovascular = {
    status: cardioPositive ? 'Well Supported' : cardioWarn ? 'Needs Movement' : 'Moderate Support',
    tone: cardioPositive ? 'positive' : cardioWarn ? 'warning' : 'moderate',
    summary: cardioPositive
      ? `${steps.toLocaleString()} steps and ${exercise} min of exercise support steady daily circulation.`
      : `Increasing daily steps (${steps.toLocaleString()}) or adding brisk walking can better support cardiovascular stamina.`,
  };

  const respPositive = exercise >= 20 && screen <= 7;
  const respiratory = {
    status: respPositive ? 'Well Supported' : exercise < 10 ? 'Needs Aerobic Activity' : 'Moderate Support',
    tone: respPositive ? 'positive' : exercise < 10 ? 'warning' : 'moderate',
    summary: respPositive
      ? `${exercise} min of active movement encourages deeper breathing and endurance.`
      : `Adding 20–30 minutes of brisk walking or aerobic movement helps exercise respiratory capacity.`,
  };

  const muscPositive = exercise >= 20 && sleep >= 7 && water >= 1.8;
  const muscular = {
    status: muscPositive ? 'Well Supported' : sleep < 6 || exercise === 0 ? 'Needs Recovery & Activity' : 'Moderate Support',
    tone: muscPositive ? 'positive' : sleep < 6 || exercise === 0 ? 'warning' : 'moderate',
    summary: muscPositive
      ? `Balanced movement (${exercise} min), hydration (${water}L), and ${sleep}h sleep support muscle maintenance.`
      : `Muscles benefit from both gentle daily activity (${exercise} min logged) and 7–9 hours of sleep recovery.`,
  };

  const skelPositive = steps >= 6000 && screen <= 6.5;
  const skeletal = {
    status: skelPositive ? 'Well Supported' : steps < 4000 || screen > 8 ? 'Needs Posture & Steps' : 'Moderate Support',
    tone: skelPositive ? 'positive' : steps < 4000 || screen > 8 ? 'warning' : 'moderate',
    summary: skelPositive
      ? `${steps.toLocaleString()} weight-bearing steps help stimulate everyday bone and joint resilience.`
      : `Aim for more weight-bearing walking and regular posture breaks from ${screen}h of screen time.`,
  };

  const nervPositive = sleep >= 7 && screen <= 6 && stress !== 'High';
  const nervWarn = sleep < 6 || stress === 'High' || screen >= 8;
  const nervous = {
    status: nervPositive ? 'Well Supported' : nervWarn ? 'High Mental Load' : 'Moderate Support',
    tone: nervPositive ? 'positive' : nervWarn ? 'warning' : 'moderate',
    summary: nervPositive
      ? `${sleep}h of sleep and ${stress.toLowerCase()} stress support calm focus and cognitive recovery.`
      : `With ${sleep}h sleep, ${screen}h screen time, and ${stress.toLowerCase()} stress, your nervous system may benefit from extra rest and offline breaks.`,
  };

  const digPositive = water >= 2 && steps >= 5000 && stress !== 'High';
  const digWarn = water < 1.5 || stress === 'High';
  const digestive = {
    status: digPositive ? 'Well Supported' : digWarn ? 'Needs Hydration & Calm' : 'Moderate Support',
    tone: digPositive ? 'positive' : digWarn ? 'warning' : 'moderate',
    summary: digPositive
      ? `${water}L of water and regular movement help support steady, comfortable digestion.`
      : `Increasing water above ${water}L and taking light post-meal walks can support smoother digestion.`,
  };

  return { cardiovascular, respiratory, muscular, skeletal, nervous, digestive };
}

function generateDashboardNotifications(record) {
  if (!record) {
    return [
      {
        id: 'welcome-log',
        type: 'info',
        title: 'Log Your First Daily Check-In',
        message: 'Record today’s sleep, water, steps, and stress so BODYVERSE can personalize your Digital Twin.',
      },
    ];
  }

  const alerts = [];
  if (Number(record.sleep_hours) < 6.5) {
    alerts.push({
      id: 'low-sleep',
      type: 'warning',
      title: 'Sleep Below 6.5 Hours',
      message: `You logged ${record.sleep_hours}h of sleep. Consistent 7–9h rest supports nervous system focus and muscle recovery.`,
    });
  }
  if (Number(record.water_intake) < 1.8) {
    alerts.push({
      id: 'low-water',
      type: 'warning',
      title: 'Hydration Reminder',
      message: `Only ${record.water_intake}L of water recorded. Sipping water steadily supports digestion and daytime alertness.`,
    });
  }
  if (Number(record.screen_time) >= 7.5) {
    alerts.push({
      id: 'high-screen',
      type: 'info',
      title: 'High Screen Exposure',
      message: `${record.screen_time}h of screen time logged. Try 20-20-20 eye breaks and standing stretches every hour.`,
    });
  }
  if (normalizeStress(record.stress_level) === 'High') {
    alerts.push({
      id: 'high-stress',
      type: 'warning',
      title: 'Elevated Stress Detected',
      message: 'High stress can affect both your nervous and digestive systems. A 5-minute breathing break or short walk may help.',
    });
  }
  if (alerts.length === 0) {
    alerts.push({
      id: 'great-balance',
      type: 'success',
      title: 'Balanced Routine Today',
      message: 'Your latest lifestyle log shows healthy hydration, rest, and movement habits across all six systems.',
    });
  }
  return alerts;
}

module.exports = {
  normalizeStress,
  calculateLifestyleScore,
  evaluateBodySystemConnections,
  generateDashboardNotifications,
};
