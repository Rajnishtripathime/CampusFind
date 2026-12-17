import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiSearch, FiCamera, FiCheckCircle } from "react-icons/fi";
import api from "../api/axios";
import ItemCard from "../components/ItemCard";

const Home = () => {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchItems = async () => {
            try {
                const { data } = await api.get("/items");
                setItems(data.items || []);
            } catch (error) {
                setError("Unable to load items");
            } finally {
                setLoading(false);
            }
        };

        fetchItems();
    }, []);

    return (
        <>
            <section className="hero">
                <span>AI-Powered Campus Lost & Found</span>

                <h1>Lost Something? Find It Smarter.</h1>

                <p>
                    Reconnect with your lost belongings using
                    intelligent AI image matching.
                </p>

                <div className="hero-buttons">
                    <Link to="/report?type=lost" className="btn">
                        Report Lost Item
                    </Link>

                    <Link to="/report?type=found" className="btn secondary">
                        Report Found Item
                    </Link>
                </div>
            </section>

            <section className="container">
                <h2>How It Works</h2>

                <div className="feature-grid">
                    <div className="feature">
                        <FiCamera />
                        <h3>Report an Item</h3>
                        <p>Upload a photo and item details.</p>
                    </div>

                    <div className="feature">
                        <FiSearch />
                        <h3>AI Matching</h3>
                        <p>Discover visually similar items.</p>
                    </div>

                    <div className="feature">
                        <FiCheckCircle />
                        <h3>Claim Your Item</h3>
                        <p>Connect with the finder.</p>
                    </div>
                </div>

                <h2>Recently Reported Items</h2>

                {loading && <p>Loading items...</p>}
                {error && <p>{error}</p>}

                <div className="item-grid">
                    {items.slice(0, 6).map((item) => (
                        <ItemCard key={item._id} item={item} />
                    ))}
                </div>
            </section>
        </>
    );
};

export default Home;