
import { useEffect, useMemo, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:8080/api/appointments";

const emptyAppointment = {
    petId: "",
    ownerId: "",
    veterinarianId: "",
    appointmentDateTime: "",
    reason: "",
    status: "Scheduled"
};

function AppointmentList() {
    const [appointments, setAppointments] = useState([]);
    const [appointment, setAppointment] = useState(emptyAppointment);

    const [editingId, setEditingId] = useState(null);
    const [editData, setEditData] = useState(emptyAppointment);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Search and filter states
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("All");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    // Fetch appointments when the page loads
    useEffect(() => {
        let ignore = false;

        async function fetchAppointments() {
            try {
                const response = await axios.get(API_URL);

                if (!ignore) {
                    setAppointments(response.data);
                    setError("");
                }
            } catch (error) {
                console.error("Error loading appointments:", error);

                if (!ignore) {
                    setError(
                        "Unable to load appointments. Check the backend."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        fetchAppointments();

        return () => {
            ignore = true;
        };
    }, []);

    // Refresh appointment list
    const refreshAppointments = async () => {
        const response = await axios.get(API_URL);
        setAppointments(response.data);
    };

    // Search and filter appointments
    const filteredAppointments = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return appointments.filter((item) => {
            const matchesSearch =
                String(item.id || "").toLowerCase().includes(search) ||
                String(item.petId || "").toLowerCase().includes(search) ||
                String(item.ownerId || "").toLowerCase().includes(search) ||
                String(item.veterinarianId || "").toLowerCase().includes(search) ||
                (item.reason || "").toLowerCase().includes(search);

            const matchesStatus =
                selectedStatus === "All" ||
                item.status === selectedStatus;

            const appointmentDate =
                item.appointmentDateTime
                    ? item.appointmentDateTime.slice(0, 10)
                    : "";

            const matchesStartDate =
                !startDate ||
                (appointmentDate && appointmentDate >= startDate);

            const matchesEndDate =
                !endDate ||
                (appointmentDate && appointmentDate <= endDate);

            return (
                matchesSearch &&
                matchesStatus &&
                matchesStartDate &&
                matchesEndDate
            );
        });
    }, [
        appointments,
        searchTerm,
        selectedStatus,
        startDate,
        endDate
    ]);

    // Clear all filters
    const clearFilters = () => {
        setSearchTerm("");
        setSelectedStatus("All");
        setStartDate("");
        setEndDate("");
    };

    // Handle booking form changes
    const handleChange = (event) => {
        const { name, value } = event.target;

        setAppointment((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Book a new appointment
    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);

        try {
            const appointmentData = {
                ...appointment,
                petId: Number(appointment.petId),
                ownerId: Number(appointment.ownerId),
                veterinarianId: Number(appointment.veterinarianId)
            };

            await axios.post(API_URL, appointmentData);

            alert("Appointment booked successfully!");

            setAppointment({ ...emptyAppointment });
            await refreshAppointments();

        } catch (error) {
            console.error("Error booking appointment:", error);
            alert("Unable to book appointment. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    // Start editing an appointment
    const handleEdit = (item) => {
        setEditingId(item.id);

        setEditData({
            petId: String(item.petId),
            ownerId: String(item.ownerId),
            veterinarianId: String(item.veterinarianId),
            appointmentDateTime: item.appointmentDateTime || "",
            reason: item.reason || "",
            status: item.status || "Scheduled"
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

    // Update appointment
    const handleUpdate = async (event) => {
        event.preventDefault();

        try {
            const updatedData = {
                ...editData,
                petId: Number(editData.petId),
                ownerId: Number(editData.ownerId),
                veterinarianId: Number(editData.veterinarianId)
            };

            await axios.put(
                `${API_URL}/${editingId}`,
                updatedData
            );

            alert("Appointment updated successfully!");

            setEditingId(null);
            await refreshAppointments();

        } catch (error) {
            console.error("Error updating appointment:", error);
            alert("Unable to update appointment.");
        }
    };

    // Delete appointment
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this appointment?"
        );

        if (!confirmDelete) return;

        try {
            await axios.delete(`${API_URL}/${id}`);

            setAppointments((previous) =>
                previous.filter((item) => item.id !== id)
            );

            alert("Appointment deleted successfully!");

        } catch (error) {
            console.error("Error deleting appointment:", error);
            alert("Unable to delete appointment.");
        }
    };

    // Cancel editing
    const handleCancel = () => {
        setEditingId(null);
    };

    return (
        <div className="section">

            <h2>Appointment Management</h2>

            <p className="form-description">
                Book and manage appointments for your pets.
            </p>

            {/* Appointment Booking Form */}
            <form onSubmit={handleSubmit} className="pet-form">

                <div className="form-group">
                    <label>Pet ID</label>
                    <input
                        type="number"
                        name="petId"
                        min="1"
                        placeholder="Enter pet ID"
                        value={appointment.petId}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Owner ID</label>
                    <input
                        type="number"
                        name="ownerId"
                        min="1"
                        placeholder="Enter owner ID"
                        value={appointment.ownerId}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Veterinarian ID</label>
                    <input
                        type="number"
                        name="veterinarianId"
                        min="1"
                        placeholder="Enter veterinarian ID"
                        value={appointment.veterinarianId}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Appointment Date and Time</label>
                    <input
                        type="datetime-local"
                        name="appointmentDateTime"
                        value={appointment.appointmentDateTime}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Reason</label>
                    <input
                        type="text"
                        name="reason"
                        placeholder="Enter appointment reason"
                        value={appointment.reason}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Status</label>
                    <select
                        name="status"
                        value={appointment.status}
                        onChange={handleChange}
                        required
                    >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                </div>

                <button
                    type="submit"
                    className="submit-button"
                    disabled={submitting}
                >
                    {submitting ? "Booking..." : "Book Appointment"}
                </button>

            </form>

            {/* Search and Filter Section */}
            <div className="appointment-list-heading">
                <div>
                    <h3>Registered Appointments</h3>
                    <p>Search and filter your clinic appointments.</p>
                </div>

                <span className="appointment-count">
                    {filteredAppointments.length} of {appointments.length} appointments
                </span>
            </div>

            <div className="appointment-filter-section">

                <input
                    type="text"
                    className="appointment-search-input"
                    placeholder="Search by ID, pet ID, owner ID, vet ID or reason..."
                    value={searchTerm}
                    onChange={(event) =>
                        setSearchTerm(event.target.value)
                    }
                />

                <select
                    className="appointment-filter-select"
                    value={selectedStatus}
                    onChange={(event) =>
                        setSelectedStatus(event.target.value)
                    }
                >
                    <option value="All">All Statuses</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                </select>

                <input
                    type="date"
                    className="appointment-date-input"
                    aria-label="Filter from date"
                    value={startDate}
                    onChange={(event) =>
                        setStartDate(event.target.value)
                    }
                />

                <input
                    type="date"
                    className="appointment-date-input"
                    aria-label="Filter to date"
                    value={endDate}
                    min={startDate || undefined}
                    onChange={(event) =>
                        setEndDate(event.target.value)
                    }
                />

                <button
                    type="button"
                    className="appointment-clear-button"
                    onClick={clearFilters}
                >
                    Clear Filters
                </button>

            </div>

            {/* Appointment Table */}
            {loading ? (
                <p>Loading appointments...</p>
            ) : error ? (
                <p className="appointment-error">{error}</p>
            ) : appointments.length === 0 ? (
                <p className="appointment-empty-message">
                    No appointments found.
                </p>
            ) : filteredAppointments.length === 0 ? (
                <p className="appointment-empty-message">
                    No matching appointments found. Try changing your filters.
                </p>
            ) : (

                <div className="appointment-table-wrapper">
                    <table className="appointment-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Pet ID</th>
                                <th>Owner ID</th>
                                <th>Veterinarian ID</th>
                                <th>Date and Time</th>
                                <th>Reason</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredAppointments.map((item) => (

                                <tr key={item.id}>
                                    <td>{item.id}</td>

                                    {editingId === item.id ? (
                                        <>
                                            <td>
                                                <input
                                                    type="number"
                                                    name="petId"
                                                    value={editData.petId}
                                                    onChange={handleEditChange}
                                                    required
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    type="number"
                                                    name="ownerId"
                                                    value={editData.ownerId}
                                                    onChange={handleEditChange}
                                                    required
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    type="number"
                                                    name="veterinarianId"
                                                    value={editData.veterinarianId}
                                                    onChange={handleEditChange}
                                                    required
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    type="datetime-local"
                                                    name="appointmentDateTime"
                                                    value={editData.appointmentDateTime}
                                                    onChange={handleEditChange}
                                                    required
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    name="reason"
                                                    value={editData.reason}
                                                    onChange={handleEditChange}
                                                    required
                                                />
                                            </td>

                                            <td>
                                                <select
                                                    name="status"
                                                    value={editData.status}
                                                    onChange={handleEditChange}
                                                >
                                                    <option value="Scheduled">Scheduled</option>
                                                    <option value="Completed">Completed</option>
                                                    <option value="Cancelled">Cancelled</option>
                                                </select>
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
                                                    onClick={handleCancel}
                                                >
                                                    Cancel
                                                </button>
                                            </td>
                                        </>
                                    ) : (
                                        <>
                                            <td>{item.petId}</td>
                                            <td>{item.ownerId}</td>
                                            <td>{item.veterinarianId}</td>
                                            <td>
                                                {item.appointmentDateTime
                                                    ? item.appointmentDateTime.replace("T", " ")
                                                    : ""}
                                            </td>
                                            <td>{item.reason}</td>
                                            <td>
                                                <span className={`appointment-status ${(item.status || "").toLowerCase()}`}>
                                                    {item.status}
                                                </span>
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    onClick={() => handleEdit(item)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(item.id)}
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

export default AppointmentList;
