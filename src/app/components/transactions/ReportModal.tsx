import { X, Download } from "lucide-react";
import * as S from "../TransactionHistory.styles";
import * as B from "../../../core/styles/BaseComponents.styles";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportFilterVoided: "all" | "voided" | "active";
  setReportFilterVoided: (v: "all" | "voided" | "active") => void;
  reportFilterDelivery: boolean;
  setReportFilterDelivery: (v: boolean) => void;
  reportFilterInStore: boolean;
  setReportFilterInStore: (v: boolean) => void;
  reportDateFrom: string;
  setReportDateFrom: (v: string) => void;
  reportDateTo: string;
  setReportDateTo: (v: string) => void;
  reportTotals: any;
  filteredReportData: any[];
  onExport: (period: "daily" | "weekly" | "monthly" | "yearly") => void;
}

const ReportModal = ({
  isOpen,
  onClose,
  reportFilterVoided,
  setReportFilterVoided,
  reportFilterDelivery,
  setReportFilterDelivery,
  reportFilterInStore,
  setReportFilterInStore,
  reportDateFrom,
  setReportDateFrom,
  reportDateTo,
  setReportDateTo,
  reportTotals,
  filteredReportData,
  onExport,
}: ReportModalProps) => {
  if (!isOpen) return null;

  return (
    <S.ModalOverlay onClick={onClose}>
      <S.ModalContent maxWidth="64rem" onClick={(e: any) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Export Transactions Report</h3>
          <B.IconButton onClick={onClose}>
            <X size={20} />
          </B.IconButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 overflow-hidden">
          <div className="space-y-5 overflow-y-auto pb-4">
            <h4 className="font-medium text-gray-900 mb-2">Filter Options</h4>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Void Status</label>
              <div className="space-y-1">
                {["all", "active", "voided"].map((v: any) => (
                  <label key={v} className="flex items-center gap-2 text-sm text-gray-700">
                    <input type="radio" value={v} checked={reportFilterVoided === v} onChange={(e) => setReportFilterVoided(e.target.value as any)} />
                    {v.charAt(0).toUpperCase() + v.slice(1)}
                  </label>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Order Type</label>
              <div className="space-y-1">
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={reportFilterDelivery} onChange={(e) => setReportFilterDelivery(e.target.checked)} />
                  Delivery Orders
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-700">
                  <input type="checkbox" checked={reportFilterInStore} onChange={(e) => setReportFilterInStore(e.target.checked)} />
                  In-Store Orders
                </label>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <div className="space-y-3">
                <B.Input type="date" value={reportDateFrom} onChange={(e) => setReportDateFrom(e.target.value)} />
                <B.Input type="date" value={reportDateTo} onChange={(e) => setReportDateTo(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="flex flex-col overflow-hidden">
            <h4 className="font-medium text-gray-900 mb-3">Preview & Export</h4>
            <div className="bg-gray-50 rounded-lg p-4 flex-1 overflow-y-auto">
                <div className="grid grid-cols-3 gap-2 mb-4">
                <div className="bg-white p-2 rounded border border-gray-200 text-center">
                  <div className="text-[10px] text-gray-500 uppercase">Total</div>
                  <div className="text-lg font-bold">{reportTotals.count}</div>
                </div>
                <div className="bg-white p-2 rounded border border-gray-200 text-center">
                  <div className="text-[10px] text-gray-500 uppercase">Active</div>
                  <div className="text-lg font-bold">{reportTotals.nonVoided}</div>
                </div>
                <div className="bg-white p-2 rounded border border-gray-200 text-center">
                  <div className="text-[10px] text-gray-500 uppercase">Amount</div>
                  <div className="text-lg font-bold">{(reportTotals.total / 100).toFixed(0)}</div>
                </div>
              </div>

              <div className="space-y-2">
                {filteredReportData.slice(0, 5).map((txn) => (
                  <div key={txn.id} className="bg-white p-2 rounded border border-gray-200 text-xs flex justify-between">
                    <div>
                      <span className="font-mono font-semibold">{txn.id}</span>
                      <span className="ml-2 text-gray-500">{txn.type}</span>
                    </div>
                    <span className="font-semibold">{(txn.total / 100).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="pt-4">
              <B.Button variant="primary" className="w-full" onClick={() => onExport("daily")}>
                <Download size={16} /> Export PDF
              </B.Button>
            </div>
          </div>
        </div>
      </S.ModalContent>
    </S.ModalOverlay>
  );
};

export default ReportModal;
