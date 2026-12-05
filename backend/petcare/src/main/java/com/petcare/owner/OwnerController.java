
package com.petcare.owner;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/owners")
@CrossOrigin(origins = "http://localhost:5173")
public class OwnerController {

    private final OwnerRepository ownerRepository;

    public OwnerController(OwnerRepository ownerRepository) {
        this.ownerRepository = ownerRepository;
    }

    // Get all owners
    @GetMapping
    public List<Owner> getAllOwners() {
        return ownerRepository.findAll();
    }

    // Get owner by ID
    @GetMapping("/{id}")
    public Owner getOwnerById(@PathVariable Long id) {
        return ownerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Owner not found"));
    }

    // Add new owner
    @PostMapping
    public Owner addOwner(@RequestBody Owner owner) {
        return ownerRepository.save(owner);
    }

    // Update owner
    @PutMapping("/{id}")
    public Owner updateOwner(
            @PathVariable Long id,
            @RequestBody Owner updatedOwner) {

        Owner existingOwner = ownerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Owner not found"));

        existingOwner.setName(updatedOwner.getName());
        existingOwner.setEmail(updatedOwner.getEmail());
        existingOwner.setPhone(updatedOwner.getPhone());
        existingOwner.setAddress(updatedOwner.getAddress());

        return ownerRepository.save(existingOwner);
    }

    // Delete owner
    @DeleteMapping("/{id}")
    public String deleteOwner(@PathVariable Long id) {
        ownerRepository.deleteById(id);
        return "Owner deleted successfully";
    }
}
