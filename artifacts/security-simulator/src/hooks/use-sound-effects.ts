import { useRef, useEffect, useCallback } from "react";
import { SimulationState } from "@workspace/api-client-react";

function createAudioCtx() {
  if (typeof window === "undefined") return null;
  return new (window.AudioContext || (window as any).webkitAudioContext)();
}

function playTone(
  ctx: AudioContext,
  freq: number,
  type: OscillatorType,
  duration: number,
  volume: number = 0.15,
  startDelay: number = 0,
  freqEnd?: number
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startDelay);
  if (freqEnd) osc.frequency.linearRampToValueAtTime(freqEnd, ctx.currentTime + startDelay + duration);
  gain.gain.setValueAtTime(0, ctx.currentTime + startDelay);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startDelay + 0.01);
  gain.gain.setValueAtTime(volume, ctx.currentTime + startDelay + duration * 0.7);
  gain.gain.linearRampToValueAtTime(0, ctx.currentTime + startDelay + duration);
  osc.start(ctx.currentTime + startDelay);
  osc.stop(ctx.currentTime + startDelay + duration + 0.05);
}

export function useSoundEffects(enabled: boolean, state?: SimulationState) {
  const ctxRef = useRef<AudioContext | null>(null);
  const prevMsgCountRef = useRef(0);
  const prevStatusRef = useRef<string>("");

  const getCtx = useCallback(() => {
    if (!ctxRef.current) ctxRef.current = createAudioCtx();
    return ctxRef.current;
  }, []);

  const sounds = {
    attack: useCallback(() => {
      if (!enabled) return;
      const ctx = getCtx();
      if (!ctx) return;
      playTone(ctx, 120, "sawtooth", 0.3, 0.12);
      playTone(ctx, 90, "sawtooth", 0.4, 0.08, 0.1);
    }, [enabled, getCtx]),

    detect: useCallback(() => {
      if (!enabled) return;
      const ctx = getCtx();
      if (!ctx) return;
      playTone(ctx, 880, "sine", 0.15, 0.1);
      playTone(ctx, 1100, "sine", 0.1, 0.08, 0.15);
    }, [enabled, getCtx]),

    mitigate: useCallback(() => {
      if (!enabled) return;
      const ctx = getCtx();
      if (!ctx) return;
      playTone(ctx, 400, "sine", 0.12, 0.1);
      playTone(ctx, 550, "sine", 0.12, 0.1, 0.12);
      playTone(ctx, 700, "sine", 0.12, 0.1, 0.24);
    }, [enabled, getCtx]),

    breach: useCallback(() => {
      if (!enabled) return;
      const ctx = getCtx();
      if (!ctx) return;
      for (let i = 0; i < 4; i++) {
        playTone(ctx, 200, "square", 0.18, 0.2, i * 0.22);
        playTone(ctx, 160, "square", 0.18, 0.15, i * 0.22 + 0.09);
      }
    }, [enabled, getCtx]),

    win: useCallback(() => {
      if (!enabled) return;
      const ctx = getCtx();
      if (!ctx) return;
      [523, 659, 784, 1047].forEach((f, i) => {
        playTone(ctx, f, "sine", 0.4, 0.15, i * 0.18);
      });
    }, [enabled, getCtx]),

    lose: useCallback(() => {
      if (!enabled) return;
      const ctx = getCtx();
      if (!ctx) return;
      [400, 350, 280, 220].forEach((f, i) => {
        playTone(ctx, f, "sawtooth", 0.4, 0.15, i * 0.2);
      });
    }, [enabled, getCtx]),

    complete: useCallback((blueWins: boolean) => {
      if (!enabled) return;
      const ctx = getCtx();
      if (!ctx) return;
      if (blueWins) {
        [523, 659, 784, 1047].forEach((f, i) => playTone(ctx, f, "sine", 0.4, 0.18, i * 0.18));
      } else {
        [400, 350, 280, 220].forEach((f, i) => playTone(ctx, f, "sawtooth", 0.4, 0.15, i * 0.2));
      }
    }, [enabled, getCtx]),
  };

  useEffect(() => {
    if (!state || !enabled) {
      prevMsgCountRef.current = state?.messages?.length ?? 0;
      return;
    }

    const msgs = state.messages ?? [];
    const newCount = msgs.length;
    const prevCount = prevMsgCountRef.current;

    if (newCount > prevCount) {
      const newMsgs = msgs.slice(prevCount);
      for (const msg of newMsgs) {
        if (msg.eventType === "attack" && msg.agentType === "red_team" && msg.message.includes("Launching")) {
          sounds.attack();
        } else if (msg.eventType === "detect" && msg.message.includes("ALERT")) {
          sounds.detect();
        } else if (msg.eventType === "mitigate" && msg.message.includes("successful")) {
          sounds.mitigate();
        } else if (msg.eventType === "mitigate" && msg.message.includes("FAILED")) {
          sounds.breach();
        }
      }
    }
    prevMsgCountRef.current = newCount;

    if (state.status === "completed" && prevStatusRef.current !== "completed") {
      const m = state.metrics;
      const blueWins = (m?.blueTeamScore ?? 0) >= (m?.redTeamScore ?? 0);
      sounds.complete(blueWins);
    }
    prevStatusRef.current = state.status ?? "";
  }, [state?.messages?.length, state?.status, enabled, sounds]);

  return sounds;
}
