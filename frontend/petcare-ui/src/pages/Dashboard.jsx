
import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:8080/api";

function Dashboard({ onNavigate }) {
    const [stats, setStats] = useState({
        pets: 0,
        owners: 0,
        veterinarians: 0,
        appointments: 0
    });

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;

        async function loadDashboard() {
            try {
                const [
                    petsResponse,
                    ownersResponse,
                    vetsResponse,
                    appointmentsResponse
                ] = await Promise.all([
                    axios.get(`${API}/pets`),
                    axios.get(`${API}/owners`),
                    axios.get(`${API}/veterinarians`),
                    axios.get(`${API}/appointments`)
                ]);

                if (!ignore) {
                    setStats({
                        pets: petsResponse.data.length,
                        owners: ownersResponse.data.length,
                        veterinarians: vetsResponse.data.length,
                        appointments: appointmentsResponse.data.length
                    });

                    const sortedAppointments = [
                        ...appointmentsResponse.data
                    ].sort((a, b) =>
                        new Date(b.appointmentDateTime) -
                        new Date(a.appointmentDateTime)
                    );

                    setAppointments(sortedAppointments.slice(0, 5));
                    setError("");
                }
            } catch (err) {
                console.error("Dashboard loading error:", err);

                if (!ignore) {
                    setError(
                        "Unable to load dashboard data. Please check the backend."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadDashboard();

        return () => {
            ignore = true;
        };
    }, []);

    const cards = [
        {
            title: "Total Pets",
            value: stats.pets,
            icon: "🐾",
            description: "Registered pets",
            color: "blue",
            page: "Pets"
        },
        {
            title: "Total Owners",
            value: stats.owners,
            icon: "👥",
            description: "Registered owners",
            color: "purple",
            page: "Owners"
        },
        {
            title: "Veterinarians",
            value: stats.veterinarians,
            icon: "🩺",
            description: "Available doctors",
            color: "green",
            page: "Veterinarians"
        },
        {
            title: "Appointments",
            value: stats.appointments,
            icon: "📅",
            description: "Total appointments",
            color: "orange",
            page: "Appointments"
        }
    ];

    const formatDate = (dateValue) => {
        if (!dateValue) return "Not specified";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return dateValue;
        }

        return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <div className="dashboard-page">
            <section className="dashboard-welcome">
                <div>
                    <p className="dashboard-eyebrow">
                        PETCARE MANAGEMENT SYSTEM
                    </p>

                    <h1>Welcome to PetCare</h1>

                    <p>
                        Manage your clinic, patients and appointments
                        from one place.
                    </p>
                </div>

                <div className="dashboard-date">
                    {new Date().toLocaleDateString("en-IN", {
                        weekday: "long",
                        day: "2-digit",
                        month: "long",
                        year: "numeric"
                    })}
                </div>
            </section>

            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}

            <section className="dashboard-section">
                <div className="dashboard-section-heading">
                    <div>
                        <h2>Clinic Overview</h2>
                        <p>Your current clinic statistics</p>
                    </div>
                </div>

                <div className="dashboard-stat-grid">
                    {cards.map((card) => (
                        <div
                            className="dashboard-stat-card"
                            key={card.title}
                            onClick={() => onNavigate?.(card.page)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(event) => {
                                if (
                                    event.key === "Enter" ||
                                    event.key === " "
                                ) {
                                    event.preventDefault();
                                    onNavigate?.(card.page);
                                }
                            }}
                        >
                            <div className="dashboard-stat-top">
                                <span
                                    className={`dashboard-stat-icon ${card.color}`}
                                >
                                    {card.icon}
                                </span>

                                <span className="dashboard-stat-label">
                                    {card.title}
                                </span>
                            </div>

                            <h3>{loading ? "..." : card.value}</h3>
                            <p>{card.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="dashboard-section">
                <div className="dashboard-section-heading">
                    <div>
                        <h2>Recent Appointments</h2>
                        <p>Latest appointment records</p>
                    </div>
                </div>

                <div className="dashboard-table-card">
                    {loading ? (
                        <p className="dashboard-message">
                            Loading appointments...
                        </p>
                    ) : appointments.length === 0 ? (
                        <p className="dashboard-message">
                            No appointments available yet.
                        </p>
                    ) : (
                        <div className="dashboard-table-wrapper">
                            <table className="dashboard-table">
                                <thead>
                                    <tr>
                                        <th>Appointment ID</th>
                                        <th>Pet ID</th>
                                        <th>Owner ID</th>
                                        <th>Veterinarian ID</th>
                                        <th>Date &amp; Time</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {appointments.map((item) => (
                                        <tr key={item.id}>
                                            <td>#{item.id}</td>
                                            <td>{item.petId}</td>
                                            <td>{item.ownerId}</td>
                                            <td>{item.veterinarianId}</td>
                                            <td>
                                                {formatDate(item.appointmentDateTime)}
                                            </td>
                                            <td>
                                                <span
                                                    className={`appointment-status ${String(
                                                        item.status || "Scheduled"
                                                    ).toLowerCase()}`}
                                                >
                                                    {item.status || "Scheduled"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

export default Dashboard;
