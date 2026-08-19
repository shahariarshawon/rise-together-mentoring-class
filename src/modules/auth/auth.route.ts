import {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { authController } from "./auth.controller.js";

const router: Router = Router();

router.post("/login", authController.userLogin);
router.post("/register", authController.userRegister);
router.delete("/delete", authController.deleteUser);
router.patch("/update", authController.updateUser);
router.get("/getUser", authController.getUser);
router.post("/sendMail", authController.sendMail);
router.post("/send-otp", authController.sendOTP);
router.post("/verify-otp", authController.verifyOTP);

export const authRoutes = router;

// plop package
