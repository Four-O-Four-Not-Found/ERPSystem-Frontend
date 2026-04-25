import React from 'react';
import {
	faCalendarDays,
	faDownload,
	faBox,
	faCircleCheck,
	faTruck,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import SlidePanel from "../../../app/components/ui/SlidePanel";

interface PODetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  order: any | null;
  onStatusChange: (id: string, newStatus: string) => void;
}

const PODetailDrawer: React.FC<PODetailDrawerProps> = ({
  isOpen,
  onClose,
  order,
  onStatusChange,
}) => {
  if (!order) return null;

  const requestedQuantity =
    order.requested_quantity ?? order.order_items?.[0]?.quantity ?? 0;

  return (
    <SlidePanel
      isOpen={isOpen}
      onClose={onClose}
      title={`Purchase Order: ${order.po_id}`}
      description={`Warehouse: ${order.destination_warehouse?.warehouse_name || "Unknown Warehouse"}`}
    >
      <div className="space-y-8 pb-20">
        <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl shadow-slate-200">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400 mb-2">
            Purchase Order Summary
          </p>
          <h3 className="text-4xl font-black tracking-tighter mb-4">
            ₱{Number(order.total_amount || 0).toLocaleString()}
          </h3>
          <div className="flex gap-4">
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-slate-400 uppercase">
                Requested Quantity
              </span>
              <span className="text-sm font-black">{requestedQuantity}</span>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-slate-400 uppercase">
                Current Status
              </span>
              <span className="text-sm font-black">{order.status}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 mb-2">
              <FontAwesomeIcon icon={faTruck} style={{ fontSize: "14px" }} />
              <span className="text-[9px] font-black uppercase tracking-widest">
                Warehouse
              </span>
            </div>
            <p className="text-xs font-bold text-slate-900">
              {order.destination_warehouse?.warehouse_name || "Unknown Warehouse"}
            </p>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-2 text-slate-400 mb-2">
              <FontAwesomeIcon icon={faCalendarDays} style={{ fontSize: "14px" }} />
              <span className="text-[9px] font-black uppercase tracking-widest">
                Created Date
              </span>
            </div>
            <p className="text-xs font-bold text-slate-900">
              {new Date(order.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
            <FontAwesomeIcon icon={faBox} style={{ fontSize: "14px" }} />
            Manifest Details
          </h4>
          <div className="border border-slate-100 rounded-2xl overflow-hidden divide-y divide-slate-100">
            {(order.order_items || []).map((item: any, idx: number) => (
              <div
                key={idx}
                className="p-4 bg-white flex items-center justify-between hover:bg-slate-50/50 transition-colors"
              >
                <div>
                  <p className="text-xs font-black text-slate-900 uppercase tracking-tight">
                    {item.product?.product_name || "Requested Stock"}
                  </p>
                  <p className="text-[10px] font-medium text-slate-400">
                    Qty: {item.quantity} units
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-slate-900">
                    ₱{Number(item.total_cost || 0).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 pt-6">
          {order.status === 'pending' ? (
            <button
              onClick={() => onStatusChange(order.po_id, 'received')}
              className="w-full py-4 rounded-2xl bg-emerald-600 text-white font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all active:scale-[0.98]"
            >
              <span className="inline-flex items-center gap-2">
                <FontAwesomeIcon icon={faCircleCheck} style={{ fontSize: "16px" }} />
                Confirm Receipt
              </span>
            </button>
          ) : null}
          <button className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all">
            <FontAwesomeIcon icon={faDownload} style={{ fontSize: "16px" }} />
            <span className="text-xs">Export PDF</span>
          </button>
        </div>
      </div>
    </SlidePanel>
  );
};

export default PODetailDrawer;
