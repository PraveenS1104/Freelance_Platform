import React from "react";
import { useNavigate } from "react-router-dom";
import "../Styles/hero.css";

const Hero = () => {
  const navigate = useNavigate();

  return (
    <div className="hero">
      <button className="hirebtn" onClick={() => navigate("/signup/customer")}>
        Hire <br></br>
        Workers
      </button>
      <button className="workbtn" onClick={() => navigate("/signup/worker")}>
        Work for<br></br> a project
      </button>
    </div>
  );
};

export default Hero;
