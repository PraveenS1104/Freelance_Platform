import React from "react";
import { Link } from "react-router-dom";
import "../Styles/footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-content">

        {/* BRAND + SOCIAL */}
        <div className="footer-section">
          <div className="footer-logo">
            <h3>Nexus</h3>
            <p>
              Connecting you with trusted professionals for all your home
              service needs.
            </p>
          </div>

          <div className="social-links">
            <a href="#" aria-label="Facebook">
              <i className="fab fa-facebook-f"></i>
            </a>
            <a href="#" aria-label="Twitter">
              <i className="fab fa-twitter"></i>
            </a>
            <a href="#" aria-label="Instagram">
              <i className="fab fa-instagram"></i>
            </a>
            <a href="#" aria-label="LinkedIn">
              <i className="fab fa-linkedin-in"></i>
            </a>
            <a href="#" aria-label="YouTube">
              <i className="fab fa-youtube"></i>
            </a>
          </div>
        </div>

        {/* SERVICES */}
        <div className="footer-section">
          <h3>Services</h3>
          <ul>
            <li><Link to="/services/plumbing">Plumbing</Link></li>
            <li><Link to="/services/electrical">Electrical</Link></li>
            <li><Link to="/services/cleaning">Cleaning</Link></li>
            <li><Link to="/services/painting">Painting</Link></li>
            <li><Link to="/services/ac-repair">AC Repair</Link></li>
            <li><Link to="/services/carpentry">Carpentry</Link></li>
          </ul>
        </div>

      </div>

      {/* BOTTOM */}
      <div className="footer-bottom">
        <div className="footer-bottom-content">
          <p>
            &copy; {new Date().getFullYear()} Nexus. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
