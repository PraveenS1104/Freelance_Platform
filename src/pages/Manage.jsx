  import React, { useEffect, useState } from "react";
  import supabase from "../supabaseClient";
  import Clientnavigation from "../components/Clientnavigation";
  import JobChat from "../components/Jobchat";

  const ManageJobsPage = () => {
    const [clientId, setClientId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [expandedJob, setExpandedJob] = useState(null);
    const [filterStatus, setFilterStatus] = useState("all");
    const [chatOpenJobId, setChatOpenJobId] = useState(null); // job whose chat is open
    const [stats, setStats] = useState({
      all: 0,
      open: 0,
      ongoing: 0,
      completed: 0,
    });

    // Fetch client id
    useEffect(() => {
      const getClient = async () => {
        setLoading(true);
        try {
          const {
            data: { user },
            error: userError,
          } = await supabase.auth.getUser();
          if (userError) throw userError;
          if (!user) throw new Error("User not logged in");

          const { data: clientData, error: clientError } = await supabase
            .from("clients")
            .select("id")
            .eq("id", user.id)
            .single();

          if (clientError || !clientData)
            throw new Error("No client record found.");
          setClientId(clientData.id);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      getClient();
    }, []);

    // Fetch jobs
    const fetchJobs = async () => {
      if (!clientId) return;
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("jobs")
          .select(
            `*, proposals(id, proposed_amount, message, status, worker_id, workers(id, full_name, email, is_verified))`
          )
          .eq("client_id", clientId)
          .order("created_at", { ascending: false });

        if (error) throw error;
        setJobs(data || []);

        setStats({
          all: data.length,
          open: data.filter((j) => j.status === "open").length,
          ongoing: data.filter((j) => j.status === "ongoing").length,
          completed: data.filter((j) => j.status === "completed").length,
        });
      } catch {
        setError("Failed to fetch jobs.");
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      if (clientId) {
        fetchJobs();
      }
    }, [clientId]);

    

    const toggleJobExpansion = (id) =>
      setExpandedJob(expandedJob === id ? null : id);

    const toggleChat = (jobId) => {
      setChatOpenJobId(chatOpenJobId === jobId ? null : jobId);
    };

    // Accept proposal
    const acceptProposal = async (proposalId, jobId) => {
      try {
        await supabase
          .from("proposals")
          .update({ status: "accepted" })
          .eq("id", proposalId);
        await supabase
          .from("proposals")
          .update({ status: "rejected" })
          .eq("job_id", jobId)
          .neq("id", proposalId);
        await supabase.from("jobs").update({ status: "ongoing" }).eq("id", jobId);

        setJobs((prev) =>
          prev.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  status: "ongoing",
                  proposals: j.proposals.map((p) => ({
                    ...p,
                    status: p.id === proposalId ? "accepted" : "rejected",
                  })),
                }
              : j
          )
        );
      } catch (err) {
        alert("Error: " + err.message);
      }
    };

    // Reject proposal
    const rejectProposal = async (proposalId, jobId) => {
      try {
        await supabase
          .from("proposals")
          .update({ status: "rejected" })
          .eq("id", proposalId);
        setJobs((prev) =>
          prev.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  proposals: j.proposals.map((p) =>
                    p.id === proposalId ? { ...p, status: "rejected" } : p
                  ),
                }
              : j
          )
        );
      } catch (err) {
        alert("Error: " + err.message);
      }
    };

    // Complete job
    const completeJob = async (jobId) => {
      try {
        await supabase
          .from("jobs")
          .update({ status: "completed" })
          .eq("id", jobId);
        setJobs((prev) =>
          prev.map((j) => (j.id === jobId ? { ...j, status: "completed" } : j))
        );
      } catch (err) {
        alert("Error: " + err.message);
      }
    };

    const filteredJobs = jobs.filter(
      (j) => filterStatus === "all" || j.status === filterStatus
    );

    const formatDate = (d) =>
      d
        ? new Date(d).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : "N/A";

    if (loading) return <div className="loading">Loading...</div>;
    if (error) return <div className="error">{error}</div>;

    return (
      <div className="manage-jobs-page">
        <Clientnavigation />
        <div className="container">
          <div className="header">
            <h1>Manage Jobs</h1>
            <p>Track and manage your jobs</p>
          </div>

          {/* Stats */}
          <div className="stats">
            <div className="stat">
              <strong>{stats.all}</strong>
              <span>Total</span>
            </div>
            <div className="stat">
              <strong>{stats.open}</strong>
              <span>Open</span>
            </div>
            <div className="stat">
              <strong>{stats.ongoing}</strong>
              <span>Ongoing</span>
            </div>
            <div className="stat">
              <strong>{stats.completed}</strong>
              <span>Completed</span>
            </div>
          </div>

          {/* Filter */}
          <div className="filter">
            <label>Status: </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All</option>
              <option value="open">Open</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Jobs */}
          <div className="jobs">
            {filteredJobs.map((job) => (
              <div key={job.id} className={`job ${job.status}`}>
                <div
                  className="job-header"
                  onClick={() => toggleJobExpansion(job.id)}
                >
                  <div>
                    <h3>{job.job_title}</h3>
                    <span className={`badge ${job.status}`}>{job.status}</span>
                  </div>
                  <div>
                   
                    <span>
                      {formatDate(job.start_date)} - {formatDate(job.end_date)}
                    </span>
                  </div>
                </div>

                {expandedJob === job.id && (
                  <div className="job-body">
                    <p>{job.description}</p>

                    {job.status === "ongoing" && (
                      <button onClick={() => completeJob(job.id)}>
                        ✔ Mark Complete
                      </button>
                    )}

                    {/* Proposals */}
                    <div className="proposals">
                      <h4>Proposals ({job.proposals.length})</h4>
                      {job.proposals.map((p) => (
                        <div key={p.id} className={`proposal ${p.status}`}>
                          <div>
                            <strong>{p.workers?.full_name}</strong>
                            <span>{p.workers?.email}</span>
                          </div>
                          <div>
                            <span>₹{p.proposed_amount}</span>
                            <span className={`p-status ${p.status}`}>
                              {p.status}
                            </span>
                          </div>
                          {p.status === "pending" && job.status === "open" && (
                            <div className="actions">
                              <button
                                className="accept"
                                onClick={() => acceptProposal(p.id, job.id)}
                              >
                                Accept
                              </button>
                              <button
                                className="reject"
                                onClick={() => rejectProposal(p.id, job.id)}
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Chat button & toggle */}
                    {job.status === "ongoing" && (
                      <>
                        <button
                          className="chat-btn"
                          onClick={() => toggleChat(job.id)}
                        >
                          {chatOpenJobId === job.id
                            ? "Close Chat"
                            : "💬 Chat with Worker"}
                        </button>

                        {chatOpenJobId === job.id && (
                          <JobChat
                            jobId={job.id}
                            currentUserId={clientId} // client is logged in
                            otherUserId={
                              job.proposals.find((p) => p.status === "accepted")
                                ?.worker_id
                            }
                          />
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        <style>
          {`/* Manage Jobs Page - Advanced CSS */
  .manage-jobs-page {
    min-height: 100vh;
    background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
    font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
  }

  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem;
  }

  /* Header Styles */
  .header {
    text-align: center;
    margin-bottom: 3rem;
    padding: 2rem 0;
    background: white;
    border-radius: 16px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
  }

  .header h1 {
    font-size: 2.5rem;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 0.5rem;
    background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .header p {
    color: #6b7280;
    font-size: 1.1rem;
  }

  /* Stats Section */
  .stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2.5rem;
  }

  .stat {
    background: white;
    padding: 1.5rem;
    border-radius: 16px;
    text-align: center;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;
    border: 1px solid #e5e7eb;
    position: relative;
    overflow: hidden;
  }

  .stat::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 4px;
    height: 100%;
    background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  }

  .stat:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 25px rgba(79, 70, 229, 0.15);
  }

  .stat strong {
    display: block;
    font-size: 2.5rem;
    font-weight: 700;
    color: #4f46e5;
    margin-bottom: 0.5rem;
  }

  .stat span {
    color: #6b7280;
    font-weight: 500;
    text-transform: uppercase;
    font-size: 0.875rem;
    letter-spacing: 0.05em;
  }

  /* Filter Section */
  .filter {
    background: white;
    padding: 1.5rem;
    border-radius: 12px;
    margin-bottom: 2rem;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .filter label {
    font-weight: 600;
    color: #374151;
  }

  .filter select {
    padding: 0.75rem 1rem;
    border: 2px solid #e5e7eb;
    border-radius: 8px;
    background: white;
    font-size: 1rem;
    transition: all 0.3s ease;
    outline: none;
  }

  .filter select:focus {
    border-color: #4f46e5;
    box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
  }

  /* Jobs List */
  .jobs {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .job {
    background: white;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;
    border: 1px solid #e5e7eb;
  }

  .job:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(79, 70, 229, 0.15);
  }

  .job-header {
    padding: 1.5rem;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    transition: background-color 0.3s ease;
  }

  .job-header:hover {
    background-color: #f8fafc;
  }

  .job-header > div:first-child {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex: 1;
  }

  .job-header h3 {
    font-size: 1.25rem;
    font-weight: 600;
    color: #1f2937;
    margin: 0;
  }

  .job-header > div:last-child {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.5rem;
    color: #6b7280;
    font-size: 0.875rem;
  }

  /* Badge Styles */
  .badge {
    padding: 0.5rem 1rem;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .badge.open {
    background: rgba(79, 70, 229, 0.1);
    color: #4f46e5;
  }

  .badge.ongoing {
    background: rgba(245, 158, 11, 0.1);
    color: #f59e0b;
  }

  .badge.completed {
    background: rgba(16, 185, 129, 0.1);
    color: #10b981;
  }

  /* Job Body */
  .job-body {
    padding: 0 1.5rem 1.5rem;
    border-top: 1px solid #e5e7eb;
    animation: slideDown 0.3s ease;
  }

  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .job-body p {
    color: #6b7280;
    line-height: 1.6;
    margin-bottom: 1.5rem;
  }

  .job-body button {
    background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    margin-bottom: 1.5rem;
  }

  .job-body button:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
  }

  /* Proposals Section */
  .proposals {
    margin-top: 1.5rem;
  }

  .proposals h4 {
    font-size: 1.1rem;
    font-weight: 600;
    color: #374151;
    margin-bottom: 1rem;
    padding-bottom: 0.5rem;
    border-bottom: 2px solid #e5e7eb;
  }

  .proposal {
    background: #f8fafc;
    padding: 1.25rem;
    border-radius: 12px;
    margin-bottom: 1rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    transition: all 0.3s ease;
    border: 1px solid #e5e7eb;
  }

  .proposal:hover {
    transform: translateX(4px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  .proposal > div:first-child {
    flex: 1;
  }

  .proposal strong {
    display: block;
    color: #1f2937;
    font-weight: 600;
    margin-bottom: 0.25rem;
  }

  .proposal span:not(.p-status) {
    color: #6b7280;
    font-size: 0.875rem;
  }

  .proposal > div:last-child {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .p-status {
    padding: 0.25rem 0.75rem;
    border-radius: 12px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
  }

  .p-status.pending {
    background: rgba(245, 158, 11, 0.1);
    color: #f59e0b;
  }

  .p-status.accepted {
    background: rgba(16, 185, 129, 0.1);
    color: #10b981;
  }

  .p-status.rejected {
    background: rgba(239, 68, 68, 0.1);
    color: #ef4444;
  }

  /* Action Buttons */
  .actions {
    display: flex;
    gap: 0.5rem;
  }

  .actions button {
    padding: 0.5rem 1rem;
    border: none;
    border-radius: 6px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    font-size: 0.875rem;
  }

  .actions .accept {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
  }

  .actions .accept:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
  }

  .actions .reject {
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    color: white;
  }

  .actions .reject:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
  }

  /* Loading and Error States */
  .loading, .error {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 50vh;
    font-size: 1.5rem;
    font-weight: 600;
  }

  .loading {
    color: #4f46e5;
  }

  .error {
    color: #ef4444;
  }

  /* Responsive Design */
  @media (max-width: 768px) {
    .container {
      padding: 1rem;
    }
    
    .header {
      padding: 1.5rem;
    }
    
    .header h1 {
      font-size: 2rem;
    }
    
    .stats {
      grid-template-columns: repeat(2, 1fr);
    }
    
    .job-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 1rem;
    }
    
    .job-header > div:last-child {
      align-items: flex-start;
    }
    
    .proposal {
      flex-direction: column;
      align-items: flex-start;
      gap: 1rem;
    }
    
    .proposal > div:last-child {
      width: 100%;
      justify-content: space-between;
    }
  }

  @media (max-width: 480px) {
    .stats {
      grid-template-columns: 1fr;
    }
    
    .filter {
      flex-direction: column;
      align-items: flex-start;
    }
    
    .filter select {
      width: 100%;
    }
  }

  /* Animation for job expansion */
  .job-body {
    animation: expand 0.3s ease;
  }

  @keyframes expand {
    from {
      opacity: 0;
      max-height: 0;
    }
    to {
      opacity: 1;
      max-height: 1000px;
    }
  }

  /* Custom scrollbar for proposals */
  .proposals {
    scrollbar-width: thin;
    scrollbar-color: #4f46e5 #e5e7eb;
  }

  .proposals::-webkit-scrollbar {
    width: 6px;
  }

  .proposals::-webkit-scrollbar-track {
    background: #e5e7eb;
    border-radius: 3px;
  }

  .proposals::-webkit-scrollbar-thumb {
    background: #4f46e5;
    border-radius: 3px;
  }

  .proposals::-webkit-scrollbar-thumb:hover {
    background: #3730a3;
  }`}
        </style>
        ;
      </div>
    );
  };

  export default ManageJobsPage;
