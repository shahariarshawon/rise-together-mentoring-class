import { Router } from "express";
import { paymentController } from "./payment.controller.js";

const router: Router = Router();

/**
 * @openapi
 * tags:
 *   name: Payment
 *   description: SSLCommerz Payment Gateway endpoints
 */

/**
 * @openapi
 * /payment/init:
 *   post:
 *     summary: Initialize payment session
 *     tags: [Payment]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - amount
 *               - customerName
 *               - customerEmail
 *               - customerPhone
 *               - customerAddress
 *               - customerCity
 *               - customerPostCode
 *               - customerCountry
 *             properties:
 *               userId:
 *                 type: string
 *                 format: uuid
 *                 example: "123e4567-e89b-12d3-a456-426614174000"
 *               amount:
 *                 type: number
 *                 example: 500
 *               customerName:
 *                 type: string
 *                 example: "Shahariar Shawon"
 *               customerEmail:
 *                 type: string
 *                 example: "customer@example.com"
 *               customerPhone:
 *                 type: string
 *                 example: "01700000000"
 *               customerAddress:
 *                 type: string
 *                 example: "Dhaka"
 *               customerCity:
 *                 type: string
 *                 example: "Dhaka"
 *               customerPostCode:
 *                 type: string
 *                 example: "1200"
 *               customerCountry:
 *                 type: string
 *                 example: "Bangladesh"
 *     responses:
 *       200:
 *         description: Payment initialized successfully, returns paymentUrl
 *       400:
 *         description: Invalid input data
 *       404:
 *         description: User not found
 */
router.post("/init", paymentController.initPayment);

/**
 * @openapi
 * /payment/success:
 *   post:
 *     summary: SSLCommerz payment success IPN / redirect callback
 *     tags: [Payment]
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               tran_id:
 *                 type: string
 *               val_id:
 *                 type: string
 *               amount:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment validated and order marked PAID
 */
router.post("/success", paymentController.successPayment);

/**
 * @openapi
 * /payment/fail:
 *   post:
 *     summary: SSLCommerz payment failure callback
 *     tags: [Payment]
 *     responses:
 *       200:
 *         description: Payment marked FAILED
 */
router.post("/fail", paymentController.failedPayment);

/**
 * @openapi
 * /payment/failed:
 *   post:
 *     summary: SSLCommerz payment failure callback alias
 *     tags: [Payment]
 *     responses:
 *       200:
 *         description: Payment marked FAILED
 */
router.post("/failed", paymentController.failedPayment);

/**
 * @openapi
 * /payment/cancel:
 *   post:
 *     summary: SSLCommerz payment cancel callback
 *     tags: [Payment]
 *     responses:
 *       200:
 *         description: Payment marked CANCELLED
 */
router.post("/cancel", paymentController.cancelPayment);

/**
 * @openapi
 * /payment/status/{transactionId}:
 *   get:
 *     summary: Get payment status by transaction ID
 *     tags: [Payment]
 *     parameters:
 *       - in: path
 *         name: transactionId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique Transaction ID (e.g. TXN123456789)
 *     responses:
 *       200:
 *         description: Payment status object returned
 *       404:
 *         description: Payment not found
 */
router.get("/status/:transactionId", paymentController.statusPayment);

export const paymentRouter = router;
