package com.erp.prms.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.OffsetDateTime;

/**
 * PRMS-relevant subset of the HRMS DepartmentResponse.
 */
@Getter @Setter @NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class HrmsDepartmentResponse {
    private Long id;
    private String name;
    private Long managerId;
    private String managerName;
    private String description;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;
}
