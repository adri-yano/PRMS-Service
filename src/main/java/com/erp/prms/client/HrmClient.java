package com.erp.prms.client;

import com.erp.prms.dto.response.HrmsApiResponse;
import com.erp.prms.dto.response.HrmsEmployeeResponse;
import com.erp.prms.dto.response.HrmsDepartmentResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.List;

@FeignClient(
        name = "hrm-client",
        url = "${integration.hrm.base-url:http://localhost:8083}",
        configuration = com.erp.prms.config.FeignConfig.class
)
public interface HrmClient {

    @GetMapping("/api/v1/employees/{id}")
    HrmsApiResponse<HrmsEmployeeResponse> getEmployee(@PathVariable("id") Long id);

    @GetMapping("/api/v1/employees")
    HrmsApiResponse<List<HrmsEmployeeResponse>> listEmployees();

    @GetMapping("/api/v1/departments")
    HrmsApiResponse<List<HrmsDepartmentResponse>> listDepartments();

    @GetMapping("/api/v1/departments/{id}")
    HrmsApiResponse<HrmsDepartmentResponse> getDepartment(@PathVariable("id") Long id);
}
