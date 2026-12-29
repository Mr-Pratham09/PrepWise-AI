import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import puppeteer from "puppeteer";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not defined");
}

const ai = new GoogleGenAI({
    apiKey: GEMINI_API_KEY
});


function getGeminiModel(): string {
    const model = process.env.GEMINI_MODEL;

    if (!model) {
        throw new Error("GEMINI_MODEL is not defined");
    }

    return model;
}

const interviewReportSchema = z.object({
    matchScore: z.number().describe(
        "A number between 0 and 100 indicating how well the candidate's profile matches the job description"
    ),

    technicalQuestions: z.array(z.object({
        question: z.string().describe(
            "The technical question can be asked in the interview"
        ),

        intention: z.string().describe(
            "The intention of interviewer behind asking the question"
        ),

        answer: z.string().describe(
            "How to answer this question, what points to cover, what approach to take etc."
        )
    })).describe(
        "Interview questions can be asked in the interview along with their intention and how to answer them"
    ),

    behavioralQuestions: z.array(z.object({
        question: z.string().describe(
            "The behavioral question can be asked in the interview"
        ),

        intention: z.string().describe(
            "The intention of interviewer behind asking the question"
        ),

        answer: z.string().describe(
            "How to answer this question, what points to cover, what approach to take etc."
        )
    })).describe(
        "Behavioral questions can be asked in the interview along with their intention and how to answer them"
    ),

    skillGaps: z.array(z.object({
        skills: z.string().describe(
            "The skill which the candidate is lacking"
        ),

        severity: z.enum(["low", "medium", "high"]).describe(
            "The severity of this skill gap, i.e. how much it will affect the candidate's performance in the role"
        )
    })).describe(
        "List of skill gap in the candidate's profile along with their severity"
    ),

    preparationPlan: z.array(z.object({
        day: z.number().describe(
            "The day number in the preparation plan, starting from 1"
        ),

        focus: z.string().describe(
            "The focus in this day, e.g. data structures algorithms, system design mock interviews etc."
        ),

        tasks: z.array(z.string()).describe(
            "List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book, watch a specific video, solve a specific problem etc."
        )
    })).describe(
        "A day-wise preparation plan for the candidate to follow to improve their skills and prepare for the interview"
    ),

    title: z.string().describe(
        "The title of the job for which the interview report is generated"
    )
});


const interviewReportJsonSchema = z.toJSONSchema(interviewReportSchema);


type InterviewReportInput = {
    resume: string;
    selfDescription: string;
    jobDescription: string;
};


async function generateInterviewReport({
    resume,
    selfDescription,
    jobDescription
}: InterviewReportInput): Promise<z.infer<typeof interviewReportSchema>> {

    const AI_MODEL = getGeminiModel();

    const prompt = `Generate an interview report for a candidate based on the following details:
                    Resume: ${resume}
                    Self Declaration: ${selfDescription}
                    Job describe: ${jobDescription}`;

    const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseJsonSchema: interviewReportJsonSchema
        }
    });

    const responseText = response.text;

    if (!responseText) {
        throw new Error("Gemini returned an empty interview report response");
    }

    const report = interviewReportSchema.parse(
        JSON.parse(responseText)
    );

    return report;
}


const resumePdfSchema = z.object({
    html: z.string().describe(
        "The HTML content of the resume which can be converted to PDF using any libraby like puppeteer"
    )
});


type ResumePdfInput = {
    resume: string;
    selfDescription: string;
    jobDescription: string;
};


async function generatePdfFromHtml(
    htmlContent: string
): Promise<Uint8Array> {

    const browser = await puppeteer.launch();

    try {
        const page = await browser.newPage();

        await page.setContent(htmlContent, {
            waitUntil: "load"
        });

        await page.waitForNetworkIdle();

        const pdfBuffer = await page.pdf({
            format: "A4",
            margin: {
                top: "8mm",
                bottom: "8mm",
                left: "8mm",
                right: "8mm"
            }
        });

        return pdfBuffer;

    } finally {
        await browser.close();
    }
}

// Generate JSON Schema for Resume PDF
const resumePdfJsonSchema = z.toJSONSchema(resumePdfSchema);

// Generate Resume PDF
async function generateResumePdf({
    resume,
    selfDescription,
    jobDescription
}: ResumePdfInput): Promise<Uint8Array> {

    const prompt = `Generate a resume for a candidate with the following details:
                        Resume: ${resume}
                        Self Declaration: ${selfDescription}
                        Job Description: ${jobDescription}

                        the response should be a JSON object with a single key "html" which contains the HTML content of the resume which can be converted to PDF using any library like puppeteer.

                        The resume should be tailored for the given job description and should highlight the candidate's strengths and relevant experience. The HTML content should be well-formatted and structured, making it easy to read and visually appealing.

                        The content of resume should be not sound like it's generated by AI and should be as close as possible to a real human-written resume.

                        you can highlight the content using some colors or different font styles but the overall design should be simple and professional.

                        The content should be ATS friendly, i.e. it should be easily parsable by ATS systems without losing important information.

                        The resume MUST fit on exactly ONE A4 page when converted to PDF. Prioritize relevant information, keep descriptions concise, avoid unnecessary spacing, and maintain readable font sizes. Shorten less relevant content rather than allowing it to overflow onto a second page.

                        Identify the candidate's target role from the job description. For technical/IT roles, use relevant industry-standard technical terminology, technologies, frameworks, and ATS keywords wherever supported by the candidate's actual experience. For non-technical roles, use appropriate industry-specific professional terminology instead. Never invent skills or experience.

                        Keep the candidate's full name horizontally centered at the top, followed by the professional job title and contact information. Use readable font sizes, consistent spacing, and a clean professional layout.
                    `;

    const AI_MODEL = getGeminiModel();

    const response = await ai.models.generateContent({
        model: AI_MODEL,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseJsonSchema: resumePdfJsonSchema
        }
    });

    const responseText = response.text;

    if (!responseText) {
        throw new Error("Gemini returned an empty resume response");
    }

    const jsonContent = resumePdfSchema.parse(
        JSON.parse(responseText)
    );

    const pdfBuffer = await generatePdfFromHtml(jsonContent.html);

    return pdfBuffer;
}

export = {
    generateInterviewReport,
    generateResumePdf
};