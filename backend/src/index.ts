import express from "express";
import appointmentsRouter from "./routes/appointments.ts";
import prescriptionsRouter from "./routes/prescriptions";
import labsRouter from "./routes/labs";
import pharmacyRouter from "./routes/pharmacy";
import billingRouter from "./routes/billing";
import notificationsRouter from "./routes/notifications";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";

import { authRouter } from "./routes/auth";
import { verifyJwt } from "./middleware/auth";

import { prisma } from "./utils/prisma";

dotenv.config();

const app = express();

app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

// Public routes
app.use("/api/auth", authRouter);

app.use("/api/appointments", verifyJwt, appointmentsRouter);
app.use("/api/prescriptions", verifyJwt, prescriptionsRouter);
// Additional feature routes
app.use("/api/labs", verifyJwt, labsRouter);
app.use("/api/pharmacy", verifyJwt, pharmacyRouter);
app.use("/api/billing", verifyJwt, billingRouter);
app.use("/api/notifications", verifyJwt, notificationsRouter);
// Additional feature routes
// Duplicate route registrations removed
// Protected API – example placeholder
app.use("/api", verifyJwt, (_req, res) => {
  res.json({ message: "Authenticated – API works!" });
});

// Simple health‑check
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", uptime: process.uptime() });
});

const PORT = process.env.PORT ?? 4000;
app.listen(PORT, () => {
  console.log(`🚀 Server listening on http://localhost:${PORT}`);
});
