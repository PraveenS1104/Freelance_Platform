import React from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";

const Workernavigation = () => {
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <nav className="navbar">
      <div className="navleft">
        <Link to="/">
          <img src={logo} alt="logo" className="logo" />
        </Link>
      </div>

      <ul className="navcenter">
        {currentPath !== "/workerdashboard" && (
          <li>
            <Link to="/workerdashboard">Dashboard</Link>
          </li>
        )}
        {currentPath !== "/workerjoblist" && (
          <li>
            <Link to="/workerjoblist">Job Listings</Link>
          </li>
        )}
        {currentPath !== "/workermanage" && (
          <li>
            <Link to="/workermanage">Manage</Link>
          </li>
        )}
      </ul>
     
      <ul className="navright">
        {currentPath !== "/workerprofile" && (
          <li>
            <Link to="/workerprofile">Profile</Link>
          </li>
        )}
      </ul>
    </nav>
  );
};

export default Workernavigation ;



