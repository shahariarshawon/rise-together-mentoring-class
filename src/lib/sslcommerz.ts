// import {SSLCommerzPayment} from "sslcommerz-lts"

import { createRequire } from "node:module";
import { env } from "../config/env.js";
const require = createRequire(import.meta.url);
const SSLCommerzPayment = require("sslcommerz-lts");

export const sslCommerz = new SSLCommerzPayment(
  env.sslStoreID,
  env.sslStorePassword,
  env.sslIsLive,
);
