
package com.petcare.service;

import com.petcare.entity.Pet;
import com.petcare.repository.PetRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PetService {

    private final PetRepository petRepository;

    public PetService(PetRepository petRepository) {
        this.petRepository = petRepository;
    }

    // Get all pets
    public List<Pet> getAllPets() {
        return petRepository.findAll();
    }

    // Get pet by ID
    public Optional<Pet> getPetById(Long id) {
        return petRepository.findById(id);
    }

    // Add a new pet
    public Pet addPet(Pet pet) {
        return petRepository.save(pet);
    }

    // Update pet
    public Pet updatePet(Long id, Pet updatedPet) {
        Pet existingPet = petRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pet not found"));

        existingPet.setName(updatedPet.getName());
        existingPet.setSpecies(updatedPet.getSpecies());
        existingPet.setBreed(updatedPet.getBreed());
        existingPet.setAge(updatedPet.getAge());
        existingPet.setGender(updatedPet.getGender());

        return petRepository.save(existingPet);
    }

    // Delete pet
    public void deletePet(Long id) {
        petRepository.deleteById(id);
    }
}

