const {
  generateInterviewQuestion,
  evaluateAnswer,
  extractResumeText: parseResumePdf,
} = require("../services/aiService");

const generateQuestion = async (req, res) => {
  try {
    const { role, experience, difficulty, previousResults = [], resumeText = "" } = req.body;

    if (typeof resumeText !== "string" || resumeText.length > 20000) {
      return res.status(400).json({ message: "Invalid resume content." });
    }
    if (!Array.isArray(previousResults) || previousResults.length > 5) {
      return res.status(400).json({ message: "Invalid interview history." });
    }

    const question = await generateInterviewQuestion(
      role,
      experience,
      difficulty,
      previousResults,
      resumeText
    );
    return res.status(200).json({ question });
  } catch (error) {
    console.error("AI Error:", error);
    return res.status(500).json({ message: "Failed to generate interview question." });
  }
};

const submitAnswer = async (req, res) => {
  try {
    const { question, answer } = req.body;
    if (!question || !answer) {
      return res.status(400).json({ message: "Question and answer are required." });
    }
    const evaluation = await evaluateAnswer(question, answer);
    return res.status(200).json({ evaluation });
  } catch (error) {
    console.error("Evaluation Error:", error);
    return res.status(500).json({ message: "Failed to evaluate answer." });
  }
};

const extractResume = async (req, res) => {
  try {
    const { fileName, contentBase64 } = req.body;
    if (typeof fileName !== "string" || !fileName.toLowerCase().endsWith(".pdf")) {
      return res.status(400).json({ message: "Please upload a PDF resume." });
    }
    if (typeof contentBase64 !== "string" || !contentBase64 || contentBase64.length > 7_000_000) {
      return res.status(400).json({ message: "PDF is empty or larger than 5 MB." });
    }

    const pdfBuffer = Buffer.from(contentBase64, "base64");
    if (pdfBuffer.length > 5 * 1024 * 1024 || pdfBuffer.subarray(0, 5).toString() !== "%PDF-") {
      return res.status(400).json({ message: "The uploaded file is not a valid PDF under 5 MB." });
    }

    const text = await parseResumePdf(pdfBuffer);
    if (!text) {
      return res.status(422).json({ message: "No selectable text found. Please use a text-based PDF resume." });
    }

    return res.status(200).json({
      fileName: fileName.slice(0, 120),
      extractedText: text.slice(0, 20000),
      truncated: text.length > 20000,
    });
  } catch (error) {
    console.error("Resume extraction error:", error.message);
    return res.status(422).json({ message: "Could not read this PDF. Please try another resume." });
  }
};

module.exports = { generateQuestion, submitAnswer, extractResume };
