import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { getDashboard } from "./controllers/dashboardController.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { documentRequestRoutes } from "./routes/documentRequestRoutes.js";
import { documentTypeRoutes } from "./routes/documentTypeRoutes.js";
import { residentRoutes } from "./routes/residentRoutes.js";

export const app = express();

app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

app.get("/api/dashboard", getDashboard);
app.use("/api/residents", residentRoutes);
app.use("/api/document-types", documentTypeRoutes);
app.use("/api/requests", documentRequestRoutes);

// Order matters: these run only when no route above answered
app.use(notFound);
app.use(errorHandler);
