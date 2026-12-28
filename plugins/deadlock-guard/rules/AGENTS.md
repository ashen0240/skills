# Deadlock & Latency-Aware Timeout Rules

1. **Choose `NotificationTimeoutSeconds` by expected latency on `run_command`:**
   - Set `NotificationTimeoutSeconds` explicitly on every non-daemon `run_command` (`IsDaemon` false or omitted), sized to expected command latency so hung processes wake you promptly without interrupting slower work:
     - Fast shell, git, lint, unit test, or headless Chrome screenshot commands: `30`–`60`
     - App builds, prerendering, PDF/Drive uploads, or API calls: `90`–`180`
     - Heavy video renders (Remotion/`ffmpeg`), package installs, or multi-minute jobs: `240`–`600`
   - Omit `NotificationTimeoutSeconds` when `IsDaemon: true`. If you forget to set it on a non-daemon command, the `deadlock-guard` `PreToolUse` hook automatically injects a `180`s fallback (leaving any explicit timeout you choose untouched).
   - If woken by a timeout notification, inspect status/logs with `manage_task`; if the task is making real progress you may wait, otherwise `kill` it and fix the underlying command.

2. **Pair subagent waits with a latency-sized `schedule` watchdog:**
   - Whenever you delegate to or resume a subagent (`invoke_subagent` or `send_message`) and end your turn to wait for its reply, arm `schedule(DurationSeconds=<timeout>, TimerCondition="any", Prompt="Watchdog: check active subagents/tasks; re-arm if progressing, or unblock/kill+retry if stalled")` in the same turn.
   - Size `DurationSeconds` to the subagent's expected latency (`120`–`240`s for quick research, critic, or browser QA passes; `300`–`600`s for multi-step build phases). `TimerCondition="any"` cancels automatically at zero cost as soon as any subagent replies.

3. **Bound workflow steps and avoid single-thread server deadlocks:**
   - In `run_workflow` scripts, wrap `await agent(...)` calls in `asyncio.wait_for(..., timeout=<expected_seconds>)`.
   - Never call `http.createServer` alongside synchronous child processes (`execSync`, `execFileSync`, `spawnSync`) in the same single-threaded Node process; run the HTTP server in a separate background process (`trap "kill $PID 2>/dev/null" EXIT`) or spawn child processes asynchronously.
