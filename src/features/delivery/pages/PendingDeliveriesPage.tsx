import {
	Clock3,
	MapPinned,
	PackageCheck,
	Phone,
	Route,
	Truck,
} from "lucide-react";

const mockDeliveries = [
	{
		id: "DEL-24091",
		customer: "Northside Builders",
		location: "Quezon Ave. Extension",
		window: "09:00 AM - 11:00 AM",
		items: 12,
		contact: "0917 245 1180",
		status: "Ready to Load",
	},
	{
		id: "DEL-24094",
		customer: "Ramos Hardware Supply",
		location: "C5 Service Road",
		window: "11:30 AM - 01:00 PM",
		items: 8,
		contact: "0922 884 5511",
		status: "Awaiting Dispatch",
	},
	{
		id: "DEL-24102",
		customer: "Metro Steel Works",
		location: "Marikina Industrial Park",
		window: "02:00 PM - 04:00 PM",
		items: 19,
		contact: "0918 773 2094",
		status: "Priority Route",
	},
];

export default function PendingDeliveriesPage() {
	return (
		<div
			className="min-h-full bg-[linear-gradient(180deg,#f8fbff_0%,#eef4fb_100%)] px-3 py-4 sm:px-6 sm:py-6 lg:px-8"
			style={{ fontFamily: '"Poppins", "Inter", ui-sans-serif, system-ui, sans-serif' }}
		>
			<div className="mx-auto max-w-6xl space-y-6">
				<section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_18px_60px_rgba(8,28,61,0.08)]">
					<div className="bg-[linear-gradient(135deg,#0B2345_0%,#123A6B_100%)] px-5 py-6 text-white sm:px-8 sm:py-7">
						<div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
							<div className="space-y-3">
								<div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.22em] text-white/80">
									<Truck size={14} />
									Driver Terminal
								</div>
								<div>
									<h1 className="text-2xl font-black tracking-tight sm:text-4xl">
										Pending Deliveries
									</h1>
									<p className="mt-2 max-w-2xl text-sm font-medium leading-relaxed text-white/75 sm:text-base">
										Mock delivery queue for driver accounts. Review assigned stops,
										contact details, and route windows before dispatch.
									</p>
								</div>
							</div>

							<div className="grid grid-cols-1 gap-3 text-[#0B2345] sm:grid-cols-3">
								{[
									{ label: "Assigned Stops", value: "03" },
									{ label: "Priority Loads", value: "01" },
									{ label: "Route Window", value: "Today" },
								].map((item) => (
									<div
										key={item.label}
										className="rounded-2xl border border-white/25 bg-white px-4 py-4 text-center shadow-sm"
									>
										<div className="text-xl font-black">{item.value}</div>
										<div className="mt-1 text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
											{item.label}
										</div>
									</div>
								))}
							</div>
						</div>
					</div>
				</section>

				<section className="grid gap-4 md:grid-cols-3">
					{[
						{
							icon: Clock3,
							label: "Next Load",
							value: "09:00 AM",
							desc: "Truck bay preparation",
						},
						{
							icon: Route,
							label: "Route Cluster",
							value: "North Loop",
							desc: "3 scheduled drop points",
						},
						{
							icon: PackageCheck,
							label: "Ready Items",
							value: "39 Units",
							desc: "Packed and awaiting release",
						},
					].map((item) => (
						<div
							key={item.label}
							className="rounded-[1.6rem] border border-slate-200 bg-white p-4 shadow-[0_14px_40px_rgba(8,28,61,0.06)] sm:p-5"
						>
							<div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0B2345]/8 text-[#0B2345]">
								<item.icon size={20} />
							</div>
							<div className="mt-4 text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">
								{item.label}
							</div>
							<div className="mt-1 text-2xl font-black tracking-tight text-slate-950">
								{item.value}
							</div>
							<div className="mt-1 text-sm font-medium text-slate-500">
								{item.desc}
							</div>
						</div>
					))}
				</section>

				<section className="space-y-4">
					{mockDeliveries.map((delivery) => (
						<article
							key={delivery.id}
							className="rounded-[1.75rem] border border-slate-200 bg-white p-4 shadow-[0_16px_45px_rgba(8,28,61,0.06)] sm:p-6"
						>
							<div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
								<div className="space-y-4">
									<div className="flex flex-wrap items-center gap-3">
										<span className="rounded-full bg-[#0B2345] px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-white">
											{delivery.id}
										</span>
										<span className="rounded-full bg-[#0B2345]/8 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-[#0B2345]">
											{delivery.status}
										</span>
									</div>

									<div>
										<h2 className="text-xl font-black tracking-tight text-slate-950 sm:text-2xl">
											{delivery.customer}
										</h2>
										<p className="mt-1 text-sm font-medium text-slate-500">
											Mockup delivery assignment for logistics staff.
										</p>
									</div>

									<div className="grid gap-3 sm:grid-cols-3">
										<div className="flex items-start gap-3 rounded-2xl bg-slate-50 px-4 py-3">
											<MapPinned size={18} className="mt-0.5 text-[#0B2345]" />
											<div>
												<div className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
													Drop Location
												</div>
												<div className="mt-1 text-sm font-semibold text-slate-900">
													{delivery.location}
												</div>
											</div>
										</div>
										<div className="flex items-start gap-3 rounded-2xl bg-slate-50 px-4 py-3">
											<Clock3 size={18} className="mt-0.5 text-[#0B2345]" />
											<div>
												<div className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
													Time Window
												</div>
												<div className="mt-1 text-sm font-semibold text-slate-900">
													{delivery.window}
												</div>
											</div>
										</div>
										<div className="flex items-start gap-3 rounded-2xl bg-slate-50 px-4 py-3">
											<Phone size={18} className="mt-0.5 text-[#0B2345]" />
											<div>
												<div className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
													Receiver
												</div>
												<div className="mt-1 text-sm font-semibold text-slate-900">
													{delivery.contact}
												</div>
											</div>
										</div>
									</div>
								</div>

								<div className="min-w-0 rounded-[1.5rem] border border-slate-200 bg-[#f8fbff] p-4 sm:min-w-[220px] sm:p-5">
									<div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
										Load Summary
									</div>
									<div className="mt-2 text-3xl font-black tracking-tight text-[#0B2345]">
										{delivery.items}
									</div>
									<div className="text-sm font-medium text-slate-500">
										Items prepared for delivery
									</div>

									<div className="mt-5 space-y-2">
										<button
											type="button"
											className="w-full rounded-2xl bg-[#0B2345] px-4 py-3 text-sm font-black uppercase tracking-[0.14em] text-white"
										>
											View Delivery Slip
										</button>
										<button
											type="button"
											className="w-full rounded-2xl border border-[#0B2345]/12 bg-white px-4 py-3 text-sm font-black uppercase tracking-[0.14em] text-[#0B2345]"
										>
											Mark As Loaded
										</button>
									</div>
								</div>
							</div>
						</article>
					))}
				</section>
			</div>
		</div>
	);
}
