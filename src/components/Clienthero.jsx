import React from "react";
import { FiCheckCircle, FiShield, FiStar } from "react-icons/fi";
import "../Styles/clienthero.css";
import { useNavigate } from "react-router-dom";
const HeroSection = ({ clientName = "Guest" }) => {
  const navigate = useNavigate();
  const handlePostJobClick = () => {
    console.log("Navigating to the 'Post a Job' page or opening modal...");
    navigate("/postjob"); // Example navigation
  };

  return (
    <div className="hero-container">
      <div className="hero-content">
        <h1 className="hero-greeting">Hello, Chief!</h1>
        <p className="hero-subheading">
          Ready to get your project started? Find the perfect local professional
          for any task.
        </p>
        <button className="cta-button" onClick={handlePostJobClick}>
          Post a Job Now
        </button>

        <div className="trust-elements">
          <div className="trust-item">
            <FiCheckCircle /> <span>Verified Professionals</span>
          </div>
          <div className="trust-item">
            <FiShield /> <span>Secure Payments</span>
          </div>
          <div className="trust-item">
            <FiStar /> <span>Community Rated</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;


