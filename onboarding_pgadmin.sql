CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(160) NOT NULL UNIQUE,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(160) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role INTEGER DEFAULT 1,
    status INTEGER DEFAULT 1,
    profile_photo TEXT,
    profile_bio TEXT,
    notifications_enabled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS username VARCHAR(160);

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS name VARCHAR(120);

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS phone VARCHAR(20);

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS role INTEGER DEFAULT 1;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS status INTEGER DEFAULT 1;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS profile_photo TEXT;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS profile_bio TEXT;

ALTER TABLE users
    ADD COLUMN IF NOT EXISTS notifications_enabled BOOLEAN DEFAULT FALSE;

UPDATE users
SET username = email
WHERE username IS NULL;

UPDATE users
SET name = email
WHERE name IS NULL;

ALTER TABLE users
    ALTER COLUMN username SET NOT NULL;

ALTER TABLE users
    ALTER COLUMN name SET NOT NULL;

CREATE TABLE IF NOT EXISTS onboarding_steps (
    step_id SERIAL PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    description TEXT NOT NULL,
    instruction TEXT NOT NULL,
    action_label VARCHAR(80) DEFAULT 'Complete step',
    step_order INTEGER NOT NULL UNIQUE,
    is_required BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS progress_tracking (
    progress_id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    step_id INTEGER NOT NULL REFERENCES onboarding_steps(step_id) ON DELETE CASCADE,
    status VARCHAR(24) DEFAULT 'PENDING',
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, step_id)
);

INSERT INTO onboarding_steps
    (title, description, instruction, action_label, step_order, is_required)
VALUES
    (
        'Account setup',
        'Start with verified user details so onboarding progress can be saved.',
        'Confirm your name, phone number, and email before moving ahead.',
        'Account verified',
        1,
        TRUE
    ),
    (
        'Profile configuration',
        'Complete your profile and upload a clear photo for identification.',
        'Open My Profile, add a photo, save details, then mark this step complete.',
        'Profile configured',
        2,
        TRUE
    ),
    (
        'Feature introduction',
        'Explore the main app features before daily use.',
        'Open Dashboard, Workflow, Guidance, Preferences, and My Profile once.',
        'Features reviewed',
        3,
        TRUE
    ),
    (
        'Progress tracking',
        'Review your completion percentage, current step, and pending steps.',
        'Open Workflow and check the progress card before marking this step complete.',
        'Progress reviewed',
        4,
        TRUE
    ),
    (
        'Intelligent help assistance',
        'Ask a help question and read guidance related to onboarding.',
        'Open Guidance and search questions like "How to complete onboarding?" or "Steps to configure profile".',
        'Help reviewed',
        5,
        TRUE
    )
ON CONFLICT (step_order) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    instruction = EXCLUDED.instruction,
    action_label = EXCLUDED.action_label,
    is_required = EXCLUDED.is_required;

INSERT INTO users
    (username, name, phone, email, password, role, status, profile_bio, notifications_enabled)
VALUES
    ('admin', 'Admin User', '9999999999', 'admin@gmail.com', 'admin123', 2, 1, 'Admin profile for onboarding workflow review.', FALSE)
ON CONFLICT (email) DO UPDATE SET
    username = EXCLUDED.username,
    name = EXCLUDED.name,
    phone = EXCLUDED.phone,
    role = 2,
    status = 1,
    profile_bio = EXCLUDED.profile_bio,
    notifications_enabled = EXCLUDED.notifications_enabled;

CREATE INDEX IF NOT EXISTS idx_progress_user_id
    ON progress_tracking(user_id);

CREATE INDEX IF NOT EXISTS idx_progress_step_id
    ON progress_tracking(step_id);

CREATE INDEX IF NOT EXISTS idx_onboarding_steps_order
    ON onboarding_steps(step_order);

-- Example: mark one step complete for user_id 1
-- INSERT INTO progress_tracking (user_id, step_id, status, completed_at)
-- VALUES (1, 1, 'COMPLETED', CURRENT_TIMESTAMP)
-- ON CONFLICT (user_id, step_id) DO UPDATE SET
--     status = 'COMPLETED',
--     completed_at = CURRENT_TIMESTAMP;
