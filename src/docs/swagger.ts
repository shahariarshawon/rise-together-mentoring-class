import swaggerJSDoc from "swagger-jsdoc";
import { env } from "../config/env.js";

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Rise Together Mentoring Backend API",
      version: "1.0.0",
      description: "Production API Documentation for Mentoring & Payment Gateway Setup",
      contact: {
        name: "API Support",
        email: "support@example.com",
      },
    },
    servers: [
      {
        url: `${env.backendURL}/api/v1`,
        description: "Development Server",
      },
      {
        url: "/api/v1",
        description: "Relative Server URL",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your JWT token in the format: Bearer <token>",
        },
      },
      schemas: {
        ErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Something went wrong" },
            errorMessages: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  path: { type: "string" },
                  message: { type: "string" },
                },
              },
            },
          },
        },
        SuccessResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "Operation successful" },
            data: { type: "object" },
          },
        },
      },
    },
  },
  apis: [
    "./src/modules/**/*.ts",
    "./src/modules/**/*.js",
    "./dist/modules/**/*.js",
  ],
};

export const swaggerSpecs = swaggerJSDoc(options);
