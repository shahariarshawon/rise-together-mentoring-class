import { Router } from "express";
import { authController } from "./auth.controller.js";

const router: Router = Router();

/**
 * @openapi
 * tags:
 *   name: Auth
 *   description: Authentication & OTP operations
 */

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Shahariar Shawon"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "shahariar@example.com"
 *               password:
 *                 type: string
 *                 example: "123456"
 *               phone:
 *                 type: string
 *                 example: "01700000000"
 *               bio:
 *                 type: string
 *                 example: "Fullstack Developer"
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Bad Request / Validation error
 */
router.post("/register", authController.userRegister);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "shahariar@example.com"
 *               password:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: User logged in successfully
 *       401:
 *         description: Invalid credentials
 */
router.post("/login", authController.userLogin);

/**
 * @openapi
 * /auth/getUser:
 *   get:
 *     summary: Get user profile details
 *     tags: [Auth]
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: User ID (UUID)
 *     responses:
 *       200:
 *         description: User details retrieved successfully
 *       404:
 *         description: User not found
 */
router.get("/getUser", authController.getUser);

/**
 * @openapi
 * /auth/update:
 *   patch:
 *     summary: Update user profile
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *               bio:
 *                 type: string
 *     responses:
 *       200:
 *         description: User updated successfully
 */
router.patch("/update", authController.updateUser);

/**
 * @openapi
 * /auth/delete:
 *   delete:
 *     summary: Delete user account
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: User deleted successfully
 */
router.delete("/delete", authController.deleteUser);

/**
 * @openapi
 * /auth/sendMail:
 *   post:
 *     summary: Send email notification
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: Email sent successfully
 */
router.post("/sendMail", authController.sendMail);

/**
 * @openapi
 * /auth/send-otp:
 *   post:
 *     summary: Send OTP to user email
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "shahariar@example.com"
 *     responses:
 *       200:
 *         description: OTP generated and sent
 */
router.post("/send-otp", authController.sendOTP);

/**
 * @openapi
 * /auth/verify-otp:
 *   post:
 *     summary: Verify OTP code
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - otp
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "shahariar@example.com"
 *               otp:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: OTP verified successfully
 *       400:
 *         description: Invalid or expired OTP
 */
router.post("/verify-otp", authController.verifyOTP);

export const authRoutes = router;
