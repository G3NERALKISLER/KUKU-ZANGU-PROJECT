import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Layout() {
  const { logout } = useAuth();

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="brand">KUKU ZANGU
          <span className="brand-subtitle">  site</span></Link>
          <nav>
            <NavLink to="/" end>Dashboard</NavLink>
            <NavLink to="/flocks/new">Add flock</NavLink>
          </nav>
          <button type="button" onClick={logout} className="logoutBtn">
            Log out
          </button>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}