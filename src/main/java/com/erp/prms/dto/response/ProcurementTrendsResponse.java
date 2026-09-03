package com.erp.prms.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

/**
 * Response wrapper for the dashboard procurement trends endpoint.
 * All values are calculated from real PostgreSQL data.
 */
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class ProcurementTrendsResponse {
    /** Ordered list of (period, count) points — oldest first. */
    private List<ProcurementTrendPoint> data;
    /** Number of months covered by this response. */
    private int months;
}
