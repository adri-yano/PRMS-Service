package com.erp.prms.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.OffsetDateTime;

/**
 * PRMS-relevant subset of the HRMS EmployeeResponse.
 * Fields not needed by PRMS are intentionally omitted; unknown fields are ignored.
 */
@Getter @Setter @NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class HrmsEmployeeResponse {
    private Long id;
    private String employeeCode;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private Long departmentId;
    private String department;
    private String status;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;

    /** Convenience: full name. */
    public String getFullName() {
        if (firstName != null && lastName != null) return firstName + " " + lastName;
        if (firstName != null) return firstName;
        return employeeCode;
    }

    /** Convenience: true when employee is in an active/enabled state. */
    public boolean isActive() {
        return "ACTIVE".equalsIgnoreCase(status);
    }
}
