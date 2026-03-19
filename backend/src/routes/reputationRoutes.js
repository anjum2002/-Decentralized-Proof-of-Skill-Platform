import { Router } from "express";
import { listReputation } from "../controllers/reputationController.js";

const router = Router();

router.get("/", listReputation);

export default router;
