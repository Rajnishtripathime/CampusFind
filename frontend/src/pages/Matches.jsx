import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import ItemCard from "../components/ItemCard";

const Matches = () => {
    const { id } = useParams();

    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchMatches = async () => {
            try {
                const { data } = await api.get(
                    `/items/${id}/matches`
                );

                setMatches(data.matches || []);
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Unable to find matches"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchMatches();
    }, [id]);

    return (
        <div className="container">
            <h1>AI Image Matches</h1>

            <p>
                Discover visually similar items using our
                AI-powered matching system.
            </p>

            {loading ? (
                <p>Finding similar images...</p>
            ) : error ? (
                <p>{error}</p>
            ) : matches.length === 0 ? (
                <p>No matching items found yet. Check again later.</p>
            ) : (
                <div className="item-grid">
                    {matches.map((match) => (
                        <ItemCard
                            key={match.item._id}
                            item={match.item}
                            similarity={match.similarityPercentage}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Matches;