import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import emailjs from "emailjs-com";
import {
  FiUser,
  FiMail,
  FiBriefcase,
  FiFileText,
  FiMapPin,
  FiCheck,
  FiX,
  FiClock,
  FiEye,
  FiDownload,
  FiExternalLink,
  FiRefreshCw,
} from "react-icons/fi";

const SUPABASE_URL = "https://kjuajawzosrdquucgjac.supabase.co";
const SUPABASE_SERVICE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtqdWFqYXd6b3NyZHF1dWNnamFjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NjY0NTAwMiwiZXhwIjoyMDcyMjIxMDAyfQ.ErjhwTpOyE0alwklHIh5oABhA0ufbEc3Lf8TVYF2vEo";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

const AdminWorkers = () => {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, pending, approved

  useEffect(() => {
    fetchWorkers();
  }, []);

  const fetchWorkers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("workers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch workers error:", error);
      alert("Error fetching workers: " + error.message);
    } else {
      setWorkers(data);
    }
    setLoading(false);
  };

  const filteredWorkers = workers.filter((worker) => {
    if (filter === "pending") return !worker.is_verified;
    if (filter === "approved") return worker.is_verified;
    return true;
  });

  const approveWorker = async (worker) => {
    try {
      // Update worker as verified in your 'workers' table
      const { error: updateError } = await supabase
        .from("workers")
        .update({ is_verified: true })
        .eq("id", worker.id);
      if (updateError) throw updateError;

      // Send approval email
      await emailjs.send(
        "service_mhypv9g",
        "template_jgk23gs", // create a separate template for approval
        {
          to_name: worker.full_name,
          to_email: worker.email,
          message: `Congratulations ${worker.full_name}, your account has been verified. You can now login.`,
        },
        "6RE48mABbQ2qsrM8Y"
      );

      alert(`Worker ${worker.full_name} approved and notified!`);
      setWorkers(
        workers.map((w) =>
          w.id === worker.id ? { ...w, is_verified: true } : w
        )
      );
    } catch (err) {
      console.error(err);
      alert("Error: " + err.message);
    }
  };


  const declineWorker = async (worker) => {
    if (
      !window.confirm(
        `Are you sure you want to decline ${worker.full_name}? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      // Send rejection email using EmailJS
      await emailjs.send(
        "service_mhypv9g",
        "template_vekhnw6",
        {
          to_name: worker.full_name,
          to_email: worker.email,
          message:
            "We regret to inform you that your application has been rejected.",
        },
        "6RE48mABbQ2qsrM8Y"
      );

      // Delete worker from Supabase
      const { error } = await supabase
        .from("workers")
        .delete()
        .eq("id", worker.id);
      if (error) throw error;

      alert(`Worker ${worker.full_name} declined and email sent!`);
      setWorkers(workers.filter((w) => w.id !== worker.id));
    } catch (err) {
      console.error(err);
      alert("Error: " + err.message);
    }
  };

  const getStatusBadge = (worker) => {
    if (worker.is_verified) {
      return <span className="status-badge approved">Approved</span>;
    }
    return <span className="status-badge pending">Pending Review</span>;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
     
       
          <p>Loading workers...</p>
        
    );
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>Workers Management</h1>
        <div className="header-actions">
          <button onClick={fetchWorkers} className="refresh-btn">
            <FiRefreshCw /> Refresh
          </button>
        </div>
      </div>

      <div className="filters">
        <button
          className={filter === "all" ? "active" : ""}
          onClick={() => setFilter("all")}
        >
          All Workers ({workers.length})
        </button>
        <button
          className={filter === "pending" ? "active" : ""}
          onClick={() => setFilter("pending")}
        >
          Pending ({workers.filter((w) => !w.is_verified).length})
        </button>
        <button
          className={filter === "approved" ? "active" : ""}
          onClick={() => setFilter("approved")}
        >
          Approved ({workers.filter((w) => w.is_verified).length})
        </button>
      </div>

      {filteredWorkers.length === 0 ? (
        <div className="empty-state">
          <FiUser size={48} />
          <h3>No workers found</h3>
          <p>
            {filter === "all"
              ? "No workers have registered yet."
              : filter === "pending"
              ? "No pending applications at the moment."
              : "No approved workers yet."}
          </p>
        </div>
      ) : (
        <div className="workers-grid">
          {filteredWorkers.map((worker) => (
            <div key={worker.id} className="worker-card">
              <div className="card-header">
                <div className="worker-info">
                  <h3>{worker.full_name}</h3>
                  {getStatusBadge(worker)}
                </div>
                <div className="worker-email">
                  <FiMail /> {worker.email}
                </div>
              </div>

              <div className="card-body">
                <div className="detail-row">
                  <FiBriefcase />
                  <span>Category: {worker.category}</span>
                </div>

                <div className="detail-row">
                  <FiFileText />
                  <span>Proof Type: {worker.proof_type}</span>
                </div>

                <div className="detail-row">
                  <FiMapPin />
                  <span>ZIP Code: {worker.zipcode}</span>
                  {worker.latitude && worker.longitude && (
                    <span className="coordinates">
                      ({worker.latitude.toFixed(4)},{" "}
                      {worker.longitude.toFixed(4)})
                    </span>
                  )}
                </div>

                <div className="detail-row">
                  <FiClock />
                  <span>Applied: {formatDate(worker.created_at)}</span>
                </div>

                <div className="proof-section">
                  <h4>Document Proofs</h4>
                  <div className="proof-links">
                    <a
                      href={
                        supabase.storage
                          .from("worker-proofs")
                          .getPublicUrl(worker.proof_url).data.publicUrl
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="proof-link"
                    >
                      <FiEye /> View ID Proof
                    </a>
                    <a
                      href={
                        supabase.storage
                          .from("worker-proofs")
                          .getPublicUrl(worker.previous_work_proof_url).data
                          .publicUrl
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="proof-link"
                    >
                      <FiEye /> View Previous Work
                    </a>
                  </div>
                </div>
              </div>

              {!worker.is_verified && (
                <div className="card-actions">
                  <button
                    onClick={() => approveWorker(worker)}
                    className="approve-btn"
                  >
                    <FiCheck /> Approve
                  </button>
                  <button
                    onClick={() => declineWorker(worker)}
                    className="decline-btn"
                  >
                    <FiX /> Decline
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <style jsx>{`
        .admin-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
          font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif;
        }

        .admin-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 2px solid #e2e8f0;
        }

        .admin-header h1 {
          color: #2d3748;
          font-size: 28px;
          font-weight: 700;
          margin: 0;
        }

        .refresh-btn {
          padding: 10px 16px;
          background: #4f46e5;
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s ease;
        }

        .refresh-btn:hover {
          background: #4338ca;
          transform: translateY(-1px);
        }

        .filters {
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
          flex-wrap: wrap;
        }

        .filters button {
          padding: 10px 20px;
          border: 2px solid #e2e8f0;
          background: white;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .filters button.active {
          background: #4f46e5;
          color: white;
          border-color: #4f46e5;
        }

        .filters button:hover:not(.active) {
          border-color: #cbd5e0;
          background: #f7fafc;
        }

        .empty-state {
          text-align: center;
          padding: 60px 20px;
          color: #718096;
        }

        .empty-state h3 {
          margin: 16px 0 8px;
          color: #4a5568;
        }

        .workers-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
          gap: 24px;
        }

        .worker-card {
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          overflow: hidden;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .worker-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
        }

        .card-header {
          padding: 20px;
          background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
          color: white;
        }

        .worker-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .worker-info h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
        }

        .status-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }

        .status-badge.pending {
          background: rgba(245, 158, 11, 0.2);
          color: #f59e0b;
        }

        .status-badge.approved {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .worker-email {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          opacity: 0.9;
        }

        .card-body {
          padding: 20px;
        }

        .detail-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
          color: #4a5568;
        }

        .detail-row svg {
          color: #718096;
          flex-shrink: 0;
        }

        .coordinates {
          font-size: 12px;
          color: #a0aec0;
          margin-left: 8px;
        }

        .proof-section {
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid #e2e8f0;
        }

        .proof-section h4 {
          margin: 0 0 12px 0;
          color: #2d3748;
          font-size: 14px;
          font-weight: 600;
        }

        .proof-links {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .proof-link {
          padding: 8px 16px;
          background: #f7fafc;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          color: #4a5568;
          text-decoration: none;
          font-size: 14px;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s ease;
        }

        .proof-link:hover {
          background: #edf2f7;
          border-color: #cbd5e0;
          transform: translateY(-1px);
        }

        .card-actions {
          padding: 20px;
          border-top: 1px solid #e2e8f0;
          display: flex;
          gap: 12px;
        }

        .approve-btn {
          flex: 1;
          padding: 12px;
          background: #10b981;
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.2s ease;
        }

        .approve-btn:hover {
          background: #059669;
          transform: translateY(-1px);
        }

        .decline-btn {
          flex: 1;
          padding: 12px;
          background: #ef4444;
          color: white;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.2s ease;
        }

        .decline-btn:hover {
          background: #dc2626;
          transform: translateY(-1px);
        }

        .loading-spinner {
          text-align: center;
          padding: 60px 20px;
          color: #718096;
        }

        .spinner {
          animation: spin 1s linear infinite;
          margin-bottom: 16px;
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 768px) {
          .workers-grid {
            grid-template-columns: 1fr;
          }

          .admin-header {
            flex-direction: column;
            gap: 16px;
            align-items: flex-start;
          }

          .filters {
            flex-direction: column;
          }

          .card-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminWorkers;
