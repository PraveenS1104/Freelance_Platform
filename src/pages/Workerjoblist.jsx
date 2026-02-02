import React, { useEffect, useState } from "react";
import supabase from "../supabaseClient";
import {
  FiFilter,
  FiMapPin,
  FiDollarSign,
  FiClock,
  FiSend,
  FiAlertCircle,
  FiLoader,
  FiX,
  FiCheck
} from "react-icons/fi";
import Workernavigation from "../components/Workernavigation";

export default function WorkerJobList() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [filter, setFilter] = useState("all");
  const [proposing, setProposing] = useState(null);
  const [workerId, setWorkerId] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    within: 0,
    beyond: 0
  });

  // State for proposal forms
  const [proposalData, setProposalData] = useState({});
  const [proposedJobs, setProposedJobs] = useState([]); // jobs already proposed by this worker

  useEffect(() => {
    fetchJobs();
  }, [filter]);

  const fetchJobs = async () => {
    setLoading(true);
    setErrorMsg("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("No logged in user");

      const { data: workerData, error: workerError } = await supabase
        .from("workers")
        .select("id, latitude, longitude")
        .eq("user_id", user.id)
        .maybeSingle();

      if (workerError) throw workerError;
      if (!workerData) throw new Error("Worker profile not found");

      setWorkerId(workerData.id);
      const { latitude, longitude } = workerData;

     const { data: jobsData, error: jobsError } = await supabase.rpc(
       "get_nearby_jobs",
       {
         worker_lat: latitude,
         worker_lon: longitude,
         max_distance_km: 1000,
       }
     );
     console.log("Worker coords:", latitude, longitude);
     console.log("Jobs data:", jobsData);
     console.log("Jobs error:", jobsError);


      if (jobsError) throw jobsError;

      // Fetch already proposed jobs by this worker
      const { data: proposalsData, error: proposalsError } = await supabase
        .from("proposals")
        .select("job_id")
        .eq("worker_id", workerData.id);

      if (proposalsError) throw proposalsError;

      setProposedJobs(proposalsData.map(p => p.job_id));

      // Calculate stats
      const totalJobs = jobsData?.length || 0;
      const withinJobs = jobsData?.filter(job => job.distance_km <= 50).length || 0;
      const beyondJobs = totalJobs - withinJobs;
      
      setStats({
        total: totalJobs,
        within: withinJobs,
        beyond: beyondJobs
      });

      let filteredJobs = jobsData || [];
      if (filter === "within") {
        filteredJobs = filteredJobs.filter((job) => job.distance_km <= 50);
      } else if (filter === "beyond") {
        filteredJobs = filteredJobs.filter((job) => job.distance_km > 50);
      }

      setJobs(filteredJobs);
      
      // Initialize proposal data for each job
      const initialProposalData = {};
      filteredJobs.forEach(job => {
        initialProposalData[job.id] = {
          amount: "",
          message: "",
          showForm: false
        };
      });
      setProposalData(initialProposalData);
    } catch (error) {
      console.error("Error fetching jobs:", error.message);
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleProposalChange = (jobId, field, value) => {
    setProposalData(prev => ({
      ...prev,
      [jobId]: {
        ...prev[jobId],
        [field]: value
      }
    }));
  };

  const toggleProposalForm = (jobId) => {
    setProposalData(prev => ({
      ...prev,
      [jobId]: {
        ...prev[jobId],
        showForm: !prev[jobId].showForm,
        amount: prev[jobId].amount || "",
        message: prev[jobId].message || ""
      }
    }));
  };

  const handlePropose = async (job) => {
    if (!workerId) {
      alert("Worker profile not found. Cannot send proposal.");
      return;
    }

    const { amount, message } = proposalData[job.id];
    
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      alert("Please enter a valid proposed amount.");
      return;
    }

    setProposing(job.id);

    try {
      const { error } = await supabase.from("proposals").insert([
        {
          job_id: job.id,
          worker_id: workerId,
          proposed_amount: amount,
          message: message || null,
          status: "pending",
        },
      ]);

      if (error) throw error;

      // Mark job as proposed for this worker
      setProposedJobs(prev => [...prev, job.id]);

      // Reset form and show success
      setProposalData(prev => ({
        ...prev,
        [job.id]: {
          amount: "",
          message: "",
          showForm: false
        }
      }));
      
      alert("✅ Proposal sent successfully!");
    } catch (err) {
      console.error("Error sending proposal:", err.message);
      alert("❌ Failed to send proposal: " + err.message);
    } finally {
      setProposing(null);
    }
  };

  const getDistanceColor = (distance) => {
    if (distance <= 10) return "#10b981"; // Green
    if (distance <= 30) return "#f59e0b"; // Amber
    return "#ef4444"; // Red
  };

  if (loading) {
    return (
      
          <p>Loading jobs...</p>
    
    );
  }

  if (errorMsg) {
    return (
      <div className="job-list-container">
        <div className="error-message">
          <FiAlertCircle className="error-icon" />
          <p>{errorMsg}</p>
          <button onClick={fetchJobs} className="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
    <Workernavigation/>
      <div className="job-list-container">
        <div className="job-list-header">
          <div className="header-content">
            <h1>Available Jobs</h1>
            <p>Find work opportunities near you</p>
          </div>
        </div>

        <div className="stats-cards">
          <div className="stat-card">
            <div className="stat-icon total">
              <FiFilter />
            </div>
            <div className="stat-content">
              <h3>{stats.total}</h3>
              <p>Total Jobs</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon within">
              <FiMapPin />
            </div>
            <div className="stat-content">
              <h3>{stats.within}</h3>
              <p>Within 50km</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon beyond">
              <FiMapPin />
            </div>
            <div className="stat-content">
              <h3>{stats.beyond}</h3>
              <p>Beyond 50km</p>
            </div>
          </div>
        </div>

        <div className="filter-section">
          <div className="filter-label">
            <FiFilter />
            <span>Filter jobs:</span>
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Jobs</option>
            <option value="within">Within 50 km</option>
            <option value="beyond">Beyond 50 km</option>
          </select>
        </div>

        {jobs.length === 0 ? (
          <div className="empty-state">
            <FiFilter className="empty-icon" />
            <h3>No jobs found</h3>
            <p>
              Try changing your filter or check back later for new
              opportunities.
            </p>
          </div>
        ) : (
          <div className="jobs-grid">
            {jobs.map((job) => {
              const isJobProposed = proposedJobs.includes(job.id);

              return (
                <div key={job.id} className="job-card">
                  <div className="job-header">
                    <h3 className="job-title">{job.job_title}</h3>
                    <div
                      className="distance-badge"
                      style={{
                        backgroundColor: getDistanceColor(job.distance_km),
                      }}
                    >
                      {job.distance_km.toFixed(1)} km away
                    </div>
                  </div>

                  <div className="job-content">
                    <p className="job-description">{job.description}</p>

                    <div className="job-details">
                      <div className="detail-item">
                        <FiMapPin />
                        <span>
                          {job.address}, {job.pincode}
                        </span>
                      </div>

                     
                      <div className="detail-item">
                        <FiClock />
                        <span>
                          Posted {new Date(job.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Proposal Form */}
                    {proposalData[job.id]?.showForm ? (
                      <div className="proposal-form">
                        <div className="form-group">
                          <label htmlFor={`amount-${job.id}`}>
                            Your Proposed Amount (₹)
                          </label>
                          <input
                            type="number"
                            id={`amount-${job.id}`}
                            value={proposalData[job.id]?.amount || ""}
                            onChange={(e) =>
                              handleProposalChange(
                                job.id,
                                "amount",
                                e.target.value
                              )
                            }
                            placeholder={`e.g. ${Math.round(
                              job.budget_amount * 0.9
                            )}`}
                            min="1"
                            disabled={isJobProposed}
                          />
                        </div>

                        <div className="form-group">
                          <label htmlFor={`message-${job.id}`}>
                            Message to Client (Optional)
                          </label>
                          <textarea
                            id={`message-${job.id}`}
                            value={proposalData[job.id]?.message || ""}
                            onChange={(e) =>
                              handleProposalChange(
                                job.id,
                                "message",
                                e.target.value
                              )
                            }
                            placeholder="Introduce yourself and explain why you're a good fit for this job..."
                            rows="3"
                            disabled={isJobProposed}
                          />
                        </div>

                        <div className="form-actions">
                          <button
                            onClick={() => toggleProposalForm(job.id)}
                            className="cancel-button"
                            disabled={isJobProposed}
                          >
                            <FiX /> Cancel
                          </button>
                          <button
                            onClick={() => handlePropose(job)}
                            disabled={
                              proposing === job.id ||
                              !proposalData[job.id]?.amount ||
                              isJobProposed
                            }
                            className="submit-button"
                          >
                            {isJobProposed ? (
                              "Proposal Sent"
                            ) : proposing === job.id ? (
                              <>
                                <FiLoader className="button-spinner" />
                                Sending...
                              </>
                            ) : (
                              <>
                                <FiCheck /> Submit Proposal
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="job-actions">
                        <button
                          onClick={() => toggleProposalForm(job.id)}
                          className="propose-button"
                          disabled={isJobProposed}
                        >
                          <FiSend />
                          {isJobProposed ? "Proposal Sent" : "Send Proposal"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <style jsx>{`
          .job-list-container {
            padding: 20px;
            max-width: 1200px;
            margin: 0 auto;
          }

          .job-list-header {
            background: #fff;
            padding: 30px;
            border-radius: 16px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            margin-bottom: 25px;
          }

          .job-list-header h1 {
            color: #2d3748;
            font-size: 28px;
            font-weight: 700;
            margin-bottom: 8px;
            letter-spacing: -0.5px;
          }

          .job-list-header p {
            color: #718096;
            font-size: 16px;
          }

          .stats-cards {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 25px;
          }

          .stat-card {
            background: #fff;
            padding: 20px;
            border-radius: 16px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            display: flex;
            align-items: center;
            gap: 15px;
          }

          .stat-icon {
            width: 50px;
            height: 50px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
          }

          .stat-icon.total {
            background: rgba(79, 70, 229, 0.1);
            color: #4f46e5;
          }

          .stat-icon.within {
            background: rgba(16, 185, 129, 0.1);
            color: #10b981;
          }

          .stat-icon.beyond {
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
          }

          .stat-content h3 {
            font-size: 24px;
            font-weight: 700;
            color: #2d3748;
            margin-bottom: 5px;
          }

          .stat-content p {
            color: #718096;
            font-size: 14px;
          }

          .filter-section {
            background: #fff;
            padding: 20px;
            border-radius: 16px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            margin-bottom: 25px;
            display: flex;
            align-items: center;
            gap: 15px;
          }

          .filter-label {
            display: flex;
            align-items: center;
            gap: 8px;
            font-weight: 600;
            color: #2d3748;
          }

          .filter-select {
            padding: 10px 16px;
            border: 2px solid #e2e8f0;
            border-radius: 12px;
            font-size: 16px;
            color: #2d3748;
            background: #fff;
            cursor: pointer;
            transition: all 0.3s ease;
          }

          .filter-select:focus {
            outline: none;
            border-color: #4f46e5;
            box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.2);
          }

          .jobs-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
            gap: 25px;
          }

          .job-card {
            background: #fff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
          }

          .job-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
          }

          .job-header {
            padding: 20px;
            border-bottom: 1px solid #e2e8f0;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 15px;
          }

          .job-title {
            font-size: 18px;
            font-weight: 700;
            color: #2d3748;
            margin-bottom: 10px;
            flex: 1;
          }

          .distance-badge {
            padding: 5px 10px;
            border-radius: 20px;
            color: white;
            font-size: 12px;
            font-weight: 600;
            white-space: nowrap;
          }

          .job-content {
            padding: 20px;
          }

          .job-description {
            color: #718096;
            margin-bottom: 20px;
            line-height: 1.5;
          }

          .job-details {
            display: flex;
            flex-direction: column;
            gap: 12px;
            margin-bottom: 20px;
          }

          .detail-item {
            display: flex;
            align-items: center;
            gap: 10px;
            color: #4a5568;
            font-size: 14px;
          }

          .proposal-form {
            border-top: 1px solid #e2e8f0;
            padding-top: 20px;
            margin-top: 20px;
          }

          .form-group {
            margin-bottom: 15px;
          }

          .form-group label {
            display: block;
            margin-bottom: 5px;
            font-weight: 600;
            color: #2d3748;
            font-size: 14px;
          }

          .form-group input,
          .form-group textarea {
            width: 100%;
            padding: 12px 16px;
            border: 2px solid #e2e8f0;
            border-radius: 12px;
            font-size: 16px;
            color: #2d3748;
            background: #fff;
            transition: all 0.3s ease;
          }

          .form-group input:focus,
          .form-group textarea:focus {
            outline: none;
            border-color: #4f46e5;
            box-shadow: 0 0 0 4px rgba(79, 70, 229, 0.2);
          }

          .form-group textarea {
            resize: vertical;
            min-height: 80px;
          }

          .form-actions {
            display: flex;
            gap: 12px;
            margin-top: 20px;
          }

          .cancel-button,
          .submit-button {
            flex: 1;
            padding: 12px 20px;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 8px;
          }

          .cancel-button {
            background: #fff;
            color: #718096;
            border: 2px solid #e2e8f0;
          }

          .cancel-button:hover {
            background: #f7fafc;
            border-color: #cbd5e0;
          }

          .submit-button {
            background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
            color: white;
            border: none;
            box-shadow: 0 4px 15px rgba(79, 70, 229, 0.4);
          }

          .submit-button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 7px 20px rgba(79, 70, 229, 0.5);
            background: linear-gradient(135deg, #4338ca 0%, #4f46e5 100%);
          }

          .submit-button:disabled {
            opacity: 0.7;
            cursor: not-allowed;
          }

          .job-actions {
            padding-top: 20px;
            margin-top: 20px;
            border-top: 1px solid #e2e8f0;
          }

          .propose-button {
            width: 100%;
            padding: 12px 20px;
            background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
            color: white;
            border: none;
            border-radius: 12px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 8px;
            box-shadow: 0 4px 15px rgba(79, 70, 229, 0.4);
          }

          .propose-button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 7px 20px rgba(79, 70, 229, 0.5);
            background: linear-gradient(135deg, #4338ca 0%, #4f46e5 100%);
          }

          .button-spinner {
            animation: spin 1s linear infinite;
          }

          .loading-spinner {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 60px 20px;
            background: #fff;
            border-radius: 16px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          }

          .spinner-icon {
            font-size: 40px;
            color: #4f46e5;
            margin-bottom: 20px;
            animation: spin 1s linear infinite;
          }

          .error-message {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 60px 20px;
            background: #fff;
            border-radius: 16px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            text-align: center;
          }

          .error-icon {
            font-size: 40px;
            color: #e53e3e;
            margin-bottom: 20px;
          }

          .retry-button {
            margin-top: 20px;
            padding: 10px 20px;
            background: #4f46e5;
            color: white;
            border: none;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            transition: background 0.3s ease;
          }

          .retry-button:hover {
            background: #4338ca;
          }

          .empty-state {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 60px 20px;
            background: #fff;
            border-radius: 16px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
            text-align: center;
          }

          .empty-icon {
            font-size: 40px;
            color: #a0aec0;
            margin-bottom: 20px;
          }

          .empty-state h3 {
            color: #2d3748;
            margin-bottom: 10px;
          }

          .empty-state p {
            color: #718096;
          }

          @keyframes spin {
            0% {
              transform: rotate(0deg);
            }
            100% {
              transform: rotate(360deg);
            }
          }

          @media (max-width: 768px) {
            .stats-cards {
              grid-template-columns: 1fr;
            }

            .jobs-grid {
              grid-template-columns: 1fr;
            }

            .filter-section {
              flex-direction: column;
              align-items: flex-start;
            }

            .form-actions {
              flex-direction: column;
            }
          }
        `}</style>
      </div>
    </>
  );
}

