package com.erp.prms.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * A single data point in the procurement trend chart.
 * {@code period} is ISO year-month format: "2026-01"
 * {@code count}  is the actual number of purchase requisitions created in that month.
 */
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class ProcurementTrendPoint {
    /** ISO year-month, e.g. "2026-01" */
    private String period;
    /** Actual requisition count from PostgreSQL */
    private long count;
}
