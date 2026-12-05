
import { useState } from "react";
import { addPet } from "../services/petService";

function AddPet() {
    const [pet, setPet] = useState({
        name: "",
        species: "",
        breed: "",
        age: "",
        gender: ""
    });

    const [loading, setLoading] = useState(false);

    // Handle input changes
    const handleChange = (event) => {
        const { name, value } = event.target;

        setPet({
            ...pet,
            [name]: value
        });
    };

    // Submit pet details
    const handleSubmit = async (event) => {
        event.preventDefault();

        setLoading(true);

        try {
            const petData = {
                ...pet,
                age: Number(pet.age)
            };

            await addPet(petData);

            alert("Pet added successfully!");

            setPet({
                name: "",
                species: "",
                breed: "",
                age: "",
                gender: ""
            });

            window.location.reload();

        } catch (error) {
            console.error("Error adding pet:", error);
            alert("Unable to add pet. Please try again.");

        } finally {
            setLoading(false);
        }
    };

    return (
        <div id="add-pet" className="add-pet-container">

            <h2>Register a New Pet</h2>

            <p className="form-description">
                Enter your pet details to register a new pet.
            </p>

            <form onSubmit={handleSubmit} className="pet-form">

                <div className="form-group">
                    <label htmlFor="name">Pet Name</label>
                    <input
                        id="name"
                        type="text"
                        name="name"
                        placeholder="Enter pet name"
                        value={pet.name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="species">Species</label>
                    <input
                        id="species"
                        type="text"
                        name="species"
                        placeholder="Enter species"
                        value={pet.species}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="breed">Breed</label>
                    <input
                        id="breed"
                        type="text"
                        name="breed"
                        placeholder="Enter breed"
                        value={pet.breed}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="age">Age</label>
                    <input
                        id="age"
                        type="number"
                        name="age"
                        placeholder="Enter age"
                        min="0"
                        value={pet.age}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="gender">Gender</label>
                    <select
                        id="gender"
                        name="gender"
                        value={pet.gender}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                    </select>
                </div>

                <button
                    type="submit"
                    className="submit-button"
                    disabled={loading}
                >
                    {loading ? "Adding Pet..." : "Add Pet"}
                </button>

            </form>
        </div>
    );
}

export default AddPet;
