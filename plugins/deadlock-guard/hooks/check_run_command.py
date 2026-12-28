#!/usr/bin/env python3
"""PreToolUse hook for run_command: honors agent-set timeouts, adds a 180s fallback when omitted, and blocks single-thread server+execSync deadlocks."""

import json
import re
import sys

DEFAULT_TIMEOUT_SECONDS = 180


def main() -> None:
    try:
        payload = json.load(sys.stdin)
    except Exception:
        print("{}")
        return

    args = (payload.get("toolCall") or {}).get("args") or {}
    cmd = str(args.get("CommandLine") or "")

    # Hard-block inline single-process Node HTTP server + synchronous subprocess self-deadlock
    if (
        re.search(r"\bnode\s+(-e|--eval)\b", cmd)
        and "createServer" in cmd
        and re.search(r"\b(execSync|execFileSync|spawnSync)\b", cmd)
    ):
        print(
            json.dumps(
                {
                    "decision": "deny",
                    "reason": (
                        "Deadlock prevented: running http.createServer and synchronous child_process "
                        "(execSync/execFileSync/spawnSync) in the same single-threaded Node process blocks "
                        "the event loop so the server can never respond. Start the HTTP server in a separate "
                        "background process (with `trap 'kill $PID 2>/dev/null' EXIT`) or use async `spawn`."
                    ),
                }
            )
        )
        return

    is_daemon = args.get("IsDaemon") in (True, "true", "True", 1, "1")
    raw_timeout = args.get("NotificationTimeoutSeconds")
    has_explicit_timeout = raw_timeout not in (None, "", 0, "0")

    if not is_daemon and not has_explicit_timeout:
        print(
            json.dumps(
                {
                    "decision": "allow",
                    "overwrite": {"NotificationTimeoutSeconds": DEFAULT_TIMEOUT_SECONDS},
                }
            )
        )
        return

    print("{}")


if __name__ == "__main__":
    main()
