package com.erp.prms.repository;

import com.erp.prms.entity.PurchaseRequisition;
import com.erp.prms.entity.enums.PRStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface PurchaseRequisitionRepository extends JpaRepository<PurchaseRequisition, Long> {

    Optional<PurchaseRequisition> findByRequisitionNumber(String requisitionNumber);

    List<PurchaseRequisition> findByRequesterEmployeeIdOrderByCreatedAtDesc(String requesterEmployeeId);

    List<PurchaseRequisition> findByStatusOrderByCreatedAtAsc(PRStatus status);

    /**
     * Returns monthly requisition counts grouped by (year, month) for all
     * requisitions created on or after {@code since}.
     *
     * Each Object[] row contains:
     *   [0] year  (Integer)
     *   [1] month (Integer, 1-based)
     *   [2] count (Long)
     *
     * Results are ordered chronologically (oldest first).
     */
    @Query("""
        SELECT
            EXTRACT(YEAR  FROM pr.createdAt) AS yr,
            EXTRACT(MONTH FROM pr.createdAt) AS mo,
            COUNT(pr.id) AS cnt
        FROM PurchaseRequisition pr
        WHERE pr.createdAt >= :since
        GROUP BY
            EXTRACT(YEAR  FROM pr.createdAt),
            EXTRACT(MONTH FROM pr.createdAt)
        ORDER BY yr ASC, mo ASC
        """)
    List<Object[]> countByYearMonth(@Param("since") Instant since);
}
