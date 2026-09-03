package com.erp.prms.controller;

import com.erp.prms.dto.response.DashboardStatsResponse;
import com.erp.prms.dto.response.ProcurementTrendsResponse;
import com.erp.prms.service.dashboard.DashboardService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {

    private final DashboardService service;

    @Value("${dashboard.trends.months:6}")
    private int defaultTrendsMonths;

    public DashboardController(DashboardService service) {
        this.service = service;
    }

    @GetMapping("/stats")
    public DashboardStatsResponse stats() {
        return service.getStats();
    }

    /**
     * Returns monthly purchase-requisition counts for the last N months.
     *
     * Query param {@code months} defaults to the application-configured value
     * (6 months). Months with no records are returned as explicit zero counts
     * so the frontend chart always has a continuous time axis.
     *
     * All values are calculated from real PostgreSQL data.
     */
    @GetMapping("/trends")
    public ProcurementTrendsResponse trends(
            @RequestParam(value = "months", required = false) Integer months) {
        int m = (months != null && months > 0) ? months : defaultTrendsMonths;
        return service.getTrends(m);
    }
}
