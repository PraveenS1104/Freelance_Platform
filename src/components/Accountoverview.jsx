import React, { useState, useEffect } from "react";
import { FiClipboard, FiActivity, FiCheckCircle } from "react-icons/fi";
import supabase from "../supabaseClient";
import "../Styles/accountoverview.css";

const StatCard = ({ icon, number, label, details, colorClass }) => (
  <div className="stat-card">
    <div className={`stat-icon-wrapper ${colorClass}`}>{icon}</div>
    <div className="stat-info">
      <span className="stat-number">{number}</span>
      <p className="stat-label">{label}</p>
      <p className="stat-details">{details}</p>
    </div>
  </div>
);

const AccountOverview = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [jobStats, setJobStats] = useState({
    posted: 0,
    open: 0,
    ongoing: 0,
    completed: 0,
  });

  useEffect(() => {
    const fetchJobStats = async () => {
      setLoading(true);
      setError(null);

      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) throw new Error("User not found. Please log in.");

        // Fetch counts for posted, open, ongoing, completed jobs
        const [
          postedResponse,
          openResponse,
          ongoingResponse,
          completedResponse,
        ] = await Promise.all([
          supabase
            .from("jobs")
            .select("*", { count: "exact", head: true })
            .eq("client_id", user.id),
          supabase
            .from("jobs")
            .select("*", { count: "exact", head: true })
            .eq("client_id", user.id)
            .eq("status", "open"),
          supabase
            .from("jobs")
            .select("*", { count: "exact", head: true })
            .eq("client_id", user.id)
            .eq("status", "ongoing"),
          supabase
            .from("jobs")
            .select("*", { count: "exact", head: true })
            .eq("client_id", user.id)
            .eq("status", "completed"),
        ]);

        // Check errors
        if (postedResponse.error) throw postedResponse.error;
        if (openResponse.error) throw openResponse.error;
        if (ongoingResponse.error) throw ongoingResponse.error;
        if (completedResponse.error) throw completedResponse.error;

        setJobStats({
          posted: postedResponse.count || 0,
          open: openResponse.count || 0,
          ongoing: ongoingResponse.count || 0,
          completed: completedResponse.count || 0,
        });
      } catch (err) {
        console.error("Error fetching job stats:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJobStats();
  }, []);

  if (loading) {
    return (
      <div className="overview-container">
        <h2 className="overview-heading">Loading Your Account Overview...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="overview-container">
        <p className="error-message">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="overview-container">
      <h2 className="overview-heading">Your Account Overview</h2>
      <div className="stats-grid">
        <StatCard
          icon={<FiClipboard size={24} />}
          number={jobStats.posted}
          label="Total Jobs Posted"
          details="All your job requests."
          colorClass="posted"
        />
        <StatCard
          icon={<FiActivity size={24} />}
          number={jobStats.open}
          label="Open Jobs"
          details={`You have ${jobStats.open} job${
            jobStats.open !== 1 ? "s" : ""
          } waiting to be started.`}
          colorClass="open"
        />
        <StatCard
          icon={<FiActivity size={24} />}
          number={jobStats.ongoing}
          label="Ongoing Jobs"
          details={`You have ${jobStats.ongoing} job${
            jobStats.ongoing !== 1 ? "s" : ""
          } in progress.`}
          colorClass="ongoing"
        />
        <StatCard
          icon={<FiCheckCircle size={24} />}
          number={jobStats.completed}
          label="Completed Jobs"
          details="See the history of all finished projects."
          colorClass="completed"
        />
      </div>
    </div>
  );
};

export default AccountOverview;