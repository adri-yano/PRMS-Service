package com.erp.prms.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Generic API response wrapper matching HRMS ApiResponse<T>.
 * HRMS controllers return { "success": true, "message": "...", "data": T }.
 */
@Getter @Setter @NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class HrmsApiResponse<T> {
    private boolean success;
    private String message;
    private T data;
}
