import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import supabase from "../supabaseClient";
import logo from "../assets/logo.png";

import "../Styles/navbar.css";

const Navbar = () => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null); // "client", "worker", or null

  useEffect(() => {
    const fetchUserAndRole = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setUser(user);
        const userEmail = user.email;

        // check clients table
        const { data: clientData } = await supabase
          .from("clients")
          .select("id")
          .eq("email", userEmail)
          .single();

        if (clientData) {
          setRole("client");
          return;
        }

        // check workers table
        const { data: workerData } = await supabase
          .from("workers")
          .select("id")
          .eq("email", userEmail)
          .single();

        if (workerData) {
          setRole("worker");
          return;
        }

        setRole(null);
      }
    };

    fetchUserAndRole();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          fetchUserAndRole();
        } else {
          setUser(null);
          setRole(null);
        }
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  return (
    <nav className="navbar">
      <div className="navleft">
        <Link to="/">
          <img src={logo} alt="logo" className="logo" />
        </Link>
      </div>

      <ul className="navcenter">
        <li>
          <a href="#services">Services</a>
        </li>
        <li>
          <a href="#reviews">Reviews</a>
        </li>
        <li>
          <a href="#faq">Faq's</a>
        </li>

        {role === "client" && (
          <li>
            <Link to="/clientdashboard">Dashboard</Link>
          </li>
        )}

        {role === "worker" && (
          <li>
            <Link to="/workerdashboard">Dashboard</Link>
          </li>
        )}
      </ul>

      <ul className="navright">
        {!user ? (
          <>
            <li>
              <Link to="/clientlogin">Login</Link>
            </li>
            <li>
              <Link to="/signup/customer">Sign Up</Link>
            </li>
          </>
        ) : (
          <li>
            <Link to={role === "client" ? "/clientprofile" : "/workerprofile"}>
              <i className="fa-solid fa-user"></i>
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
