
import axios from "axios";

const API_URL = "http://localhost:8080/api/pets";

// Get all pets
export const getAllPets = () => {
    return axios.get(API_URL);
};

// Add a new pet
export const addPet = (pet) => {
    return axios.post(API_URL, pet);
};

// Update pet details
export const updatePet = (id, pet) => {
    return axios.put(`${API_URL}/${id}`, pet);
};

// Delete a pet
export const deletePet = (id) => {
    return axios.delete(`${API_URL}/${id}`);
};
