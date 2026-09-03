package com.erp.prms.service.integration;

import com.erp.prms.client.HrmClient;
import com.erp.prms.dto.response.HrmsApiResponse;
import com.erp.prms.dto.response.HrmsDepartmentResponse;
import com.erp.prms.dto.response.HrmsEmployeeResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;

@Service
public class HrmIntegrationService {

    private static final Logger log = LoggerFactory.getLogger(HrmIntegrationService.class);

    private final HrmClient hrmClient;

    public HrmIntegrationService(HrmClient hrmClient) {
        this.hrmClient = hrmClient;
    }

    // ─── Employees ────────────────────────────────────────────────────────────

    /**
     * Fetches a single employee by numeric HRMS id.
     * Returns null if the employee is not found or HRMS is unreachable.
     */
    public HrmsEmployeeResponse getEmployee(Long employeeId) {
        try {
            HrmsApiResponse<HrmsEmployeeResponse> response = hrmClient.getEmployee(employeeId);
            if (response != null && response.isSuccess()) {
                return response.getData();
            }
            log.warn("HRM returned unsuccessful response for employeeId={}", employeeId);
            return null;
        } catch (Exception e) {
            log.warn("HRM lookup failed for employeeId={}: {}", employeeId, e.getMessage());
            return null;
        }
    }

    /**
     * Lists all employees from HRMS.
     * Returns an empty list if HRMS is unreachable.
     */
    public List<HrmsEmployeeResponse> listEmployees() {
        try {
            HrmsApiResponse<List<HrmsEmployeeResponse>> response = hrmClient.listEmployees();
            if (response != null && response.isSuccess() && response.getData() != null) {
                return response.getData();
            }
            log.warn("HRM returned unsuccessful response for listEmployees");
            return Collections.emptyList();
        } catch (Exception e) {
            log.warn("HRM employee list unavailable: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    /**
     * Validates an employee identified by a string ID.
     * If the string is a numeric HRMS id, it delegates to the Long variant.
     * If it cannot be parsed as Long (e.g. Keycloak username), validation is
     * skipped (fail-open) because PRMS cannot look up employees by username.
     */
    public boolean validateEmployee(String employeeIdStr) {
        if (employeeIdStr == null || employeeIdStr.isBlank()) {
            log.warn("validateEmployee called with blank employeeId — skipping");
            return true;
        }
        try {
            Long numericId = Long.parseLong(employeeIdStr.trim());
            return validateEmployee(numericId);
        } catch (NumberFormatException e) {
            log.info("requesterEmployeeId '{}' is not a numeric HRMS id — skipping HRM validation", employeeIdStr);
            return true; // fail-open: Keycloak username cannot be validated against HRMS by number
        }
    }

    /**
     * Validates that an employee exists and is active in HRMS.
     * If HRMS is unreachable, logs a warning and allows the operation to proceed
     * (fail-open so that a temporary HRMS outage does not block procurement).
     */
    public boolean validateEmployee(Long employeeId) {
        HrmsEmployeeResponse employee = getEmployee(employeeId);
        if (employee == null) {
            log.warn("HRM unavailable — skipping employee validation for id={}", employeeId);
            return true; // fail-open
        }
        if (!employee.isActive()) {
            log.warn("Employee id={} is not active in HRM (status={})", employeeId, employee.getStatus());
            return false;
        }
        return true;
    }

    // ─── Departments ──────────────────────────────────────────────────────────

    /**
     * Lists all departments from HRMS.
     * Returns an empty list if HRMS is unreachable.
     */
    public List<HrmsDepartmentResponse> listDepartments() {
        try {
            HrmsApiResponse<List<HrmsDepartmentResponse>> response = hrmClient.listDepartments();
            if (response != null && response.isSuccess() && response.getData() != null) {
                return response.getData();
            }
            log.warn("HRM returned unsuccessful response for listDepartments");
            return Collections.emptyList();
        } catch (Exception e) {
            log.warn("HRM department list unavailable: {}", e.getMessage());
            return Collections.emptyList();
        }
    }

    /**
     * Fetches a single department by HRMS id.
     * Returns null if not found or HRMS is unreachable.
     */
    public HrmsDepartmentResponse getDepartment(Long departmentId) {
        try {
            HrmsApiResponse<HrmsDepartmentResponse> response = hrmClient.getDepartment(departmentId);
            if (response != null && response.isSuccess()) {
                return response.getData();
            }
            log.warn("HRM returned unsuccessful response for departmentId={}", departmentId);
            return null;
        } catch (Exception e) {
            log.warn("HRM department lookup failed for id={}: {}", departmentId, e.getMessage());
            return null;
        }
    }
}
