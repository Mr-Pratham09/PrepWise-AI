import { Router } from "express";

import authMiddleware = require("../middlewares/auth.middleware");
import interviewController = require("../controllers/interview.controller");
import uploadMiddleware = require("../middlewares/file.middleware");

const interviewRouter = Router();


/**
 * @route POST /api/interview
 * @description Generate new interview report on the basis of user Resume, Self Description and Job Description
 * @access Private
 */

interviewRouter.post("/", authMiddleware.authUser, uploadMiddleware.single("resume"), interviewController.generateInterviewReportController);

/**
 * @route GET /api/interview/report/interviewId
 * @description Get interview report by interviewId
 * @access Private
 */

interviewRouter.get("/report/:interviewId", authMiddleware.authUser, interviewController.getInterviewByIdController);


/**
 * @route GET /api/interview/
 * @description Get all interview reports of the logged in user
 * @access Private
 */

interviewRouter.get("/", authMiddleware.authUser, interviewController.getAllInterviewController);


/**
 * @route GET /api/interview/resume/pdf
 * @description Generate resume pdf on the basis of user resume, selfDescription and jobDescription
 * @access Private
 */

interviewRouter.post("/resume/pdf/:interviewId", authMiddleware.authUser, interviewController.generateResumePdfController);


export = interviewRouter;