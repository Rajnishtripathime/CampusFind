import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import toast from "react-hot-toast";

const Claims = () => {
    const { id } = useParams();

    const [claims, setClaims] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updating, setUpdating] = useState(false);

    const fetchClaims = async () => {
        try {
            const { data } = await api.get(`/claims/${id}`);
            setClaims(data.claims || []);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to load claims"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClaims();
    }, [id]);

    const updateStatus = async (claimId, status) => {
        setUpdating(true);

        try {
            await api.patch(`/claims/${claimId}`, { status });

            toast.success(`Claim ${status}`);
            await fetchClaims();
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to update claim"
            );
        } finally {
            setUpdating(false);
        }
    };

    if (loading) return <p>Loading claims...</p>;
    if (error) return <p>{error}</p>;

    const hasApprovedClaim = claims.some(
        (claim) => claim.status === "approved"
    );

    return (
        <div className="container">
            <h1>Manage Claims</h1>

            {claims.length === 0 && <p>No claims available.</p>}

            {claims.map((claim) => (
                <div className="claim-card" key={claim._id}>
                    <h3>{claim.claimant?.name}</h3>

                    <p>{claim.claimant?.college}</p>
                    <p>{claim.message}</p>
                    <p>Status: {claim.status}</p>

                    {claim.status === "pending" && (
                        <div className="actions">
                            <button
                                disabled={updating || hasApprovedClaim}
                                onClick={() =>
                                    updateStatus(claim._id, "approved")
                                }
                            >
                                Approve
                            </button>

                            <button
                                disabled={updating}
                                className="danger"
                                onClick={() =>
                                    updateStatus(claim._id, "rejected")
                                }
                            >
                                Reject
                            </button>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default Claims;