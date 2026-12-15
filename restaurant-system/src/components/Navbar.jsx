import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";

function Navbar({ cartCount = 0 }) {
  const { user, isLoggedIn, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <nav className="navbar">
      <Logo />

      <ul>
        <li><NavLink to="/menu" className="nav-link">Menu</NavLink></li>
        <li><NavLink to="/reservations" className="nav-link">Reservations</NavLink></li>

        {isLoggedIn && (
          <li><NavLink to="/account" className="nav-link">Account</NavLink></li>
        )}
        {isAdmin && (
          <li><NavLink to="/admin" className="nav-link">Admin</NavLink></li>
        )}

        <li>
          <NavLink to="/cart" className="nav-link cart-link" aria-label={`Cart, ${cartCount} items`}>
            <svg className="cart-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 8h14l-1 12H6L5 8z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            Cart
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </NavLink>
        </li>

        {isLoggedIn ? (
          <li className="nav-user">
            {user.name.split(" ")[0]} ({isAdmin ? "Admin" : "Customer"}){" "}
            <button onClick={handleLogout}>Log Out</button>
          </li>
        ) : (
          <li className="nav-user">
            <Link to="/login">Log In</Link>
          </li>
        )}
      </ul>
    </nav>
  );
}

export default Navbar;
