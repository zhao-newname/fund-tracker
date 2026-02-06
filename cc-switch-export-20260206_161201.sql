-- CC Switch SQLite 导出
-- 生成时间: 2026-02-06 08:12:21
-- user_version: 3
PRAGMA foreign_keys=OFF;
PRAGMA user_version=3;
BEGIN TRANSACTION;
CREATE TABLE mcp_servers (
            id TEXT PRIMARY KEY, name TEXT NOT NULL, server_config TEXT NOT NULL,
            description TEXT, homepage TEXT, docs TEXT, tags TEXT NOT NULL DEFAULT '[]',
            enabled_claude BOOLEAN NOT NULL DEFAULT 0, enabled_codex BOOLEAN NOT NULL DEFAULT 0,
            enabled_gemini BOOLEAN NOT NULL DEFAULT 0
        );
CREATE TABLE model_pricing (
            model_id TEXT PRIMARY KEY, display_name TEXT NOT NULL,
            input_cost_per_million TEXT NOT NULL, output_cost_per_million TEXT NOT NULL,
            cache_read_cost_per_million TEXT NOT NULL DEFAULT '0',
            cache_creation_cost_per_million TEXT NOT NULL DEFAULT '0'
        );
CREATE TABLE prompts (
            id TEXT NOT NULL, app_type TEXT NOT NULL, name TEXT NOT NULL, content TEXT NOT NULL,
            description TEXT, enabled BOOLEAN NOT NULL DEFAULT 1, created_at INTEGER, updated_at INTEGER,
            PRIMARY KEY (id, app_type)
        );
CREATE TABLE provider_endpoints (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                provider_id TEXT NOT NULL,
                app_type TEXT NOT NULL,
                url TEXT NOT NULL,
                added_at INTEGER,
                FOREIGN KEY (provider_id, app_type) REFERENCES providers(id, app_type) ON DELETE CASCADE
            );
CREATE TABLE provider_health (
            provider_id TEXT NOT NULL, app_type TEXT NOT NULL, is_healthy INTEGER NOT NULL DEFAULT 1,
            consecutive_failures INTEGER NOT NULL DEFAULT 0, last_success_at TEXT, last_failure_at TEXT,
            last_error TEXT, updated_at TEXT NOT NULL,
            PRIMARY KEY (provider_id, app_type),
            FOREIGN KEY (provider_id, app_type) REFERENCES providers(id, app_type) ON DELETE CASCADE
        );
CREATE TABLE providers (
                id TEXT NOT NULL,
                app_type TEXT NOT NULL,
                name TEXT NOT NULL,
                settings_config TEXT NOT NULL,
                website_url TEXT,
                category TEXT,
                created_at INTEGER,
                sort_index INTEGER,
                notes TEXT,
                icon TEXT,
                icon_color TEXT,
                meta TEXT NOT NULL DEFAULT '{}',
                is_current BOOLEAN NOT NULL DEFAULT 0,
                in_failover_queue BOOLEAN NOT NULL DEFAULT 0, "cost_multiplier" TEXT NOT NULL DEFAULT '1.0', "limit_daily_usd" TEXT, "limit_monthly_usd" TEXT, "provider_type" TEXT,
                PRIMARY KEY (id, app_type)
            );
CREATE TABLE proxy_config (
            app_type TEXT PRIMARY KEY CHECK (app_type IN ('claude','codex','gemini')),
            proxy_enabled INTEGER NOT NULL DEFAULT 0, listen_address TEXT NOT NULL DEFAULT '127.0.0.1',
            listen_port INTEGER NOT NULL DEFAULT 5000, enable_logging INTEGER NOT NULL DEFAULT 1,
            enabled INTEGER NOT NULL DEFAULT 0, auto_failover_enabled INTEGER NOT NULL DEFAULT 0,
            max_retries INTEGER NOT NULL DEFAULT 3, streaming_first_byte_timeout INTEGER NOT NULL DEFAULT 60,
            streaming_idle_timeout INTEGER NOT NULL DEFAULT 120, non_streaming_timeout INTEGER NOT NULL DEFAULT 600,
            circuit_failure_threshold INTEGER NOT NULL DEFAULT 4, circuit_success_threshold INTEGER NOT NULL DEFAULT 2,
            circuit_timeout_seconds INTEGER NOT NULL DEFAULT 60, circuit_error_rate_threshold REAL NOT NULL DEFAULT 0.6,
            circuit_min_requests INTEGER NOT NULL DEFAULT 10,
            created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        , live_takeover_active INTEGER NOT NULL DEFAULT 0);
CREATE TABLE proxy_live_backup (
            app_type TEXT PRIMARY KEY, original_config TEXT NOT NULL, backed_up_at TEXT NOT NULL
        );
CREATE TABLE proxy_request_logs (
            request_id TEXT PRIMARY KEY, provider_id TEXT NOT NULL, app_type TEXT NOT NULL, model TEXT NOT NULL,
            input_tokens INTEGER NOT NULL DEFAULT 0, output_tokens INTEGER NOT NULL DEFAULT 0,
            cache_read_tokens INTEGER NOT NULL DEFAULT 0, cache_creation_tokens INTEGER NOT NULL DEFAULT 0,
            input_cost_usd TEXT NOT NULL DEFAULT '0', output_cost_usd TEXT NOT NULL DEFAULT '0',
            cache_read_cost_usd TEXT NOT NULL DEFAULT '0', cache_creation_cost_usd TEXT NOT NULL DEFAULT '0',
            total_cost_usd TEXT NOT NULL DEFAULT '0', latency_ms INTEGER NOT NULL, first_token_ms INTEGER,
            duration_ms INTEGER, status_code INTEGER NOT NULL, error_message TEXT, session_id TEXT,
            provider_type TEXT, is_streaming INTEGER NOT NULL DEFAULT 0,
            cost_multiplier TEXT NOT NULL DEFAULT '1.0', created_at INTEGER NOT NULL
        );
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE skill_repos (
            owner TEXT NOT NULL, name TEXT NOT NULL, branch TEXT NOT NULL DEFAULT 'main',
            enabled BOOLEAN NOT NULL DEFAULT 1, PRIMARY KEY (owner, name)
        );
CREATE TABLE skills (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            directory TEXT NOT NULL,
            repo_owner TEXT,
            repo_name TEXT,
            repo_branch TEXT DEFAULT 'main',
            readme_url TEXT,
            enabled_claude BOOLEAN NOT NULL DEFAULT 0,
            enabled_codex BOOLEAN NOT NULL DEFAULT 0,
            enabled_gemini BOOLEAN NOT NULL DEFAULT 0,
            installed_at INTEGER NOT NULL DEFAULT 0
        );
CREATE TABLE stream_check_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT, provider_id TEXT NOT NULL, provider_name TEXT NOT NULL,
            app_type TEXT NOT NULL, status TEXT NOT NULL, success INTEGER NOT NULL, message TEXT NOT NULL,
            response_time_ms INTEGER, http_status INTEGER, model_used TEXT,
            retry_count INTEGER DEFAULT 0, tested_at INTEGER NOT NULL
        );
CREATE INDEX idx_providers_failover
             ON providers(app_type, in_failover_queue, sort_index);
CREATE INDEX idx_request_logs_created_at ON proxy_request_logs(created_at);
CREATE INDEX idx_request_logs_model ON proxy_request_logs(model);
CREATE INDEX idx_request_logs_provider ON proxy_request_logs(provider_id, app_type);
CREATE INDEX idx_request_logs_session ON proxy_request_logs(session_id);
CREATE INDEX idx_request_logs_status ON proxy_request_logs(status_code);
CREATE INDEX idx_stream_check_logs_provider
             ON stream_check_logs(app_type, provider_id, tested_at DESC);
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('claude-opus-4-5-20251101', 'Claude Opus 4.5', '5', '25', '0.50', '6.25');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('claude-sonnet-4-5-20250929', 'Claude Sonnet 4.5', '3', '15', '0.30', '3.75');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('claude-haiku-4-5-20251001', 'Claude Haiku 4.5', '1', '5', '0.10', '1.25');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('claude-opus-4-20250514', 'Claude Opus 4', '15', '75', '1.50', '18.75');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('claude-opus-4-1-20250805', 'Claude Opus 4.1', '15', '75', '1.50', '18.75');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('claude-sonnet-4-20250514', 'Claude Sonnet 4', '3', '15', '0.30', '3.75');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('claude-3-5-haiku-20241022', 'Claude 3.5 Haiku', '0.80', '4', '0.08', '1');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('claude-3-5-sonnet-20241022', 'Claude 3.5 Sonnet', '3', '15', '0.30', '3.75');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.2', 'GPT-5.2', '1.75', '14', '0.175', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.2-low', 'GPT-5.2', '1.75', '14', '0.175', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.2-medium', 'GPT-5.2', '1.75', '14', '0.175', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.2-high', 'GPT-5.2', '1.75', '14', '0.175', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.2-xhigh', 'GPT-5.2', '1.75', '14', '0.175', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.2-codex', 'GPT-5.2 Codex', '1.75', '14', '0.175', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.2-codex-low', 'GPT-5.2 Codex', '1.75', '14', '0.175', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.2-codex-medium', 'GPT-5.2 Codex', '1.75', '14', '0.175', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.2-codex-high', 'GPT-5.2 Codex', '1.75', '14', '0.175', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.2-codex-xhigh', 'GPT-5.2 Codex', '1.75', '14', '0.175', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.1', 'GPT-5.1', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.1-low', 'GPT-5.1', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.1-medium', 'GPT-5.1', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.1-high', 'GPT-5.1', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.1-minimal', 'GPT-5.1', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.1-codex', 'GPT-5.1 Codex', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.1-codex-mini', 'GPT-5.1 Codex', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.1-codex-max', 'GPT-5.1 Codex', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.1-codex-max-high', 'GPT-5.1 Codex', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5.1-codex-max-xhigh', 'GPT-5.1 Codex', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5', 'GPT-5', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5-low', 'GPT-5', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5-medium', 'GPT-5', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5-high', 'GPT-5', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5-minimal', 'GPT-5', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5-codex', 'GPT-5 Codex', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5-codex-low', 'GPT-5 Codex', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5-codex-medium', 'GPT-5 Codex', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5-codex-high', 'GPT-5 Codex', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5-codex-mini', 'GPT-5 Codex', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5-codex-mini-medium', 'GPT-5 Codex', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gpt-5-codex-mini-high', 'GPT-5 Codex', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gemini-3-pro-preview', 'Gemini 3 Pro Preview', '2', '12', '0.2', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gemini-3-flash-preview', 'Gemini 3 Flash Preview', '0.5', '3', '0.05', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gemini-2.5-pro', 'Gemini 2.5 Pro', '1.25', '10', '0.125', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('gemini-2.5-flash', 'Gemini 2.5 Flash', '0.3', '2.5', '0.03', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('doubao-seed-code', 'Doubao Seed Code', '1.20', '8.00', '0.24', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('deepseek-v3.2', 'DeepSeek V3.2', '2.00', '3.00', '0.40', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('deepseek-v3.1', 'DeepSeek V3.1', '4.00', '12.00', '0.80', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('deepseek-v3', 'DeepSeek V3', '2.00', '8.00', '0.40', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('kimi-k2-thinking', 'Kimi K2 Thinking', '4.00', '16.00', '1.00', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('kimi-k2-0905', 'Kimi K2', '4.00', '16.00', '1.00', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('kimi-k2-turbo', 'Kimi K2 Turbo', '8.00', '58.00', '1.00', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('minimax-m2.1', 'MiniMax M2.1', '2.10', '8.40', '0.21', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('minimax-m2.1-lightning', 'MiniMax M2.1 Lightning', '2.10', '16.80', '0.21', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('minimax-m2', 'MiniMax M2', '2.10', '8.40', '0.21', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('glm-4.7', 'GLM-4.7', '2.00', '8.00', '0.40', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('glm-4.6', 'GLM-4.6', '2.00', '8.00', '0.40', '0');
INSERT INTO "model_pricing" ("model_id", "display_name", "input_cost_per_million", "output_cost_per_million", "cache_read_cost_per_million", "cache_creation_cost_per_million") VALUES ('mimo-v2-flash', 'Mimo V2 Flash', '0', '0', '0', '0');
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (2, '325fbc45-da5f-4a88-8f00-2c403efffd7e', 'claude', 'https://wzw.de5.net', 1768183156849);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (5, 'e08c2bc4-9cc0-4568-97f5-fd3fc044cd28', 'claude', 'https://runanytime.hxi.me', 1768186910168);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (10, 'e25a2ea4-c036-4327-b844-1132582b7730', 'claude', 'https://icat.pp.ua', 1768549675208);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (12, '21dc3e53-ecd3-4f88-915e-54239591b5f6', 'claude', 'https://linuxdoapi-api-wow.223387.xyz', 1769998652910);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (13, '12e57397-5d73-4f6d-b4f1-d806bcc26180', 'claude', 'https://elysiver.h-e.top', 1770001692538);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (15, 'cf92d02a-fbb1-4802-8d6e-cd41caec7cdf', 'claude', 'https://kfc-api.sxxe.net', 1770002395993);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (16, '7a3223fb-ce64-48bc-b8e6-9cc07ce6bd82', 'codex', 'https://newapi.sorai.me/v1', 1770013798233);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (17, 'bb82053e-ab43-4b99-947e-69285ea3ada0', 'codex', 'https://ai.qaq.al/v1', 1770015384068);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (18, '38f39403-8921-41c6-a0b3-f8a1b24ec469', 'codex', 'https://new-api.xt-url.com/v1', 1770016728682);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (19, '39f56b92-b4df-4ac6-9fb5-906f7e664361', 'codex', 'https://api.dx001.ggff.net/v1', 1770017094533);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (20, 'a0bc0b7a-19b6-47f7-9b3d-e9fa7fdd3c95', 'claude', 'https://api.feisakura.fun', 1770019521269);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (21, 'c3c39519-a6a7-49a7-9909-39d304acb919', 'claude', 'https://api.feisakura.fun', 1770019828875);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (22, 'edbf5396-ebe8-47c9-8508-2d522ab020ae', 'claude', 'https://newapi.websee.top', 1770090017597);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (23, '70b720ac-ae92-444e-8bc0-07a247dbbb05', 'claude', 'https://api.daiju.live', 1770117864604);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (24, '6ef2b3ab-b31d-4b9e-ad5d-55d10b3ad3df', 'codex', 'https://ai.muapi.cn', 1770169219235);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (25, '9ba9fe46-34b4-403f-98c4-1a9941431337', 'codex', 'https://npcodex.kiroxubei.tech/v1', 1770170226266);
INSERT INTO "provider_endpoints" ("id", "provider_id", "app_type", "url", "added_at") VALUES (26, 'bd2f71a9-1e62-46cc-b449-a53483ee2d92', 'claude', 'https://api.freestyle.cc.cd', 1770277903216);
INSERT INTO "provider_health" ("provider_id", "app_type", "is_healthy", "consecutive_failures", "last_success_at", "last_failure_at", "last_error", "updated_at") VALUES ('a0bc0b7a-19b6-47f7-9b3d-e9fa7fdd3c95', 'claude', 1, 0, '2026-02-02T08:05:32.148127692+00:00', NULL, NULL, '2026-02-02T08:05:32.148127692+00:00');
INSERT INTO "provider_health" ("provider_id", "app_type", "is_healthy", "consecutive_failures", "last_success_at", "last_failure_at", "last_error", "updated_at") VALUES ('12e57397-5d73-4f6d-b4f1-d806bcc26180', 'claude', 1, 0, '2026-02-06T06:53:39.078884729+00:00', NULL, NULL, '2026-02-06T06:53:39.078884729+00:00');
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('325fbc45-da5f-4a88-8f00-2c403efffd7e', 'claude', 'WONG公益站', '{"enabledPlugins":{"document-skills@anthropic-agent-skills":true,"superpowers@claude-plugins-official":true},"env":{"ANTHROPIC_AUTH_TOKEN":"sk-BtNuexVXPk0N4xiOXvxnoRWzvVgvT9QkAGyKKdp33LKnv3g2","ANTHROPIC_BASE_URL":"https://wzw.pp.ua","CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC":"1"},"includeCoAuthoredBy":false}', NULL, NULL, 1768183156852, NULL, 'WONG公益站', NULL, NULL, '{}', 1, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('e08c2bc4-9cc0-4568-97f5-fd3fc044cd28', 'claude', 'runanytime', '{"env":{"ANTHROPIC_AUTH_TOKEN":"sk-ecSUXS5sYSNzFCPzSRsjGfL7X4s98ye6oNZNReYdpMEe9gCy","ANTHROPIC_BASE_URL":"https://runanytime.hxi.me","CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC":"1"}}', 'https://runanytime.hxi.me', NULL, 1768186910172, NULL, 'runanytime', NULL, NULL, '{}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('e25a2ea4-c036-4327-b844-1132582b7730', 'claude', 'icat', '{"env":{"ANTHROPIC_AUTH_TOKEN":"sk-KXPNlDLEjfKgslWJ9PVIeGSNQpTB3pac2fFFz8TeC9EcvUgZ","ANTHROPIC_BASE_URL":"https://icat.pp.ua"},"includeCoAuthoredBy":false}', NULL, NULL, 1768549675210, NULL, NULL, NULL, NULL, '{}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('21dc3e53-ecd3-4f88-915e-54239591b5f6', 'claude', 'WOW', '{"env":{"ANTHROPIC_AUTH_TOKEN":"sk-d9aRIvEGDHcrvBnEfZKZVLZZemWvmWgusujGM9yepUOpQjha","ANTHROPIC_BASE_URL":"https://linuxdoapi-api-wow.223387.xyz","ANTHROPIC_DEFAULT_HAIKU_MODEL":"claude-4.5-sonnet-2cc","ANTHROPIC_DEFAULT_OPUS_MODEL":"claude-4.5-sonnet-2cc","ANTHROPIC_DEFAULT_SONNET_MODEL":"claude-4.5-sonnet-2cc","ANTHROPIC_MODEL":"claude-4.5-sonnet-2cc","ANTHROPIC_REASONING_MODEL":"claude-4.5-sonnet-2cc"},"includeCoAuthoredBy":false}', 'https://linuxdoapi-api-wow.223387.xyz', NULL, 1769998652917, NULL, NULL, NULL, NULL, '{}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('12e57397-5d73-4f6d-b4f1-d806bcc26180', 'claude', 'Elysiver', '{"env":{"ANTHROPIC_AUTH_TOKEN":"sk-EiWYa9d12xBF2xLg0q7SFwt71GPGrewx3aSkxub36RS87iiR","ANTHROPIC_BASE_URL":"https://elysiver.h-e.top","ANTHROPIC_DEFAULT_HAIKU_MODEL":"claude-4.5-haiku-2cc","ANTHROPIC_DEFAULT_OPUS_MODEL":"claude-4.5-sonnet-2cc","ANTHROPIC_DEFAULT_SONNET_MODEL":"claude-4.5-sonnet-2cc","ANTHROPIC_MODEL":"claude-4.5-sonnet-2cc","ANTHROPIC_REASONING_MODEL":"claude-4.5-sonnet-2cc"},"includeCoAuthoredBy":false}', 'https://elysiver.h-e.top', NULL, 1770001692576, NULL, NULL, NULL, NULL, '{}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('cf92d02a-fbb1-4802-8d6e-cd41caec7cdf', 'claude', 'KFC', '{"env":{"ANTHROPIC_AUTH_TOKEN":"sk-CPcHXIYtavqgJfDmDp1m2qZm5ZKhh24JWV6BmOVqysEShmMX","ANTHROPIC_BASE_URL":"https://kfc-api.sxxe.net","ANTHROPIC_DEFAULT_HAIKU_MODEL":"cursor2-claude-4-sonnet","ANTHROPIC_DEFAULT_OPUS_MODEL":"cursor2-claude-4.1-opus","ANTHROPIC_DEFAULT_SONNET_MODEL":"cursor2-claude-4.5-sonnet","ANTHROPIC_MODEL":"cursor2-claude-4-sonnet","ANTHROPIC_REASONING_MODEL":"cursor2-claude-4.1-opus"},"includeCoAuthoredBy":false}', 'https://kfc-api.sxxe.net', NULL, 1770002395996, NULL, NULL, NULL, NULL, '{}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('7a3223fb-ce64-48bc-b8e6-9cc07ce6bd82', 'codex', 'tibbar', '{"auth":{"OPENAI_API_KEY":"sk-0WWqhMKsOvZjCRmLKWCKaQ9PEcW5AaGQkEadQHGMsBDkGZQa"},"config":"model_provider = \"custom\"\nmodel = \"gpt-5.2-codex\"\nmodel_reasoning_effort = \"high\"\ndisable_response_storage = true\n\n[model_providers.custom]\nname = \"custom\"\nwire_api = \"responses\"\nrequires_openai_auth = true\nbase_url = \"https://newapi.sorai.me\"\n\n[projects.\"/home/jeffzhao/workstation/fund-tracker\"]\ntrust_level = \"trusted\"\n\n[notice.model_migrations]\n\"gpt-5.2\" = \"gpt-5.2-codex\"\n"}', 'https://newapi.sorai.me', NULL, 1770013798236, NULL, NULL, NULL, NULL, '{}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('bb82053e-ab43-4b99-947e-69285ea3ada0', 'codex', 'ai.qaq', '{"auth":{"OPENAI_API_KEY":"sk-e4a9f28bcc21ed814237fbd3ec8830f4801cb05ff6e141fa3c607d2e1a35f17e"},"config":"model_provider = \"custom\"\nmodel = \"gpt-5.2-codex\"\nmodel_reasoning_effort = \"high\"\ndisable_response_storage = true\npersonality = \"pragmatic\"\n\n[model_providers.custom]\nname = \"custom\"\nwire_api = \"responses\"\nrequires_openai_auth = true\nbase_url = \"https://ai.qaq.al/v1\"\n\n[projects.\"/home/jeffzhao/workstation/fund-tracker\"]\ntrust_level = \"trusted\"\n\n[projects.\"/home/jeffzhao/workstation/emu\"]\ntrust_level = \"trusted\"\n\n[notice.model_migrations]\n\"gpt-5.2\" = \"gpt-5.2-codex\"\n"}', 'https://ai.qaq.al/v1', NULL, 1770015384070, NULL, NULL, NULL, NULL, '{}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('38f39403-8921-41c6-a0b3-f8a1b24ec469', 'codex', 'xiaotian', '{"auth":{"OPENAI_API_KEY":"sk-1SJmb7rYsjEI2SUFjpzR3bDkeTksQlHMZJuH3wHlMCBCIyQQ"},"config":"model_provider = \"custom\"\nmodel = \"gpt-5.2\"\nmodel_reasoning_effort = \"high\"\ndisable_response_storage = true\n\n[model_providers.custom]\nname = \"custom\"\nwire_api = \"responses\"\nrequires_openai_auth = true\nbase_url = \"https://new-api.xt-url.com/v1\"\n"}', 'https://new-api.xt-url.com', NULL, 1770016728684, NULL, NULL, NULL, NULL, '{}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('39f56b92-b4df-4ac6-9fb5-906f7e664361', 'codex', 'dx001', '{"auth":{"OPENAI_API_KEY":"sk-oCFLFdJmAKDaiEs0HPIn0kCCATk9ZiepWcmijdYctIJPgku9"},"config":"model_provider = \"custom\"\nmodel = \"gpt-5.2-codex\"\nmodel_reasoning_effort = \"high\"\ndisable_response_storage = true\n\n[model_providers.custom]\nname = \"custom\"\nwire_api = \"responses\"\nrequires_openai_auth = true\nbase_url = \"https://api.dx001.ggff.net/v1\"\n"}', 'https://api.dx001.ggff.net/', NULL, 1770017094535, NULL, NULL, NULL, NULL, '{}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('a0bc0b7a-19b6-47f7-9b3d-e9fa7fdd3c95', 'claude', 'xingyeAI', '{"env":{"ANTHROPIC_AUTH_TOKEN":"sk-fOeVTePE5xl026FKtRgT6aaAgC3JRJcwX6WA8WvZ32P7k6t8","ANTHROPIC_BASE_URL":"https://api.feisakura.fun"},"includeCoAuthoredBy":false}', 'https://api.feisakura.fun/', NULL, 1770019521273, NULL, NULL, NULL, NULL, '{}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('c3c39519-a6a7-49a7-9909-39d304acb919', 'claude', 'public_xingye', '{"env":{"ANTHROPIC_AUTH_TOKEN":"sk-LUjqRkOcr88vJSqlyg1H9Az3RDEY3PKbJt8QAHgPwvNCN8Vc","ANTHROPIC_BASE_URL":"https://api.feisakura.fun"},"includeCoAuthoredBy":false}', 'https://api.feisakura.fun', NULL, 1770019828877, NULL, NULL, NULL, NULL, '{}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('edbf5396-ebe8-47c9-8508-2d522ab020ae', 'claude', 'websee', '{"env":{"ANTHROPIC_AUTH_TOKEN":"sk-ong7Tb2r1ajtwCnR3PPxIkDt7ZTJe3hZGKEvQDgRJZXXdNst","ANTHROPIC_BASE_URL":"https://newapi.websee.top"},"includeCoAuthoredBy":false}', 'https://newapi.websee.top', NULL, 1770090017600, NULL, NULL, NULL, NULL, '{}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('70b720ac-ae92-444e-8bc0-07a247dbbb05', 'claude', 'daiju.live', '{"env":{"ANTHROPIC_AUTH_TOKEN":"sk-0T2lEXJp9CY2vIIPehwtkENp69CxUajHOpDj4EdYSxukt68k","ANTHROPIC_BASE_URL":"https://api.daiju.live","ANTHROPIC_DEFAULT_HAIKU_MODEL":"claude-haiku-4-5-20251001","ANTHROPIC_DEFAULT_OPUS_MODEL":"claude-opus-4.5","ANTHROPIC_DEFAULT_SONNET_MODEL":"anthropic/claude-sonnet-4-5-20250929","ANTHROPIC_MODEL":"claude-haiku-4-5-20251001","ANTHROPIC_REASONING_MODEL":"claude-opus-4.5"},"includeCoAuthoredBy":false}', 'https://api.daiju.live', NULL, 1770117864607, NULL, NULL, NULL, NULL, '{"usage_script":{"enabled":false,"language":"javascript","code":"({\n  request: {\n    url: \"{{baseUrl}}/api/user/self\",\n    method: \"GET\",\n    headers: {\n      \"Content-Type\": \"application/json\",\n      \"Authorization\": \"Bearer {{accessToken}}\",\n      \"New-Api-User\": \"{{userId}}\"\n    },\n  },\n  extractor: function (response) {\n    if (response.success && response.data) {\n      return {\n        planName: response.data.group || \"默认套餐\",\n        remaining: response.data.quota / 500000,\n        used: response.data.used_quota / 500000,\n        total: (response.data.quota + response.data.used_quota) / 500000,\n        unit: \"USD\",\n      };\n    }\n    return {\n      isValid: false,\n      invalidMessage: response.message || \"查询失败\"\n    };\n  },\n})","timeout":10}}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('6ef2b3ab-b31d-4b9e-ad5d-55d10b3ad3df', 'codex', 'AokiCore', '{"auth":{"OPENAI_API_KEY":"sk-QpHuM5GI5AJUDp1fDpb5eoQTiPbhcdPUiVrIv0A9cviZNjuE"},"config":"model_provider = \"custom\"\nmodel = \"gpt-5.2-codex\"\nmodel_reasoning_effort = \"high\"\ndisable_response_storage = true\n\n[model_providers.custom]\nname = \"custom\"\nwire_api = \"responses\"\nrequires_openai_auth = true\nbase_url = \"https://ai.muapi.cn\"\n"}', 'https://ai.muapi.cn', NULL, 1770169219239, NULL, 'AokiCore', NULL, NULL, '{}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('9ba9fe46-34b4-403f-98c4-1a9941431337', 'codex', 'npcodex', '{"auth":{"OPENAI_API_KEY":"sk-17fZwJErL4ftVu428ArqwdHJXbzBeHL2MQ6D0nUx4ejeQ0fJ"},"config":"model_provider = \"custom\"\nmodel = \"gpt-5.2-codex\"\nmodel_reasoning_effort = \"high\"\ndisable_response_storage = true\n\n[model_providers.custom]\nname = \"custom\"\nwire_api = \"responses\"\nrequires_openai_auth = true\nbase_url = \"https://npcodex.kiroxubei.tech/v1\"\n"}', 'https://npcodex.kiroxubei.tech/', NULL, 1770170226268, NULL, NULL, NULL, NULL, '{}', 1, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "providers" ("id", "app_type", "name", "settings_config", "website_url", "category", "created_at", "sort_index", "notes", "icon", "icon_color", "meta", "is_current", "in_failover_queue", "cost_multiplier", "limit_daily_usd", "limit_monthly_usd", "provider_type") VALUES ('bd2f71a9-1e62-46cc-b449-a53483ee2d92', 'claude', 'freestyle_pub', '{"env":{"ANTHROPIC_AUTH_TOKEN":"sk-QYgyt2oDwqYFxSPo9blLEj4cS39dJmj1Bx38kikuue4iqOQA","ANTHROPIC_BASE_URL":"https://api.freestyle.cc.cd"},"includeCoAuthoredBy":false}', 'https://api.freestyle.cc.cd', NULL, 1770277903218, NULL, NULL, NULL, NULL, '{}', 0, 0, '1.0', NULL, NULL, NULL);
INSERT INTO "proxy_config" ("app_type", "proxy_enabled", "listen_address", "listen_port", "enable_logging", "enabled", "auto_failover_enabled", "max_retries", "streaming_first_byte_timeout", "streaming_idle_timeout", "non_streaming_timeout", "circuit_failure_threshold", "circuit_success_threshold", "circuit_timeout_seconds", "circuit_error_rate_threshold", "circuit_min_requests", "created_at", "updated_at", "live_takeover_active") VALUES ('claude', 0, '127.0.0.1', 5000, 1, 0, 0, 6, 90, 180, 600, 8, 3, 90, 0.7, 15, '2026-01-09 11:28:26', '2026-01-12 02:01:12', 0);
INSERT INTO "proxy_config" ("app_type", "proxy_enabled", "listen_address", "listen_port", "enable_logging", "enabled", "auto_failover_enabled", "max_retries", "streaming_first_byte_timeout", "streaming_idle_timeout", "non_streaming_timeout", "circuit_failure_threshold", "circuit_success_threshold", "circuit_timeout_seconds", "circuit_error_rate_threshold", "circuit_min_requests", "created_at", "updated_at", "live_takeover_active") VALUES ('codex', 0, '127.0.0.1', 5000, 1, 0, 0, 3, 60, 120, 600, 4, 2, 60, 0.6, 10, '2026-01-09 11:28:26', '2026-01-12 02:01:12', 0);
INSERT INTO "proxy_config" ("app_type", "proxy_enabled", "listen_address", "listen_port", "enable_logging", "enabled", "auto_failover_enabled", "max_retries", "streaming_first_byte_timeout", "streaming_idle_timeout", "non_streaming_timeout", "circuit_failure_threshold", "circuit_success_threshold", "circuit_timeout_seconds", "circuit_error_rate_threshold", "circuit_min_requests", "created_at", "updated_at", "live_takeover_active") VALUES ('gemini', 0, '127.0.0.1', 5000, 1, 0, 0, 5, 60, 120, 600, 4, 2, 60, 0.6, 10, '2026-01-09 11:28:26', '2026-01-12 02:01:12', 0);
INSERT INTO "skill_repos" ("owner", "name", "branch", "enabled") VALUES ('anthropics', 'skills', 'main', 1);
INSERT INTO "skill_repos" ("owner", "name", "branch", "enabled") VALUES ('ComposioHQ', 'awesome-claude-skills', 'master', 1);
INSERT INTO "skill_repos" ("owner", "name", "branch", "enabled") VALUES ('cexll', 'myclaude', 'master', 1);
INSERT INTO "stream_check_logs" ("id", "provider_id", "provider_name", "app_type", "status", "success", "message", "response_time_ms", "http_status", "model_used", "retry_count", "tested_at") VALUES (1, 'dfd63fe4-ae2f-4932-8c7e-c3e2b03c6730', 'runanytime', 'claude', 'failed', 0, '请求超时', 30207, NULL, '', 2, 1768184777);
INSERT INTO "stream_check_logs" ("id", "provider_id", "provider_name", "app_type", "status", "success", "message", "response_time_ms", "http_status", "model_used", "retry_count", "tested_at") VALUES (2, '325fbc45-da5f-4a88-8f00-2c403efffd7e', 'WONG公益站', 'claude', 'failed', 0, '请求超时', 30223, NULL, '', 2, 1768184798);
INSERT INTO "stream_check_logs" ("id", "provider_id", "provider_name", "app_type", "status", "success", "message", "response_time_ms", "http_status", "model_used", "retry_count", "tested_at") VALUES (3, '373fd71c-343b-4d24-9d52-2d3dc07543c8', 'kfc', 'claude', 'failed', 0, '请求超时', 30207, NULL, '', 2, 1768184801);
INSERT INTO "stream_check_logs" ("id", "provider_id", "provider_name", "app_type", "status", "success", "message", "response_time_ms", "http_status", "model_used", "retry_count", "tested_at") VALUES (4, '11993aab-4b9b-4f6a-884b-e6e3e7a4b314', 'hybgzs', 'claude', 'failed', 0, '请求超时', 30207, NULL, '', 2, 1768184802);
INSERT INTO "stream_check_logs" ("id", "provider_id", "provider_name", "app_type", "status", "success", "message", "response_time_ms", "http_status", "model_used", "retry_count", "tested_at") VALUES (5, 'dfd63fe4-ae2f-4932-8c7e-c3e2b03c6730', 'runanytime', 'claude', 'failed', 0, 'HTTP 401: {"error":{"code":"","message":"无效的令牌 (request id: 20260112102805795684908tTzrVnj6)","type":"new_api_error"}}', 791, NULL, '', 1, 1768184887);
INSERT INTO "stream_check_logs" ("id", "provider_id", "provider_name", "app_type", "status", "success", "message", "response_time_ms", "http_status", "model_used", "retry_count", "tested_at") VALUES (6, '325fbc45-da5f-4a88-8f00-2c403efffd7e', 'WONG公益站', 'claude', 'failed', 0, '请求超时', 30207, NULL, '', 2, 1768186033);
INSERT INTO "stream_check_logs" ("id", "provider_id", "provider_name", "app_type", "status", "success", "message", "response_time_ms", "http_status", "model_used", "retry_count", "tested_at") VALUES (7, 'a0bc0b7a-19b6-47f7-9b3d-e9fa7fdd3c95', 'xingyeAI', 'claude', 'operational', 1, '检查成功', 1997, 200, 'claude-haiku-4-5-20251001', 0, 1770019532);
INSERT INTO "stream_check_logs" ("id", "provider_id", "provider_name", "app_type", "status", "success", "message", "response_time_ms", "http_status", "model_used", "retry_count", "tested_at") VALUES (8, '9ba9fe46-34b4-403f-98c4-1a9941431337', 'npcodex', 'codex', 'failed', 0, 'HTTP 503: {"error":{"code":"model_not_found","message":"分组 default 下模型 gpt-5.1-codex 无可用渠道（distributor） (request id: 20260204015713342990909ONrvhBgv)","type":"new_api_error"}}', 1140, NULL, '', 0, 1770170233);
INSERT INTO "stream_check_logs" ("id", "provider_id", "provider_name", "app_type", "status", "success", "message", "response_time_ms", "http_status", "model_used", "retry_count", "tested_at") VALUES (9, '9ba9fe46-34b4-403f-98c4-1a9941431337', 'npcodex', 'codex', 'failed', 0, 'HTTP 503: {"error":{"code":"model_not_found","message":"分组 default 下模型 gpt-5.1-codex 无可用渠道（distributor） (request id: 20260204015750553238657CSNYmsEt)","type":"new_api_error"}}', 901, NULL, '', 0, 1770170270);
INSERT INTO "stream_check_logs" ("id", "provider_id", "provider_name", "app_type", "status", "success", "message", "response_time_ms", "http_status", "model_used", "retry_count", "tested_at") VALUES (10, '12e57397-5d73-4f6d-b4f1-d806bcc26180', 'Elysiver', 'claude', 'degraded', 1, '检查成功', 7871, 200, 'claude-4.5-sonnet-real', 0, 1770360819);
COMMIT;
PRAGMA foreign_keys=ON;
