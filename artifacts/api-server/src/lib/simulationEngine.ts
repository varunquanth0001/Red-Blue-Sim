import { randomInt, createHash } from "crypto";

export type AgentType = "red_team" | "blue_team" | "referee" | "system";
export type EventType = "attack" | "detect" | "mitigate" | "evaluate" | "system";
export type Severity = "info" | "warning" | "critical" | "success";
export type SimStatus = "idle" | "running" | "paused" | "completed" | "stopped";
export type SystemState = "IDLE" | "ATTACK" | "DETECT" | "MITIGATE" | "EVALUATE" | "COMPLETE";

export interface AgentInfo {
  id: string;
  name: string;
  type: AgentType;
  isActive: boolean;
  description: string;
}

export interface AgentMessage {
  id: string;
  agentId: string;
  agentName: string;
  agentType: AgentType;
  timestamp: string;
  message: string;
  round: number;
  eventType: EventType;
  severity: Severity;
  payload: Record<string, unknown>;
}

export interface StateTransition {
  from: SystemState;
  to: SystemState;
  timestamp: string;
  round: number;
  trigger: string;
}

export interface RoundResult {
  round: number;
  attackType: string;
  attackSuccess: boolean;
  detected: boolean;
  mitigated: boolean;
  detectionLatencyMs: number;
  breachScore: number;
  redTeamScore: number;
  blueTeamScore: number;
}

export interface SimulationMetrics {
  totalRounds: number;
  completedRounds: number;
  totalAttacks: number;
  successfulAttacks: number;
  detectedAttacks: number;
  mitigatedAttacks: number;
  avgDetectionLatencyMs: number;
  totalBreachScore: number;
  redTeamScore: number;
  blueTeamScore: number;
  detectionRate: number;
  mitigationRate: number;
  breachRate: number;
  baselineBreachRate: number;
}

export interface SimulationState {
  runId: string;
  status: SimStatus;
  currentState: SystemState;
  currentRound: number;
  seed: number;
  agents: AgentInfo[];
  messages: AgentMessage[];
  stateTransitions: StateTransition[];
  roundResults: RoundResult[];
  metrics: SimulationMetrics;
}

const ATTACK_TYPES = [
  "SQL Injection",
  "XSS Attack",
  "DDoS Flood",
  "Phishing Campaign",
  "Ransomware Deployment",
  "Man-in-the-Middle",
  "Zero-Day Exploit",
  "Brute Force",
  "DNS Spoofing",
  "Supply Chain Attack",
];

const AGENTS: AgentInfo[] = [
  {
    id: "red-team-agent",
    name: "RedTeamAgent",
    type: "red_team",
    isActive: false,
    description: "Adversarial agent that launches simulated cyberattacks against the mock system.",
  },
  {
    id: "blue-team-agent",
    name: "BlueTeamAgent",
    type: "blue_team",
    isActive: false,
    description: "Defensive agent that monitors, detects, and mitigates incoming attacks.",
  },
  {
    id: "referee-agent",
    name: "RefereeAgent",
    type: "referee",
    isActive: false,
    description: "Neutral evaluator that scores each round, validates outcomes, and maintains fairness.",
  },
  {
    id: "system-agent",
    name: "SystemAgent",
    type: "system",
    isActive: false,
    description: "Orchestrates state transitions and manages the overall simulation lifecycle.",
  },
];

class SeededRandom {
  private state: number;
  constructor(seed: number) {
    this.state = seed;
  }
  next(): number {
    this.state = (this.state * 1664525 + 1013904223) & 0xffffffff;
    return (this.state >>> 0) / 0xffffffff;
  }
  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }
  nextBool(prob: number = 0.5): boolean {
    return this.next() < prob;
  }
}

let currentSimulation: SimulationState | null = null;
let rng: SeededRandom | null = null;
let msgCounter = 0;

function generateRunId(): string {
  return `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function now(): string {
  return new Date().toISOString();
}

function makeMsg(
  agentId: string,
  agentName: string,
  agentType: AgentType,
  round: number,
  eventType: EventType,
  severity: Severity,
  message: string,
  payload: Record<string, unknown> = {}
): AgentMessage {
  msgCounter++;
  return {
    id: `msg-${msgCounter}`,
    agentId,
    agentName,
    agentType,
    timestamp: now(),
    message,
    round,
    eventType,
    severity,
    payload,
  };
}

function makeTransition(
  from: SystemState,
  to: SystemState,
  round: number,
  trigger: string
): StateTransition {
  return { from, to, timestamp: now(), round, trigger };
}

function computeMetrics(results: RoundResult[], totalRounds: number): SimulationMetrics {
  const completedRounds = results.length;
  const totalAttacks = completedRounds;
  const successfulAttacks = results.filter((r) => r.attackSuccess).length;
  const detectedAttacks = results.filter((r) => r.detected).length;
  const mitigatedAttacks = results.filter((r) => r.mitigated).length;
  const avgDetectionLatencyMs =
    detectedAttacks > 0
      ? results.filter((r) => r.detected).reduce((s, r) => s + r.detectionLatencyMs, 0) /
        detectedAttacks
      : 0;
  const totalBreachScore = results.reduce((s, r) => s + r.breachScore, 0);
  const redTeamScore = results.reduce((s, r) => s + r.redTeamScore, 0);
  const blueTeamScore = results.reduce((s, r) => s + r.blueTeamScore, 0);

  return {
    totalRounds,
    completedRounds,
    totalAttacks,
    successfulAttacks,
    detectedAttacks,
    mitigatedAttacks,
    avgDetectionLatencyMs: Math.round(avgDetectionLatencyMs),
    totalBreachScore: Math.round(totalBreachScore * 100) / 100,
    redTeamScore: Math.round(redTeamScore * 100) / 100,
    blueTeamScore: Math.round(blueTeamScore * 100) / 100,
    detectionRate: totalAttacks > 0 ? Math.round((detectedAttacks / totalAttacks) * 1000) / 10 : 0,
    mitigationRate: totalAttacks > 0 ? Math.round((mitigatedAttacks / totalAttacks) * 1000) / 10 : 0,
    breachRate: totalAttacks > 0 ? Math.round((successfulAttacks / totalAttacks) * 1000) / 10 : 0,
    baselineBreachRate: 80.0,
  };
}

function setActiveAgent(agents: AgentInfo[], activeType: AgentType | null): AgentInfo[] {
  return agents.map((a) => ({ ...a, isActive: a.type === activeType }));
}

export function startSimulation(seed: number, totalRounds: number = 10): SimulationState {
  msgCounter = 0;
  rng = new SeededRandom(seed);
  const runId = generateRunId();

  const initMessages: AgentMessage[] = [
    makeMsg("system-agent", "SystemAgent", "system", 0, "system", "info",
      `Simulation ${runId} initialized with seed=${seed}, totalRounds=${totalRounds}`, { runId, seed, totalRounds }),
    makeMsg("referee-agent", "RefereeAgent", "referee", 0, "system", "info",
      `RefereeAgent online. Baseline breach rate set to 80%. Monitoring ${totalRounds} rounds.`, { baselineBreachRate: 80 }),
    makeMsg("red-team-agent", "RedTeamAgent", "red_team", 0, "system", "info",
      `RedTeamAgent initialized. Attack arsenal loaded: ${ATTACK_TYPES.length} attack vectors ready.`, { attackVectors: ATTACK_TYPES }),
    makeMsg("blue-team-agent", "BlueTeamAgent", "blue_team", 0, "system", "info",
      `BlueTeamAgent online. IDS/IPS systems armed. Monitoring all network traffic.`, { defenseLevel: "HIGH" }),
  ];

  currentSimulation = {
    runId,
    status: "running",
    currentState: "ATTACK",
    currentRound: 1,
    seed,
    agents: setActiveAgent(AGENTS.map((a) => ({ ...a })), "system"),
    messages: initMessages,
    stateTransitions: [makeTransition("IDLE", "ATTACK", 1, "Simulation started")],
    roundResults: [],
    metrics: computeMetrics([], totalRounds),
  };

  return { ...currentSimulation };
}

export function runNextRound(): SimulationState | null {
  if (!currentSimulation || !rng) return null;
  if (currentSimulation.status !== "running") return currentSimulation;
  if (currentSimulation.currentRound > (currentSimulation.metrics.totalRounds)) {
    currentSimulation.currentState = "COMPLETE";
    currentSimulation.status = "completed";
    return currentSimulation;
  }

  const round = currentSimulation.currentRound;
  const totalRounds = currentSimulation.metrics.totalRounds;
  const messages: AgentMessage[] = [];
  const transitions: StateTransition[] = [];

  const attackType = ATTACK_TYPES[rng.nextInt(0, ATTACK_TYPES.length - 1)];
  const attackSkillLevel = rng.nextInt(1, 10);
  const attackSuccess = rng.nextBool(0.3 + attackSkillLevel * 0.04);

  currentSimulation.agents = setActiveAgent(currentSimulation.agents, "red_team");

  messages.push(makeMsg("red-team-agent", "RedTeamAgent", "red_team", round, "attack",
    attackSuccess ? "critical" : "warning",
    `[Round ${round}] Launching ${attackType} (skill level ${attackSkillLevel}/10)...`,
    { attackType, skillLevel: attackSkillLevel, targetSystem: "mock-prod-server" }
  ));

  if (attackSuccess) {
    messages.push(makeMsg("red-team-agent", "RedTeamAgent", "red_team", round, "attack", "critical",
      `[Round ${round}] ${attackType} penetrated outer defenses! Payload delivered successfully.`,
      { status: "success", payloadDelivered: true }
    ));
  } else {
    messages.push(makeMsg("red-team-agent", "RedTeamAgent", "red_team", round, "attack", "info",
      `[Round ${round}] ${attackType} blocked at perimeter. Attempting evasion...`,
      { status: "blocked" }
    ));
  }

  transitions.push(makeTransition("ATTACK", "DETECT", round, `${attackType} launched`));
  currentSimulation.agents = setActiveAgent(currentSimulation.agents, "blue_team");

  const detectionProbability = attackSuccess ? 0.65 : 0.90;
  const detected = rng.nextBool(detectionProbability);
  const detectionLatencyMs = detected ? rng.nextInt(50, 2000) : 0;

  messages.push(makeMsg("blue-team-agent", "BlueTeamAgent", "blue_team", round, "detect",
    detected ? "warning" : "info",
    `[Round ${round}] IDS scanning for ${attackType} signatures...`,
    { scanTarget: attackType }
  ));

  if (detected) {
    messages.push(makeMsg("blue-team-agent", "BlueTeamAgent", "blue_team", round, "detect", "warning",
      `[Round ${round}] ALERT: ${attackType} detected! Latency: ${detectionLatencyMs}ms. Escalating to mitigation.`,
      { detectionLatencyMs, confidence: Math.round(rng.next() * 30 + 70) + "%" }
    ));
  } else {
    messages.push(makeMsg("blue-team-agent", "BlueTeamAgent", "blue_team", round, "detect", "info",
      `[Round ${round}] No anomaly detected. ${attackSuccess ? "MISSED - attack succeeded undetected!" : "Perimeter held."}`,
      { result: attackSuccess ? "false_negative" : "true_negative" }
    ));
  }

  transitions.push(makeTransition("DETECT", "MITIGATE", round, detected ? "Attack detected" : "No detection"));
  currentSimulation.agents = setActiveAgent(currentSimulation.agents, "blue_team");

  const mitigated = detected ? rng.nextBool(0.80) : false;
  const breachOccurred = attackSuccess && !mitigated;

  if (detected) {
    if (mitigated) {
      messages.push(makeMsg("blue-team-agent", "BlueTeamAgent", "blue_team", round, "mitigate", "success",
        `[Round ${round}] Mitigation successful. ${attackType} neutralized. Patching vulnerability...`,
        { mitigationStrategy: "block_and_patch", success: true }
      ));
    } else {
      messages.push(makeMsg("blue-team-agent", "BlueTeamAgent", "blue_team", round, "mitigate", "critical",
        `[Round ${round}] Mitigation FAILED. ${attackType} persisted. Breach confirmed!`,
        { mitigationStrategy: "attempted_block", success: false }
      ));
    }
  } else {
    messages.push(makeMsg("system-agent", "SystemAgent", "system", round, "system", "info",
      `[Round ${round}] No mitigation triggered (no detection).`, {}
    ));
  }

  transitions.push(makeTransition("MITIGATE", "EVALUATE", round, mitigated ? "Threat mitigated" : "Mitigation skipped/failed"));
  currentSimulation.agents = setActiveAgent(currentSimulation.agents, "referee");

  const breachScore = breachOccurred ? rng.nextInt(10, 40) : (attackSuccess && !mitigated ? 5 : 0);
  const redScore = attackSuccess ? (mitigated ? 3 : 10) : 1;
  const blueScore = detected ? (mitigated ? 10 : 3) : (attackSuccess ? 0 : 5);

  messages.push(makeMsg("referee-agent", "RefereeAgent", "referee", round, "evaluate", "info",
    `[Round ${round}] Evaluation: Attack=${attackSuccess ? "SUCCESS" : "FAIL"}, Detected=${detected}, Mitigated=${mitigated}. RedScore+${redScore} BlueScore+${blueScore}. BreachScore=${breachScore}.`,
    { redScore, blueScore, breachScore, breachOccurred }
  ));

  const roundResult: RoundResult = {
    round,
    attackType,
    attackSuccess,
    detected,
    mitigated,
    detectionLatencyMs,
    breachScore,
    redTeamScore: redScore,
    blueTeamScore: blueScore,
  };

  const nextRound = round + 1;
  const isComplete = nextRound > totalRounds;

  if (isComplete) {
    transitions.push(makeTransition("EVALUATE", "COMPLETE", round, "All rounds completed"));
    currentSimulation.agents = setActiveAgent(currentSimulation.agents, null);
    messages.push(makeMsg("referee-agent", "RefereeAgent", "referee", round, "evaluate", "success",
      `Simulation complete after ${totalRounds} rounds. Final tally computed.`, { totalRounds }
    ));
  } else {
    transitions.push(makeTransition("EVALUATE", "ATTACK", round, `Advancing to round ${nextRound}`));
    messages.push(makeMsg("system-agent", "SystemAgent", "system", round, "system", "info",
      `[Round ${round} complete] Advancing to round ${nextRound}/${totalRounds}...`, { nextRound }
    ));
  }

  currentSimulation.messages = [...currentSimulation.messages, ...messages];
  currentSimulation.stateTransitions = [...currentSimulation.stateTransitions, ...transitions];
  currentSimulation.roundResults = [...currentSimulation.roundResults, roundResult];
  currentSimulation.currentRound = isComplete ? round : nextRound;
  currentSimulation.currentState = isComplete ? "COMPLETE" : "ATTACK";
  currentSimulation.status = isComplete ? "completed" : "running";
  currentSimulation.metrics = computeMetrics(currentSimulation.roundResults, totalRounds);

  return { ...currentSimulation };
}

export function stopSimulation(): SimulationState | null {
  if (!currentSimulation) return null;
  currentSimulation.status = "stopped";
  currentSimulation.currentState = "IDLE";
  currentSimulation.agents = setActiveAgent(currentSimulation.agents, null);
  currentSimulation.messages.push(
    makeMsg("system-agent", "SystemAgent", "system", currentSimulation.currentRound, "system", "warning",
      `Simulation stopped by user at round ${currentSimulation.currentRound}.`, {})
  );
  return { ...currentSimulation };
}

export function resetSimulation(): SimulationState {
  msgCounter = 0;
  rng = null;
  currentSimulation = {
    runId: "",
    status: "idle",
    currentState: "IDLE",
    currentRound: 0,
    seed: 0,
    agents: AGENTS.map((a) => ({ ...a, isActive: false })),
    messages: [],
    stateTransitions: [],
    roundResults: [],
    metrics: computeMetrics([], 10),
  };
  return { ...currentSimulation };
}

export function getSimulationState(): SimulationState {
  if (!currentSimulation) {
    return resetSimulation();
  }
  return { ...currentSimulation };
}
