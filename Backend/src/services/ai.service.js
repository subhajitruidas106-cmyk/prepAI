const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod");
const puppeteer = require("puppeteer");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const MODEL = "gemini-3.1-flash-lite";

const questionSchema = z.object({
    question: z.string().describe("The question that can be asked in the interview"),
    intention: z.string().describe("The intention of the interviewer behind asking the question"),
    answer: z.string().describe("How to answer the question: what points to cover, what approach to take, etc.")
});

const interviewReportSchema = z.object({
    matchScore: z
        .number()
        .min(0)
        .max(100)
        .describe("A score from 0 to 100 indicating how well the candidate's profile fits the job description"),
    technicalQuestions: z
        .array(questionSchema)
        .describe("Technical questions that can be asked in the interview"),
    behavioralQuestions: z
        .array(questionSchema)
        .describe("Behavioral questions that can be asked in the interview"),
    skillGaps: z
        .array(
            z.object({
                skill: z.string().describe("A skill the candidate is lacking"),
                severity: z.enum(["low", "medium", "high"]).describe("The severity of the skill gap")
            })
        )
        .describe("Skill gaps in the candidate's profile compared to the job, with severity"),
    preparationPlan: z
        .array(
            z.object({
                day: z.number().describe("The day number in the preparation plan"),
                focus: z.string().describe("The main focus of the day"),
                task: z.array(z.string()).describe("List of tasks to do that day")
            })
        )
        .describe("A day-wise preparation plan for the candidate to follow before the interview"),
    title: z.string().describe("The title of the job for which the interview report is generated")
});

const resumePdfSchema = z.object({
    html: z.string().describe("The complete HTML document of the resume, with all styling inline in a style tag, ready to be converted to a PDF")
});

async function generateInterviewReport({ resume, selfdescription, jobdescription }) {
    const prompt = `You are an expert interview coach.
Using the candidate's details and the job description below, generate an interview preparation report.

Resume:
${resume}

Self description:
${selfdescription}

Job description:
${jobdescription}`;

    const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseJsonSchema: z.toJSONSchema(interviewReportSchema)
        }
    });

    return interviewReportSchema.parse(JSON.parse(response.text));
}

async function generatePdfFromHtml(htmlContent) {
    const browser = await puppeteer.launch();

    try {
        const page = await browser.newPage();
        await page.setContent(htmlContent, { waitUntil: "networkidle0" });

        const pdfBuffer = await page.pdf({
            format: "A4",
            printBackground: true,
            margin: {
                top: "12mm",
                bottom: "12mm",
                left: "14mm",
                right: "14mm"
            }
        });

        return Buffer.from(pdfBuffer);
    } finally {
        await browser.close();
    }
}

async function generateResumePdf({ resume, selfdescription, jobdescription }) {
    const prompt = `Write a resume for the candidate below, tailored to the job description.

Resume:
${resume}

Self description:
${selfdescription}

Job description:
${jobdescription}

Return a JSON object with a single field "html" holding the full HTML document of the resume.

Layout rules:
- Single column only. No sidebar, no two column sections, no tables used for layout.
- It must fit on exactly one A4 page and fill that page from top to bottom. Pick font sizes, line height and section spacing so the page looks full and balanced, with no large empty area at the bottom and no overflow onto a second page.
- Keep the design simple and professional. A small accent colour for headings and bold or italic text for emphasis is fine.
- Use real text with standard section headings so ATS systems can parse it.
- Put all the CSS in a style tag inside the document. Do not load fonts, images or scripts from outside.

Content rules:
- Highlight the strengths and experience that matter most for this job.
- Write it like a person wrote it, with plain wording and concrete details from the candidate's own material. Do not invent employers, degrees or numbers that are not present in the input.`;

    const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseJsonSchema: z.toJSONSchema(resumePdfSchema)
        }
    });

    const { html } = resumePdfSchema.parse(JSON.parse(response.text));

    return generatePdfFromHtml(html);
}

module.exports = { generateInterviewReport, generateResumePdf };