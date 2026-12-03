# AI_MONITORING.md: PARAVOX

Monitoring, AI analysis, reports and alerts.

## 1. Principle

**The monitoring engine measures and decides. AI only explains.** Health status and alerts come from fixed rules and work without AI.

```text
collectors → validate → snapshot → rules → alerts
                              └→ sanitized summary → AI → report
```

## 2. Metrics

| Area | Metric | Source |
|---|---|---|
| Application | Availability | External uptime check |
| | Response time, errors, failed requests | `request_metrics` |
| Database | Status, response time | Heartbeat query |
| | Size | PostgreSQL size function |
| Storage | Blob usage | Database totals (estimate) |
| | Drive usage and quota | Drive API |
| Vault | Counts, daily uploads, deletions, changes | Tables and `activity_log` |
| Security | Failed logins, lockouts, denied requests | `login_attempts`, `security_events` |
| Jobs | Cron and backup results | `heartbeat`, `backup_logs` |
| Infrastructure | CPU, RAM, GPU | **Not available** without an external integration |

Application error metrics cover only requests the app can record. Crashes before logging appear in Vercel logs or the uptime check.

## 3. Alert rules (proposed defaults)

| Alert | Trigger |
|---|---|
| Database unavailable | 2 failed external checks |
| Backup failure | Any failed or missed backup |
| Repeated app failures | 5 server errors in 15 minutes |
| Storage critical | 95% reached |
| Job failure | A job fails or misses its window |
| Monitoring failure | No snapshot for 1 hour |
| Login attack | Global failure threshold reached |

Repeat the same alert at most every 6 hours. The database and monitoring alerts must be sent by the external monitor, which does not depend on the app database.

## 4. AI providers

```ts
interface AIProvider {
  testConnection(): Promise<boolean>;
  analyze(summary: MonitoringSummary): Promise<AnalysisResult>;
}
```

Adapters: Gemini and Grok. Provider and model come from settings, falling back to `AI_PROVIDER` and `AI_MODEL`. Do not hardcode model names; check the provider's current list.

## 5. Privacy

Build the payload from an allow-list. Example (illustrative values):

```json
{
  "period": "daily",
  "database": { "status": "ok", "responseMs": 42 },
  "app": { "errorCount": 1, "p95Ms": 610, "cpu": null },
  "storage": { "blobPercent": 61, "drivePercent": 23 },
  "activity": { "uploads": 4, "deletions": 0 },
  "backup": { "status": "success", "ageHours": 7 },
  "security": { "failedLogins": 2 }
}
```

**Never send:** names, titles, file names, URLs, emails, IP addresses, raw error messages, note or file content, credentials or keys.

## 6. AI output

Ask for structured output: health, what changed, items needing attention, recommended actions, missing data. Validate it, show it as plain text, and never let it trigger actions. Free-tier AI services may use submitted data under their terms; review them.

If AI is disabled or fails, send the factual report and say analysis is unavailable.

## 7. Reports

**Daily** (default 08:00 Asia/Kolkata): performance, storage and growth, vault statistics, activity, system health, security alerts and AI explanation. Cover the previous complete day and compare with the day before.

**Weekly** (optional): growth, trends, availability, activity, database health, backup success rate, security events and recommendations.

Idempotency: claim `(report_date, type)` before sending; retry the same row on failure. Store delivery status in `email_logs`.

## 8. Settings

Provider, model, API key (write-only and encrypted), test connection, enable or disable, run now, history and usage where the provider returns it. Limit manual runs to control cost.

## 9. Tests

- Payload contains only allow-listed fields
- Missing metrics stay `null`, never zero
- Both providers and switching
- AI timeout and invalid response
- Duplicate trigger sends one report
- Alert cooldown
