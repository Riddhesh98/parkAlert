import express from "express";
import { registerVehicle } from "../Controllers/vehicle.controller";

const router =  express.Router();

router.post("/register", registerVehicle);


export default router;