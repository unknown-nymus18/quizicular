import { Link } from "react-router-dom";
import "../styles/NavBar.css";
import CustomButton from "./ui/CustomButton";
import { useAuth } from "../context/AuthContext";

function NavBar() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <nav>
      <div className="home-user">
        <Link to={"/"} className="brand" aria-label="Quizicular home">
          <img src="/logo-light.svg" alt="" className="brand-logo" />
        </Link>
        <h2>|</h2>
        <Link to={"/profile"} id="user">
          <h3>
            {user?.is_authenticated
              ? `${user.first_name} ${user.last_name}`
              : "Guest"}
          </h3>
        </Link>
      </div>
      <Link to={"/leaderboard"}>Leader Board</Link>

      <div className="auths">
        {user?.is_authenticated ? (
          <CustomButton onClick={handleLogout} color="secondary">
            Logout
          </CustomButton>
        ) : (
          <>
            <Link to={"/login"}>
              <CustomButton onClick={() => {}} color="secondary">
                Login
              </CustomButton>
            </Link>
            <Link to={"/register"}>
              <CustomButton onClick={() => {}}>Register</CustomButton>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default NavBar;
