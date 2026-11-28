import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock3,
  Code2,
  FileText,
  History,
  LogOut,
  Mic,
  RotateCcw,
  Sparkles,
  Square,
  Trophy,
  Upload,
  X,
} from "lucide-react";
import "./App.css";
import HistoryPage from "./components/HistoryPage";
import { API_BASE_URL } from "./config";

const API_URL = `${API_BASE_URL}/api/interview`;

function InterviewDashboard({ user, onLogout }) {
  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState("");
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [loadingEvaluation, setLoadingEvaluation] = useState(false);
  const [error, setError] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const TOTAL_QUESTIONS = 3;

  const [questionNumber, setQuestionNumber] = useState(0);
  const [interviewResults, setInterviewResults] = useState([]);
  const [interviewCompleted, setInterviewCompleted] = useState(false);

  const recognitionRef = useRef(null);

  const [showHistory, setShowHistory] = useState(false);
  const [resumeText, setResumeText] = useState("");
  const [resumeFileName, setResumeFileName] = useState("");
  const [loadingResume, setLoadingResume] = useState(false);
  const resumeFileRef = useRef(null);

  const uploadResume = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    if (!file.name.toLowerCase().endsWith(".pdf") || (file.type && file.type !== "application/pdf")) {
      setError("Please choose a PDF resume.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Resume PDF must be 5 MB or smaller.");
      return;
    }

    setLoadingResume(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = "";
      const chunkSize = 0x8000;
      for (let offset = 0; offset < bytes.length; offset += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
      }
      const response = await fetch(`${API_URL}/resume/extract`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: file.name, contentBase64: btoa(binary) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not read resume.");
      setResumeText(data.extractedText);
      setResumeFileName(data.fileName);
      if (data.truncated) setError("Resume text is long, so only the first part will be used for personalization.");
    } catch (uploadError) {
      setResumeText("");
      setResumeFileName("");
      setError(uploadError.message || "Could not upload resume.");
    } finally {
      setLoadingResume(false);
    }
  };

  const removeResume = () => {
    setResumeText("");
    setResumeFileName("");
  };

  const startRecording = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError(
        "Speech recognition is not supported in this browser. Please try Chrome."
      );
      return;
    }
    setError("");
    setInterimTranscript("");

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalText += transcript;
        } else {
          interimText += transcript;
        }
      }

      if (finalText) {
        setAnswer((previous) => {
          const separator = previous.trim() ? " " : "";
          return previous + separator + finalText.trim();
        });
      }

      setInterimTranscript(interimText);
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed") {
        setError("Microphone permission denied. Allow microphone access in your browser.");
      } else if (event.error === "no-speech") {
        setError("No speech detected. Please try speaking again.");
      } else if (event.error !== "aborted") {
        setError(`Speech recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript("");
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
      setError("Could not start recording. Please try again.");
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    setIsListening(false);
    setInterimTranscript("");
  };


  const generateQuestion = async () => {
    if (!role || !experience || !difficulty) {
      setError("Please select role, experience and difficulty.");
      return;
    }

    setLoadingQuestion(true);
    setError("");
    setQuestion("");
    setAnswer("");
    setEvaluation("");

    try {
      const response = await fetch(`${API_URL}/generate`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
  role,
  experience,
  difficulty,
          previousResults: interviewResults,
          resumeText,
}),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to generate question.");
      }

      setQuestion(data.question);
      
setQuestionNumber((previous) => previous + 1);
    } catch (err) {
      setError(err.message || "Could not connect to the server.");
    } finally {
      setLoadingQuestion(false);
    }
  };

  const submitAnswer = async () => {
    if (!answer.trim()) {
      setError("Please write your answer before submitting.");
      return;
    }

    setLoadingEvaluation(true);
    setError("");
    setEvaluation("");

    try {
      const response = await fetch(`${API_URL}/answer`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question, answer }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to evaluate answer.");
      }

      
setEvaluation(data.evaluation);

const scoreMatch = data.evaluation.match(
  /Score:\s*(\d+(?:\.\d+)?)\s*\/\s*10/i
);

const score = scoreMatch ? Number(scoreMatch[1]) : null;

const newResult = {
  questionNumber,
  question,
  answer,
  evaluation: data.evaluation,
  score,
};

const updatedResults = [...interviewResults, newResult];

setInterviewResults(updatedResults);

if (questionNumber === TOTAL_QUESTIONS) {
  try {
    const saveResponse = await fetch(
      `${API_BASE_URL}/api/history`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role,
          experience,
          difficulty,
          results: updatedResults,
        }),
      }
    );

    const saveData = await saveResponse.json();

    if (!saveResponse.ok) {
      throw new Error(
        saveData.message || "Could not save interview history."
      );
    }

    setInterviewCompleted(true);
  } catch (saveError) {
    setError(
      `Interview evaluated, but history could not be saved: ${saveError.message}`
    );
  }
}

    } catch (err) {
      setError(err.message || "Could not connect to the server.");
    } finally {
      setLoadingEvaluation(false);
    }
  };

  const userInitials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("")
    : "U";

  return (
    <div className="app-shell">
      <header className="dash-nav-wrap">
        <nav className="navbar" aria-label="Dashboard navigation">
          <Link to="/" className="brand">
            <span className="brand-mark"><span /></span>
            <span>mock<span className="brand-amp">&</span>rock</span>
          </Link>

          <div className="nav-right">
            <span className="ai-badge">
              <span className="status-dot" />
              AI INTERVIEW STUDIO
            </span>

            <span className="user-chip" title={user?.name || ""}>
              <span className="user-avatar">{userInitials}</span>
              <span className="user-name">{user?.name}</span>
            </span>

            <button
              type="button"
              className={`nav-pill-button ${showHistory ? "active" : ""}`}
              onClick={() => setShowHistory((previous) => !previous)}
            >
              <History size={14} />
              {showHistory ? "Practice" : "History"}
            </button>

            <button
              type="button"
              className="logout-button"
              onClick={onLogout}
            >
              <LogOut size={14} />
              Logout
            </button>
          </div>
        </nav>
      </header>

      <main className="main-content" id="home">
        {showHistory ? (
          <HistoryPage onBack={() => setShowHistory(false)} />
        ) : (
          <>
            <section className="hero">
              <div className="eyebrow">
                <span>✳</span> YOUR NEXT OPPORTUNITY STARTS HERE
              </div>

              <h1>
                Practice smarter.
                <br />
                <span>Interview better.</span>
              </h1>

              <p className="dash-hero-description">
                Build confidence, sharpen your answers, and get AI-powered
                feedback before your real interview.
              </p>
            </section>

            <section className="setup-card">
              <div className="section-heading">
                <div className="heading-icon">
                  <Sparkles size={19} />
                </div>
                <div>
                  <h2>Set up your interview</h2>
                  <p>Customize your session to match your goals.</p>
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <label htmlFor="role">JOB ROLE</label>
                  <select
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="">Select your role</option>
                    <option value="Java Developer">Java Developer</option>
                    <option value="Frontend Developer">Frontend Developer</option>
                    <option value="Backend Developer">Backend Developer</option>
                    <option value="Python Developer">Python Developer</option>
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="experience">EXPERIENCE LEVEL</label>
                  <select
                    id="experience"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                  >
                    <option value="">Select experience</option>
                    <option value="Fresher">Fresher</option>
                    <option value="0-1 Years">0 – 1 Years</option>
                    <option value="1-3 Years">1 – 3 Years</option>
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="difficulty">DIFFICULTY</label>
                  <select
                    id="difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    <option value="">Select difficulty</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className={`resume-upload ${resumeFileName ? "resume-upload-ready" : ""}`}>
                <input
                  ref={resumeFileRef}
                  className="resume-file-input"
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={uploadResume}
                  aria-label="Upload your PDF resume"
                />
                {resumeFileName ? (
                  <>
                    <span className="resume-upload-icon"><FileText size={18} /></span>
                    <span className="resume-upload-copy">
                      <strong><CheckCircle2 size={15} /> Resume added</strong>
                      <small>{resumeFileName} · details will personalize your questions</small>
                    </span>
                    <button type="button" className="resume-remove" onClick={removeResume} aria-label="Remove resume"><X size={17} /></button>
                  </>
                ) : (
                  <>
                    <span className="resume-upload-icon"><FileText size={18} /></span>
                    <span className="resume-upload-copy">
                      <strong>Make it personal with your resume</strong>
                      <small>{loadingResume ? "Reading your resume..." : "PDF up to 5 MB · projects and skills shape your questions"}</small>
                    </span>
                    <button type="button" className="resume-choose-button" onClick={() => resumeFileRef.current?.click()} disabled={loadingResume}>
                      {loadingResume ? "Reading..." : <><Upload size={15} /> Upload PDF</>}
                    </button>
                  </>
                )}
              </div>
              {resumeText && (
                <details className="resume-preview">
                  <summary>Preview extracted resume details</summary>
                  <p>{resumeText}</p>
                </details>
              )}

              <button
                className="primary-button generate-button"
                onClick={() => {
                  setQuestionNumber(0);
                  setInterviewResults([]);
                  setInterviewCompleted(false);
                  generateQuestion();
                }}
                disabled={loadingQuestion || loadingEvaluation || loadingResume}
              >
                {loadingQuestion ? (
                  <>Generating question...</>
                ) : (
                  <>Generate interview question <ArrowUpRight size={17} /></>
                )}
              </button>

              <p className="setup-note">
                <span>✳</span> Questions tailored to your selected experience and role
              </p>
            </section>

            {error && (
              <div className="error-message" role="alert">
                <span>!</span> {error}
              </div>
            )}

            {question && !interviewCompleted && (
              <section className="interview-section">
                <div className="section-label">
                  <span className="live-dot" />
                  YOUR INTERVIEW SESSION
                </div>

                <div className="question-card">
                  <div className="question-topline">
                    <span className="question-number">
                      QUESTION {String(questionNumber).padStart(2, "0")} / {String(TOTAL_QUESTIONS).padStart(2, "0")}
                    </span>
                    <span className={`difficulty-tag ${difficulty.toLowerCase()}`}>
                      {difficulty}
                    </span>
                  </div>

                  <h2>{question}</h2>

                  <div className="question-meta">
                    <span><Code2 size={14} /> {role}</span>
                    <span><Clock3 size={14} /> {experience}</span>
                  </div>
                </div>

                <div className="answer-card">
                  <div className="answer-heading">
                    <div>
                      <h2>Your answer</h2>
                      <p>Explain your thought process clearly.</p>
                    </div>
                    <span className="editor-label">TEXT EDITOR</span>
                  </div>

                  <div className="voice-controls">
                    <button
                      type="button"
                      className={`voice-button ${isListening ? "recording" : ""}`}
                      onClick={isListening ? stopRecording : startRecording}
                      disabled={loadingEvaluation}
                    >
                      {isListening ? <Square size={14} /> : <Mic size={15} />}
                      {isListening ? "Stop Recording" : "Start Speaking"}
                    </button>

                    {isListening && (
                      <span className="recording-status">
                        <span className="recording-dot" />
                        Listening...
                      </span>
                    )}
                  </div>

                  {interimTranscript && (
                    <p className="interim-transcript">
                      Hearing: {interimTranscript}
                    </p>
                  )}

                  <textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Start writing your answer here..."
                    rows={7}
                    disabled={loadingEvaluation}
                  />

                  <div className="answer-footer">
                    <span>{answer.trim() ? answer.trim().split(/\s+/).length : 0} words</span>

                    <button
                      className="primary-button"
                      onClick={submitAnswer}
                      disabled={loadingEvaluation || !answer.trim()}
                    >
                      {loadingEvaluation
                        ? "Evaluating..."
                        : <>Evaluate my answer <ArrowRight size={16} /></>}
                    </button>
                  </div>
                </div>
              </section>
            )}

            {evaluation && !interviewCompleted && (
              <section className="evaluation-card">
                <div className="evaluation-heading">
                  <div className="heading-icon">
                    <Sparkles size={19} />
                  </div>
                  <div>
                    <h2>AI evaluation</h2>
                    <p>Your feedback for this answer</p>
                  </div>
                  <span className="evaluated-badge">
                    <Check size={12} /> Evaluated
                  </span>
                </div>

                <div className="evaluation-feedback">
                  {evaluation}
                </div>

                {!interviewCompleted && (
                  <button
                    className="secondary-button"
                    onClick={generateQuestion}
                    disabled={loadingQuestion || loadingEvaluation}
                  >
                    {loadingQuestion ? (
                      "Generating..."
                    ) : questionNumber < TOTAL_QUESTIONS ? (
                      <>Next question <ArrowRight size={16} /></>
                    ) : (
                      "Complete interview"
                    )}
                  </button>
                )}
              </section>
            )}

            {interviewCompleted && (
              <section className="evaluation-card completed-card">
                <div className="evaluation-heading">
                  <div className="heading-icon heading-icon-sage">
                    <Trophy size={19} />
                  </div>
                  <div>
                    <h2>Interview completed!</h2>
                    <p>Here is your performance summary.</p>
                  </div>
                </div>

                {(() => {
                  const scoredResults = interviewResults.filter(
                    (result) => result.score !== null
                  );

                  const totalScore = scoredResults.reduce(
                    (sum, result) => sum + result.score,
                    0
                  );

                  const percentage = scoredResults.length
                    ? Math.round(
                        (totalScore / (scoredResults.length * 10)) * 100
                      )
                    : 0;

                  return (
                    <div className="completed-summary">
                      <div className="completed-score-box">
                        <span className="completed-score-label">OVERALL SCORE</span>
                        <strong>{percentage}%</strong>
                      </div>
                      <div className="completed-stats">
                        <p>
                          <strong>Average score:</strong>{" "}
                          {scoredResults.length
                            ? (totalScore / scoredResults.length).toFixed(1)
                            : "N/A"}{" "}
                          / 10
                        </p>
                        <p>
                          <strong>Evaluated answers:</strong> {scoredResults.length} / {TOTAL_QUESTIONS}
                        </p>
                      </div>
                    </div>
                  );
                })()}

                <div className="completed-results-list">
                  {interviewResults.map((result) => (
                    <div key={result.questionNumber} className="evaluation-feedback completed-result-item">
                      <div className="completed-result-head">
                        <strong>
                          Question {result.questionNumber}
                        </strong>
                        <span className="completed-result-score">
                          {result.score !== null
                            ? `${result.score}/10`
                            : "Score unavailable"}
                        </span>
                      </div>

                      <p className="completed-result-question">{result.question}</p>
                      <p className="completed-result-eval">{result.evaluation}</p>
                    </div>
                  ))}
                </div>

                <button
                  className="primary-button"
                  onClick={() => {
                    setQuestion("");
                    setAnswer("");
                    setEvaluation("");
                    setQuestionNumber(0);
                    setInterviewResults([]);
                    setInterviewCompleted(false);
                    setError("");
                  }}
                >
                  <RotateCcw size={15} /> Reset interview
                </button>
              </section>
            )}
          </>
        )}

        <footer className="footer">
          <div className="footer-brand">
            <span className="brand-mark"><span /></span>
            <span>mock<span className="brand-amp">&</span>rock</span>
          </div>
          <span>Built to help you show up with confidence.</span>
        </footer>
      </main>
    </div>
  );
}

export default InterviewDashboard;
