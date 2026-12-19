import { Router } from "express";
import * as controller from "../controllers/residentController.js";

export const residentRoutes = Router();

residentRoutes.get("/", controller.listResidents);
residentRoutes.post("/", controller.createResident);
residentRoutes.get("/:id", controller.getResident);
residentRoutes.put("/:id", controller.updateResident);
residentRoutes.delete("/:id", controller.deleteResident);
