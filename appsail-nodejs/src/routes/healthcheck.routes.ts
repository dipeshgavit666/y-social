import express from "express";
import healthcheck from "../controllers/healthcheck.controllers";

const router = express.Router();

router.get("/health", healthcheck);

export default router;
