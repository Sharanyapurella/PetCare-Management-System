
package com.petcare.controller;

import com.petcare.entity.Pet;
import com.petcare.service.PetService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/pets")
@CrossOrigin(origins = "http://localhost:5173")
public class PetController {

    private final PetService petService;

    public PetController(PetService petService) {
        this.petService = petService;
    }

    // Get all pets
    @GetMapping
    public List<Pet> getAllPets() {
        return petService.getAllPets();
    }

    // Get pet by ID
    @GetMapping("/{id}")
    public Pet getPetById(@PathVariable Long id) {
        return petService.getPetById(id)
                .orElseThrow(() -> new RuntimeException("Pet not found"));
    }

    // Add a pet
    @PostMapping
    public Pet addPet(@RequestBody Pet pet) {
        return petService.addPet(pet);
    }

    // Update a pet
    @PutMapping("/{id}")
    public Pet updatePet(@PathVariable Long id,
            @RequestBody Pet pet) {
        return petService.updatePet(id, pet);
    }

    // Delete a pet
    @DeleteMapping("/{id}")
    public String deletePet(@PathVariable Long id) {
        petService.deletePet(id);
        return "Pet deleted successfully";
    }
}
