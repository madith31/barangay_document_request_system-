import { Router } from "express";
import * as controller from "../controllers/documentTypeController.js";

export const documentTypeRoutes = Router();

documentTypeRoutes.get("/", controller.listDocumentTypes);
documentTypeRoutes.post("/", controller.createDocumentType);
documentTypeRoutes.get("/:id", controller.getDocumentType);
documentTypeRoutes.put("/:id", controller.updateDocumentType);
documentTypeRoutes.delete("/:id", controller.deleteDocumentType);
