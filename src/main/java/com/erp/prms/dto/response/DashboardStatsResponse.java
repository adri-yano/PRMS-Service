package com.erp.prms.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DashboardStatsResponse {
    /** All requisitions in the system. */
    private long totalRequisitions;

    /**
     * Open (non-terminal) purchase requests — DRAFT + PENDING_APPROVAL + APPROVED.
     * Used by the header "Open PRs" chip.
     */
    private long openPurchaseRequests;

    /** Requisitions currently in PENDING_APPROVAL state. */
    private long pendingApprovals;

    /** Non-blacklisted vendors. */
    private long activeVendors;

    /** RFQs with active=true. */
    private long openRfqs;

    private long totalPurchaseOrders;
    private long pendingGoodsReceipts;

    /**
     * Invoices with processingStatus = PENDING.
     * Used by the header "Unpaid Invoices" chip.
     */
    private long pendingInvoices;

    private BigDecimal totalPurchaseOrderValue;
    private BigDecimal pendingInvoiceValue;
}
