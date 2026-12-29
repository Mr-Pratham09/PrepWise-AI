import type { Request, Response } from "express";
import mongoose from "mongoose";
import { PDFParse } from "pdf-parse";

import aiService = require("../services/ai.service");
import interviewReportModel = require("../models/interviewReport.model");

const { generateInterviewReport, generateResumePdf } = aiService;

// Request body types
type GenerateInterviewReportBody = {
    selfDescription: string;
    jobDescription: string;
};

// Generate Interview Report
/**
 * @description Controller to generate an interview report based on the user's resume, self description and job description.
 */

async function generateInterviewReportController(
    req: Request<{}, unknown, GenerateInterviewReportBody>,
    res: Response
): Promise<void> {

    if (!req.file) {
        res.status(400).json({
            success: false,
            message: "Resume file is required"
        });
        return;
    }

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "User is not authenticated"
        });
        return;
    }

    const parser = new PDFParse({
        data: Uint8Array.from(req.file.buffer)
    });

    let resumeText: string;

    try {
        const resumeContent = await parser.getText();
        resumeText = resumeContent.text;
    } finally {
        await parser.destroy();
    }

    const { selfDescription, jobDescription } = req.body;

    const interviewReportByAi = await generateInterviewReport({
        resume: resumeText,
        selfDescription,
        jobDescription
    });

    const interviewReport = await interviewReportModel.create({
        user: new mongoose.Types.ObjectId(req.user.id),
        resume: resumeText,
        selfDescription,
        jobDescription,
        ...interviewReportByAi
    });

    res.status(201).json({
        success: true,
        message: "Interview report successfully generated",
        interviewReport
    });
}


/**
 * @description Controller to get an interview report by interviewId.
 */

async function getInterviewByIdController(
    req: Request<{ interviewId: string }>,
    res: Response
): Promise<void> {

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "User is not authenticated"
        });
        return;
    }

    const { interviewId } = req.params;

    const interviewReport = await interviewReportModel.findOne({
        _id: interviewId,
        user: new mongoose.Types.ObjectId(req.user.id)
    });

    if (!interviewReport) {
        res.status(404).json({
            success: false,
            message: "Interview report not found",
        });
        return;
    }

    res.status(200).json({
        success: true,
        message: "Interview report fetched successfully",
        interviewReport
    });
}

/**
 * @description Controller to get all interview reports of the logged in user.
 */

async function getAllInterviewController(
    req: Request,
    res: Response
): Promise<void> {

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "User is not authenticated"
        });
        return;
    }

    const interviewReports = await interviewReportModel.find({
        user: new mongoose.Types.ObjectId(req.user.id),

    }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan");

    res.status(200).json({
        success: true,
        message: "Interview reports fetched successfully",
        interviewReports
    });
}

/**
 * @description Controller to generate resume PDF from the resume, self description and job description.
 */

async function generateResumePdfController(
    req: Request<{ interviewId: string }>,
    res: Response
): Promise<void> {

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "User is not authenticated"
        });
        return;
    }

    const { interviewId } = req.params;

    const interviewReport = await interviewReportModel.findOne({
        _id: interviewId,
        user: new mongoose.Types.ObjectId(req.user.id)
    });

    if (!interviewReport) {
        res.status(404).json({
            success: false,
            message: "Interview report not found"
        });
        return;
    }

    const { resume, jobDescription, selfDescription } = interviewReport;

    if (
        typeof resume !== "string" ||
        typeof jobDescription !== "string" ||
        typeof selfDescription !== "string"
    ) {
        res.status(400).json({
            success: false,
            message: "Required interview report details are missing"
        });
        return;
    }

    const pdfBuffer = await generateResumePdf({
        resume,
        jobDescription,
        selfDescription
    });

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewId}.pdf`
    });

    res.send(pdfBuffer);
}

export = {
    generateInterviewReportController,
    getInterviewByIdController,
    getAllInterviewController,
    generateResumePdfController
}