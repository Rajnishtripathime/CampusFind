import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import toast from "react-hot-toast";

const ItemDetails = () => {
    const { id } = useParams();
    const { user } = useAuth();

    const [item, setItem] = useState(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchItem = async () => {
            try {
                const { data } = await api.get(`/items/${id}`);
                setItem(data.item);
            } catch (error) {
                setError("Unable to load item");
            } finally {
                setLoading(false);
            }
        };

        fetchItem();
    }, [id]);

    const handleClaim = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            await api.post(`/claims/${id}`, { message });

            toast.success("Claim submitted successfully");
            setMessage("");
        } catch (error) {
            toast.error(
                error.response?.data?.message || "Claim failed"
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <p>Loading...</p>;
    if (error || !item) return <p>{error || "Item not found"}</p>;

    const isOwner =
        user && (user._id || user.id) === item.owner?._id;

    return (
        <div className="container">
            <div className="item-details">
                <img src={item.imageUrl} alt={item.title} />

                <div>
                    <h1>{item.title}</h1>

                    <p>{item.description}</p>
                    <p>Category: {item.category}</p>
                    <p>Type: {item.type}</p>
                    <p>Location: {item.location}</p>
                    <p>Status: {item.status}</p>
                    <p>Reported by: {item.owner?.name}</p>

                    <Link
                        to={`/matches/${id}`}
                        className="btn"
                    >
                        Find AI Matches
                    </Link>

                    {isOwner && item.type === "found" && (
                        <Link
                            to={`/claims/${id}`}
                            className="btn secondary"
                        >
                            View Claims
                        </Link>
                    )}

                    {!isOwner &&
                        user &&
                        item.type === "found" &&
                        item.status === "active" && (
                            <form onSubmit={handleClaim}>
                                <h3>Claim This Item</h3>

                                <textarea
                                    placeholder="Explain why this item belongs to you"
                                    value={message}
                                    onChange={(e) =>
                                        setMessage(e.target.value)
                                    }
                                    required
                                />

                                <button disabled={submitting}>
                                    {submitting
                                        ? "Submitting..."
                                        : "Submit Claim"}
                                </button>
                            </form>
                        )}

                    {!user && (
                        <p>
                            <Link to="/login">Login</Link> to claim items.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ItemDetails;