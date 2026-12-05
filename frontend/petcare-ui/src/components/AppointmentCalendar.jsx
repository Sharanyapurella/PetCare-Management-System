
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

const getLocalDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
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
    const [statusFilter, setStatusFilter] = useState("All");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    // Calendar state
    const [calendarDate, setCalendarDate] = useState(
        () => new Date()
    );

    // Load appointments
    useEffect(() => {
        let ignore = false;

        async function fetchAppointments() {
            try {
                const response = await axios.get(API_URL);

                if (!ignore) {
                    setAppointments(response.data);
                    setError("");
                }
            } catch (err) {
                console.error("Error loading appointments:", err);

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

    // Refresh appointments after changes
    const refreshAppointments = async () => {
        const response = await axios.get(API_URL);
        setAppointments(response.data);
        setError("");
    };

    // Booking form changes
    const handleChange = (event) => {
        const { name, value } = event.target;

        setAppointment((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Book appointment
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

            setAppointment(emptyAppointment);
            await refreshAppointments();
        } catch (err) {
            console.error("Error booking appointment:", err);
            alert("Unable to book appointment. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    // Start editing
    const handleEdit = (item) => {
        setEditingId(item.id);

        setEditData({
            petId: String(item.petId),
            ownerId: String(item.ownerId),
            veterinarianId: String(item.veterinarianId),
            appointmentDateTime: item.appointmentDateTime
                ? item.appointmentDateTime.slice(0, 16)
                : "",
            reason: item.reason || "",
            status: item.status || "Scheduled"
        });
    };

    // Edit form changes
    const handleEditChange = (event) => {
        const { name, value } = event.target;

        setEditData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Save appointment update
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
        } catch (err) {
            console.error("Error updating appointment:", err);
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
        } catch (err) {
            console.error("Error deleting appointment:", err);
            alert("Unable to delete appointment.");
        }
    };

    const handleCancel = () => {
        setEditingId(null);
        setEditData(emptyAppointment);
    };

    // Filter appointments
    const filteredAppointments = useMemo(() => {
        return appointments.filter((item) => {
            const search = searchTerm.toLowerCase().trim();

            const matchesSearch =
                !search ||
                String(item.id).includes(search) ||
                String(item.petId).includes(search) ||
                String(item.ownerId).includes(search) ||
                String(item.veterinarianId).includes(search) ||
                String(item.reason || "").toLowerCase().includes(search);

            const matchesStatus =
                statusFilter === "All" ||
                item.status === statusFilter;

            const appointmentDate = item.appointmentDateTime
                ? item.appointmentDateTime.slice(0, 10)
                : "";

            const matchesStartDate =
                !startDate || appointmentDate >= startDate;

            const matchesEndDate =
                !endDate || appointmentDate <= endDate;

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
        statusFilter,
        startDate,
        endDate
    ]);

    const clearFilters = () => {
        setSearchTerm("");
        setStatusFilter("All");
        setStartDate("");
        setEndDate("");
    };

    // Calendar calculations
    const calendarYear = calendarDate.getFullYear();
    const calendarMonth = calendarDate.getMonth();

    const firstDay = new Date(calendarYear, calendarMonth, 1);
    const startingDay = firstDay.getDay();
    const daysInMonth = new Date(
        calendarYear,
        calendarMonth + 1,
        0
    ).getDate();

    const calendarCells = [];

    for (let i = 0; i < startingDay; i++) {
        calendarCells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        calendarCells.push(day);
    }

    while (calendarCells.length % 7 !== 0) {
        calendarCells.push(null);
    }

    const changeMonth = (amount) => {
        setCalendarDate(
            new Date(calendarYear, calendarMonth + amount, 1)
        );
    };

    const goToToday = () => {
        setCalendarDate(new Date());
    };

    const getAppointmentsForDay = (day) => {
        if (!day) return [];

        const dateKey = getLocalDateKey(
            new Date(calendarYear, calendarMonth, day)
        );

        return appointments.filter((item) =>
            item.appointmentDateTime?.startsWith(dateKey)
        );
    };

    const todayKey = getLocalDateKey(new Date());

    return (
        <div className="section">
            <h2>Appointment Management</h2>

            <p className="form-description">
                Book and manage appointments for your pets.
            </p>

            {/* Appointment booking form */}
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

            {/* Appointment calendar */}
            <div className="appointment-calendar-card">
                <div className="appointment-calendar-heading">
                    <div>
                        <h3>Appointment Calendar</h3>
                        <p>View appointments by date</p>
                    </div>

                    <div className="calendar-navigation">
                        <button
                            type="button"
                            onClick={() => changeMonth(-1)}
                        >
                            Previous
                        </button>

                        <button
                            type="button"
                            onClick={goToToday}
                        >
                            Today
                        </button>

                        <button
                            type="button"
                            onClick={() => changeMonth(1)}
                        >
                            Next
                        </button>
                    </div>
                </div>

                <h3 className="calendar-month-title">
                    {calendarDate.toLocaleDateString("en-IN", {
                        month: "long",
                        year: "numeric"
                    })}
                </h3>

                <div className="appointment-calendar-grid">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                        (day) => (
                            <div className="calendar-weekday" key={day}>
                                {day}
                            </div>
                        )
                    )}

                    {calendarCells.map((day, index) => {
                        const dayAppointments =
                            getAppointmentsForDay(day);

                        const dateKey = day
                            ? getLocalDateKey(
                                new Date(calendarYear, calendarMonth, day)
                            )
                            : "";

                        return (
                            <div
                                key={`${calendarYear}-${calendarMonth}-${index}`}
                                className={
                                    day
                                        ? `calendar-day ${
                                            dateKey === todayKey
                                                ? "calendar-today"
                                                : ""
                                        }`
                                        : "calendar-day calendar-empty"
                                }
                            >
                                {day && (
                                    <>
                                        <span className="calendar-day-number">
                                            {day}
                                        </span>

                                        <div className="calendar-appointment-list">
                                            {dayAppointments
                                                .slice(0, 3)
                                                .map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className={`calendar-appointment ${String(
                                                            item.status || "Scheduled"
                                                        ).toLowerCase()}`}
                                                        title={`Pet ${item.petId} - ${item.reason || "Appointment"}`}
                                                    >
                                                        #{item.id} Pet {item.petId}
                                                    </div>
                                                ))}

                                            {dayAppointments.length > 3 && (
                                                <span className="calendar-more">
                                                    +{dayAppointments.length - 3} more
                                                </span>
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="calendar-legend">
                    <span>
                        <i className="legend-dot scheduled-dot"></i>
                        Scheduled
                    </span>
                    <span>
                        <i className="legend-dot completed-dot"></i>
                        Completed
                    </span>
                    <span>
                        <i className="legend-dot cancelled-dot"></i>
                        Cancelled
                    </span>
                </div>
            </div>

            {/* Search and filters */}
            <div className="appointment-filter-card">
                <h3>Search and Filter Appointments</h3>

                <div className="appointment-filter-grid">
                    <input
                        type="text"
                        placeholder="Search ID, pet, owner, vet or reason"
                        value={searchTerm}
                        onChange={(event) =>
                            setSearchTerm(event.target.value)
                        }
                    />

                    <select
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(event.target.value)
                        }
                    >
                        <option value="All">All Statuses</option>
                        <option value="Scheduled">Scheduled</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>

                    <input
                        type="date"
                        aria-label="Start date"
                        value={startDate}
                        onChange={(event) =>
                            setStartDate(event.target.value)
                        }
                    />

                    <input
                        type="date"
                        aria-label="End date"
                        value={endDate}
                        onChange={(event) =>
                            setEndDate(event.target.value)
                        }
                    />

                    <button
                        type="button"
                        onClick={clearFilters}
                    >
                        Clear Filters
                    </button>
                </div>

                <p>
                    Showing {filteredAppointments.length} of{" "}
                    {appointments.length} appointments
                </p>
            </div>

            {/* Registered appointments */}
            <h3 style={{ marginTop: "30px" }}>
                Registered Appointments
            </h3>

            {loading ? (
                <p>Loading appointments...</p>
            ) : error ? (
                <p className="appointment-error">{error}</p>
            ) : filteredAppointments.length === 0 ? (
                <p>No matching appointments found.</p>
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
                                                    min="1"
                                                    value={editData.petId}
                                                    onChange={handleEditChange}
                                                    required
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    type="number"
                                                    name="ownerId"
                                                    min="1"
                                                    value={editData.ownerId}
                                                    onChange={handleEditChange}
                                                    required
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    type="number"
                                                    name="veterinarianId"
                                                    min="1"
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
                                                    type="text"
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
                                                    <option value="Scheduled">
                                                        Scheduled
                                                    </option>
                                                    <option value="Completed">
                                                        Completed
                                                    </option>
                                                    <option value="Cancelled">
                                                        Cancelled
                                                    </option>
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
                                            <td>{item.status}</td>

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
