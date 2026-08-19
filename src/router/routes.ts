import { Router } from "express";
import { authRoutes } from "../modules/auth/auth.route.js";
import { redisRouter } from "../modules/redis/redis.route.js";

const router: Router = Router();

const moduleRouter = [
  {
    path: "/auth",

    router: authRoutes,
  },
  {
    path: "/redis",
    router: redisRouter,
  },
  //   {
  //     path: 'product',
  //     router: productRoutes,
  //   },
];

moduleRouter.forEach((module) => {
  router.use(module.path, module.router);
});

export default router;
