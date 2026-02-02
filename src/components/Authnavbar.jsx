import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import "../Styles/navbar.css";

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navleft">
        <Link to="/">
          <img src={logo} alt="logo" className="logo" />
        </Link>
      </div>

      <ul className="navcenter">
        <li>
          <a href="/">
            <i class="fa-solid fa-house"></i>
          </a>
        </li>
      </ul>
    </nav>
  );
};

export default Navbar;
