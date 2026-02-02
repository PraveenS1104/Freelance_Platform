import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "../supabaseClient";
import {
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiArrowRight,
} from "react-icons/fi";

export default function WorkerEmailConfirmed() {
  const [status, setStatus] = useState("Verifying...");
  const [statusType, setStatusType] = useState("loading"); // loading, success, error
  const [countdown, setCountdown] = useState(10);
  const navigate = useNavigate();

  useEffect(() => {
    const confirmEmail = async () => {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();
        if (userError || !user) {
          setStatus("Failed to confirm email. Please login.");
          setStatusType("error");
          return;
        }

        // Update workers table
        const { error: updateError } = await supabase
          .from("workers")
          .update({ email_verified: true })
          .eq("email", user.email);

        if (updateError) {
          setStatus("Error updating email verification.");
          setStatusType("error");
          return;
        }

        setStatus("Email confirmed! Redirecting to login...");
        setStatusType("success");

        // Start countdown
        const interval = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(interval);
              navigate("/workerlogin");
            }
            return prev - 1;
          });
        }, 1000);
      } catch (err) {
        console.error(err);
        setStatus("Something went wrong.");
        setStatusType("error");
      }
    };

    confirmEmail();
  }, [navigate]);

  const getStatusIcon = () => {
    switch (statusType) {
      case "success":
        return <FiCheckCircle className="status-icon success" />;
      case "error":
        return <FiXCircle className="status-icon error" />;
      default:
        return <FiClock className="status-icon loading" />;
    }
  };

  return (
    <div className="confirmation-container">
      <div className="confirmation-card">
        <h2>Email Verification</h2>
        <p>{status}</p>
        <center><div className="status-icon-container">{getStatusIcon()}</div></center>
        {statusType === "success" && (
          <p>Redirecting in {countdown} seconds...</p>
        )}
        {statusType === "success" && (
          <button onClick={() => navigate("/workerlogin")}>
            Go to Login Now <FiArrowRight />
          </button>
        )}
        {statusType === "error" && (
          <button onClick={() => navigate("/workerlogin")}>
            Try Logging In
          </button>
        )}
      </div>

      <style jsx>{`
        .confirmation-container {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          background: #f0f2f5;
        }
        .confirmation-card {
          background: #fff;
          padding: 40px;
          border-radius: 16px;
          text-align: center;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        .status-icon {
          width: 60px;
          height: 60px;
          margin: 20px auto;
        }
        .status-icon.loading {
          color: #a0aec0;
        }
        .status-icon.success {
          color: #27ae60;
        }
        .status-icon.error {
          color: #e74c3c;
        }
        button {
          margin-top: 20px;
          padding: 12px 24px;
          border: none;
          border-radius: 8px;
          background: #4f46e5;
          color: #fff;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          margin:auto;  
        }
        button:hover {
          background: #4338ca;
        }
      `}</style>
    </div>
  );
}
