import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import toast from "react-hot-toast";

const categories = [
    "Electronics", "Documents", "Bags",
    "Clothing", "Accessories", "Books", "Other"
];

const ReportItem = () => {
    const [params] = useSearchParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "",
        type: params.get("type") === "found" ? "found" : "lost",
        location: "",
        date: ""
    });

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleImage = (e) => {
        const file = e.target.files[0];

        if (file) {
            setImage(file);

            const reader = new FileReader();
            reader.onload = () => setPreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!image) {
            return toast.error("Please select an image");
        }

        const formData = new FormData();

        Object.entries(form).forEach(([key, value]) => {
            formData.append(key, value);
        });

        formData.append("image", image);

        setLoading(true);

        try {
            const { data } = await api.post("/items", formData);

            toast.success("Item reported successfully");

            if (data.aiReady === false) {
                toast.error("Item saved, but AI processing failed");
                navigate(`/items/${data.item._id}`);
            } else {
                navigate(`/matches/${data.item._id}`);
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to report item"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <form className="report-form" onSubmit={handleSubmit}>
                <h1>Report an Item</h1>

                <label>Item Type</label>
                <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                >
                    <option value="lost">Lost</option>
                    <option value="found">Found</option>
                </select>

                <label>Title</label>
                <input
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    required
                />

                <label>Description</label>
                <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    required
                />

                <label>Category</label>
                <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                >
                    <option value="">Select Category</option>

                    {categories.map((cat) => (
                        <option key={cat} value={cat}>
                            {cat}
                        </option>
                    ))}
                </select>

                <label>Location</label>
                <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    required
                />

                <label>Date</label>
                <input
                    type="date"
                    name="date"
                    value={form.date}
                    onChange={handleChange}
                    required
                />

                <label>Item Image</label>
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleImage}
                    required
                />

                {preview && (
                    <img
                        src={preview}
                        className="image-preview"
                        alt="Preview"
                    />
                )}

                <button disabled={loading}>
                    {loading
                        ? "Uploading and processing image..."
                        : "Report Item & Find Matches"}
                </button>
            </form>
        </div>
    );
};

export default ReportItem;