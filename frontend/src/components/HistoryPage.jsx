import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronUp } from "lucide-react";
import { API_BASE_URL } from "../config";
import "./HistoryPage.css";

const HISTORY_URL = `${API_BASE_URL}/api/history`;

function HistoryPage({ onBack }) {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedInterview, setSelectedInterview] = useState(null);

  useEffect(() => {
    let active = true;

    const loadHistory = async () => {
      try {
        const response = await fetch(HISTORY_URL, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Could not load interview history."
          );
        }

        if (active) {
          setInterviews(data.interviews || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load history.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadHistory();

    return () => {
      active = false;
    };
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleString(
      "en-IN",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    );

  return (
    <section className="history-page">
      <div className="history-header">
        <div>
          <span className="history-eyebrow">
            <span>✳</span> YOUR PROGRESS
          </span>
          <h1>
            Interview <span>History</span>
          </h1>
          <p>Review your previous practice sessions.</p>
        </div>

        <button type="button" className="history-back" onClick={onBack}>
          <ArrowLeft size={14} /> Back to interview
        </button>
      </div>

      {loading && <p className="history-loading">Loading your interviews...</p>}

      {error && (
        <p className="history-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && interviews.length === 0 && (
        <section className="history-empty">
          <h2>No interviews yet</h2>
          <p>
            Complete your first 3-question interview to see
            your results here.
          </p>
          <button type="button" className="history-primary" onClick={onBack}>
            Start an interview <ArrowRight size={15} />
          </button>
        </section>
      )}

      {!loading && !error && interviews.length > 0 && (
        <div className="history-list">
          {interviews.map((interview) => (
            <article className="history-card" key={interview._id}>
              <div className="history-card-top">
                <div>
                  <h2>{interview.role}</h2>
                  <p>{formatDate(interview.createdAt)}</p>
                </div>

                <div className="history-score">
                  <strong>{interview.percentage}%</strong>
                  <span>Overall score</span>
                </div>
              </div>

              <div className="history-tags">
                <span>{interview.experience}</span>
                <span>{interview.difficulty}</span>
                <span>{interview.results.length} questions</span>
              </div>

              <p className="history-average">
                Average score: <strong>{interview.averageScore}/10</strong>
              </p>

              <button
                type="button"
                className="history-secondary"
                onClick={() =>
                  setSelectedInterview(
                    selectedInterview?._id === interview._id
                      ? null
                      : interview
                  )
                }
              >
                {selectedInterview?._id === interview._id ? (
                  <>Hide scorecard <ChevronUp size={15} /></>
                ) : (
                  <>View scorecard <ArrowRight size={15} /></>
                )}
              </button>

              {selectedInterview?._id === interview._id && (
                <div className="history-details">
                  {interview.results.map((result) => (
                    <section
                      className="history-result"
                      key={result.questionNumber}
                    >
                      <div className="history-result-top">
                        <h3>Question {result.questionNumber}</h3>
                        <span className="history-result-score">
                          {result.score === null ||
                          result.score === undefined
                            ? "Score unavailable"
                            : `${result.score}/10`}
                        </span>
                      </div>

                      <p>
                        <strong>Question:</strong>{" "}
                        {result.question}
                      </p>
                      <p>
                        <strong>Your answer:</strong>{" "}
                        {result.answer || "No answer recorded"}
                      </p>
                      <p>
                        <strong>AI feedback:</strong>{" "}
                        {result.evaluation || "No feedback recorded"}
                      </p>
                    </section>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default HistoryPage;
