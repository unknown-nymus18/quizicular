import { Link } from "react-router-dom";
import "../styles/NavBar.css";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../lib/theme";
import ThemeToggle from "./ui/ThemeToggle";

function NavBar() {
  const { user, logout } = useAuth();
  const theme = useTheme();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <nav className="site-nav" aria-label="Main">
      <div className="site-nav-inner">
        <Link to="/" className="brand" aria-label="Quizicular home">
          <img src={`/logo-${theme}.svg`} alt="" className="brand-logo" />
        </Link>
        <Link to="/leaderboard" className="site-nav-link">
          Leaderboard
        </Link>

        <div className="site-nav-account">
          <ThemeToggle />
          {user?.is_authenticated ? (
            <>
              <Link to="/profile" className="site-nav-link site-nav-user">
                {user.first_name} {user.last_name}
              </Link>
              <button
                type="button"
                className="site-nav-link"
                onClick={handleLogout}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="site-nav-link">
                Log in
              </Link>
              <Link to="/register" className="site-nav-register">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default NavBar;
