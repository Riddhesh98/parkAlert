import express from "express";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();


const app = express();

app.use(cors());
app.use(express.json());

import userRoutes from "./src/Routes/user.routes.js";

app.use("/api/users", userRoutes);



export default app;