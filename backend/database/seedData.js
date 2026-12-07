const bcrypt = require('bcryptjs');
const { getDb } = require('./db');

const BODY_SYSTEMS_SEED = [
  {
    slug: 'cardiovascular',
    system_name: 'Cardiovascular System',
    organ_name: 'Heart & Blood Vessels',
    main_function: 'Circulates oxygen-rich blood, nutrients, and hormones throughout the body while helping remove metabolic waste.',
    description: 'Your heart and blood vessels work continuously to deliver energy and oxygen to every cell. Daily movement, sleep quality, stress management, and balanced nutrition all influence how efficiently your cardiovascular system handles everyday demands.',
    lifestyle_connections: JSON.stringify([
      'Physical activity & daily steps',
      'Regular aerobic exercise',
      'Sleep duration & recovery',
      'Stress management',
      'Balanced nutrition & hydration',
    ]),
    unhealthy_effects: JSON.stringify([
      'Prolonged sedentary habits may reduce circulatory efficiency and stamina over time.',
      'Chronic high stress can keep heart rate and tension elevated longer than needed.',
      'Persistently short sleep may interfere with nightly cardiovascular rest and recovery.',
    ]),
    healthy_suggestions: JSON.stringify([
      'Aim for regular brisk walking or 30+ minutes of moderate movement most days.',
      'Take short movement breaks every hour if you sit for long periods.',
      'Prioritize 7–9 hours of consistent sleep and practice calming breathing during stressful days.',
    ]),
  },
  {
    slug: 'respiratory',
    system_name: 'Respiratory System',
    organ_name: 'Lungs & Airways',
    main_function: 'Brings oxygen into the bloodstream and releases carbon dioxide produced by your cells.',
    description: 'Every breath fuels cellular energy. Regular aerobic activity helps train breathing efficiency and endurance, while hydration and posture support comfortable airflow.',
    lifestyle_connections: JSON.stringify([
      'Aerobic exercise & endurance',
      'Hydration for airway moisture',
      'Posture during screen time',
      'Stress & breathing rhythm',
    ]),
    unhealthy_effects: JSON.stringify([
      'Low physical activity can leave breathing endurance underdeveloped during exertion.',
      'Hunched posture during long screen sessions can restrict full chest expansion.',
      'High stress often triggers shallow, rapid breathing patterns.',
    ]),
    healthy_suggestions: JSON.stringify([
      'Include activities that gently elevate breathing, such as brisk walking, cycling, or swimming.',
      'Keep your screen at eye level and stretch your chest and shoulders regularly.',
      'Practice slow diaphragmatic breathing for 3–5 minutes when feeling tense.',
    ]),
  },
  {
    slug: 'muscular',
    system_name: 'Muscular System',
    organ_name: 'Skeletal Muscles',
    main_function: 'Enables movement, stabilizes posture, protects joints, and generates body heat.',
    description: 'Your muscles adapt directly to how you move, hydrate, eat protein-rich foods, and rest. Movement stimulates muscle maintenance, while sleep provides key recovery time.',
    lifestyle_connections: JSON.stringify([
      'Exercise & strength movement',
      'Daily step count',
      'Hydration & electrolytes',
      'Sleep recovery & protein intake',
    ]),
    unhealthy_effects: JSON.stringify([
      'Long periods without movement can lead to stiffness and reduced muscular endurance.',
      'Inadequate hydration may contribute to fatigue or muscle sluggishness.',
      'Too little sleep limits overnight tissue recovery after physical effort.',
    ]),
    healthy_suggestions: JSON.stringify([
      'Combine daily walking with 2–3 weekly sessions of bodyweight or resistance exercises.',
      'Drink water steadily throughout the day, especially around physical activity.',
      'Pair balanced meals with consistent sleep so muscles can recover properly.',
    ]),
  },
  {
    slug: 'skeletal',
    system_name: 'Skeletal System',
    organ_name: 'Bones & Joints',
    main_function: 'Provides structural support, protects vital organs, anchors muscles, and stores essential minerals.',
    description: 'Bones are living tissue that respond positively to weight-bearing movement like walking and strength training, supported by nutrient-rich food habits and healthy posture.',
    lifestyle_connections: JSON.stringify([
      'Weight-bearing steps & exercise',
      'Nutrient-dense food habits',
      'Posture & screen ergonomics',
      'Consistent sleep & recovery',
    ]),
    unhealthy_effects: JSON.stringify([
      'Minimal weight-bearing movement reduces the natural stimulus that keeps bones resilient.',
      'Extended screen time with poor ergonomics can strain neck, shoulder, and spine joints.',
      'Highly processed diets low in calcium and vitamin D-rich foods offer less structural support.',
    ]),
    healthy_suggestions: JSON.stringify([
      'Accumulate daily weight-bearing steps (such as walking or climbing stairs).',
      'Include calcium- and vitamin-rich whole foods in your regular meals.',
      'Set screen breaks every 45–60 minutes to stand, stretch, and reset your posture.',
    ]),
  },
  {
    slug: 'nervous',
    system_name: 'Nervous System',
    organ_name: 'Brain & Neural Network',
    main_function: 'Coordinates thoughts, focus, mood, reflexes, sensory processing, and communication across all body systems.',
    description: 'Your brain and nerves rely heavily on restorative sleep, manageable stress levels, balanced screen habits, and steady hydration to stay sharp, calm, and focused.',
    lifestyle_connections: JSON.stringify([
      'Sleep duration & circadian rhythm',
      'Screen time & blue-light exposure',
      'Stress level & mental rest',
      'Hydration & steady meals',
    ]),
    unhealthy_effects: JSON.stringify([
      'Short sleep can noticeably reduce focus, memory, mood stability, and reaction speed.',
      'Excessive screen time—especially late at night—may cause mental fatigue and disrupt sleep onset.',
      'Ongoing high stress keeps the nervous system in an alert state, draining mental energy.',
    ]),
    healthy_suggestions: JSON.stringify([
      'Protect a 7–9 hour sleep window and dim screens 45–60 minutes before bed.',
      'Use the 20-20-20 visual break rule during heavy screen work.',
      'Schedule short offline breaks, sunlight exposure, or mindfulness walks to reset stress.',
    ]),
  },
  {
    slug: 'digestive',
    system_name: 'Digestive System',
    organ_name: 'Stomach & Intestines',
    main_function: 'Breaks down food into usable energy and nutrients, absorbs water, and supports overall vitality.',
    description: 'Digestion works best with steady hydration, fiber-rich whole foods, regular physical movement, and lower stress levels—since stress and digestion are closely linked.',
    lifestyle_connections: JSON.stringify([
      'Food habits & fiber intake',
      'Daily water intake',
      'Light movement after meals',
      'Stress levels & sleep regularity',
    ]),
    unhealthy_effects: JSON.stringify([
      'Low water intake can slow digestive comfort and regularity.',
      'Frequent ultra-processed or irregular meals may cause energy spikes and dips.',
      'High stress and low movement can make digestion feel sluggish or uncomfortable.',
    ]),
    healthy_suggestions: JSON.stringify([
      'Aim for balanced meals with vegetables, fruits, whole grains, and steady protein.',
      'Sip water consistently across the day rather than all at once.',
      'Take a gentle 10–15 minute walk after meals to support comfortable digestion.',
    ]),
  },
];

/**
 * Seeds the 6 physiological systems and a clearly labelled Demo Account with 14 days of history.
 */
function seedDatabase() {
  const db = getDb();

  const insertSystem = db.prepare(`
    INSERT INTO body_systems (
      slug, system_name, organ_name, main_function, description,
      lifestyle_connections, unhealthy_effects, healthy_suggestions
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      system_name = excluded.system_name,
      organ_name = excluded.organ_name,
      main_function = excluded.main_function,
      description = excluded.description,
      lifestyle_connections = excluded.lifestyle_connections,
      unhealthy_effects = excluded.unhealthy_effects,
      healthy_suggestions = excluded.healthy_suggestions
  `);

  for (const sys of BODY_SYSTEMS_SEED) {
    insertSystem.run(
      sys.slug,
      sys.system_name,
      sys.organ_name,
      sys.main_function,
      sys.description,
      sys.lifestyle_connections,
      sys.unhealthy_effects,
      sys.healthy_suggestions
    );
  }

  // Create clearly labelled demo user if not present
  const existingDemo = db.prepare('SELECT id FROM users WHERE email = ?').get('demo@bodyverse.app');
  if (!existingDemo) {
    const passwordHash = bcrypt.hashSync('Demo@1234', 10);
    const result = db.prepare(`
      INSERT INTO users (
        name, email, password_hash, age, gender, height, weight,
        activity_level, food_habits, onboarding_completed, is_demo
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
    `).run(
      'Alex Rivera (Demo)',
      'demo@bodyverse.app',
      passwordHash,
      22,
      'Prefer not to say',
      173,
      68,
      'Moderate',
      'Balanced home-cooked meals, occasional snacks'
    );

    const demoUserId = result.lastInsertRowid;

    // Seed 14 days of lifestyle records (7 days previous week + 7 days current week)
    const sampleDays = [
      // Previous week (days -13 to -7)
      { offset: -13, sleep: 6.2, steps: 4800, water: 1.5, exercise: 15, screen: 7.5, stress: 'High', food: 'Skipped breakfast, takeout dinner' },
      { offset: -12, sleep: 6.5, steps: 5400, water: 1.8, exercise: 20, screen: 7.0, stress: 'Moderate', food: 'Light lunch, balanced dinner' },
      { offset: -11, sleep: 5.8, steps: 3900, water: 1.3, exercise: 0, screen: 8.5, stress: 'High', food: 'Fast food & coffee' },
      { offset: -10, sleep: 7.0, steps: 6200, water: 2.0, exercise: 25, screen: 6.5, stress: 'Moderate', food: 'Oats, rice bowl, veggies' },
      { offset: -9, sleep: 6.4, steps: 5100, water: 1.7, exercise: 15, screen: 7.2, stress: 'Moderate', food: 'Home cooked meals' },
      { offset: -8, sleep: 7.4, steps: 7100, water: 2.2, exercise: 30, screen: 5.8, stress: 'Low', food: 'Balanced protein & fruit' },
      { offset: -7, sleep: 7.2, steps: 6500, water: 2.1, exercise: 20, screen: 6.0, stress: 'Moderate', food: 'Whole grains & salad' },
      // Current week (days -6 to 0)
      { offset: -6, sleep: 7.1, steps: 6900, water: 2.2, exercise: 30, screen: 5.5, stress: 'Moderate', food: 'Balanced meals with greens' },
      { offset: -5, sleep: 7.5, steps: 7800, water: 2.4, exercise: 35, screen: 5.0, stress: 'Low', food: 'Oatmeal, grilled veggies & rice' },
      { offset: -4, sleep: 6.8, steps: 6400, water: 2.0, exercise: 20, screen: 6.2, stress: 'Moderate', food: 'Mixed home meals' },
      { offset: -3, sleep: 7.8, steps: 8600, water: 2.6, exercise: 45, screen: 4.8, stress: 'Low', food: 'High-fiber meals & fruit' },
      { offset: -2, sleep: 7.3, steps: 7900, water: 2.5, exercise: 35, screen: 5.2, stress: 'Low', food: 'Balanced protein, dal & veggies' },
      { offset: -1, sleep: 6.9, steps: 7200, water: 2.3, exercise: 25, screen: 5.9, stress: 'Moderate', food: 'Home meals, evening tea' },
      { offset: 0, sleep: 7.4, steps: 8150, water: 2.4, exercise: 40, screen: 4.9, stress: 'Low', food: 'Whole foods, fruits, balanced dinner' },
    ];

    const insertRecord = db.prepare(`
      INSERT INTO lifestyle_records (
        user_id, sleep_hours, daily_steps, water_intake, exercise_minutes,
        screen_time, stress_level, food_habits, physical_activity_level, notes, recorded_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?))
    `);

    for (const day of sampleDays) {
      const offsetExpr = day.offset === 0 ? '0 days' : `${day.offset} days`;
      const activityLevel = day.steps >= 8000 ? 'Active' : day.steps >= 5500 ? 'Moderate' : 'Light';
      insertRecord.run(
        demoUserId,
        day.sleep,
        day.steps,
        day.water,
        day.exercise,
        day.screen,
        day.stress,
        day.food,
        activityLevel,
        'Demo sample record',
        offsetExpr
      );
    }

    const demoAnalysis = {
      lifestyleSummary: 'Your recent routine shows solid momentum with 7.4 hours of sleep, 8,150 steps, and 40 minutes of exercise. Keeping screen time under 5 hours and maintaining steady hydration supports balanced daily energy.',
      sleepAnalysis: '7.4 hours falls within the generally recommended 7–9 hour range for adults, supporting memory consolidation and overnight physical recovery.',
      physicalActivityAnalysis: '8,150 daily steps and 40 minutes of structured exercise provide meaningful support for circulation, muscular endurance, and bone resilience.',
      hydrationAnalysis: '2.4 litres of water intake is well aligned with everyday hydration needs and supports digestion, focus, and muscle comfort.',
      stressAnalysis: 'Low perceived stress combined with regular movement helps keep your nervous system settled and supports steady digestion.',
      bodySystemConnections: [
        { system: 'Cardiovascular System', impact: 'Positive', detail: 'Consistent walking and 40 minutes of exercise actively support circulatory efficiency.' },
        { system: 'Nervous System', impact: 'Positive', detail: '7.4 hours of sleep and moderate screen habits support mental clarity and calm focus.' },
        { system: 'Muscular & Skeletal Systems', impact: 'Positive', detail: 'Weight-bearing steps and exercise stimulate muscle maintenance and bone resilience.' },
      ],
      improvementSuggestions: [
        'Keep a consistent bedtime within a 30-minute window even on weekends.',
        'Add short 2-minute stretch breaks during desk or study sessions.',
        'Continue pairing hydration with fiber-rich whole meals.',
      ],
      disclaimer: 'Educational wellness insights only — not a medical diagnosis or measurement of internal organ health.',
    };

    db.prepare(`
      INSERT INTO ai_analysis (user_id, input_snapshot, analysis_result, source)
      VALUES (?, ?, ?, 'rule-based')
    `).run(
      demoUserId,
      JSON.stringify(sampleDays[sampleDays.length - 1]),
      JSON.stringify(demoAnalysis)
    );

    db.prepare(`
      INSERT INTO chat_history (user_id, message, response, source)
      VALUES (?, ?, ?, 'rule-based')
    `).run(
      demoUserId,
      'How does sleep affect my body?',
      'Sleep is when your body shifts into repair and reset mode. Getting around 7–9 hours supports your nervous system (memory, focus, and mood), gives your muscular system recovery time after daily movement, and lets your cardiovascular system rest at a lower overnight pace. Consistently short sleep can make concentration harder and increase perceived stress. (Educational wellness guidance only — not medical advice.)'
    );
  }
}

module.exports = {
  seedDatabase,
};
