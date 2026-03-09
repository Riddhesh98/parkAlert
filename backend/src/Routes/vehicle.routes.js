import express from "express";
import { deleteVehicle, getMyVehicles, registerVehicle, updateVehicle } from "../Controllers/vehicle.controller.js";
import { userMiddleware } from "../Middleware/user.middleware.js";

const router = express.Router();

router.post("/register", userMiddleware, registerVehicle);
router.get("/my", userMiddleware, getMyVehicles);
router.put("/:id", userMiddleware, updateVehicle);
router.delete("/:id", userMiddleware, deleteVehicle);


export default router;