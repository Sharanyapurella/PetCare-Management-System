
import { useState } from "react";
import {
    getPetImageFromAPI,
    uploadPetImage
} from "../services/imageService";

function PetImagePicker({ species, imageUrl, onImageChange }) {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const handleUpload = async (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setMessage("Please select an image file.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setMessage("Image must be 5 MB or smaller.");
            return;
        }

        try {
            setLoading(true);
            setMessage("");

            const savedUrl = await uploadPetImage(file);
            onImageChange(savedUrl);
            setMessage("Photo uploaded successfully.");
        } catch (error) {
            setMessage(
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Image upload failed. Check that the backend is running."
            );
        } finally {
            setLoading(false);
            event.target.value = "";
        }
    };

    const handleApiImage = async () => {
        if (!species?.trim()) {
            setMessage("Enter the pet species first.");
            return;
        }

        try {
            setLoading(true);
            setMessage("");

            const url = await getPetImageFromAPI(species);
            onImageChange(url);
            setMessage("Image found. Save the pet to keep this image URL.");
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                error.message ||
                "Could not load an image."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="image-picker">
            <div className="image-preview">
                {imageUrl ? (
                    <img src={imageUrl} alt="Pet preview" />
                ) : (
                    <div className="image-placeholder">
                        <span>🐾</span>
                        <p>Pet photo preview</p>
                    </div>
                )}
            </div>

            <div className="image-picker-actions">
                <label className="upload-button">
                    Upload photo
                    <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleUpload}
                        hidden
                    />
                </label>

                <button
                    type="button"
                    className="api-image-button"
                    onClick={handleApiImage}
                    disabled={loading}
                >
                    {loading ? "Please wait..." : "Find image using API"}
                </button>
            </div>

            {message && <p className="image-message">{message}</p>}
            <small>JPG, PNG or WEBP · Maximum 5 MB</small>
        </div>
    );
}

export default PetImagePicker;
