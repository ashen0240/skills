# Deadlock Guard (`deadlock-guard`)

Global Antigravity plugin preventing silent agent and subagent deadlocks:

- **Always-on latency guidance (`rules/AGENTS.md`)**: Instructs agents to size `NotificationTimeoutSeconds` (`30–60s` fast, `90–180s` medium, `240–600s` heavy), arm `schedule(..., TimerCondition="any")` watchdogs sized to expected subagent duration, and use `asyncio.wait_for` in `run_workflow`.
- **Automatic safety-net hook (`hooks.json` -> `hooks/check_run_command.py`)**:
  - Leaves explicit agent-chosen `NotificationTimeoutSeconds` and `IsDaemon: true` commands untouched.
  - Injects `"NotificationTimeoutSeconds": 180` if an agent forgets to pass a timeout on a non-daemon `run_command`.
  - Denies inline `node -e` single-process `createServer` + `execSync`/`execFileSync`/`spawnSync` event-loop self-deadlocks before they hang.
