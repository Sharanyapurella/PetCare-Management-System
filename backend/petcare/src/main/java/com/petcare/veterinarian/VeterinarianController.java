package com.petcare.veterinarian;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/veterinarians")
@CrossOrigin(origins = "http://localhost:5173")
public class VeterinarianController {

    private final VeterinarianRepository veterinarianRepository;

    public VeterinarianController(
            VeterinarianRepository veterinarianRepository) {
        this.veterinarianRepository = veterinarianRepository;
    }

    @GetMapping
    public List<Veterinarian> getAllVeterinarians() {
        return veterinarianRepository.findAll();
    }

    @GetMapping("/{id}")
    public Veterinarian getVeterinarianById(@PathVariable Long id) {
        return veterinarianRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Veterinarian not found"));
    }

    @PostMapping
    public Veterinarian addVeterinarian(
            @RequestBody Veterinarian veterinarian) {
        return veterinarianRepository.save(veterinarian);
    }

    @PutMapping("/{id}")
    public Veterinarian updateVeterinarian(
            @PathVariable Long id,
            @RequestBody Veterinarian updatedVeterinarian) {

        Veterinarian existing = veterinarianRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Veterinarian not found"));

        existing.setName(updatedVeterinarian.getName());
        existing.setSpecialization(updatedVeterinarian.getSpecialization());
        existing.setEmail(updatedVeterinarian.getEmail());
        existing.setPhone(updatedVeterinarian.getPhone());
        existing.setExperience(updatedVeterinarian.getExperience());

        return veterinarianRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    public String deleteVeterinarian(@PathVariable Long id) {
        veterinarianRepository.deleteById(id);
        return "Veterinarian deleted successfully";
    }
}
