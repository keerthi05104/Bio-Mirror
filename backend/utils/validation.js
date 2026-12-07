function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  return null;
}

function parseOptionalNumber(value, { min, max, label }) {
  if (value === undefined || value === null || value === '') {
    return { value: null };
  }
  const num = Number(value);
  if (Number.isNaN(num) || num < min || num > max) {
    return { error: `${label} must be a number between ${min} and ${max}.` };
  }
  return { value: num };
}

function validateLifestylePayload(body) {
  const sleep = Number(body.sleep_hours);
  if (Number.isNaN(sleep) || sleep < 0 || sleep > 24) {
    return { error: 'Sleep duration must be between 0 and 24 hours.' };
  }

  const steps = Number(body.daily_steps);
  if (Number.isNaN(steps) || steps < 0 || steps > 100000) {
    return { error: 'Daily step count must be between 0 and 100,000.' };
  }

  const water = Number(body.water_intake);
  if (Number.isNaN(water) || water < 0 || water > 15) {
    return { error: 'Water intake must be between 0 and 15 litres.' };
  }

  const exercise = Number(body.exercise_minutes ?? 0);
  if (Number.isNaN(exercise) || exercise < 0 || exercise > 600) {
    return { error: 'Exercise duration must be between 0 and 600 minutes.' };
  }

  const screen = Number(body.screen_time ?? 0);
  if (Number.isNaN(screen) || screen < 0 || screen > 24) {
    return { error: 'Screen time must be between 0 and 24 hours.' };
  }

  const allowedStress = ['Low', 'Moderate', 'High'];
  const rawStress = String(body.stress_level || 'Moderate').trim();
  const normalizedStress =
    allowedStress.find((s) => s.toLowerCase() === rawStress.toLowerCase()) || null;
  if (!normalizedStress) {
    return { error: 'Stress level must be Low, Moderate, or High.' };
  }

  return {
    data: {
      sleep_hours: Number(sleep.toFixed(1)),
      daily_steps: Math.round(steps),
      water_intake: Number(water.toFixed(2)),
      exercise_minutes: Math.round(exercise),
      screen_time: Number(screen.toFixed(1)),
      stress_level: normalizedStress,
      food_habits: String(body.food_habits || 'Balanced meals').trim().slice(0, 300),
      physical_activity_level: String(body.physical_activity_level || 'Moderate').trim().slice(0, 60),
      notes: String(body.notes || '').trim().slice(0, 500),
      recorded_at: body.recorded_at ? String(body.recorded_at).trim() : null,
    },
  };
}

module.exports = {
  isValidEmail,
  validatePassword,
  parseOptionalNumber,
  validateLifestylePayload,
};
