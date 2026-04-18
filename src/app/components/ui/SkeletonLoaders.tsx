import React from "react";
import { Skeleton } from "./skeleton";

export const TableSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <div className="w-full space-y-4">
    <div className="flex bg-slate-50 p-4 rounded-xl gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-4 flex-1" />
      ))}
    </div>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex p-4 border-b border-slate-50 gap-4">
         {Array.from({ length: 4 }).map((_, j) => (
          <Skeleton key={j} className="h-6 flex-1" />
        ))}
      </div>
    ))}
  </div>
);

export const KPISkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="p-8 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
        <Skeleton className="h-3 w-24 mb-4" />
        <Skeleton className="h-10 w-32 mb-2" />
        <Skeleton className="h-4 w-40" />
      </div>
    ))}
  </div>
);

export const POSCartSkeleton = () => (
  <div className="flex-1 p-6 space-y-4">
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="flex gap-4">
        <Skeleton className="h-12 w-12 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/4" />
        </div>
      </div>
    ))}
  </div>
);

export const WarehouseCardSkeleton = () => (
  <div className="p-4 space-y-4">
    {Array.from({ length: 6 }).map((_, i) => (
      <div key={i} className="h-32 w-full bg-white rounded-[2rem] border border-slate-100 p-6 flex justify-between items-center">
        <div className="space-y-3">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-3 w-24" />
        </div>
        <Skeleton className="h-10 w-16 rounded-full" />
      </div>
    ))}
  </div>
);
