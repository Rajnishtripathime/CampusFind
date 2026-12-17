import { useAuth } from "../context/AuthContext";
import { FiUser } from "react-icons/fi";

const Profile = () => {
    const { user } = useAuth();

    if (!user) return null;

    return (
        <div className="container">
            <div className="profile-card">
                <FiUser size={60} />

                <h1>{user.name}</h1>

                <p>Email: {user.email}</p>
                <p>College: {user.college}</p>
                <p>Student ID: {user.studentId}</p>
                <p>Role: {user.role}</p>
            </div>
        </div>
    );
};

export default Profile;