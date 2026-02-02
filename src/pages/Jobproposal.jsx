// File: src/routes/JobProposalPage.js

import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import supabase from "../supabaseClient";
import Workernavigation from "../components/Workernavigation";

const JobProposalPage = () => {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [proposedAmount, setProposedAmount] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  // ✅ Step 1: Fetch the job details (optional but useful)
  useEffect(() => {
    const fetchJob = async () => {
      const { data, error } = await supabase
        .from("jobs")
        .select("*")
        .eq("id", jobId)
        .single();

      if (error) {
        setError("Job not found");
      } else {
        setJob(data);
      }

      setLoading(false);
    };

    fetchJob();
  }, [jobId]);

  // ✅ Step 2: Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitted(false);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) throw new Error("You must be logged in.");

      // Step 3: Fetch worker record via email
      const { data: worker, error: workerError } = await supabase
        .from("workers")
        .select("id")
        .eq("email", user.email)
        .single();

      if (workerError || !worker) {
        throw new Error(
          "Worker profile not found. Please complete your profile."
        );
      }

      // Step 4: Insert proposal
      const { error: insertError } = await supabase.from("proposals").insert([
        {
          job_id: parseInt(jobId),
          worker_id: worker.id,
          proposed_amount: proposedAmount,
          message: message,
          status: "pending", // optional, if you want to default it
        },
      ]);

      if (insertError) {
        throw new Error("Failed to submit proposal: " + insertError.message);
      }

      setSubmitted(true);
      setProposedAmount("");
      setMessage("");
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p>Loading job details...</p>;
  if (error) return <p className="error">{error}</p>;

  return (
    <>
      <Workernavigation />
      <div className="proposal-container">
        <h2>Propose for Job: {job.job_title}</h2>
        <p>
          <strong>Description:</strong> {job.description}
        </p>
        <p>
          <strong>Budget:</strong> ₹{job.budget_amount} ({job.budget_type})
        </p>
        <hr />

        <form onSubmit={handleSubmit} className="proposal-form">
          <div className="form-group">
            <label>Your Proposed Amount (₹):</label>
            <input
              type="number"
              value={proposedAmount}
              onChange={(e) => setProposedAmount(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Your Message to Client:</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows="5"
              required
            />
          </div>

          <button type="submit" className="submit-btn">
            Submit Proposal
          </button>

          {submitted && (
            <p className="success">Proposal submitted successfully!</p>
          )}
          {error && <p className="error">{error}</p>}
        </form>
        <style jsx>
          {`
            /* ==========================================================================
   Job Proposal Page Styles
   ========================================================================== */

            /* --- Variables for easy customization --- */
            :root {
              --primary-color: #4f46e5;
              --primary-hover: #3730a3;
              --success-color: #10b981;
              --error-color: #ef4444;
              --bg-color: #f3f4f6;
              --card-bg: #ffffff;
              --text-dark: #111827;
              --text-light: #6b7280;
              --border-color: #d1d5db;
              --border-focus: var(--primary-color);
              --font-family: "Inter", system-ui, -apple-system,
                BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial,
                sans-serif;
              --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
                0 2px 4px -2px rgba(0, 0, 0, 0.1);
              --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
                0 4px 6px -4px rgba(0, 0, 0, 0.1);
              --radius: 0.75rem;
            }

            /* --- Global Setup --- */
            body {
              background-color: var(--bg-color);
              font-family: var(--font-family);
              color: var(--text-dark);
              line-height: 1.6;
            }

            /* --- Main Proposal Container --- */
            .proposal-container {
              max-width: 700px;
              margin: 3rem auto;
              padding: 2.5rem;
              background-color: var(--card-bg);
              border-radius: var(--radius);
              box-shadow: var(--shadow);
              border-top: 5px solid var(--primary-color);
              animation: fadeIn 0.5s ease-out;
            }

            /* --- Job Details Section --- */
            .proposal-container h2 {
              font-size: 1.75rem;
              font-weight: 700;
              margin-bottom: 0.5rem;
              color: var(--text-dark);
            }

            .proposal-container p {
              color: var(--text-light);
              margin-bottom: 1rem;
            }

            .proposal-container p strong {
              color: var(--text-dark);
              font-weight: 500;
            }

            .proposal-container hr {
              border: 0;
              height: 1px;
              background-color: var(--border-color);
              margin: 2rem 0;
            }

            /* --- Form Styling --- */
            .proposal-form {
              display: flex;
              flex-direction: column;
              gap: 1.5rem;
            }

            .form-group {
              display: flex;
              flex-direction: column;
              gap: 0.5rem;
            }

            .form-group label {
              font-weight: 500;
              color: var(--text-dark);
            }

            .form-group input,
            .form-group textarea {
              width: 100%;
              padding: 0.75rem 1rem;
              font-size: 1rem;
              font-family: var(--font-family);
              border: 1px solid var(--border-color);
              border-radius: calc(var(--radius) / 2);
              background-color: var(--bg-color);
              transition: border-color 0.3s ease, box-shadow 0.3s ease;
              box-sizing: border-box; /* Ensures padding doesn't affect width */
            }

            .form-group input:focus,
            .form-group textarea:focus {
              outline: none;
              border-color: var(--border-focus);
              box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.2);
            }

            .form-group textarea {
              resize: vertical;
              min-height: 120px;
            }

            /* --- Submit Button --- */
            .submit-btn {
              padding: 0.8rem 1.5rem;
              font-size: 1rem;
              font-weight: 600;
              color: white;
              background-color: var(--primary-color);
              border: none;
              border-radius: calc(var(--radius) / 2);
              cursor: pointer;
              transition: background-color 0.3s ease, transform 0.2s ease;
              align-self: flex-start; /* Aligns button to the left */
            }

            .submit-btn:hover {
              background-color: var(--primary-hover);
              transform: translateY(-2px);
            }

            .submit-btn:active {
              transform: translateY(0);
            }

            /* --- Feedback Messages --- */
            .success,
            .error {
              padding: 0.75rem 1rem;
              border-radius: calc(var(--radius) / 2);
              font-weight: 500;
              margin-top: 0.5rem;
              display: flex;
              align-items: center;
              gap: 0.5rem;
              animation: slideIn 0.3s ease-out;
            }

            .success {
              background-color: #e6f9f1;
              color: #0d7a4f;
              border: 1px solid var(--success-color);
            }

            .error {
              background-color: #feeded;
              color: #c53030;
              border: 1px solid var(--error-color);
            }

            .success::before,
            .error::before {
              font-family: "Font Awesome 6 Free"; /* Requires Font Awesome */
              font-weight: 900;
              font-size: 1.1rem;
            }

            .success::before {
              content: "\f00c"; /* Checkmark icon */
            }

            .error::before {
              content: "\f071"; /* Warning icon */
            }

            /* --- Animations --- */
            @keyframes fadeIn {
              from {
                opacity: 0;
                transform: translateY(20px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }

            @keyframes slideIn {
              from {
                opacity: 0;
                transform: translateY(10px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }

            /* --- Responsive Design --- */
            @media (max-width: 768px) {
              .proposal-container {
                margin: 2rem 1rem;
                padding: 1.5rem;
              }

              .proposal-container h2 {
                font-size: 1.5rem;
              }
            }
          `}
        </style>
      </div>
    </>
  );
};

export default JobProposalPage;
