import express from "express";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();


const app = express();

app.use(cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
}));
app.use(express.json());

import userRoutes from "./src/Routes/user.routes.js";
import vehicleRoutes from "./src/Routes/vehicle.routes.js";
import qrRoutes from "./src/Routes/qr.routes.js";

app.use("/api/users", userRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/qr", qrRoutes);



export default app;