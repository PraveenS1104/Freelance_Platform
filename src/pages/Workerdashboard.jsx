import React, { useEffect, useState } from "react";
import supabase from "../supabaseClient";
import "../Styles/workerdashboard.css";
import Footer from "../components/Footer";
import Workernavigation from "../components/Workernavigation";
import { Link } from "react-router-dom";
import {useNavigate} from "react-router-dom"; 
const WorkerDashboard = () => {
  const navigate=useNavigate();
  const [proposals, setProposals] = useState([]);
  const [openJobs, setOpenJobs] = useState([]);
  const [workerName, setWorkerName] = useState("Worker");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [workerId, setWorkerId] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // --- GET LOGGED IN USER ---
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("No logged in user");

        // --- FETCH WORKER DATA ---
        const { data: workerData, error: workerError } = await supabase
          .from("workers")
          .select("id, full_name, latitude, longitude")
          .eq("user_id", user.id)
          .maybeSingle();

        if (workerError) throw workerError;
        if (!workerData) throw new Error("Worker profile not found");

        setWorkerId(workerData.id);
        if (workerData.full_name) setWorkerName(workerData.full_name);
        const { latitude, longitude, id } = workerData;

        // --- FETCH PROPOSALS ---
        const { data: proposalsData, error: proposalsError } = await supabase
          .from("proposals")
          .select(`
            id,
            job_id,
            proposed_amount,
            message,
            status,
            created_at,
            jobs (
              id,
              job_title,
              category,
              description,
             
              start_date,
              end_date,
              status,
              clients:client_id (
                id,
                full_name,
                email
              )
            )
          `)
          .eq("worker_id", id);

        if (proposalsError) throw proposalsError;
        setProposals(proposalsData || []);

        // --- FETCH OPEN JOBS ---
        const { data: jobsData, error: jobsError } = await supabase
          .from("jobs")
          .select(`
            id,
            job_title,
            category,
            description,
            start_date,
            end_date,
            status,
            latitude,
            longitude,
            clients:client_id (
              id,
              full_name,
              email
            )
          `)
          .eq("status", "open");

        if (jobsError) throw jobsError;

        // Filter out jobs that are already ongoing or completed for this worker
        const ongoingJobIds = (proposalsData || [])
          .filter(p => p.status.toLowerCase() === "accepted")
          .map(p => p.job_id);

        const availableJobs = (jobsData || []).filter(job => !ongoingJobIds.includes(job.id));

        setOpenJobs(availableJobs);

      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err.message || "Unexpected error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // --- UI Render Helpers ---
  const ongoing = proposals.filter(p => p.jobs?.status?.toLowerCase() === "ongoing");
  const completed = proposals.filter(p => p.jobs?.status?.toLowerCase() === "completed");
  const proposalsSent = proposals.length;

const renderProposalSection = (title, items, type) => (
  <div className="dashboard-section">
    <div className="section-header">
      <h2 className="section-title">{title}</h2>
      <span className="section-count">{items.length}</span>
    </div>
    {items.length === 0 ? (
      <div className="empty-state">
        <div className="empty-icon">{type === "ongoing" ? "📋" : "✅"}</div>
        <p className="empty-text">No {title.toLowerCase()} jobs found.</p>
      </div>
    ) : (
      <div className="card-grid">
        {items.map((proposal) => {
          const job = proposal.jobs;
          return (
            <div
              key={job.id}
              className="job-card available-job-card"
              onClick={() => navigate(`/workerjoblist#job-${job.id}`)}
              style={{ cursor: "pointer" }}
            >
              <div className="job-card-header">
                <div>
                  <h3 className="job-card-title">{job.job_title}</h3>
                  <span className="job-card-category">{job.category}</span>
                </div>
                <span
                  className={`status-badge status-${
                    job.status?.toLowerCase() || "unknown"
                  }`}
                >
                  {job.status || "Unknown"}
                </span>
              </div>
              <div className="job-card-body">
                <p className="job-card-description">{job.description}</p>
                <div className="job-card-details">
                  <div className="job-detail">
                    <i className="fas fa-coins detail-icon"></i>
                   
                  </div>
                  <div className="job-detail">
                    <i className="fas fa-calendar-alt detail-icon"></i>
                    <span className="detail-value">
                      {job.start_date} → {job.end_date}
                    </span>
                  </div>
                </div>
              </div>
              <div className="job-card-footer">
                <div className="client-info">
                  <p className="client-name">{job.clients?.full_name}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
);


  const renderJobsSection = (title, items) => (
    <div className="dashboard-section">
      <div className="section-header">
        <h2 className="section-title">{title}</h2>
        <span className="section-count">{items.length}</span>
      </div>
      {items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <p className="empty-text">
            No available jobs right now. Check back later!
          </p>
        </div>
      ) : (
        <div className="card-grid">
          {items.map((job) => (
            <div
              key={job.id}
              className="job-card available-job-card"
              onClick={() => navigate(`/workerjoblist#job-${job.id}`)} // 👈 added navigation
              style={{ cursor: "pointer" }} // 👈 makes it look clickable
            >
              <div className="job-card-header">
                <div>
                  <h3 className="job-card-title">{job.job_title}</h3>
                  <span className="job-card-category">{job.category}</span>
                </div>
                <span
                  className={`status-badge status-${
                    job.status?.toLowerCase() || "unknown"
                  }`}
                >
                  {job.status || "Unknown"}
                </span>
              </div>
              <div className="job-card-body">
                <p className="job-card-description">{job.description}</p>
                <div className="job-card-details">
                  <div className="job-detail">
                    <i className="fas fa-coins detail-icon"></i>
                  
                  </div>
                  <div className="job-detail">
                    <i className="fas fa-calendar-alt detail-icon"></i>
                    <span className="detail-value">
                      {job.start_date} → {job.end_date}
                    </span>
                  </div>
                </div>
              </div>
              <div className="job-card-footer">
                <div className="client-info">
                  <p className="client-name">{job.clients?.full_name}</p>
                  <span className="client-contact">{job.clients?.email}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (loading) return (
    <div className="loading-state">
      <div className="loading-spinner"></div>
      <p>Loading...</p>
    </div>
  );

  if (error) return (
    <div className="error-state">
      <div className="error-icon">⚠️</div>
      <p>Error: {error}</p>
    </div>
  );

  return (
    <>
      <Workernavigation />
      <div className="worker-dashboard">
        <section className="dashboard-hero hero-style-1">
          <div className="hero-content">
            <h1 className="hero-title">Welcome Back, {workerName}!</h1>
            <p className="hero-subtitle">
              Here's your job summary. Let's get to work!
            </p>
            <div className="hero-stats">
              <div className="stat-card">
                <div className="stat-icon">
                  <i className="fas fa-briefcase"></i>
                </div>
                <div className="stat-info">
                  <h3>{ongoing.length}</h3>
                  <p>Ongoing Jobs</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <i className="fas fa-check-circle"></i>
                </div>
                <div className="stat-info">
                  <h3>{completed.length}</h3>
                  <p>Completed Jobs</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <i className="fas fa-file-signature"></i>
                </div>
                <div className="stat-info">
                  <h3>{proposalsSent}</h3>
                  <p>Proposals Sent</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">
                  <i className="fas fa-search"></i>
                </div>
                <div className="stat-info">
                  <h3>{openJobs.length}</h3>
                  <p>Available Jobs</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <main className="dashboard-container">
          {renderProposalSection("Ongoing Jobs", ongoing, "ongoing")}
          <div id="available-jobs">
            {renderJobsSection("Available Jobs", openJobs)}
          </div>
          <br />
          <br />
          {renderProposalSection("Completed Jobs", completed, "completed")}
        </main>

        <Footer />
      </div>
      <style>
        {`/* ===== VARIABLES ===== */
:root {
  --primary: #4f46e5;
  --primary-dark: #3730a3;
  --primary-light: #e0e7ff;
  --secondary: #10b981;
  --accent: #f59e0b;
  --danger: #ef4444;
  --success: #22c55e;
  --warning: #f59e0b;
  --gray-50: #f9fafb;
  --gray-100: #f3f4f6;
  --gray-200: #e5e7eb;
  --gray-400: #9ca3af;
  --gray-500: #6b7280;
  --gray-700: #374151;
  --gray-800: #1f2937;
  --gray-900: #111827;
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
  --radius: 0.75rem;
  --transition: all 0.3s ease-in-out;
}

/* ===== BASE STYLES ===== */
body {
  margin: 0;
  background-color: var(--gray-50);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: var(--gray-800);
}

.worker-dashboard {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

/* ===== NAVBAR ===== */


/* =================================== */
/* ===== HERO SECTION - STYLES ===== */
/* =================================== */
.dashboard-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120px 24px;
  color: white;
  text-align: center;
  min-height: 500px;
  overflow: hidden;
  background-image:url("src/assets/workerhero.png");
  background-size: cover;
  background-position: center;
}


.hero-content {
  position: relative;
  z-index: 2;
}
.dashboard-hero {
  color: white;
  padding: 3rem 2rem;
}
.hero-content {
  max-width: 1200px;
  margin: 0 auto;
}
.hero-title {
  font-size: 2.5rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
}
.hero-subtitle {
  font-size: 1.125rem;
  opacity: 0.9;
  max-width: 600px;
}

/* --- HERO STYLE 1 (Gradient Background) --- */
.hero-style-1 {
  text-align: center;

}
.hero-style-1 .hero-subtitle { margin: 0 auto 2rem auto; }
.hero-style-1 .hero-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}
.hero-style-1 .stat-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius);
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: var(--transition);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
.hero-style-1 .stat-card:hover {
  transform: translateY(-5px);
  background: rgba(255, 255, 255, 0.2);
}
.hero-style-1 .stat-icon {
  font-size: 1.75rem;
  width: 50px;
  height: 50px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
}
.hero-style-1 .stat-info { text-align: left; }
.hero-style-1 .stat-info h3 { font-size: 2rem; margin: 0; }
.hero-style-1 .stat-info p { margin: 0; opacity: 0.9; }


/* ===== CONTENT & SECTIONS ===== */
.dashboard-container {
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 2rem;
  box-sizing: border-box;
}
.dashboard-section {
  animation: fadeIn 0.5s ease-out forwards;
}
.dashboard-section:not(:last-child) {
  margin-bottom: 2.5rem;
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--gray-200);
}
.section-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--gray-800);
}
.section-count {
  background: var(--gray-200);
  color: var(--gray-700);
  padding: 0.25rem 0.75rem;
  border-radius: 99px;
  font-size: 0.875rem;
  font-weight: 600;
}

/* ===== CARD GRID & CARD STYLES ===== */
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
}

/* UPDATED Job Card Style */
.job-card {
  background: white;
  border-radius: var(--radius);
  border: 1px solid var(--gray-200);
  box-shadow: var(--shadow-sm);
  transition: var(--transition);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-top: 4px solid var(--primary);
}

.job-card:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-lg);
  border-color: var(--primary-light);
}

.proposal-card { border-top-color: var(--accent); }

.job-card-header {
  padding: 1rem 1.25rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}
.job-card-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin: 0 0 0.25rem 0;
  color: var(--gray-900);
}
.job-card-category {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--primary);
  background-color: var(--primary-light);
  padding: 0.2rem 0.6rem;
  border-radius: 99px;
}
.job-card-body {
  padding: 0 1.25rem 1rem;
  flex-grow: 1;
}
.job-card-description {
  color: var(--gray-500);
  margin-bottom: 1.25rem;
  font-size: 0.9rem;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.job-card-details {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.job-detail {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.9rem;
}
.detail-icon {
  color: var(--gray-400);
  font-size: 1rem;
  width: 16px;
  text-align: center;
}
.detail-value {
  font-weight: 500;
  color: var(--gray-700);
}
.proposal-status {
  margin-top: 1rem;
  background-color: var(--gray-100);
  padding: 0.5rem 0.75rem;
  border-radius: calc(var(--radius) / 2);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.detail-label {
  font-size: 0.8rem;
  color: var(--gray-500);
  font-weight: 500;
}
.job-card-footer {
  padding: 1rem 1.25rem;
  background: var(--gray-50);
  border-top: 1px solid var(--gray-200);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.client-info .client-name { font-weight: 600; margin: 0; }
.client-info .client-contact { font-size: 0.8rem; color: var(--gray-500); margin: 0; }

.apply-btn {
  background-color: var(--primary);
  color: white;
  border: none;
  padding: 0.6rem 1rem;
  border-radius: var(--radius);
  font-weight: 500;
  cursor: pointer;
  transition: var(--transition);
}
.apply-btn:hover {
  background-color: var(--primary-dark);
  transform: scale(1.05);
}

/* ===== STATUS BADGES ===== */
.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: capitalize;
  white-space: nowrap;
}
.status-open { background-color: var(--success); color: white; }
.status-ongoing { background-color: var(--warning); color: var(--gray-800); }
.status-completed { background-color: var(--gray-700); color: white; }

.status-proposal-pending { background-color: var(--gray-200); color: var(--gray-700); }
.status-proposal-accepted { background-color: var(--success); color: white; }
.status-proposal-rejected { background-color: var(--danger); color: white; }

/* ===== EMPTY & LOADING STATES ===== */
.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  background-color: var(--gray-100);
  border-radius: var(--radius);
}
.empty-icon { font-size: 3rem; margin-bottom: 1rem; opacity: 0.5; }
.empty-text { font-size: 1.125rem; color: var(--gray-500); }

.loading-state, .error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 80vh;
}
.loading-spinner {
  width: 48px;
  height: 48px;
  border: 4px solid var(--gray-200);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
.error-icon { color: var(--danger); font-size: 3rem; margin-bottom: 1rem; }

/* ===== FOOTER ===== */
.dashboard-footer {
  background: var(--gray-800);
  color: var(--gray-400);
  text-align: center;
  padding: 1.5rem;
  margin-top: auto;
}

/* ===== ANIMATIONS & RESPONSIVENESS ===== */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 768px) {
  .nav-container, .hero-style-2 .hero-content, .hero-style-3 .hero-content {
    flex-direction: column;
    gap: 1.5rem;
    text-align: center;
  }
  .hero-style-2 .hero-stats {
    justify-content: center;
    flex-wrap: wrap;
  }
}

.distance-badge {
  display: inline-block;
  background: #2563eb;
  color: white;
  font-weight: bold;
  padding: 4px 10px;
  border-radius: 12px;
  margin-top: 6px;
  font-size: 0.9rem;
}

/* ===== ADVANCED ACTIVE JOBS STYLES ===== */
.active-jobs-section {
  position: relative;
}

.active-jobs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.active-job-card {
  background: white;
  border-radius: var(--radius);
  border: 1px solid var(--gray-200);
  box-shadow: var(--shadow-sm);
  transition: var(--transition);
  overflow: hidden;
  position: relative;
  border-left: 4px solid var(--primary);
}

.active-job-card.priority {
  border-left-color: var(--accent);
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.15);
}

.active-job-card.urgent {
  border-left-color: var(--danger);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.15);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { box-shadow: 0 4px 12px rgba(239, 68, 68, 0.15); }
  50% { box-shadow: 0 4px 20px rgba(239, 68, 68, 0.3); }
  100% { box-shadow: 0 4px 12px rgba(239, 68, 68, 0.15); }
}

.active-job-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-lg);
}

.active-job-header {
  padding: 1.25rem 1.5rem 1rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 1px solid var(--gray-100);
}

.active-job-title-container {
  flex: 1;
}

.active-job-title {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
  color: var(--gray-900);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.active-job-category {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--primary);
  background-color: var(--primary-light);
  padding: 0.25rem 0.75rem;
  border-radius: 99px;
  margin-bottom: 0.5rem;
}

.active-job-status-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.active-job-badge {
  padding: 0.35rem 0.75rem;
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.active-job-badge.ongoing {
  background-color: rgba(245, 158, 11, 0.1);
  color: var(--warning);
  border: 1px solid rgba(245, 158, 11, 0.3);
}

.active-job-badge.review {
  background-color: rgba(79, 70, 229, 0.1);
  color: var(--primary);
  border: 1px solid rgba(79, 70, 229, 0.3);
}

.active-job-badge.completed {
  background-color: rgba(34, 197, 94, 0.1);
  color: var(--success);
  border: 1px solid rgba(34, 197, 94, 0.3);
}

.active-job-body {
  padding: 1rem 1.5rem;
}

.active-job-description {
  color: var(--gray-600);
  margin-bottom: 1.25rem;
  font-size: 0.9rem;
  line-height: 1.6;
}

.active-job-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.active-job-detail {
  display: flex;
  flex-direction: column;
}

.detail-title {
  font-size: 0.75rem;
  color: var(--gray-500);
  font-weight: 500;
  margin-bottom: 0.25rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.detail-content {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--gray-800);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.detail-content .icon {
  color: var(--primary);
  font-size: 1.1rem;
}

.active-job-progress {
  margin-bottom: 1.5rem;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.progress-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--gray-700);
}

.progress-percentage {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--primary);
}

.progress-bar-container {
  height: 8px;
  background-color: var(--gray-200);
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, var(--primary-light), var(--primary));
  border-radius: 4px;
  transition: width 0.5s ease;
  position: relative;
}

.progress-bar.urgent {
  background: linear-gradient(90deg, #fef3c7, var(--accent));
}

.progress-bar.priority {
  background: linear-gradient(90deg, #fee2e2, var(--danger));
}

.active-job-footer {
  padding: 1rem 1.5rem;
  background: var(--gray-50);
  border-top: 1px solid var(--gray-200);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.active-job-client {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.client-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: var(--primary-light);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary);
  font-weight: 600;
  font-size: 0.9rem;
}

.client-info-container {
  display: flex;
  flex-direction: column;
}

.client-name {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--gray-800);
  margin: 0;
}

.client-rating {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.8rem;
  color: var(--gray-500);
}

.star {
  color: var(--accent);
}

.active-job-actions {
  display: flex;
  gap: 0.75rem;
}

.action-btn {
  padding: 0.5rem 1rem;
  border-radius: var(--radius);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.action-btn.primary {
  background-color: var(--primary);
  color: white;
  border: none;
}

.action-btn.primary:hover {
  background-color: var(--primary-dark);
  transform: translateY(-2px);
}

.action-btn.secondary {
  background-color: transparent;
  color: var(--gray-600);
  border: 1px solid var(--gray-300);
}

.action-btn.secondary:hover {
  background-color: var(--gray-100);
  color: var(--gray-800);
}

/* Active Jobs Filter Controls */
.active-jobs-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: white;
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.filter-label {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--gray-700);
}

.filter-select {
  padding: 0.5rem 1rem;
  border-radius: var(--radius);
  border: 1px solid var(--gray-300);
  background-color: white;
  font-size: 0.9rem;
  color: var(--gray-700);
  cursor: pointer;
}

.view-toggle {
  display: flex;
  gap: 0.5rem;
}

.view-btn {
  padding: 0.5rem;
  border-radius: 6px;
  background: var(--gray-100);
  color: var(--gray-500);
  border: none;
  cursor: pointer;
  transition: var(--transition);
}

.view-btn.active {
  background: var(--primary-light);
  color: var(--primary);
}

.view-btn:hover {
  background: var(--gray-200);
}

/* Timeline view for active jobs */
.timeline-view {
  display: none;
  flex-direction: column;
  gap: 1rem;
}

.timeline-item {
  display: flex;
  background: white;
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: var(--transition);
}

.timeline-item:hover {
  box-shadow: var(--shadow);
}

.timeline-status {
  width: 6px;
  flex-shrink: 0;
}

.timeline-status.ongoing {
  background-color: var(--warning);
}

.timeline-status.review {
  background-color: var(--primary);
}

.timeline-status.completed {
  background-color: var(--success);
}

.timeline-content {
  flex: 1;
  padding: 1.25rem;
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  align-items: center;
  gap: 1rem;
}

.timeline-title {
  font-weight: 600;
  color: var(--gray-800);
  margin: 0 0 0.25rem 0;
}

.timeline-client {
  font-size: 0.9rem;
  color: var(--gray-500);
  margin: 0;
}

.timeline-date {
  font-size: 0.9rem;
  color: var(--gray-700);
  font-weight: 500;
}

.timeline-progress {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.timeline-actions {
  display: flex;
  gap: 0.5rem;
}

/* Responsive styles for active jobs */
@media (max-width: 1024px) {
  .active-jobs-grid {
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  }
  
  .active-job-details {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .active-jobs-controls {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .filter-group {
    flex-wrap: wrap;
  }
  
  .active-job-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .active-job-status-container {
    align-self: flex-start;
  }
  
  .active-job-footer {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .active-job-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .timeline-content {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }
}

@media (max-width: 480px) {
  .active-jobs-grid {
    grid-template-columns: 1fr;
  }
  
  .action-btn {
    padding: 0.5rem;
    font-size: 0.8rem;
  }
  
  .action-btn span.text {
    display: none;
  }
}
/* ===== ENHANCED AVAILABLE JOBS ===== */
.available-job-card {
  background: white;
  border-radius: var(--radius);
  border: 1px solid var(--gray-200);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
  position: relative;
  border-top: 4px solid var(--primary);
}

.available-job-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
  border-color: var(--primary-dark);
}

.available-job-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(180deg, var(--primary), var(--primary-light));
  border-radius: 4px 0 0 4px;
}

.available-job-card .job-card-header {
  padding: 1.25rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.available-job-card .job-card-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--gray-900);
  margin: 0 0 0.25rem 0;
}

.available-job-card .job-card-category {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--primary);
  background-color: var(--primary-light);
  padding: 0.3rem 0.8rem;
  border-radius: 99px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.available-job-card .job-card-body {
  padding: 0 1.5rem 1.25rem;
}

.available-job-card .job-card-description {
  color: var(--gray-600);
  font-size: 0.95rem;
  line-height: 1.6;
  margin-bottom: 1rem;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.available-job-card .job-card-details {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1rem;
}

.available-job-card .job-detail {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: var(--gray-700);
}

.available-job-card .detail-icon {
  font-size: 1rem;
  color: var(--primary);
}

.available-job-card .job-card-footer {
  padding: 1rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: var(--gray-50);
  border-top: 1px solid var(--gray-200);
}

.available-job-card .client-info .client-name {
  font-weight: 600;
  color: var(--gray-800);
}

.available-job-card .client-info .client-contact {
  font-size: 0.8rem;
  color: var(--gray-500);
}

.available-job-card .apply-btn {
  background-color: var(--primary);
  color: white;
  border: none;
  padding: 0.6rem 1rem;
  border-radius: var(--radius);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.available-job-card .apply-btn:hover {
  background-color: var(--primary-dark);
  transform: scale(1.05);
}

/*
/* Responsive tweaks */
@media (max-width: 768px) {
  .available-job-card {
    padding: 0.8rem 1rem;
  }
  .available-job-card .job-card-details {
    flex-direction: column;
  }
  .available-job-card .job-card-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
.distance-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--primary-light);
  color: var(--primary-dark);
  font-weight: 600;
  font-size: 0.85rem;
  padding: 0.3rem 0.75rem;
  border-radius: 999px;
  margin-top: 0.5rem;
  box-shadow: var(--shadow-sm);
  transition: all 0.3s ease;
}

.distance-badge:hover {
  background: var(--primary);
  color: white;
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.distance-badge i {
  font-size: 0.9rem;
}
`}
      </style>
    </>
  );
};

export default WorkerDashboard;
