import React from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";
import "../Styles/navbar.css";

const Clientnavigation = () => {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="navleft">
        <Link to="/">
          <img src={logo} alt="logo" className="logo" />
        </Link>
      </div>

      <ul className="navcenter">
        {location.pathname !== "/clientdashboard" && (
          <li>
            <Link to="/clientdashboard">Dashboard</Link>
          </li>
        )}
        {location.pathname !== "/postjob" && (
          <li>
            <Link to="/postjob">Post</Link>
          </li>
        )}

        {location.pathname !== "/manage" && (
          <li>
            <Link to="/manage">Manage</Link>
          </li>
        )}
        {location.pathname !== "/applications" && (
          <li>
            <Link to="/applications">Applications</Link>
          </li>
        )}
      </ul>

      <ul className="navright">
        <li>
          <Link to="/clientprofile">
            <i className="fa-regular fa-bell"></i>
          </Link>
        </li>
        <li>
          <Link to="/clientprofile">
            <i className="fa-regular fa-user"></i>
          </Link>
        </li>
      </ul>
    </nav>
  );
};

export default Clientnavigation;
