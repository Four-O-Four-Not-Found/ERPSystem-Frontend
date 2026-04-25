import { useMemo, useState } from "react";
import {
	faCalendarDays,
	faCircleCheck,
	faClock,
	faMapPin,
	faBox,
	faPhone,
	faReceipt,
	faTruck,
	faCircleXmark,
	faDownload,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useAuth } from "../../../app/auth";
import { useGetProductsQuery } from "../../inventory/api/inventoryApi";
import { useGetAllDeliveriesQuery } from "../api/deliveryApi";
import { toast } from "sonner";
import { exportService } from "../../../core/services/exportService";
import * as B from "../../../core/styles/BaseComponents.styles";
import { useExportWithSigner } from "../../../core/hooks/useExportWithSigner";
import ExportSignerModal from "../../../core/components/ExportSignerModal";

export default function DeliveryHistoryPage() {
  const { user } = useAuth();
  const { startExport, signerModalProps } = useExportWithSigner();
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: rawDeliveries, isLoading: historyLoading } =
    useGetAllDeliveriesQuery({
      driver: user?.staff_id || "",
      searchTerm: searchQuery,
    });
  const { data: productsData } = useGetProductsQuery({
    pageNumber: 1,
    pageSize: 500,
  });

  const products = productsData?.data || [];

  const deliveryHistory = useMemo(() => {
    const deliveries = rawDeliveries || [];
    return [...deliveries]
      .filter((d: any) => ["delivered", "failed"].includes(d.delivery_status))
      .sort(
        (a: any, b: any) =>
          new Date(b.created_at || 0).getTime() -
          new Date(a.created_at || 0).getTime(),
      );
  }, [rawDeliveries]);

  const selectedDelivery =
    deliveryHistory.find((d: any) => d.order_id === selectedOrderId) ||
    deliveryHistory[0] ||
    null;

  const topStats = useMemo(() => {
    const delivered = deliveryHistory.filter(
      (d: any) => d.delivery_status === "delivered",
    ).length;
    const failed = deliveryHistory.filter(
      (d: any) => d.delivery_status === "failed",
    ).length;
    const totalMaterials = deliveryHistory.reduce(
      (sum: number, d: any) =>
        sum +
        (d.order?.order_items || []).reduce(
          (inner: number, item: any) => inner + (item.quantity || 0),
          0,
        ),
      0,
    );

    return { delivered, failed, totalMaterials };
  }, [deliveryHistory]);

  return (
    <div
      className="min-h-full bg-[linear-gradient(180deg,#ffffff_0%,#f3f3f3_52%,#fafafa_100%)] px-3 py-4 dark:bg-[linear-gradient(180deg,#121923_0%,#0f131a_100%)] sm:px-5 sm:py-5 lg:px-6"
      style={{
        fontFamily: '"Poppins", "Inter", ui-sans-serif, system-ui, sans-serif',
      }}
    >
      <div className="mx-auto max-w-7xl space-y-4">
        <section className="grid gap-3 md:grid-cols-3">
          {[
            {
              label: "Delivered Records",
              value: topStats.delivered,
              desc: "Completed deliveries",
              icon: faCircleCheck,
            },
            {
              label: "Undeliverable",
              value: topStats.failed,
              desc: "Failed delivery attempts",
              icon: faCircleXmark,
            },
            {
              label: "Materials Delivered",
              value: topStats.totalMaterials,
              desc: "Total item quantity moved",
              icon: faBox,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-black/8 bg-white px-4 py-3 shadow-[0_16px_45px_rgba(15,23,42,0.06)] dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    {item.label}
                  </div>
                  <div className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
                    {String(item.value).padStart(2, "0")}
                  </div>
                  <div className="mt-1 text-xs font-medium text-slate-500">
                    {item.desc}
                  </div>
                </div>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/5 text-black dark:bg-[rgba(120,167,255,0.14)] dark:text-[#d5e4ff]">
                  <FontAwesomeIcon icon={item.icon} className="text-base" />
                </div>
              </div>
            </div>
          ))}
        </section>

        <section className="grid gap-4 lg:grid-cols-[0.78fr_1.22fr]">
          <div className="rounded-xl border border-black/8 bg-white p-4 shadow-[0_16px_45px_rgba(15,23,42,0.06)] dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)] sm:p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  History Archive
                </div>
                <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-950">
                  Delivered Orders
                </h2>
              </div>
            </div>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Search history (Recipient, ID, Location)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-11 px-4 rounded-xl border border-black/8 bg-[#fcfcfc] text-[11px] font-black uppercase tracking-widest text-slate-600 outline-none focus:border-black transition-all"
                  />
                </div>
                <B.IconButton
                  onClick={() => {
                    startExport(
                      exportService.exportDeliveriesToPDF,
                      deliveryHistory,
                      "Personnel Delivery History",
                    );
                  }}
                  title="Export History PDF"
                  className="h-11 w-11 border border-black/8 bg-white"
                >
                   <FontAwesomeIcon icon={faDownload} className="text-base" />
                 </B.IconButton>
              </div>

              <div className="space-y-2.5">
                {historyLoading && (
                  <div className="rounded-xl bg-[#f4f4f4] px-4 py-4 text-center text-sm font-medium text-slate-500 dark:bg-[rgba(28,37,50,0.92)] dark:text-[#a6b4c8]">
                    Loading delivery history...
                  </div>
                )}

                {!historyLoading && deliveryHistory.length === 0 && (
                  <div className="rounded-xl bg-[#f4f4f4] px-4 py-4 text-center dark:bg-[rgba(28,37,50,0.92)]">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                      No History
                    </div>
                    <div className="mt-2 text-sm font-medium text-slate-500">
                      No completed delivery records found for this driver yet.
                    </div>
                  </div>
                )}

                {deliveryHistory.map((delivery: any) => {
                  const isSelected =
                    selectedDelivery?.order_id === delivery.order_id;
                  return (
                    <button
                      type="button"
                      key={delivery.order_id}
                      onClick={() => setSelectedOrderId(delivery.order_id)}
                      className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                        isSelected
                          ? "border-black bg-black text-white dark:border-[rgba(120,167,255,0.24)] dark:bg-[rgba(120,167,255,0.18)] dark:text-[#e8eef8]"
                          : "border-black/8 bg-[#fcfcfc] text-slate-950 dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(28,37,50,0.92)] dark:text-[#e8eef8]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div
                            className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${isSelected ? "text-white/65" : "text-slate-400"}`}
                          >
                            {delivery.order_id}
                          </div>
                          <div className="mt-1 text-sm font-semibold">
                            {delivery.recipient}
                          </div>
                          <div
                            className={`mt-1 text-xs font-medium ${isSelected ? "text-white/75" : "text-slate-500"}`}
                          >
                            {new Date(
                              delivery.preferred_time || delivery.created_at,
                            ).toLocaleString()}
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                            isSelected
                              ? "bg-white/10 text-white"
                              : delivery.delivery_status === "delivered"
                                ? "bg-emerald-50 text-emerald-700 dark:bg-[rgba(6,95,70,0.24)] dark:text-[#6ee7b7]"
                                : "bg-rose-50 text-rose-700 dark:bg-[rgba(127,29,29,0.24)] dark:text-[#fda4af]"
                          }`}
                        >
                          {delivery.delivery_status === "delivered"
                            ? "Delivered"
                            : "Undeliverable"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

          <div className="rounded-xl border border-black/8 bg-white p-4 shadow-[0_16px_45px_rgba(15,23,42,0.06)] sm:p-4">
            {selectedDelivery ? (
              <div className="space-y-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                      Customer Delivery Detail
                    </div>
                    <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-950">
                      {selectedDelivery.recipient}
                    </h2>
                    <p className="mt-1 text-sm font-medium text-slate-500">
                      Full delivery history including materials delivered to
                      this customer.
                    </p>
                  </div>
                  <span className="rounded-full bg-black px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                    {selectedDelivery.order_id}
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-2xl bg-[#f4f4f4] px-4 py-3 dark:bg-[rgba(28,37,50,0.92)]">
                    <div className="flex items-start gap-3">
                       <FontAwesomeIcon
                        icon={faMapPin}
                        className="mt-1 shrink-0 text-black text-sm"
                      />
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                          Location
                        </div>
                        <div className="mt-1 text-sm font-semibold text-slate-900">
                          {selectedDelivery.location}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#f4f4f4] px-4 py-3 dark:bg-[rgba(28,37,50,0.92)]">
                    <div className="flex items-start gap-3">
                       <FontAwesomeIcon icon={faPhone} className="mt-1 shrink-0 text-black text-sm" />
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                          Receiver
                        </div>
                        <div className="mt-1 text-sm font-semibold text-slate-900">
                          {selectedDelivery.phone}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#f4f4f4] px-4 py-3 dark:bg-[rgba(28,37,50,0.92)]">
                    <div className="flex items-start gap-3">
                       <FontAwesomeIcon
                        icon={faClock}
                        className="mt-1 shrink-0 text-black text-sm"
                      />
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                          Schedule
                        </div>
                        <div className="mt-1 text-sm font-semibold text-slate-900">
                          {new Date(
                            selectedDelivery.preferred_time ||
                              selectedDelivery.created_at,
                          ).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#f4f4f4] px-4 py-3 dark:bg-[rgba(28,37,50,0.92)]">
                    <div className="flex items-start gap-3">
                    <FontAwesomeIcon icon={faTruck} className="mt-1 shrink-0 text-black text-sm" />
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                        Status
                      </div>
                      <div className="mt-1 text-sm font-semibold text-slate-900">
                        {selectedDelivery.delivery_status === "delivered"
                          ? "Delivered"
                          : "Undeliverable"}
                      </div>
                    </div>
                  </div>
                  </div>
                </div>

                {/* Delivery Proof Card */}
                {(String(selectedDelivery.delivery_status).toLowerCase() ===
                  "delivered" ||
                  (selectedDelivery as any).status === 2) && (
                  <div className="overflow-hidden rounded-3xl border border-green-100 bg-green-50/30 p-1 shadow-sm dark:border-[rgba(52,211,153,0.22)] dark:bg-[rgba(6,95,70,0.18)]">
                     <div className="flex items-center justify-between rounded-t-[1.3rem] border-b border-green-100 bg-green-100/50 px-4 py-2 dark:border-[rgba(52,211,153,0.22)] dark:bg-[rgba(6,95,70,0.28)]">
                      <div className="flex items-center gap-2">
                        <FontAwesomeIcon icon={faCircleCheck} className="text-green-600 text-sm" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-green-700">
                          Verified Delivery Proof
                        </span>
                      </div>
                    </div>
                    <div className="grid gap-4 p-4 lg:grid-cols-[1.2fr_0.8fr]">
                      <div className="space-y-3">
                        {(() => {
                          const deliveredProof = selectedDelivery.proofs?.find(
                            (p: any) =>
                              p.status?.toLowerCase() === "delivered" ||
                              p.status === 2,
                          );
                          const photoUrl =
                            deliveredProof?.photo_urls ||
                            (deliveredProof as any)?.photoUrls ||
                            (deliveredProof as any)?.photo_url ||
                            (deliveredProof as any)?.photoUrl ||
                            "";

                          if (photoUrl && photoUrl.trim() !== "") {
                            return (
                              <div className="space-y-2">
                                <div className="aspect-square w-full overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-[rgba(22,30,42,0.92)]">
                                  <img
                                    src={photoUrl}
                                    alt="Delivery Proof"
                                    className="h-full w-full object-cover"
                                    onError={(e) => {
                                      console.error(
                                        "Image load failed:",
                                        photoUrl,
                                      );
                                      (e.target as any).src =
                                        "https://via.placeholder.com/400x400?text=Scan+Error";
                                    }}
                                  />
                                </div>
                                <div className="overflow-hidden rounded border border-slate-100 bg-slate-50 px-2 py-1 dark:border-[rgba(148,163,184,0.16)] dark:bg-[rgba(28,37,50,0.92)]">
                                  <p className="text-[7px] break-all font-mono text-slate-400 select-all">
                                    URL: {photoUrl}
                                  </p>
                                </div>
                              </div>
                            );
                          }
                          return (
                             <div className="flex aspect-square w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-100 text-slate-400 dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(28,37,50,0.92)] dark:text-[#8ea2bf]">
                              <FontAwesomeIcon icon={faBox} className="opacity-20 text-4xl" />
                              <span className="mt-2 text-[10px] font-bold uppercase">
                                No Image Logged
                              </span>
                              {deliveredProof && (
                                <span className="mt-1 text-[8px] italic">
                                  Proof record exists but URL is empty
                                </span>
                              )}
                            </div>
                          );
                        })()}
                      </div>

                      <div className="flex flex-col justify-between space-y-4 py-1">
                        <div>
                          <div className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-2">
                            Driver Notes
                          </div>
                          <div className="min-h-[100px] rounded-2xl border border-green-200/50 bg-white/70 p-4 dark:border-[rgba(52,211,153,0.18)] dark:bg-[rgba(22,30,42,0.92)]">
                            <p className="text-sm italic leading-relaxed text-slate-700">
                              {selectedDelivery.proofs?.find(
                                (p: any) =>
                                  p.status?.toLowerCase() === "delivered",
                              )?.notes ||
                                "No additional notes from the driver."}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                 <div className="rounded-[1.5rem] border border-black/8 bg-[#fcfcfc] p-4 dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(28,37,50,0.92)]">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black/5 text-black dark:bg-[rgba(120,167,255,0.14)] dark:text-[#d5e4ff]">
                      <FontAwesomeIcon icon={faBox} className="text-xl" />
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                        Delivered Materials
                      </div>
                      <h3 className="text-lg font-semibold text-slate-950">
                        Order Items
                      </h3>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    {(selectedDelivery.order?.order_items || []).map(
                      (item: any) => {
                        const product = products.find(
                          (p: any) => p.product_id === item.product_id,
                        );
                        return (
                          <div
                            key={
                              item.item_id ||
                              `${selectedDelivery.order_id}-${item.product_id}`
                            }
                            className="rounded-2xl border border-black/8 bg-white px-4 py-4 dark:border-[rgba(148,163,184,0.18)] dark:bg-[rgba(22,30,42,0.92)]"
                          >
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              <div>
                                <div className="text-sm font-semibold text-slate-950">
                                  {product?.product_name ||
                                    `Product #${item.product_id}`}
                                </div>
                                <div className="mt-1 text-xs font-medium text-slate-500">
                                  {product?.category || "Uncategorized"} •{" "}
                                  {product?.product_id
                                    ? `ID: #${product.product_id}`
                                    : "No ID"}
                                </div>
                              </div>
                              <div className="grid grid-cols-3 gap-3 text-center sm:min-w-[260px]">
                                <div>
                                  <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                                    Qty
                                  </div>
                                  <div className="mt-1 text-sm font-semibold text-slate-950">
                                    {item.quantity}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                                    Unit
                                  </div>
                                  <div className="mt-1 text-sm font-semibold text-slate-950">
                                    {Number(
                                      item.unit_price || 0,
                                    ).toLocaleString()}
                                  </div>
                                </div>
                                <div>
                                  <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                                    Total
                                  </div>
                                  <div className="mt-1 text-sm font-semibold text-slate-950">
                                    {Number(
                                      item.line_total || 0,
                                    ).toLocaleString()}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      },
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex min-h-[320px] items-center justify-center rounded-[1.5rem] bg-[#fcfcfc] text-center dark:bg-[rgba(28,37,50,0.92)]">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                    No Selection
                  </div>
                  <div className="mt-2 text-lg font-semibold text-slate-950">
                    Select a delivery history record
                  </div>
                  <p className="mt-2 text-sm font-medium text-slate-500">
                    Customer details and delivered materials will appear here.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
      <ExportSignerModal {...signerModalProps} />
    </div>
  );
}
