import { Router } from "express";
import { listSubmissions, submitChallenge } from "../controllers/challengeController.js";

const router = Router();

router.get("/", listSubmissions);
router.post("/submit", submitChallenge);

export default router;
