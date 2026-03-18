import { Router, type IRouter } from "express";
import {
  startSimulation,
  runNextRound,
  stopSimulation,
  resetSimulation,
  getSimulationState,
} from "../lib/simulationEngine.js";

const router: IRouter = Router();

router.post("/start", (req, res) => {
  const { seed = Date.now(), totalRounds = 10 } = req.body as { seed?: number; totalRounds?: number };
  const state = startSimulation(Number(seed), Number(totalRounds));
  res.json(state);
});

router.post("/stop", (_req, res) => {
  const state = stopSimulation();
  if (!state) {
    res.status(400).json({ error: "No active simulation" });
    return;
  }
  res.json(state);
});

router.post("/reset", (_req, res) => {
  const state = resetSimulation();
  res.json(state);
});

router.get("/state", (_req, res) => {
  const state = getSimulationState();
  res.json(state);
});

router.post("/next-round", (_req, res) => {
  const state = runNextRound();
  if (!state) {
    res.status(400).json({ error: "No active simulation or simulation not running" });
    return;
  }
  res.json(state);
});

export default router;
