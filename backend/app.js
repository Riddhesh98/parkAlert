import express from "express";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();


const app = express();

app.use(cors());
app.use(express.json());

import userRoutes from "./src/Routes/user.routes.js";
import vehicleRoutes from "./src/Routes/vehicle.routes.js";

app.use("/api/users", userRoutes);
app.use("/api/vehicles", vehicleRoutes);



export default app;