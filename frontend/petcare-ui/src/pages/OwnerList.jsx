
import { useEffect, useMemo, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:8080/api/owners";

function OwnerList() {
    const [owners, setOwners] = useState([]);

    const [owner, setOwner] = useState({
        name: "",
        email: "",
        phone: "",
        address: ""
    });

    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Fetch owners
    useEffect(() => {
        let ignore = false;

        async function fetchOwners() {
            try {
                const response = await axios.get(API_URL);

                if (!ignore) {
                    setOwners(response.data);
                    setError("");
                }
            } catch (error) {
                console.error("Error loading owners:", error);

                if (!ignore) {
                    setError(
                        "Unable to load owners. Please check the backend."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        fetchOwners();

        return () => {
            ignore = true;
        };
    }, []);

    // Search owners by name, email or phone
    const filteredOwners = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return owners.filter((item) =>
            (item.name || "").toLowerCase().includes(search) ||
            (item.email || "").toLowerCase().includes(search) ||
            (item.phone || "").toLowerCase().includes(search)
        );
    }, [owners, searchTerm]);

    // Handle form input
    const handleChange = (event) => {
        const { name, value } = event.target;

        setOwner((previousOwner) => ({
            ...previousOwner,
            [name]: value
        }));
    };

    // Register owner
    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);

        try {
            const response = await axios.post(API_URL, owner);

            setOwners((previousOwners) => [
                ...previousOwners,
                response.data
            ]);

            alert("Owner registered successfully!");

            setOwner({
                name: "",
                email: "",
                phone: "",
                address: ""
            });

            setError("");
        } catch (error) {
            console.error("Error registering owner:", error);
            alert("Unable to register owner. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    // Clear search
    const clearSearch = () => {
        setSearchTerm("");
    };

    return (
        <div className="owner-list-container">

            <div className="owner-heading">
                <div>
                    <h2>Owner Management</h2>
                    <p className="form-description">
                        Register pet owners and manage their details.
                    </p>
                </div>
            </div>

            {/* Owner Registration Form */}
            <form onSubmit={handleSubmit} className="pet-form">

                <div className="form-group">
                    <label htmlFor="owner-name">Owner Name</label>
                    <input
                        id="owner-name"
                        type="text"
                        name="name"
                        placeholder="Enter owner name"
                        value={owner.name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="owner-email">Email</label>
                    <input
                        id="owner-email"
                        type="email"
                        name="email"
                        placeholder="Enter email address"
                        value={owner.email}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="owner-phone">Phone</label>
                    <input
                        id="owner-phone"
                        type="tel"
                        name="phone"
                        placeholder="Enter phone number"
                        value={owner.phone}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="owner-address">Address</label>
                    <input
                        id="owner-address"
                        type="text"
                        name="address"
                        placeholder="Enter address"
                        value={owner.address}
                        onChange={handleChange}
                        required
                    />
                </div>

                <button
                    type="submit"
                    className="submit-button"
                    disabled={submitting}
                >
                    {submitting ? "Registering..." : "Register Owner"}
                </button>

            </form>

            {/* Owner Search */}
            <div className="owner-table-section">

                <div className="owner-list-heading">
                    <div>
                        <h3>Registered Owners</h3>
                        <p>Search and view registered pet owners.</p>
                    </div>

                    <span className="owner-count">
                        {filteredOwners.length} of {owners.length} owners
                    </span>
                </div>

                <div className="owner-search-section">

                    <input
                        type="text"
                        className="owner-search-input"
                        placeholder="Search by name, email or phone..."
                        value={searchTerm}
                        onChange={(event) =>
                            setSearchTerm(event.target.value)
                        }
                    />

                    <button
                        type="button"
                        className="owner-clear-button"
                        onClick={clearSearch}
                    >
                        Clear
                    </button>

                </div>

                {loading ? (
                    <p>Loading owners...</p>
                ) : error ? (
                    <p className="owner-error">{error}</p>
                ) : owners.length === 0 ? (
                    <p className="owner-empty-message">
                        No owners registered yet.
                    </p>
                ) : filteredOwners.length === 0 ? (
                    <p className="owner-empty-message">
                        No matching owners found.
                    </p>
                ) : (
                    <div className="owner-table-wrapper">
                        <table className="owner-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Address</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOwners.map((item) => (
                                    <tr key={item.id}>
                                        <td>{item.id}</td>
                                        <td>{item.name}</td>
                                        <td>{item.email}</td>
                                        <td>{item.phone}</td>
                                        <td>{item.address}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

            </div>

        </div>
    );
}

export default OwnerList;
