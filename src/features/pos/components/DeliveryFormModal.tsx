import { X, MapPin, Calendar, Clock, User, Phone, Truck } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import DeliveryMapSelector from "./DeliveryMapSelector";

interface DeliveryFormModalProps {
  form: {
    recipient: string;
    phone: string;
    location: string;
    distance: string;
    delivery_fee: number;
    driver: string;
    warehouse_id?: number | string;
    additional_notes: string;
  };
  selectedDateTime: Date | null;
  hotspots?: { lat: number; lng: number }[];
  drivers?: Array<{ staff_id: string; name: string }>;
  warehouses?: Array<{ warehouse_id: number; warehouse_name: string }>;
  onFormChange: (form: any) => void;
  onDateTimeChange: (date: Date | null) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

const DELIVERY_FEE_PER_KM = 1500;

export default function DeliveryFormModal({
  form,
  selectedDateTime,
  hotspots,
  drivers = [],
  warehouses = [],
  onFormChange,
  onDateTimeChange,
  onSubmit,
  onClose,
}: DeliveryFormModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-[4px] p-4 overflow-y-auto">
      <div className="relative w-full max-w-5xl my-4 overflow-hidden rounded-[1.5rem] border border-white/60 bg-white shadow-2xl sm:my-8 sm:rounded-[2rem]">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-8 sm:py-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Delivery Information</h3>
            <p className="mt-1 text-sm font-medium text-slate-500">Map out the route and set a delivery schedule.</p>
          </div>
          <button 
            onClick={onClose}
            className="rounded-2xl border border-slate-100 p-2 text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={onSubmit} className="p-5 sm:p-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1.8fr] lg:gap-8">
                <div className="space-y-5 sm:space-y-6">
                    <div className="space-y-4">
                        <div className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 px-1">Recipient Info</div>
                        <div className="space-y-3">
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                    required 
                                    value={form.recipient}
                                    onChange={(e) => onFormChange({ ...form, recipient: e.target.value })}
                                    placeholder="Full Name"
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5 placeholder:text-slate-300"
                                />
                            </div>
                            <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                    required 
                                    value={form.phone}
                                    onChange={(e) => onFormChange({ ...form, phone: e.target.value })}
                                    placeholder="Phone Number"
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5 placeholder:text-slate-300"
                                />
                            </div>
                            <div className="relative">
                                <Truck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <select
                                    required
                                    value={form.driver}
                                    onChange={(e) => onFormChange({ ...form, driver: e.target.value })}
                                    className="w-full appearance-none rounded-2xl border border-slate-200 bg-slate-50/50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5"
                                >
                                    <option value="">Assign Driver</option>
                                    {drivers.map((driver) => (
                                        <option key={driver.staff_id} value={driver.staff_id}>
                                            {driver.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="relative">
                                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <select
                                    required
                                    value={form.warehouse_id || ""}
                                    onChange={(e) => onFormChange({ ...form, warehouse_id: Number(e.target.value) })}
                                    className="w-full appearance-none rounded-2xl border border-slate-200 bg-slate-50/50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5"
                                >
                                    <option value="">Select Fulfillment Warehouse</option>
                                    {warehouses.map((warehouse) => (
                                        <option key={warehouse.warehouse_id} value={warehouse.warehouse_id}>
                                            {warehouse.warehouse_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 px-1">Schedule</div>
                        <div className="relative">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10" size={18} />
                            <DatePicker 
                                selected={selectedDateTime}
                                onChange={onDateTimeChange}
                                showTimeSelect
                                timeFormat="HH:mm"
                                timeIntervals={15}
                                dateFormat="MMMM d, yyyy h:mm aa"
                                minDate={new Date()}
                                placeholderText="Select Preferred Time"
                                className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3.5 pl-11 pr-4 text-sm font-medium outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5 placeholder:text-slate-300 cursor-pointer"
                                autoComplete="off"
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 px-1">Delivery Notes</div>
                        <textarea 
                            value={form.additional_notes}
                            onChange={(e) => onFormChange({ ...form, additional_notes: e.target.value })}
                            placeholder="Additional house details, landmarks, or special instructions..."
                            className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 py-3.5 px-4 text-sm font-medium outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/5 placeholder:text-slate-300 min-h-[80px] resize-none"
                        />
                    </div>

                    {form.location && (
                        <div className="rounded-[1.5rem] border-2 border-blue-100 bg-blue-50/30 p-5 space-y-4 sm:rounded-[2rem] sm:p-6">
                            <div className="flex items-center gap-2 text-blue-600">
                                <MapPin size={18} />
                                <span className="text-xs font-black uppercase tracking-widest">Delivery Route</span>
                            </div>
                            <div className="text-sm font-bold text-slate-900 line-clamp-2 leading-relaxed">
                                {form.location}
                            </div>
                            <div className="flex justify-between items-end border-t border-blue-100 pt-4">
                                <div className="space-y-1">
                                    <div className="text-[10px] uppercase font-black tracking-widest text-slate-400">Distance</div>
                                    <div className="text-sm font-bold text-slate-900">{form.distance} km</div>
                                </div>
                                <div className="text-right space-y-1">
                                    <div className="text-[10px] uppercase font-black tracking-widest text-slate-400">Total Fee</div>
                                    <div className="text-xl font-black text-blue-600">{(form.delivery_fee / 100).toFixed(2)}</div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="relative min-h-[320px] overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-50 sm:min-h-[400px] sm:rounded-[2.5rem]">
                    <DeliveryMapSelector 
                        hotspots={hotspots}
                        onLocationSelect={(address, distance, coords) => onFormChange({
                            ...form,
                            location: address,
                            distance: distance.toFixed(2),
                            delivery_fee: Math.round(distance * DELIVERY_FEE_PER_KM),
                            latitude: coords.lat,
                            longitude: coords.lng
                        })} 
                    />
                </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:mt-8 sm:flex-row sm:gap-4 sm:pt-6">
                <button 
                    type="button" 
                    onClick={onClose}
                    className="flex-1 rounded-2xl border border-slate-200 py-3.5 text-sm font-bold text-slate-400 transition-all hover:bg-slate-50 hover:text-slate-600 sm:py-4"
                >
                    Back to Order
                </button>
                <button 
                    type="submit"
                    className="flex-[2] rounded-2xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 hover:shadow-blue-300 sm:py-4"
                >
                    Confirm Delivery Plan
                </button>
            </div>
        </form>
      </div>
    </div>
  );
}
