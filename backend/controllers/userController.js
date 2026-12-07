const { getDb } = require('../database/db');
const { parseOptionalNumber, validateLifestylePayload } = require('../utils/validation');

exports.getProfile = (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
};

exports.updateProfile = (req, res, next) => {
  try {
    const body = req.body || {};
    const db = getDb();

    const name = body.name ? String(body.name).trim() : req.user.name;
    if (!name || name.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Full name must be at least 2 characters.',
      });
    }

    const ageCheck = parseOptionalNumber(body.age, { min: 10, max: 120, label: 'Age' });
    if (ageCheck.error) return res.status(400).json({ success: false, message: ageCheck.error });

    const heightCheck = parseOptionalNumber(body.height, { min: 50, max: 260, label: 'Height (cm)' });
    if (heightCheck.error) return res.status(400).json({ success: false, message: heightCheck.error });

    const weightCheck = parseOptionalNumber(body.weight, { min: 20, max: 350, label: 'Weight (kg)' });
    if (weightCheck.error) return res.status(400).json({ success: false, message: weightCheck.error });

    const gender = body.gender !== undefined ? String(body.gender).trim().slice(0, 40) : req.user.gender;
    const activityLevel =
      body.activity_level !== undefined
        ? String(body.activity_level).trim().slice(0, 60)
        : req.user.activity_level;
    const foodHabits =
      body.food_habits !== undefined
        ? String(body.food_habits).trim().slice(0, 300)
        : req.user.food_habits;

    db.prepare(`
      UPDATE users
      SET name = ?,
          age = ?,
          gender = ?,
          height = ?,
          weight = ?,
          activity_level = ?,
          food_habits = ?,
          onboarding_completed = 1
      WHERE id = ?
    `).run(
      name,
      ageCheck.value,
      gender || null,
      heightCheck.value,
      weightCheck.value,
      activityLevel || 'Moderate',
      foodHabits || 'Balanced meals',
      req.user.id
    );

    // If onboarding submits baseline lifestyle fields, record an initial check-in when requested or when user has none
    let createdInitialRecord = null;
    if (body.initialLifestyle && typeof body.initialLifestyle === 'object') {
      const validated = validateLifestylePayload({
        ...body.initialLifestyle,
        food_habits: body.initialLifestyle.food_habits || foodHabits,
        physical_activity_level: body.initialLifestyle.physical_activity_level || activityLevel,
      });

      if (validated.error) {
        return res.status(400).json({ success: false, message: validated.error });
      }

      const d = validated.data;
      const insertRes = db
        .prepare(`
          INSERT INTO lifestyle_records (
            user_id, sleep_hours, daily_steps, water_intake, exercise_minutes,
            screen_time, stress_level, food_habits, physical_activity_level, notes
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .run(
          req.user.id,
          d.sleep_hours,
          d.daily_steps,
          d.water_intake,
          d.exercise_minutes,
          d.screen_time,
          d.stress_level,
          d.food_habits,
          d.physical_activity_level,
          'Baseline onboarding profile'
        );

      createdInitialRecord = db
        .prepare('SELECT * FROM lifestyle_records WHERE id = ?')
        .get(insertRes.lastInsertRowid);
    }

    const updatedUser = db
      .prepare(
        'SELECT id, name, email, age, gender, height, weight, activity_level, food_habits, onboarding_completed, is_demo, created_at FROM users WHERE id = ?'
      )
      .get(req.user.id);

    return res.status(200).json({
      success: true,
      message: 'Profile saved successfully.',
      user: updatedUser,
      initialRecord: createdInitialRecord,
    });
  } catch (err) {
    next(err);
  }
};
