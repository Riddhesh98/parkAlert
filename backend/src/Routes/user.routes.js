import express from "express";
import { register, signin, logout, verifyToken } from "../Controllers/user.controller.js";

const router = express.Router();

router.post("/register", register);
router.post("/signin", signin);
router.post("/logout", logout);


export default router;