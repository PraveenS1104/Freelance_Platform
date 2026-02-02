import React, { useEffect, useState } from "react";
import supabase from "../supabaseClient";
import "../Styles/application.css";
import Clientnavigation from "../components/Clientnavigation";

export default function ClientProposalList() {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchProposals();
  }, []);

  const fetchProposals = async () => {
    setLoading(true);
    setErrorMsg("");


    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("No logged in user");

      const { data: jobsData, error: jobsError } = await supabase
        .from("jobs")
        .select("id, job_title, category, description,start_date, end_date")
        .eq("client_id", user.id);

      if (jobsError) throw jobsError;

      const jobIds = jobsData.map((job) => job.id);
      if (jobIds.length === 0) {
        setProposals([]);
        return;
      }

      const { data: proposalsData, error: proposalsError } = await supabase
        .from("proposals")
        .select(
          `
          id,
          job_id,
          proposed_amount,
          message,
          status,
          created_at,
          worker:workers(id, full_name, email),
          job:jobs(id, job_title, category, description, start_date, end_date)
        `
        )
        .in("job_id", jobIds)
        .order("created_at", { ascending: false });

      if (proposalsError) throw proposalsError;

      setProposals(proposalsData || []);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateProposalStatus = async (proposalId, status, jobId) => {
    setUpdatingId(proposalId);
    setErrorMsg("");

    try {
      if (status === "accepted") {
        // 1. Accept this proposal
        await supabase
          .from("proposals")
          .update({ status })
          .eq("id", proposalId);

        // 2. Reject all other proposals for this job
        await supabase
          .from("proposals")
          .update({ status: "rejected" })
          .eq("job_id", jobId)
          .neq("id", proposalId);

        // 3. Update job status to ongoing
        await supabase
          .from("jobs")
          .update({ status: "ongoing" })
          .eq("id", jobId);
      } else {
        // Just reject this proposal
        await supabase
          .from("proposals")
          .update({ status })
          .eq("id", proposalId);
      }

      // Refresh list so UI is always in sync
      fetchProposals();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredAndSortedProposals = proposals
    .filter((proposal) => {
      if (selectedStatus === "all") return true;
      return proposal.status === selectedStatus;
    })
    .filter((proposal) => {
      if (!searchTerm) return true;
      const searchLower = searchTerm.toLowerCase();
      return (
        proposal.job?.job_title?.toLowerCase().includes(searchLower) ||
        proposal.worker?.full_name?.toLowerCase().includes(searchLower) ||
        proposal.job?.category?.toLowerCase().includes(searchLower)
      );
    })
    .sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.created_at) - new Date(a.created_at);
      } else if (sortBy === "oldest") {
        return new Date(a.created_at) - new Date(b.created_at);
      } else if (sortBy === "amount-high") {
        return b.proposed_amount - a.proposed_amount;
      } else if (sortBy === "amount-low") {
        return a.proposed_amount - b.proposed_amount;
      }
      return 0;
    });

  if (loading) {
    return (
      <div className="proposal-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading proposals...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Clientnavigation />
      <div className="proposal-container">
        <div className="proposal-header">
          <div className="header-content">
            <h2>Proposals for Your Jobs</h2>
            <p>Manage and review proposals from workers for your posted jobs</p>
          </div>
          <div className="header-controls">
            <div className="search-box">
              <i className="fas fa-search"></i>
              <input
                type="text"
                placeholder="Search proposals..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="filter-controls">
              <div className="filter-group">
                <label htmlFor="status-filter">Status</label>
                <select
                  id="status-filter"
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="all">All proposals</option>
                  <option value="pending">Pending</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div className="filter-group">
                <label htmlFor="sort-filter">Sort by</label>
                <select
                  id="sort-filter"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="amount-high">Amount (High to Low)</option>
                  <option value="amount-low">Amount (Low to High)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="error-banner">
            <i className="fas fa-exclamation-circle"></i>
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg("")} className="close-btn">
              <i className="fas fa-times"></i>
            </button>
          </div>
        )}

        {filteredAndSortedProposals.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="fas fa-file-alt"></i>
            </div>
            <h3>No proposals found</h3>
            <p>
              {selectedStatus !== "all"
                ? `You don't have any ${selectedStatus} proposals.`
                : searchTerm
                  ? `No proposals match your search for "${searchTerm}".`
                  : "You haven't received any proposals yet."}
            </p>
            {searchTerm && (
              <button
                className="clear-search-btn"
                onClick={() => setSearchTerm("")}
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="proposal-grid">
            {filteredAndSortedProposals.map((p) => (
              <div key={p.id} className="proposal-card">
                <div className="card-header">
                  <h3>{p.job?.job_title}</h3>
                  <div className="card-badges">
                    <span className="job-category">{p.job?.category}</span>
                    <span className={`status-badge ${p.status}`}>
                      {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                    </span>
                  </div>
                </div>

                <div className="card-body">
                  <p className="job-desc">{p.job?.description}</p>

                  <div className="job-meta">
                    <div className="meta-item">
                      <i className="fas fa-dollar-sign"></i>
                    </div>
                    <div className="meta-item">
                      <i className="fas fa-calendar"></i>
                      <span>
                        {new Date(p.job?.start_date).toLocaleDateString()} -{" "}
                        {new Date(p.job?.end_date).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="meta-item">
                      <i className="fas fa-clock"></i>
                      <span>
                        Received: {new Date(p.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {p.worker && (
                    <div className="worker-info">
                      <h4>
                        <i className="fas fa-user"></i>Worker Information
                      </h4>
                      <div className="worker-details">
                        <div className="worker-text">
                          <p className="worker-name">{p.worker.full_name}</p>
                          <p className="worker-email">{p.worker.email}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="proposal-details">
                    <h4>
                      <i className="fas fa-file-alt"></i>Proposal Details
                    </h4>
                    <div className="proposal-message">
                      {p.message || "No message provided."}
                    </div>
                    <div className="proposal-footer">
                      <div className="proposed-amount">
                        <span className="amount-label">Proposed Amount:</span>
                        <span className="amount-value">
                          ${p.proposed_amount}
                        </span>
                      </div>

                      {p.status === "pending" && (
                        <div className="action-buttons">
                          <button
                            disabled={updatingId === p.id}
                            onClick={() =>
                              updateProposalStatus(p.id, "accepted", p.job.id)
                            }
                            className="btn-accept"
                          >
                            {updatingId === p.id ? (
                              <>
                                <i className="fas fa-spinner fa-spin"></i>
                                Processing...
                              </>
                            ) : (
                              <>
                                <i className="fas fa-check"></i>Accept
                              </>
                            )}
                          </button>
                          <button
                            disabled={updatingId === p.id}
                            onClick={() =>
                              updateProposalStatus(p.id, "rejected", p.job.id)
                            }
                            className="btn-reject"
                          >
                            <i className="fas fa-times"></i>Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
