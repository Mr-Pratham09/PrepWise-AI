const pdfParse = require("pdf-parse");
const { generateInterviewReport, generateResumePdf } = require("../services/ai.service");
const interviewReportModel = require("../models/interviewReport.model");


/**
 * @description Controller to generate an interview report based on the user's resume, self description and job description.
 */

async function generateInterviewReportController(req, res) {

    const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText();
    const { selfDescription, jobDescription } = req.body;

    const interviewReportByAi = await generateInterviewReport({
        resume: resumeContent.text,
        selfDescription,
        jobDescription
    });


    const interviewReport = await interviewReportModel.create({
        user: req.user.id,
        resume: resumeContent.text,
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

async function getInterviewByIdController(req, res) {

    const { interviewId } = req.params;

    const interviewReport = await interviewReportModel.findOne({
        _id: interviewId,
        user: req.user.id
    });

    if (!interviewReport) {
        return res.status(404).json({
            success: false,
            message: "Interview report not found",
        });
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

async function getAllInterviewController(req, res) {
    const interviewReports = await interviewReportModel.find({
        user: req.user.id,

    }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preperationPlan");

    res.status(200).json({
        success: true,
        message: "Interview reports fetched successfully",
        interviewReports
    });
}

/**
 * @description Controller to generate resume PDF from the resume, self description and job description.
 */

async function generateResumePdfController(req, res) {
    const { interviewId } = req.params;

    const interviewReport = await interviewReportModel.findById({
        _id: interviewId,
        user: req.user.id
    });

    if(!interviewReport) {
        return res.status(404).json({
            success: false,
            message: "Interview report not found"
        });
    }

    const { resume, jobDescription, selfDescription } = interviewReport;
    const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription });
    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewId}.pdf`
    });
    res.send(pdfBuffer);
}

module.exports = { generateInterviewReportController, getInterviewByIdController, getAllInterviewController, generateResumePdfController }