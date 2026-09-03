package com.erp.prms.service.dashboard;

import com.erp.prms.dto.response.DashboardStatsResponse;
import com.erp.prms.dto.response.ProcurementTrendsResponse;

public interface DashboardService {
    DashboardStatsResponse getStats();
    ProcurementTrendsResponse getTrends(int months);
}
