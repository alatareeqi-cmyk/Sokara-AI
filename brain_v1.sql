
-- Sokara AI - Brain Infrastructure V1
-- إضافة جداول جديدة دون المساس بالبيانات الحالية

PRAGMA foreign_keys = ON;

-- 1. المهام
CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK(status IN ('pending','planning','running','paused','completed','failed','cancelled')),
    priority TEXT NOT NULL DEFAULT 'normal'
        CHECK(priority IN ('low','normal','high','urgent')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    completed_at TEXT
);

-- 2. خطوات تنفيذ المهام
CREATE TABLE IF NOT EXISTS task_steps (
    id TEXT PRIMARY KEY,
    task_id TEXT NOT NULL,
    step_order INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK(status IN ('pending','running','completed','failed','skipped')),
    result TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY(task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    UNIQUE(task_id, step_order)
);

-- 3. الوكلاء المتخصصون
CREATE TABLE IF NOT EXISTS agents (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    description TEXT,
    instructions TEXT,
    enabled INTEGER NOT NULL DEFAULT 1
        CHECK(enabled IN (0,1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 4. تشغيل الوكلاء
CREATE TABLE IF NOT EXISTS agent_runs (
    id TEXT PRIMARY KEY,
    agent_id TEXT NOT NULL,
    task_id TEXT,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK(status IN ('pending','running','completed','failed','cancelled')),
    input_data TEXT,
    output_data TEXT,
    error_message TEXT,
    started_at TEXT,
    finished_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY(agent_id) REFERENCES agents(id) ON DELETE RESTRICT,
    FOREIGN KEY(task_id) REFERENCES tasks(id) ON DELETE SET NULL
);

-- 5. سجل الأدوات
CREATE TABLE IF NOT EXISTS tools (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    category TEXT,
    enabled INTEGER NOT NULL DEFAULT 0
        CHECK(enabled IN (0,1)),
    requires_approval INTEGER NOT NULL DEFAULT 1
        CHECK(requires_approval IN (0,1)),
    configuration TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 6. الصلاحيات والموافقات
CREATE TABLE IF NOT EXISTS permissions (
    id TEXT PRIMARY KEY,
    permission_key TEXT NOT NULL UNIQUE,
    description TEXT,
    enabled INTEGER NOT NULL DEFAULT 0
        CHECK(enabled IN (0,1)),
    requires_confirmation INTEGER NOT NULL DEFAULT 1
        CHECK(requires_confirmation IN (0,1)),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 7. المعرفة المكتسبة
CREATE TABLE IF NOT EXISTS knowledge (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT,
    source TEXT,
    confidence REAL NOT NULL DEFAULT 0.5
        CHECK(confidence >= 0 AND confidence <= 1),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 8. تقييم الأداء والأخطاء
CREATE TABLE IF NOT EXISTS evaluations (
    id TEXT PRIMARY KEY,
    task_id TEXT,
    agent_run_id TEXT,
    score REAL
        CHECK(score IS NULL OR (score >= 0 AND score <= 1)),
    feedback TEXT,
    error_type TEXT,
    improvement_note TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY(task_id) REFERENCES tasks(id) ON DELETE SET NULL,
    FOREIGN KEY(agent_run_id) REFERENCES agent_runs(id) ON DELETE SET NULL
);

-- 9. المهام المجدولة
CREATE TABLE IF NOT EXISTS scheduled_tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    instruction TEXT NOT NULL,
    schedule_type TEXT NOT NULL DEFAULT 'once'
        CHECK(schedule_type IN ('once','daily','weekly','monthly','conditional')),
    run_at TEXT,
    next_run_at TEXT,
    enabled INTEGER NOT NULL DEFAULT 1
        CHECK(enabled IN (0,1)),
    last_run_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 10. سجل العمليات
CREATE TABLE IF NOT EXISTS activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    entity_type TEXT,
    entity_id TEXT,
    details TEXT,
    result TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- الفهارس
CREATE INDEX IF NOT EXISTS idx_tasks_status
ON tasks(status, priority);

CREATE INDEX IF NOT EXISTS idx_task_steps_task
ON task_steps(task_id, step_order);

CREATE INDEX IF NOT EXISTS idx_agent_runs_agent
ON agent_runs(agent_id, created_at);

CREATE INDEX IF NOT EXISTS idx_agent_runs_task
ON agent_runs(task_id);

CREATE INDEX IF NOT EXISTS idx_knowledge_category
ON knowledge(category);

CREATE INDEX IF NOT EXISTS idx_evaluations_task
ON evaluations(task_id, created_at);

CREATE INDEX IF NOT EXISTS idx_scheduled_next_run
ON scheduled_tasks(enabled, next_run_at);

CREATE INDEX IF NOT EXISTS idx_activity_created
ON activity_logs(created_at);


-- Phase 4: owner approvals and immutable-style security audit trail
CREATE TABLE IF NOT EXISTS approval_requests (
    id TEXT PRIMARY KEY,
    permission_key TEXT NOT NULL,
    requested_action TEXT NOT NULL,
    context TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','expired')),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    decided_at TEXT
);

CREATE TABLE IF NOT EXISTS security_audit (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    resource TEXT,
    details TEXT,
    result TEXT NOT NULL DEFAULT 'success',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
