
import { useEffect, useMemo, useState } from "react";
import {
    getAllPets,
    deletePet,
    updatePet
} from "../services/petService";

function PetList() {
    const [pets, setPets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedSpecies, setSelectedSpecies] = useState("All");

    const [editingPetId, setEditingPetId] = useState(null);

    const [editPet, setEditPet] = useState({
        name: "",
        species: "",
        breed: "",
        age: "",
        gender: ""
    });

    // Fetch pets from backend
    useEffect(() => {
        let ignore = false;

        async function loadPets() {
            try {
                const response = await getAllPets();

                if (!ignore) {
                    setPets(response.data);
                    setError("");
                }
            } catch (error) {
                console.error("Error fetching pets:", error);

                if (!ignore) {
                    setError(
                        "Unable to load pets. Please check the backend."
                    );
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadPets();

        return () => {
            ignore = true;
        };
    }, []);

    // Get unique species for filter dropdown
    const speciesList = useMemo(() => {
        return [
            "All",
            ...new Set(
                pets
                    .map((pet) => pet.species)
                    .filter(Boolean)
            )
        ];
    }, [pets]);

    // Search and filter pets
    const filteredPets = useMemo(() => {
        return pets.filter((pet) => {
            const search = searchTerm.trim().toLowerCase();

            const matchesSearch =
                (pet.name || "").toLowerCase().includes(search) ||
                (pet.breed || "").toLowerCase().includes(search) ||
                (pet.species || "").toLowerCase().includes(search);

            const matchesSpecies =
                selectedSpecies === "All" ||
                pet.species === selectedSpecies;

            return matchesSearch && matchesSpecies;
        });
    }, [pets, searchTerm, selectedSpecies]);

    // Clear search and filters
    const clearFilters = () => {
        setSearchTerm("");
        setSelectedSpecies("All");
    };

    // Delete pet
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this pet?"
        );

        if (!confirmDelete) return;

        try {
            await deletePet(id);

            setPets((previousPets) =>
                previousPets.filter((pet) => pet.id !== id)
            );

            alert("Pet deleted successfully!");
        } catch (error) {
            console.error("Error deleting pet:", error);
            alert("Unable to delete pet.");
        }
    };

    // Start editing
    const handleEdit = (pet) => {
        setEditingPetId(pet.id);

        setEditPet({
            name: pet.name,
            species: pet.species,
            breed: pet.breed,
            age: String(pet.age),
            gender: pet.gender
        });
    };

    // Handle edit input changes
    const handleEditChange = (event) => {
        const { name, value } = event.target;

        setEditPet((previousPet) => ({
            ...previousPet,
            [name]: value
        }));
    };

    // Update pet
    const handleUpdate = async (event) => {
        event.preventDefault();

        try {
            const updatedData = {
                ...editPet,
                age: Number(editPet.age)
            };

            const response = await updatePet(
                editingPetId,
                updatedData
            );

            setPets((previousPets) =>
                previousPets.map((pet) =>
                    pet.id === editingPetId ? response.data : pet
                )
            );

            setEditingPetId(null);
            alert("Pet updated successfully!");
        } catch (error) {
            console.error("Error updating pet:", error);
            alert("Unable to update pet.");
        }
    };

    // Cancel editing
    const handleCancel = () => {
        setEditingPetId(null);
    };

    if (loading) {
        return <h2>Loading pets...</h2>;
    }

    if (error) {
        return <p className="pet-error">{error}</p>;
    }

    return (
        <div id="pet-list" className="pet-list-container">

            <div className="pet-list-heading">
                <div>
                    <h2>Registered Pets</h2>
                    <p>Manage and search all registered pets.</p>
                </div>

                <span className="pet-count">
                    {filteredPets.length} of {pets.length} pets
                </span>
            </div>

            {/* Search and Filter */}
            <div className="pet-search-section">

                <input
                    type="text"
                    className="pet-search-input"
                    placeholder="Search by pet name, breed or species..."
                    value={searchTerm}
                    onChange={(event) =>
                        setSearchTerm(event.target.value)
                    }
                />

                <select
                    className="pet-filter-select"
                    value={selectedSpecies}
                    onChange={(event) =>
                        setSelectedSpecies(event.target.value)
                    }
                >
                    {speciesList.map((species) => (
                        <option key={species} value={species}>
                            {species === "All"
                                ? "All Species"
                                : species}
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    className="pet-clear-button"
                    onClick={clearFilters}
                >
                    Clear
                </button>
            </div>

            {/* Pet Table */}
            {pets.length === 0 ? (
                <p className="pet-empty-message">
                    No pets found. Add your first pet!
                </p>
            ) : filteredPets.length === 0 ? (
                <p className="pet-empty-message">
                    No matching pets found. Try another search.
                </p>
            ) : (
                <div className="pet-table-wrapper">
                    <table className="pet-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Species</th>
                                <th>Breed</th>
                                <th>Age</th>
                                <th>Gender</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredPets.map((pet) => (
                                <tr key={pet.id}>
                                    <td>{pet.id}</td>

                                    {editingPetId === pet.id ? (
                                        <>
                                            <td>
                                                <input
                                                    name="name"
                                                    value={editPet.name}
                                                    onChange={handleEditChange}
                                                    required
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    name="species"
                                                    value={editPet.species}
                                                    onChange={handleEditChange}
                                                    required
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    name="breed"
                                                    value={editPet.breed}
                                                    onChange={handleEditChange}
                                                    required
                                                />
                                            </td>

                                            <td>
                                                <input
                                                    name="age"
                                                    type="number"
                                                    min="0"
                                                    value={editPet.age}
                                                    onChange={handleEditChange}
                                                    required
                                                />
                                            </td>

                                            <td>
                                                <select
                                                    name="gender"
                                                    value={editPet.gender}
                                                    onChange={handleEditChange}
                                                    required
                                                >
                                                    <option value="Male">Male</option>
                                                    <option value="Female">Female</option>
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
                                            <td>{pet.name}</td>
                                            <td>{pet.species}</td>
                                            <td>{pet.breed}</td>
                                            <td>{pet.age}</td>
                                            <td>{pet.gender}</td>

                                            <td className="pet-action-buttons">
                                                <button
                                                    type="button"
                                                    onClick={() => handleEdit(pet)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className="pet-delete-button"
                                                    onClick={() =>
                                                        handleDelete(pet.id)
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

export default PetList;
