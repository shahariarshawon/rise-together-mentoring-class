import type { Application, Request, Response } from "express";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import router from "./router/routes.js";
import { globalErrorHandler } from "./middlewares/globarErrorHandler.js";
import notFound from "./middlewares/notFound.js";
import swaggerUI from "swagger-ui-express"
import { swaggerSpecs } from "./docs/swagger.js";
// import {swaggerSpec} from "./docs/swagger.js"

export const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({
  extended:true
})) 

app.use("/api/v1", router);
app.use("/api-docs",swaggerUI.serve,swaggerUI.setup(swaggerSpecs))

app.get("/", (req: Request, res: Response) => {
  console.log("app is running");

  res.send({
    success: true,
    message: "app is running",
  });
});

// // setTimeout(() => {
// //   Promise.reject('this is reject').catch((error) => {
// //     console.log(error)
// //   })
// // }, 5000)
// setTimeout(() => {
//   Promise.reject('this is reject')
// }, 5000)

app.use(notFound);
app.use(globalErrorHandler);
