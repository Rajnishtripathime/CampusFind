import { useEffect, useState } from "react";
import api from "../api/axios";
import ItemCard from "../components/ItemCard";
import toast from "react-hot-toast";

const categories = [
    "Electronics",
    "Documents",
    "Bags",
    "Clothing",
    "Accessories",
    "Books",
    "Other"
];

const Items = ({ type }) => {
    const [items, setItems] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;

        const fetchItems = async () => {
            setLoading(true);

            try {
                const { data } = await api.get("/items", {
                    params: {
                        type,
                        search,
                        category
                    }
                });

                if (!cancelled) {
                    setItems(data.items || []);
                }
            } catch (error) {
                if (!cancelled) {
                    toast.error("Failed to fetch items");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        const timer = setTimeout(fetchItems, 300);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [type, search, category]);

    return (
        <div className="container">
            <h1>{type === "lost" ? "Lost Items" : "Found Items"}</h1>

            <div className="filters">
                <input
                    placeholder="Search items..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >
                    <option value="">All Categories</option>

                    {categories.map((cat) => (
                        <option key={cat} value={cat}>
                            {cat}
                        </option>
                    ))}
                </select>
            </div>

            {loading ? (
                <p>Loading...</p>
            ) : items.length === 0 ? (
                <p>No items found.</p>
            ) : (
                <div className="item-grid">
                    {items.map((item) => (
                        <ItemCard key={item._id} item={item} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Items;