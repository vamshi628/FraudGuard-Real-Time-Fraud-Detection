
import { NavLink, useNavigate } from "react-router-dom";
import API from "../services/api";

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await API.post("/logout");
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Logout failed. Please try again.");
    }
  };

  return (
    <aside className="sidebar">
      <h2>FraudGuard</h2>

      <nav>
        <NavLink to="/" end>
          Dashboard
        </NavLink>

        <NavLink to="/transactions">
          Transactions
        </NavLink>

        <NavLink to="/fraud-detection">
          Fraud Detection
        </NavLink>

        <NavLink to="/analytics">
          Analytics
        </NavLink>
      </nav>

      <button onClick={handleLogout}>
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;
