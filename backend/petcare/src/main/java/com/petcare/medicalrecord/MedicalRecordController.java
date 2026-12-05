
package com.petcare.medicalrecord;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/medical-records")
@CrossOrigin(origins = "http://localhost:5173")
public class MedicalRecordController {

    private final MedicalRecordRepository repository;

    public MedicalRecordController(
            MedicalRecordRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<MedicalRecord> getAllRecords() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public MedicalRecord getRecordById(@PathVariable Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Medical record not found"));
    }

    @PostMapping
    public MedicalRecord addRecord(
            @RequestBody MedicalRecord record) {
        return repository.save(record);
    }

    @PutMapping("/{id}")
    public MedicalRecord updateRecord(
            @PathVariable Long id,
            @RequestBody MedicalRecord updatedRecord) {

        MedicalRecord existing = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Medical record not found"));

        existing.setPetId(updatedRecord.getPetId());
        existing.setVeterinarianId(updatedRecord.getVeterinarianId());
        existing.setDiagnosis(updatedRecord.getDiagnosis());
        existing.setTreatment(updatedRecord.getTreatment());
        existing.setPrescription(updatedRecord.getPrescription());
        existing.setVisitDate(updatedRecord.getVisitDate());

        return repository.save(existing);
    }

    @DeleteMapping("/{id}")
    public String deleteRecord(@PathVariable Long id) {
        repository.deleteById(id);
        return "Medical record deleted successfully";
    }
}
