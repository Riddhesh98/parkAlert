import express from "express";
import { generateQR, scanQR } from "../Controllers/qr.controller.js";
import { userMiddleware } from "../Middleware/user.middleware.js";

const router = express.Router();

// Generate QR Code. We might want only logged in users to generate it.
router.post("/generate", userMiddleware, generateQR);

// Scan QR Code. This is typically a public route where the scanner apps can get details
// Because we aren't passing ID in req.body, it's passed in the URL (req.params)
router.get("/scan/:vehicleId", scanQR);

export default router;
