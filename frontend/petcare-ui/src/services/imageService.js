
import axios from "axios";

const BACKEND_URL = "http://localhost:8080";

export const uploadPetImage = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await axios.post(
        `${BACKEND_URL}/api/pet-images`,
        formData
    );

    return `${BACKEND_URL}${response.data.imageUrl}`;
};

export const getPetImageFromAPI = async (species) => {
    const type = species.trim().toLowerCase();

    // Dog images
    if (type === "dog" || type === "puppy") {
        const response = await axios.get(
            "https://dog.ceo/api/breeds/image/random"
        );
        return response.data.message;
    }

    // Cat images
    if (type === "cat" || type === "kitten") {
        const headers = {};

        if (import.meta.env.VITE_CAT_API_KEY) {
            headers["x-api-key"] = import.meta.env.VITE_CAT_API_KEY;
        }

        const response = await axios.get(
            "https://api.thecatapi.com/v1/images/search",
            { headers, params: { limit: 1 } }
        );

        if (response.data?.[0]?.url) {
            return response.data[0].url;
        }

        throw new Error("No cat image was returned.");
    }

    // Other animals: use Unsplash search
    const accessKey = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;

    if (!accessKey) {
        throw new Error(
            "Add your Unsplash access key to the frontend .env file."
        );
    }

    const response = await axios.get(
        "https://api.unsplash.com/search/photos",
        {
            params: {
                query: `${type} pet animal`,
                per_page: 10,
                orientation: "landscape"
            },
            headers: {
                Authorization: `Client-ID ${accessKey}`
            }
        }
    );

    const photos = response.data.results || [];

    if (photos.length === 0) {
        throw new Error("No matching pet images were found.");
    }

    const selected = photos[Math.floor(Math.random() * photos.length)];
    return selected.urls.regular;
};
