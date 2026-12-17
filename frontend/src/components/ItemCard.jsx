import { Link } from "react-router-dom";
import { FiMapPin, FiCalendar } from "react-icons/fi";

const ItemCard = ({ item, similarity }) => {
    return (
        <div className="item-card">
            <img src={item.imageUrl} alt={item.title} />

            <div className="item-content">
                <span className={`tag ${item.type}`}>
                    {item.type}
                </span>

                {similarity !== undefined && (
                    <span className="match-tag">
                        {similarity}% Similar
                    </span>
                )}

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <p><FiMapPin /> {item.location}</p>

                <p>
                    <FiCalendar />{" "}
                    {new Date(item.date).toLocaleDateString()}
                </p>

                <p>Status: {item.status || "active"}</p>

                <Link
                    to={`/items/${item._id}`}
                    className="btn"
                >
                    View Details
                </Link>
            </div>
        </div>
    );
};

export default ItemCard;