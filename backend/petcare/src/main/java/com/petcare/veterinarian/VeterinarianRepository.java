package com.petcare.veterinarian;

import org.springframework.data.jpa.repository.JpaRepository;

public interface VeterinarianRepository
        extends JpaRepository<Veterinarian, Long> {

}