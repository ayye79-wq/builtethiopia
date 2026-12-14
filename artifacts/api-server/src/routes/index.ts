import { Router, type IRouter } from "express";
import healthRouter from "./health";
import projectsRouter from "./projects";
import categoriesRouter from "./categories";
import regionsRouter from "./regions";
import attractionsRouter from "./attractions";
import statsRouter from "./stats";
import chatRouter from "./chat";
import opportunityRouter from "./opportunity";
import organizationsRouter from "./organizations";
import submissionsRouter from "./submissions";
import milestonesRouter from "./milestones";
import documentsRouter from "./documents";
import mediaRouter from "./media";
import contactRouter from "./contact";
import activityFeedRouter from "./activity-feed";
import crmRouter from "./crm";

const router: IRouter = Router();

router.use(healthRouter);
router.use(projectsRouter);
router.use(categoriesRouter);
router.use(regionsRouter);
router.use(attractionsRouter);
router.use(statsRouter);
router.use(chatRouter);
router.use(opportunityRouter);
router.use(organizationsRouter);
router.use(submissionsRouter);
router.use(milestonesRouter);
router.use(documentsRouter);
router.use(mediaRouter);
router.use(contactRouter);
router.use(activityFeedRouter);
router.use(crmRouter);

export default router;
