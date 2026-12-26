#!/usr/bin/env python3
"""
edge_vo_fallback.py — Continuous Single-Take Multilingual Studio Neural TTS + Exact WordBoundary Alignment.
Automatically invoked by `scripts/generate-vo.mjs` whenever ElevenLabs character quota is exhausted.
"""

import asyncio
import json
import sys
import edge_tts

VOICE_MAP = {
    "chris": "en-US-AndrewMultilingualNeural",
    "will": "en-US-BrianMultilingualNeural",
    "laura": "en-US-AvaMultilingualNeural",
    "jessica": "en-US-EmmaMultilingualNeural",
    "charlie": "en-AU-WilliamMultilingualNeural",
    "roger": "en-US-EricNeural",
    "river": "en-US-AvaMultilingualNeural",
    "liam": "en-US-AndrewMultilingualNeural",
    "brian": "en-US-BrianMultilingualNeural",
}


async def synthesize(text: str, voice_key: str, out_mp3: str, rate: str = "+6%"):
    voice_name = VOICE_MAP.get(voice_key.lower(), "en-US-AndrewMultilingualNeural")
    comm = edge_tts.Communicate(text, voice_name, rate=rate, boundary="WordBoundary")
    word_events = []
    audio_chunks = bytearray()

    async for chunk in comm.stream():
        ctype = chunk.get("type")
        if ctype == "audio":
            audio_chunks.extend(chunk["data"])
        elif ctype == "WordBoundary":
            # offset and duration are in 100-nanosecond ticks (1e-7 seconds)
            start_sec = chunk["offset"] / 10_000_000.0
            dur_sec = chunk["duration"] / 10_000_000.0
            word_events.append({
                "text": chunk["text"],
                "startSec": round(start_sec, 4),
                "endSec": round(start_sec + max(0.06, dur_sec), 4),
            })

    with open(out_mp3, "wb") as f:
        f.write(audio_chunks)

    return {"voiceName": voice_name, "wordEvents": word_events}


def main():
    payload = json.loads(sys.stdin.read())
    res = asyncio.run(
        synthesize(
            text=payload["text"],
            voice_key=payload.get("voice", "chris"),
            out_mp3=payload["outPath"],
            rate=payload.get("rate", "+4%"),
        )
    )
    print(json.dumps(res))


if __name__ == "__main__":
    main()
