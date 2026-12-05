
import { useEffect, useMemo, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:8080/api/veterinarians";

function VeterinarianList() {
    const [veterinarians, setVeterinarians] = useState([]);

    const [veterinarian, setVeterinarian] = useState({
        name: "",
        specialization: "",
        email: "",
        phone: "",
        experience: ""
    });

    const [editingId, setEditingId] = useState(null);

    const [editData, setEditData] = useState({
        name: "",
        specialization: "",
        email: "",
        phone: "",
        experience: ""
    });

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedSpecialization, setSelectedSpecialization] =
        useState("All");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Load veterinarians
    useEffect(() => {
        let ignore = false;

        async function fetchVeterinarians() {
            try {
                const response = await axios.get(API_URL);

                if (!ignore) {
                    setVeterinarians(response.data);
                    setError("");
                }
            } catch (error) {
                console.error("Error loading veterinarians:", error);

                if (!ignore) {
                    setError(
                        "Unable to load veterinarians. Check the backend."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        fetchVeterinarians();

        return () => {
            ignore = true;
        };
    }, []);

    // Get unique specializations
    const specializationList = useMemo(() => {
        return [
            "All",
            ...new Set(
                veterinarians
                    .map((item) => item.specialization)
                    .filter(Boolean)
            )
        ];
    }, [veterinarians]);

    // Search and filter veterinarians
    const filteredVeterinarians = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return veterinarians.filter((item) => {
            const matchesSearch =
                (item.name || "").toLowerCase().includes(search) ||
                (item.specialization || "").toLowerCase().includes(search) ||
                (item.email || "").toLowerCase().includes(search) ||
                (item.phone || "").toLowerCase().includes(search);

            const matchesSpecialization =
                selectedSpecialization === "All" ||
                item.specialization === selectedSpecialization;

            return matchesSearch && matchesSpecialization;
        });
    }, [veterinarians, searchTerm, selectedSpecialization]);

    // Refresh list
    const refreshVeterinarians = async () => {
        const response = await axios.get(API_URL);
        setVeterinarians(response.data);
    };

    // Handle registration form changes
    const handleChange = (event) => {
        const { name, value } = event.target;

        setVeterinarian((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Register veterinarian
    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);

        try {
            await axios.post(API_URL, veterinarian);

            alert("Veterinarian registered successfully!");

            setVeterinarian({
                name: "",
                specialization: "",
                email: "",
                phone: "",
                experience: ""
            });

            await refreshVeterinarians();
            setError("");
        } catch (error) {
            console.error("Error registering veterinarian:", error);
            alert("Unable to register veterinarian.");
        } finally {
            setSubmitting(false);
        }
    };

    // Start editing
    const handleEdit = (item) => {
        setEditingId(item.id);

        setEditData({
            name: item.name,
            specialization: item.specialization,
            email: item.email,
            phone: item.phone,
            experience: item.experience
        });
    };

    // Handle edit form changes
    const handleEditChange = (event) => {
        const { name, value } = event.target;

        setEditData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Update veterinarian
    const handleUpdate = async (event) => {
        event.preventDefault();

        try {
            await axios.put(`${API_URL}/${editingId}`, editData);

            alert("Veterinarian updated successfully!");

            setEditingId(null);
            await refreshVeterinarians();
        } catch (error) {
            console.error("Error updating veterinarian:", error);
            alert("Unable to update veterinarian.");
        }
    };

    // Delete veterinarian
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this veterinarian?"
        );

        if (!confirmDelete) return;

        try {
            await axios.delete(`${API_URL}/${id}`);

            setVeterinarians((previous) =>
                previous.filter((item) => item.id !== id)
            );

            alert("Veterinarian deleted successfully!");
        } catch (error) {
            console.error("Error deleting veterinarian:", error);
            alert("Unable to delete veterinarian.");
        }
    };

    // Clear search and filter
    const clearFilters = () => {
        setSearchTerm("");
        setSelectedSpecialization("All");
    };

    return (
        <div className="section">

            <h2>Veterinarian Management</h2>

            <p className="form-description">
                Register and manage veterinarian details.
            </p>

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="pet-form">

                <div className="form-group">
                    <label>Veterinarian Name</label>
                    <input
                        type="text"
                        name="name"
                        placeholder="Enter veterinarian name"
                        value={veterinarian.name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Specialization</label>
                    <input
                        type="text"
                        name="specialization"
                        placeholder="Enter specialization"
                        value={veterinarian.specialization}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Email</label>
                    <input
                        type="email"
                        name="email"
                        placeholder="Enter email"
                        value={veterinarian.email}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Phone</label>
                    <input
                        type="tel"
                        name="phone"
                        placeholder="Enter phone number"
                        value={veterinarian.phone}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Experience</label>
                    <input
                        type="text"
                        name="experience"
                        placeholder="Example: 5 years"
                        value={veterinarian.experience}
                        onChange={handleChange}
                        required
                    />
                </div>

                <button type="submit" disabled={submitting}>
                    {submitting
                        ? "Registering..."
                        : "Register Veterinarian"}
                </button>

            </form>

            {/* Search and Filter */}
            <div className="vet-list-heading">
                <div>
                    <h3>Registered Veterinarians</h3>
                    <p>Search and filter veterinarian details.</p>
                </div>

                <span className="vet-count">
                    {filteredVeterinarians.length} of{" "}
                    {veterinarians.length} veterinarians
                </span>
            </div>

            <div className="vet-search-section">

                <input
                    type="text"
                    className="vet-search-input"
                    placeholder="Search by name, specialization, email or phone..."
                    value={searchTerm}
                    onChange={(event) =>
                        setSearchTerm(event.target.value)
                    }
                />

                <select
                    className="vet-filter-select"
                    value={selectedSpecialization}
                    onChange={(event) =>
                        setSelectedSpecialization(event.target.value)
                    }
                >
                    {specializationList.map((specialization) => (
                        <option
                            key={specialization}
                            value={specialization}
                        >
                            {specialization === "All"
                                ? "All Specializations"
                                : specialization}
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    className="vet-clear-button"
                    onClick={clearFilters}
                >
                    Clear
                </button>

            </div>

            {/* Veterinarian Table */}
            {loading ? (
                <p>Loading veterinarians...</p>
            ) : error ? (
                <p className="vet-error">{error}</p>
            ) : veterinarians.length === 0 ? (
                <p className="vet-empty-message">
                    No veterinarians registered yet.
                </p>
            ) : filteredVeterinarians.length === 0 ? (
                <p className="vet-empty-message">
                    No matching veterinarians found.
                </p>
            ) : (

                <div className="vet-table-wrapper">
                    <table className="vet-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Specialization</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Experience</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredVeterinarians.map((item) => (
                                <tr key={item.id}>

                                    <td>{item.id}</td>

                                    {editingId === item.id ? (
                                        <>
                                            <td>
                                                <input
                                                    name="name"
                                                    value={editData.name}
                                                    onChange={handleEditChange}
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    name="specialization"
                                                    value={editData.specialization}
                                                    onChange={handleEditChange}
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    name="email"
                                                    type="email"
                                                    value={editData.email}
                                                    onChange={handleEditChange}
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    name="phone"
                                                    value={editData.phone}
                                                    onChange={handleEditChange}
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    name="experience"
                                                    value={editData.experience}
                                                    onChange={handleEditChange}
                                                />
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    onClick={handleUpdate}
                                                >
                                                    Save
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setEditingId(null)
                                                    }
                                                >
                                                    Cancel
                                                </button>
                                            </td>
                                        </>
                                    ) : (
                                        <>
                                            <td>{item.name}</td>
                                            <td>{item.specialization}</td>
                                            <td>{item.email}</td>
                                            <td>{item.phone}</td>
                                            <td>{item.experience}</td>

                                            <td>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleEdit(item)
                                                    }
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(item.id)
                                                    }
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </>
                                    )}

                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

        </div>
    );
}

export default VeterinarianList;
