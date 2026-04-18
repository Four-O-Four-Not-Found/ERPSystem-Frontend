import React from 'react';
import * as B from "../../../core/styles/BaseComponents.styles";

export default function DeliveryBoard() {
  return (
    <B.PageContainer>
      <div className="flex flex-col items-center justify-center h-[60vh] text-center p-8">
        <div className="h-16 w-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-6">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
          </svg>
        </div>
        <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-2">Delivery Dispatch</h1>
        <p className="text-slate-500 max-w-xs mx-auto">Kanban-style board for driver dispatch tracking. Optimized for mobile use on the road.</p>
      </div>
    </B.PageContainer>
  );
}
