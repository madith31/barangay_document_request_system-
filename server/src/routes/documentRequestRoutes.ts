import { Router } from "express";
import * as controller from "../controllers/documentRequestController.js";

export const documentRequestRoutes = Router();

documentRequestRoutes.get("/", controller.listRequests);
documentRequestRoutes.post("/", controller.createRequest);
documentRequestRoutes.get("/:id", controller.getRequest);
documentRequestRoutes.put("/:id", controller.updateRequest);
documentRequestRoutes.patch("/:id/status", controller.changeStatus);
documentRequestRoutes.delete("/:id", controller.deleteRequest);
