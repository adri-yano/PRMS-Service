import { useQuery } from '@tanstack/react-query';
import { integrationApi } from '@/lib/prms-api';
import { queryKeys } from '@/lib/api';

// ─── Employees ────────────────────────────────────────────────────────────────

export function useEmployee(employeeId: string | number | null | undefined) {
  return useQuery({
    queryKey: queryKeys.integration.employee(String(employeeId ?? '')),
    queryFn: () => integrationApi.getEmployee(employeeId!),
    enabled: employeeId != null && employeeId !== '',
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useEmployees() {
  return useQuery({
    queryKey: queryKeys.integration.employees,
    queryFn: () => integrationApi.listEmployees(),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

// ─── Departments ──────────────────────────────────────────────────────────────

/**
 * Fetches the real department list from HRMS via the PRMS backend.
 * Returns an empty array when HRMS is unreachable — the UI must show an
 * appropriate error state (not fall back to hardcoded demo departments).
 */
export function useDepartments() {
  return useQuery({
    queryKey: queryKeys.integration.departments,
    queryFn: () => integrationApi.listDepartments(),
    staleTime: 10 * 60 * 1000,
    retry: 1,
  });
}

export function useDepartment(departmentId: string | number | null | undefined) {
  return useQuery({
    queryKey: queryKeys.integration.department(String(departmentId ?? '')),
    queryFn: () => integrationApi.getDepartment(departmentId!),
    enabled: departmentId != null && departmentId !== '',
    staleTime: 10 * 60 * 1000,
    retry: false,
  });
}

// ─── Inventory (MMS — future) ─────────────────────────────────────────────────

export function useInventoryCheck(itemCode: string | null | undefined, quantity?: number) {
  return useQuery({
    queryKey: queryKeys.integration.inventory(itemCode ?? ''),
    queryFn: () => integrationApi.checkInventory(itemCode!, quantity),
    enabled: !!itemCode,
    staleTime: 2 * 60 * 1000,
    retry: false,
  });
}

export function useInventoryItems() {
  return useQuery({
    queryKey: queryKeys.integration.inventoryItems,
    queryFn: () => integrationApi.listInventoryItems(),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
