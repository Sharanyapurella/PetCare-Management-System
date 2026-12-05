
import { useEffect, useState } from "react";
import axios from "axios";

const RECORDS_API = "http://localhost:8080/api/medical-records";
const PETS_API = "http://localhost:8080/api/pets";
const VETS_API = "http://localhost:8080/api/veterinarians";

const emptyRecord = {
    petId: "",
    veterinarianId: "",
    diagnosis: "",
    treatment: "",
    prescription: "",
    visitDate: ""
};

function MedicalRecords() {
    const [records, setRecords] = useState([]);
    const [pets, setPets] = useState([]);
    const [veterinarians, setVeterinarians] = useState([]);

    const [record, setRecord] = useState(emptyRecord);
    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Search and filter states
    const [searchTerm, setSearchTerm] = useState("");
    const [diagnosisFilter, setDiagnosisFilter] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    useEffect(() => {
        let ignore = false;

        async function loadData() {
            try {
                const [recordsResponse, petsResponse, vetsResponse] =
                    await Promise.all([
                        axios.get(RECORDS_API),
                        axios.get(PETS_API),
                        axios.get(VETS_API)
                    ]);

                if (!ignore) {
                    setRecords(recordsResponse.data);
                    setPets(petsResponse.data);
                    setVeterinarians(vetsResponse.data);
                    setError("");
                }
            } catch (err) {
                console.error("Loading error:", err);

                if (!ignore) {
                    setError(
                        "Unable to load data. Check whether the backend is running."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadData();

        return () => {
            ignore = true;
        };
    }, []);

    // Get unique diagnosis values
    const diagnosisOptions = [
        ...new Set(
            records
                .map((item) => item.diagnosis)
                .filter(Boolean)
        )
    ];

    // Apply search and filters
    const filteredRecords = records.filter((item) => {
        const search = searchTerm.toLowerCase().trim();

        const matchesSearch =
            String(item.id).includes(search) ||
            String(item.petId).includes(search) ||
            String(item.veterinarianId).includes(search) ||
            (item.diagnosis || "").toLowerCase().includes(search) ||
            (item.treatment || "").toLowerCase().includes(search) ||
            (item.prescription || "").toLowerCase().includes(search);

        const matchesDiagnosis =
            !diagnosisFilter ||
            item.diagnosis === diagnosisFilter;

        const matchesStartDate =
            !startDate || item.visitDate >= startDate;

        const matchesEndDate =
            !endDate || item.visitDate <= endDate;

        return (
            matchesSearch &&
            matchesDiagnosis &&
            matchesStartDate &&
            matchesEndDate
        );
    });

    const clearFilters = () => {
        setSearchTerm("");
        setDiagnosisFilter("");
        setStartDate("");
        setEndDate("");
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        setRecord((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const resetForm = () => {
        setRecord({ ...emptyRecord });
        setEditingId(null);
        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (
            !record.petId ||
            !record.veterinarianId ||
            !record.diagnosis.trim() ||
            !record.treatment.trim() ||
            !record.prescription.trim() ||
            !record.visitDate
        ) {
            setError("Please fill in all fields.");
            return;
        }

        setSubmitting(true);
        setError("");

        try {
            const recordData = {
                ...record,
                petId: Number(record.petId),
                veterinarianId: Number(record.veterinarianId)
            };

            if (editingId !== null) {
                const response = await axios.put(
                    `${RECORDS_API}/${editingId}`,
                    recordData
                );

                setRecords((previous) =>
                    previous.map((item) =>
                        item.id === editingId ? response.data : item
                    )
                );

                alert("Medical record updated successfully!");
            } else {
                const response = await axios.post(
                    RECORDS_API,
                    recordData
                );

                setRecords((previous) => [
                    ...previous,
                    response.data
                ]);

                alert("Medical record added successfully!");
            }

            resetForm();
        } catch (err) {
            console.error("Save error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to save medical record. Please check the backend."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (item) => {
        setEditingId(item.id);

        setRecord({
            petId: String(item.petId),
            veterinarianId: String(item.veterinarianId),
            diagnosis: item.diagnosis || "",
            treatment: item.treatment || "",
            prescription: item.prescription || "",
            visitDate: item.visitDate || ""
        });

        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this medical record?"
        );

        if (!confirmed) return;

        try {
            await axios.delete(`${RECORDS_API}/${id}`);

            setRecords((previous) =>
                previous.filter((item) => item.id !== id)
            );

            if (editingId === id) {
                resetForm();
            }

            alert("Medical record deleted successfully!");
        } catch (err) {
            console.error("Delete error:", err);
            setError("Unable to delete medical record.");
        }
    };

    if (loading) {
        return (
            <div className="medical-record-container">
                <h2>Medical Records</h2>
                <p>Loading medical records...</p>
            </div>
        );
    }

    return (
        <div className="medical-record-container">

            <div className="medical-page-heading">
                <div>
                    <h2>Medical Records</h2>
                    <p className="form-description">
                        Manage pet health history, diagnosis and treatments.
                    </p>
                </div>

                <div className="medical-count">
                    Total Records: {records.length}
                </div>
            </div>

            {error && (
                <div className="medical-error">
                    {error}
                </div>
            )}

            <div className="medical-form-card">
                <h3>
                    {editingId !== null
                        ? "Update Medical Record"
                        : "Add New Medical Record"}
                </h3>

                <form onSubmit={handleSubmit} className="pet-form">

                    <div className="medical-form-grid">

                        <div className="form-group">
                            <label htmlFor="petId">Select Pet</label>

                            <select
                                id="petId"
                                name="petId"
                                value={record.petId}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Choose a pet</option>

                                {pets.map((pet) => (
                                    <option key={pet.id} value={pet.id}>
                                        {pet.name} - {pet.species} (ID: {pet.id})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="veterinarianId">
                                Select Veterinarian
                            </label>

                            <select
                                id="veterinarianId"
                                name="veterinarianId"
                                value={record.veterinarianId}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Choose a veterinarian</option>

                                {veterinarians.map((vet) => (
                                    <option key={vet.id} value={vet.id}>
                                        {vet.name} - {vet.specialization}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="diagnosis">Diagnosis</label>

                            <input
                                id="diagnosis"
                                name="diagnosis"
                                value={record.diagnosis}
                                onChange={handleChange}
                                placeholder="Enter diagnosis"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="treatment">Treatment</label>

                            <input
                                id="treatment"
                                name="treatment"
                                value={record.treatment}
                                onChange={handleChange}
                                placeholder="Enter treatment"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="prescription">Prescription</label>

                            <input
                                id="prescription"
                                name="prescription"
                                value={record.prescription}
                                onChange={handleChange}
                                placeholder="Enter prescription"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="visitDate">Visit Date</label>

                            <input
                                id="visitDate"
                                type="date"
                                name="visitDate"
                                value={record.visitDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                    </div>

                    <div className="medical-form-actions">
                        <button
                            type="submit"
                            className="submit-button"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Saving..."
                                : editingId !== null
                                    ? "Update Record"
                                    : "Add Medical Record"}
                        </button>

                        {editingId !== null && (
                            <button
                                type="button"
                                className="medical-cancel-button"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Search and Filters */}
            <div className="medical-filter-card">
                <div className="medical-filter-heading">
                    <div>
                        <h3>Search Medical Records</h3>
                        <p>Find records using keywords, diagnosis or visit date.</p>
                    </div>

                    <span className="medical-count">
                        Showing: {filteredRecords.length}
                    </span>
                </div>

                <div className="medical-filter-grid">

                    <input
                        type="text"
                        className="medical-search-input"
                        placeholder="Search ID, Pet ID, Vet ID, diagnosis..."
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                    />

                    <select
                        className="medical-filter-select"
                        value={diagnosisFilter}
                        onChange={(event) => setDiagnosisFilter(event.target.value)}
                    >
                        <option value="">All Diagnoses</option>

                        {diagnosisOptions.map((diagnosis) => (
                            <option key={diagnosis} value={diagnosis}>
                                {diagnosis}
                            </option>
                        ))}
                    </select>

                    <input
                        type="date"
                        className="medical-date-input"
                        aria-label="Start date"
                        value={startDate}
                        onChange={(event) => setStartDate(event.target.value)}
                    />

                    <input
                        type="date"
                        className="medical-date-input"
                        aria-label="End date"
                        value={endDate}
                        min={startDate || undefined}
                        onChange={(event) => setEndDate(event.target.value)}
                    />

                    <button
                        type="button"
                        className="medical-clear-button"
                        onClick={clearFilters}
                    >
                        Clear Filters
                    </button>

                </div>
            </div>

            {/* Medical Records Table */}
            <div className="medical-table-card">
                <h3>Medical History</h3>

                {records.length === 0 ? (
                    <p>No medical records available.</p>
                ) : filteredRecords.length === 0 ? (
                    <p className="medical-empty-message">
                        No records match your search or filters.
                    </p>
                ) : (
                    <div className="medical-table-wrapper">
                        <table className="medical-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Pet ID</th>
                                    <th>Veterinarian ID</th>
                                    <th>Diagnosis</th>
                                    <th>Treatment</th>
                                    <th>Prescription</th>
                                    <th>Visit Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredRecords.map((item) => (
                                    <tr key={item.id}>
                                        <td>{item.id}</td>
                                        <td>{item.petId}</td>
                                        <td>{item.veterinarianId}</td>
                                        <td>{item.diagnosis}</td>
                                        <td>{item.treatment}</td>
                                        <td>{item.prescription}</td>
                                        <td>{item.visitDate}</td>

                                        <td>
                                            <div className="medical-action-buttons">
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
                                            </div>
                                        </td>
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

export default MedicalRecords;
