import { Router } from "express";
import { redisController } from "./redis.controller.js";

const router: Router = Router();

router.post("/set", redisController.setValue);
// router.post("/set", (req,res)=>{res.send('hello')});
router.get("/get/:key", redisController.getValue);
// router.get("/ttl/:key",redisController.)
router.delete("/delete/:key", redisController.deleteValue);
router.post("/dataTypes", redisController.dataTypes);

export const redisRouter = router;
