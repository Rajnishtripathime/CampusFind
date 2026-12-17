import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiSearch } from "react-icons/fi";
import toast from "react-hot-toast";

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        toast.success("Logged out successfully");
        navigate("/login");
    };

    return (
        <nav className="navbar">
            <Link to="/" className="logo">
                <FiSearch /> CampusFind
            </Link>

            <div className="nav-links">
                <Link to="/">Home</Link>
                <Link to="/lost">Lost Items</Link>
                <Link to="/found">Found Items</Link>

                {user ? (
                    <>
                        <Link to="/report">Report Item</Link>
                        <Link to="/profile">Profile</Link>

                        <button onClick={handleLogout}>
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register" className="btn">
                            Register
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;