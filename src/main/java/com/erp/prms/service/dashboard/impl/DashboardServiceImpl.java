package com.erp.prms.service.dashboard.impl;

import com.erp.prms.dto.response.DashboardStatsResponse;
import com.erp.prms.dto.response.ProcurementTrendPoint;
import com.erp.prms.dto.response.ProcurementTrendsResponse;
import com.erp.prms.entity.enums.PRStatus;
import com.erp.prms.repository.GoodsReceiptNoteRepository;
import com.erp.prms.repository.InvoiceRepository;
import com.erp.prms.repository.PurchaseOrderRepository;
import com.erp.prms.repository.PurchaseRequisitionRepository;
import com.erp.prms.repository.RFQRepository;
import com.erp.prms.repository.VendorRepository;
import com.erp.prms.service.dashboard.DashboardService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

    private final PurchaseRequisitionRepository requisitions;
    private final VendorRepository vendors;
    private final RFQRepository rfqs;
    private final PurchaseOrderRepository purchaseOrders;
    private final GoodsReceiptNoteRepository goodsReceipts;
    private final InvoiceRepository invoices;

    public DashboardServiceImpl(
            PurchaseRequisitionRepository requisitions,
            VendorRepository vendors,
            RFQRepository rfqs,
            PurchaseOrderRepository purchaseOrders,
            GoodsReceiptNoteRepository goodsReceipts,
            InvoiceRepository invoices) {
        this.requisitions = requisitions;
        this.vendors = vendors;
        this.rfqs = rfqs;
        this.purchaseOrders = purchaseOrders;
        this.goodsReceipts = goodsReceipts;
        this.invoices = invoices;
    }

    // ─── Stats ────────────────────────────────────────────────────────────────

    @Override
    public DashboardStatsResponse getStats() {
        long totalRequisitions = requisitions.count();

        long openPurchaseRequests = requisitions.findAll().stream()
                .filter(r -> r.getStatus() != PRStatus.REJECTED && r.getStatus() != PRStatus.PO_CREATED)
                .count();

        long pendingApprovals = requisitions
                .findByStatusOrderByCreatedAtAsc(PRStatus.PENDING_APPROVAL).size();

        long activeVendors = vendors.findByBlacklistedFalseOrderByNameAsc().size();
        long openRfqs = rfqs.findByActiveTrueOrderBySubmissionDeadlineAsc().size();
        long totalPOs = purchaseOrders.count();

        long pendingGRN = goodsReceipts.findAll().stream()
                .filter(g -> !g.isAccepted())
                .count();

        List<?> pendingInvoiceList = invoices.findByProcessingStatus("PENDING");
        long pendingInvoices = pendingInvoiceList.size();

        BigDecimal totalPOValue = purchaseOrders.findAll().stream()
                .map(po -> po.getTotalAmount() != null ? po.getTotalAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal pendingInvoiceValue = invoices.findByProcessingStatus("PENDING").stream()
                .map(inv -> inv.getInvoiceAmount() != null ? inv.getInvoiceAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return DashboardStatsResponse.builder()
                .totalRequisitions(totalRequisitions)
                .openPurchaseRequests(openPurchaseRequests)
                .pendingApprovals(pendingApprovals)
                .activeVendors(activeVendors)
                .openRfqs(openRfqs)
                .totalPurchaseOrders(totalPOs)
                .pendingGoodsReceipts(pendingGRN)
                .pendingInvoices(pendingInvoices)
                .totalPurchaseOrderValue(totalPOValue)
                .pendingInvoiceValue(pendingInvoiceValue)
                .build();
    }

    // ─── Trends ───────────────────────────────────────────────────────────────

    /**
     * Returns monthly requisition counts for the last {@code months} months.
     *
     * Months with zero records are included as explicit 0-count points so
     * the frontend chart always has a continuous axis.
     *
     * All counts come from the actual PostgreSQL purchase_requisitions table.
     * No mock or fallback values are used.
     */
    @Override
    public ProcurementTrendsResponse getTrends(int months) {
        if (months < 1) months = 1;
        if (months > 24) months = 24;

        // Calculate start of the earliest month we care about
        YearMonth now   = YearMonth.now(ZoneOffset.UTC);
        YearMonth start = now.minusMonths(months - 1);
        Instant   since = start.atDay(1).atStartOfDay(ZoneOffset.UTC).toInstant();

        // Query real data: List<Object[]> where each row is [year, month, count]
        List<Object[]> rows = requisitions.countByYearMonth(since);

        // Build a lookup map keyed by "YYYY-MM"
        Map<String, Long> dbCounts = rows.stream().collect(Collectors.toMap(
                row -> formatPeriod(((Number) row[0]).intValue(), ((Number) row[1]).intValue()),
                row -> ((Number) row[2]).longValue()
        ));

        // Fill every month in range, using 0 for months with no records
        List<ProcurementTrendPoint> points = new ArrayList<>();
        YearMonth cursor = start;
        while (!cursor.isAfter(now)) {
            String period = formatPeriod(cursor.getYear(), cursor.getMonthValue());
            points.add(new ProcurementTrendPoint(period, dbCounts.getOrDefault(period, 0L)));
            cursor = cursor.plusMonths(1);
        }

        return new ProcurementTrendsResponse(points, months);
    }

    private static String formatPeriod(int year, int month) {
        return String.format("%04d-%02d", year, month);
    }
}
