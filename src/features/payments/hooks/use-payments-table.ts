import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useDebounce } from "@/hooks/use-debounce";
import { getGroups } from "@/features/groups/services/group.service";
import type {
  BillingStatusType,
  PaymentsQueryParams,
} from "@/features/payments/types";
import { list } from "../services/payment.service";

function getCurrentMonthValue(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function parseSortValue(value: string): {
  sortBy: PaymentsQueryParams["sortBy"];
  sortOrder: "asc" | "desc";
} {
  const [sortBy, sortOrder] = value.split(":");
  return {
    sortBy: (sortBy as PaymentsQueryParams["sortBy"]) || "studentName",
    sortOrder: sortOrder === "desc" ? "desc" : "asc",
  };
}

export function usePaymentsTable(fixedGroupId?: string) {
  const [periodMonth, setPeriodMonth] = useState<string>(getCurrentMonthValue);
  const [search, setSearch] = useState("");
  const [groupId, setGroupId] = useState<string>(fixedGroupId ?? "ALL");
  const [status, setStatus] = useState<BillingStatusType | "ALL">("ALL");
  const [sortValue, setSortValue] = useState<string>("studentName:asc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const debouncedSearch = useDebounce(search, 350);
  const parsedSort = useMemo(() => parseSortValue(sortValue), [sortValue]);

  const queryParams: PaymentsQueryParams = {
    periodMonth,
    search: debouncedSearch || undefined,
    groupId: fixedGroupId ?? (groupId !== "ALL" ? groupId : undefined),
    status,
    page,
    limit,
    sortBy: parsedSort.sortBy,
    sortOrder: parsedSort.sortOrder,
  };

  const paymentsQuery = useQuery({
    queryKey: ["payments", queryParams],
    queryFn: () => list(queryParams),
    placeholderData: keepPreviousData,
  });

  const groupsQuery = useQuery({
    queryKey: ["groups", "options"],
    queryFn: async () =>{
      const res =await getGroups({
        page: 1,
        limit: 100,
        search: "",
        status: "",
        subjectId: "",
        sortBy: "name",
        sortOrder: "asc",
      })
      return res.data
    },
    enabled: !fixedGroupId,
  });

  const handleMonthChange = (value: string) => {
    setPeriodMonth(value);
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleGroupChange = (value: string) => {
    setGroupId(value);
    setPage(1);
  };

  const handleStatusChange = (value: BillingStatusType | "ALL") => {
    setStatus(value);
    setPage(1);
  };

  const handleSortChange = (value: string) => {
    setSortValue(value);
    setPage(1);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  return {
    items: paymentsQuery.data?.data ?? [],
    summary: paymentsQuery.data?.summary ?? {
      periodMonth,
      totalExpected: 0,
      totalCollected: 0,
      totalOutstanding: 0,
      paidCount: 0,
      partialCount: 0,
      unpaidCount: 0,
    },
    groups: groupsQuery.data ?? [],
    isLoading: paymentsQuery.isLoading,
    isFetching: paymentsQuery.isFetching,
    periodMonth,
    search,
    groupId,
    status,
    sortValue,
    page,
    limit,
    total: paymentsQuery.data?.total ?? 0,
    setPage,
    handleMonthChange,
    handleSearchChange,
    handleGroupChange,
    handleStatusChange,
    handleSortChange,
    handleLimitChange,
  };
}
