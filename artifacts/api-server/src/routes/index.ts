import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import simulationRouter from "./simulation.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/simulation", simulationRouter);

export default router;
