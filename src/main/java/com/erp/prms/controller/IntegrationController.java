package com.erp.prms.controller;

import com.erp.prms.dto.response.HrmsDepartmentResponse;
import com.erp.prms.dto.response.HrmsEmployeeResponse;
import com.erp.prms.dto.response.InventoryCheckResponse;
import com.erp.prms.service.integration.HrmIntegrationService;
import com.erp.prms.service.integration.InventoryIntegrationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/integration")
public class IntegrationController {

    private final HrmIntegrationService hrmService;
    private final InventoryIntegrationService inventoryService;

    public IntegrationController(HrmIntegrationService hrmService,
                                 InventoryIntegrationService inventoryService) {
        this.hrmService = hrmService;
        this.inventoryService = inventoryService;
    }

    // ─── HRM — Employees ──────────────────────────────────────────────────────

    /**
     * List all employees from HRMS.
     * Returns an empty array (not 404) when HRMS is unreachable so the
     * frontend can distinguish "unavailable" from "no data".
     */
    @GetMapping("/hrm/employees")
    public ResponseEntity<List<HrmsEmployeeResponse>> listEmployees() {
        List<HrmsEmployeeResponse> employees = hrmService.listEmployees();
        return ResponseEntity.ok(employees);
    }

    /**
     * Fetch a single employee by numeric HRMS id.
     * Returns 404 when not found or HRMS is unreachable.
     */
    @GetMapping("/hrm/employees/{employeeId}")
    public ResponseEntity<HrmsEmployeeResponse> getEmployee(@PathVariable Long employeeId) {
        HrmsEmployeeResponse employee = hrmService.getEmployee(employeeId);
        if (employee == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(employee);
    }

    /**
     * Validate that an employee exists and is active.
     */
    @GetMapping("/hrm/employees/{employeeId}/validate")
    public Map<String, Object> validateEmployee(@PathVariable Long employeeId) {
        boolean valid = hrmService.validateEmployee(employeeId);
        return Map.of("employeeId", employeeId, "valid", valid);
    }

    // ─── HRM — Departments ────────────────────────────────────────────────────

    /**
     * List all departments from HRMS.
     * Used by the Purchase Request department selector.
     */
    @GetMapping("/hrm/departments")
    public ResponseEntity<List<HrmsDepartmentResponse>> listDepartments() {
        List<HrmsDepartmentResponse> departments = hrmService.listDepartments();
        return ResponseEntity.ok(departments);
    }

    /**
     * Fetch a single department by HRMS id.
     */
    @GetMapping("/hrm/departments/{departmentId}")
    public ResponseEntity<HrmsDepartmentResponse> getDepartment(@PathVariable Long departmentId) {
        HrmsDepartmentResponse department = hrmService.getDepartment(departmentId);
        if (department == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(department);
    }

    // ─── MMS — Inventory ─────────────────────────────────────────────────────

    @GetMapping("/mms/inventory/check")
    public InventoryCheckResponse checkInventory(
            @RequestParam String itemCode,
            @RequestParam(defaultValue = "1") BigDecimal quantity) {
        return inventoryService.checkAvailability(itemCode, quantity);
    }

    @GetMapping("/mms/inventory/items")
    public List<Map<String, Object>> listInventoryItems() {
        return inventoryService.listItems();
    }
}
