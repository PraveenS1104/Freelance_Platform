import React, { useEffect, useState } from "react";
import supabase from "../supabaseClient";
import Workernavigation from "../components/Workernavigation";
import Footer from "../components/Footer";
import JobChat from "../components/Jobchat"; // ✅ Import chat
import "../Styles/workerdashboard.css";

const WorkerWorks = () => {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [workerId, setWorkerId] = useState(null);
  const [chatOpenJobId, setChatOpenJobId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // ✅ Get logged in user
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) throw new Error("No logged in user");

        // ✅ Find worker profile
        const { data: workerData, error: workerError } = await supabase
          .from("workers")
          .select("id, full_name")
          .eq("user_id", user.id)
          .maybeSingle();

        if (workerError) throw workerError;
        if (!workerData) throw new Error("Worker profile not found");

        setWorkerId(workerData.id);

        // ✅ Fetch proposals + job + client
        const { data: proposalsData, error: proposalsError } = await supabase
          .from("proposals")
          .select(
            `
            id, status, proposed_amount, message, created_at,
            jobs (
              id, job_title, category, description,
              start_date, end_date, status,
              clients ( id, full_name, email, phone )
            )
          `
          )
          .eq("worker_id", workerData.id);

        if (proposalsError) throw proposalsError;

        setProposals(proposalsData || []);
      } catch (err) {
        console.error("Error fetching works:", err);
        setError(err.message || "Unexpected error");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // ✅ Group by job status
  const pending = proposals.filter((p) => p.status === "pending");
  const ongoing = proposals.filter((p) => p.jobs?.status === "ongoing");
  const completed = proposals.filter((p) => p.jobs?.status === "completed");



  const toggleChat = (jobId) => {
    setChatOpenJobId(chatOpenJobId === jobId ? null : jobId);
  };

  // ✅ Render section
  const renderSection = (title, items, type) => (
    <div className="dashboard-section">
      <div className="section-header">
        <h2 className="section-title">{title}</h2>
        <span className="section-count">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p className="empty-text">No {title.toLowerCase()}.</p>
        </div>
      ) : (
        <div className="card-grid">
          {items.map((p) => (
            <div key={p.id} className="job-card proposal-card">
              <div className="job-card-header">
                <h3 className="job-card-title">{p.jobs?.job_title}</h3>
                <span className={`status-badge status-${p.jobs?.status}`}>
                  {p.jobs?.status}
                </span>
              </div>
              <div className="job-card-body">
                <p className="job-description">{p.jobs?.description}</p>
                <div className="job-card-details">
                  <div className="detail-item">
                    <span className="detail-icon">💰</span>
                   
                  </div>
                  <div className="detail-item">
                    <span className="detail-icon">📅</span>
                    <span className="detail-text">
                      {p.jobs?.start_date} → {p.jobs?.end_date}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-icon">👤</span>
                    <span className="detail-text">
                      Client: {p.jobs?.clients?.full_name}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-icon">📧</span>
                    <span className="detail-text">
                      {p.jobs?.clients?.email}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-icon">📞</span>
                    <span className="detail-text">
                      {p.jobs?.clients?.phone}
                    </span>
                  </div>
                </div>
                <p className="proposal-status">
                  Your Proposal Status: <b>{p.status}</b>
                </p>
              </div>

              {type === "ongoing" && (
                <div className="job-card-footer">
                  

                  {/* ✅ Chat toggle */}
                  <button
                    className="chat-btn"
                    onClick={() => toggleChat(p.jobs.id)}
                  >
                    💬{" "}
                    {chatOpenJobId === p.jobs.id
                      ? "Close Chat"
                      : "Chat with Client"}
                  </button>
                </div>
              )}

              {/* ✅ Show chat when toggled */}
              {chatOpenJobId === p.jobs.id && (
                <JobChat
                  jobId={p.jobs.id}
                  currentUserId={workerId} // worker is logged in
                  otherUserId={p.jobs.clients.id} // client
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (loading)
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your proposals...</p>
      </div>
    );

  if (error)
    return (
      <div className="error-container">
        <div className="error-icon">⚠️</div>
        <p className="error-message">{error}</p>
        <button className="retry-btn" onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );

  return (
    <>
      <Workernavigation />
      <div className="worker-dashboard">
        <div className="dashboard-header">
          <h1>My Work Proposals</h1>
          <p>Manage your job proposals and ongoing work</p>
        </div>

        <div className="stats-container">
          <div className="stat-card">
            <div className="stat-icon pending">📋</div>
            <div className="stat-content">
              <h3>{proposals.length}</h3>
              <p>Total Proposals</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon ongoing">🛠️</div>
            <div className="stat-content">
              <h3>{ongoing.length}</h3>
              <p>Ongoing Jobs</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon completed">✅</div>
            <div className="stat-content">
              <h3>{completed.length}</h3>
              <p>Completed</p>
            </div>
          </div>
        </div>

        <main className="dashboard-container">
          {renderSection("Pending Proposals", pending, "pending")}
          {renderSection("Ongoing Works", ongoing, "ongoing")}
          {renderSection("Completed Works", completed, "completed")}
        </main>
        <br />
      </div>
      <Footer />
      <style>
        {`/* Workerdashboard.css - Advanced Styling with #4f46e5 Primary Color */

:root {
  --primary: #4f46e5;
  --primary-light: #6366f1;
  --primary-dark: #4338ca;
  --secondary: #f8fafc;
  --text: #1f2937;
  --text-light: #6b7280;
  --border: #e5e7eb;
  --success: #10b981;
  --warning: #f59e0b;
  --error: #ef4444;
  --card-shadow: 0 10px 25px -5px rgba(79, 70, 229, 0.1), 0 8px 10px -6px rgba(79, 70, 229, 0.1);
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
  color: var(--text);
  background-color: #f9fafb;
  line-height: 1.6;
}

.worker-dashboard {
  min-height: 100vh;
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.dashboard-header {
  text-align: center;
  margin-bottom: 2.5rem;
  padding: 2rem 0;
}

.dashboard-header h1 {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 0.5rem;
  background: linear-gradient(135deg, var(--primary), var(--primary-light));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.dashboard-header p {
  font-size: 1.125rem;
  color: var(--text-light);
}

/* Stats Container */
.stats-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  box-shadow: var(--card-shadow);
  border: 1px solid var(--border);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 20px 40px rgba(239, 239, 242, 0.15);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  margin-right: 1.2rem;
  flex-shrink: 0;
}

.stat-icon.pending {
  background: rgba(245, 158, 11, 0.15);
}

.stat-icon.ongoing {
  background: rgba(79, 70, 229, 0.15);
}

.stat-icon.completed {
  background: rgba(16, 185, 129, 0.15);
}

.stat-content h3 {
  font-size: 2rem;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 0.25rem;
}

.stat-content p {
  color: var(--text-light);
  font-weight: 500;
}

/* Dashboard Container */
.dashboard-container {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
}

/* Section Styles */
.dashboard-section {
  background: white;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: var(--card-shadow);
  border: 1px solid var(--border);
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid var(--border);
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text);
  position: relative;
}

.section-title::after {
  content: '';
  position: absolute;
  bottom: -13px;
  left: 0;
  width: 40px;
  height: 3px;
  background: linear-gradient(90deg, var(--primary), var(--primary-light));
  border-radius: 2px;
}

.section-count {
  background: linear-gradient(135deg, var(--primary), var(--primary-light));
  color: white;
  padding: 0.4rem 0.8rem;
  border-radius: 20px;
  font-weight: 600;
  font-size: 0.875rem;
}

/* Card Grid */
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 1.5rem;
}
  /* Highlight ongoing works section */
.dashboard-section:nth-child(2) {
  border: 2px solid var(--primary-light);
  background: linear-gradient(135deg, #ffffff, #f9f9ff);
  animation: pulseBorder 3s infinite;
}

/* Job cards in ongoing works */
.dashboard-section:nth-child(2) .job-card {
  border: 1.5px solid var(--primary);
  background: #ffffff;
  box-shadow: 0 8px 20px rgba(79, 70, 229, 0.15);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.dashboard-section:nth-child(2) .job-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 25px rgba(209, 209, 214, 0.25);
}

/* Status badge - ongoing */
.status-ongoing {
  background: rgba(226, 226, 230, 0.15);
  color: var(--primary-dark);
  border: 1px solid var(--primary);
  font-weight: 600;
  padding: 0.3rem 0.8rem;
  border-radius: 999px;
  animation: fadePulse 2s infinite;
}

/* Chat + complete buttons */
.dashboard-section:nth-child(2) .job-card-footer {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;
}

.dashboard-section:nth-child(2) .apply-btn,
.dashboard-section:nth-child(2) .chat-btn {
  background: var(--primary);
  color: white;
  font-weight: 600;
  padding: 0.6rem 1.2rem;
  border-radius: 10px;
  transition: all 0.25s ease;
  box-shadow: 0 4px 10px rgba(238, 237, 255, 0.25);
}

.dashboard-section:nth-child(2) .apply-btn:hover,
.dashboard-section:nth-child(2) .chat-btn:hover {
  background: var(--primary-dark);
  transform: translateY(-2px);
}

/* Animations */
@keyframes pulseBorder {
  0% { box-shadow: 0 0 0 0 rgba(244, 243, 255, 0.2); }
  70% { box-shadow: 0 0 0 12px rgba(79, 70, 229, 0); }
  100% { box-shadow: 0 0 0 0 rgba(79, 70, 229, 0); }
}

@keyframes fadePulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}


/* Job Card Styles */
.job-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid var(--border);
  transition: all 0.3s ease;
  display: flex;
 `}
      </style>
      ;
    </>
  );
};

export default WorkerWorks;
