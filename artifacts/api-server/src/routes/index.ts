import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dialogueRouter from "./dialogue";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dialogueRouter);

export default router;
