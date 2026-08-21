import status from "http-status";
import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/AppError.js";
import type { PaymentSchemaType } from "./payment.validation.js";
import { env } from "../../config/env.js";
import { sslCommerz } from "../../lib/sslcommerz.js";

const generateTransactionId = () => {
  return `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
};

// init payment service
export const initPaymentService = async (data: PaymentSchemaType) => {
  const user = await prisma.users.findUnique({
    where: {
      id: data["userId"],
    },
  });

  if (!user) {
    throw new AppError(status.NOT_FOUND, "User not found");
  }

  const transactionId = generateTransactionId();

  const order = await prisma.order.create({
    data: {
      userId: data.userId,
      amount: data.amount,
      payment: {
        create: {
          transactionId,
          amount: data.amount,
        },
      },
    },
  });
  // for payment data
  const paymentData = {
    total_amount: data.amount,
    currency: "BDT",
    tran_id: transactionId,
    success_url: `${env.backendURL}/api/v1/payment/success`,
    fail_url: `${env.backendURL}/api/v1/payment/fail`,
    cancel_url: `${env.backendURL}/api/v1/payment/cancel`,
    shipping_method: "NO",
    product_name: `Order ${order.id}`,
    product_category: "General",
    product_profile: "general",
    cus_name: data.customerName || user.name || "Customer Name",
    cus_email: data.customerEmail || user.email || "customer@example.com",
    cus_add1: data.customerAddress || "Dhaka",
    cus_city: data.customerCity || "Dhaka",
    cus_postcode: data.customerPostCode || "1000",
    cus_country: data.customerCountry || "Bangladesh",
    cus_phone: data.customerPhone || user.phone || "01700000000",
  };

  const response = await sslCommerz.init(paymentData);
  if (!response.GatewayPageURL) {
    throw new AppError(
      status.INTERNAL_SERVER_ERROR,
      response.failedreason || "Payment gateway error"
    );
  }
  return {
    orderId: order.id,
    transactionId,
    paymentUrl: response.GatewayPageURL,
  };
};

export const confirmPaymentService = async (payload: Record<string, any>) => {
  const transactionId = String(payload.tran_id || payload.transactionId || "");
  const validId = String(payload.val_id || payload.validId || "");

  if (!transactionId || transactionId === "undefined" || !validId || validId === "undefined") {
    throw new AppError(status.BAD_REQUEST, "Invalid payment confirmation data");
  }

  const payment = await prisma.payment.findUnique({
    where: {
      transactionId,
    },
    include: {
      order: true,
    },
  });

  if (!payment) {
    throw new AppError(status.NOT_FOUND, "Payment not found");
  }

  const paymentCheckvalidation = await sslCommerz.validate({ val_id: validId });

  if (
    !paymentCheckvalidation ||
    (paymentCheckvalidation.status !== "VALID" && paymentCheckvalidation.status !== "VALIDATED")
  ) {
    throw new AppError(status.BAD_REQUEST, "Payment validation failed");
  }

  if (
    paymentCheckvalidation.tran_id !== payment.transactionId ||
    Number(paymentCheckvalidation.amount) !== Number(payment.amount)
  ) {
    throw new AppError(status.BAD_REQUEST, "Payment data mismatch");
  }

  // database update
  await prisma.$transaction([
    prisma.payment.update({
      where: {
        transactionId,
      },
      data: {
        status: "SUCCESS",
        valid: paymentCheckvalidation.val_id || validId,
        paidAt: new Date(),
      },
    }),
    prisma.order.update({
      where: {
        id: payment.orderId,
      },
      data: {
        status: "PAID",
      },
    }),
  ]);
  return {
    transactionId: payment.transactionId,
    orderId: payment.orderId,
    amount: payment.amount,
    status: "SUCCESS",
    paidAt: new Date(),
  };
};

// payment fail & cancel

export const markFailedPayment = async (
  transactionId: string,
  statusType: "FAILED" | "CANCELLED" = "FAILED"
) => {
  if (!transactionId || typeof transactionId !== "string") {
    throw new AppError(status.BAD_REQUEST, "Invalid transaction ID");
  }

  const payment = await prisma.payment.findUnique({
    where: {
      transactionId,
    },
  });

  if (!payment) {
    throw new AppError(status.NOT_FOUND, "Payment not found");
  }
  await prisma.$transaction([
    prisma.payment.update({
      where: {
        transactionId,
      },
      data: {
        status: statusType,
      },
    }),
    prisma.order.update({
      where: {
        id: payment.orderId,
      },
      data: {
        status: statusType,
      },
    }),
  ]);

  return {
    transactionId: payment.transactionId,
    orderId: payment.orderId,
    amount: payment.amount,
    status: statusType,
  };
};

// get payment status

export const getPaymentStatus = async (transactionId: string) => {
  const payment = await prisma.payment.findUnique({
    where: {
      transactionId,
    },
    include: {
      order: true,
    },
  });

  if (!payment) {
    throw new AppError(status.NOT_FOUND, "Payment not found");
  }

  return {
    transactionId: payment.transactionId,
    orderId: payment.orderId,
    amount: payment.amount,
    status: payment.status,
    paidAt: payment.paidAt,
  };
};
