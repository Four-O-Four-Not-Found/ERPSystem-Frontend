import React, { useState } from "react";
import { faPlus, faDownload } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "../../../app/components/ui/card";
import { Button } from "../../../app/components/ui/button";
import {
	Tabs,
	TabsList,
	TabsTrigger,
} from "../../../app/components/ui/tabs";
import { DataTable } from "../../../app/components/ui/DataTable";
import Badge from "../../../app/components/ui/badge";

interface Order {
	id: string;
	customer: string;
	date: string;
	status: "Pending" | "Confirmed" | "Shipped";
	total: number;
}

const mockOrders: Order[] = [
	{ id: "ORD-001", customer: "John Doe", date: "2026-04-20", status: "Pending", total: 1250.0 },
	{ id: "ORD-002", customer: "Jane Smith", date: "2026-04-19", status: "Confirmed", total: 4500.25 },
	{ id: "ORD-003", customer: "Robert Brown", date: "2026-04-18", status: "Shipped", total: 890.0 },
	{ id: "ORD-004", customer: "Alice Johnson", date: "2026-04-20", status: "Confirmed", total: 2100.5 },
	{ id: "ORD-005", customer: "Charlie Davis", date: "2026-04-17", status: "Shipped", total: 320.75 },
];

export default function DesignShowcase() {
	const [activeFilter, setActiveFilter] = useState("all");

	const columns = [
		{ header: "Order ID", accessorKey: "id" },
		{ header: "Customer Name", accessorKey: "customer" },
		{ header: "Order Date", accessorKey: "date" },
		{
			header: "Status",
			accessorKey: "status",
			cell: ({ row }: { row: Order }) => {
				const variantMap: Record<string, "warning" | "success" | "info"> = {
					Pending: "warning",
					Confirmed: "info",
					Shipped: "success",
				};
				return <Badge variant={variantMap[row.status]}>{row.status}</Badge>;
			},
		},
		{
			header: "Total",
			accessorKey: "total",
			cell: ({ row }: { row: Order }) => (
				<span className="font-mono font-bold text-primary/80">
					₱{row.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
				</span>
			),
		},
	];

	const filteredData =
		activeFilter === "all"
			? mockOrders
			: mockOrders.filter((o) => o.status.toLowerCase() === activeFilter);

	return (
		<div className="mx-auto max-w-7xl space-y-12 p-8">
			<header className="space-y-2">
				<h1 className="text-4xl font-black uppercase tracking-tight text-foreground">
					Design_Core_System
				</h1>
				<p className="font-medium text-muted-foreground">
					Neutral premium interface showcase
				</p>
			</header>

			<section className="space-y-6">
				<div className="flex items-center justify-between gap-4">
					<h2 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground">
						Order_Registry_Module
					</h2>
					<div className="flex gap-3">
						<Button icon={faPlus}>Add New Order</Button>
						<Button variant="secondary" icon={faDownload}>
							Export Registry
						</Button>
					</div>
				</div>

				<Tabs value={activeFilter} onValueChange={setActiveFilter}>
					<TabsList>
						<TabsTrigger value="all">Global_View</TabsTrigger>
						<TabsTrigger value="pending">Pending</TabsTrigger>
						<TabsTrigger value="confirmed">Confirmed</TabsTrigger>
						<TabsTrigger value="shipped">Shipped</TabsTrigger>
					</TabsList>

					<div className="mt-6">
						<DataTable
							data={filteredData}
							columns={columns}
							searchPlaceholder="Search Orders..."
						/>
					</div>
				</Tabs>
			</section>

			<section className="grid grid-cols-1 gap-8 md:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle className="text-xs font-black uppercase tracking-widest text-muted-foreground">
							Component_Matrix
						</CardTitle>
						<CardDescription>
							Visual verification of atomic UI elements.
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-8">
						<div className="space-y-3">
							<span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">
								Button_Variants
							</span>
							<div className="flex flex-wrap gap-4">
								<Button size="sm">Small Action</Button>
								<Button>Default Action</Button>
								<Button variant="secondary">Secondary Action</Button>
								<Button variant="outline">Outline Action</Button>
								<Button variant="ghost">Ghost Action</Button>
							</div>
						</div>

						<div className="space-y-3">
							<span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50">
								Status_Indicators
							</span>
							<div className="flex flex-wrap gap-4">
								<Badge variant="success">Operational</Badge>
								<Badge variant="warning">Maintenance</Badge>
								<Badge variant="danger">System Failure</Badge>
								<Badge variant="info">Synchronizing</Badge>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card className="relative overflow-hidden bg-primary text-white">
					<div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),transparent)]" />
					<CardHeader>
						<CardTitle className="text-xs font-black uppercase tracking-widest text-white/60">
							Executive_Summary
						</CardTitle>
						<CardDescription className="text-white/50">
							Real-time operational liquidity overview.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="text-5xl font-black tracking-tighter">₱42.8M</div>
						<div className="mt-4 flex items-center gap-2">
							<Badge className="border-white/15 bg-white/10 text-white">
								+12.5%
							</Badge>
							<span className="text-[10px] font-bold uppercase tracking-widest text-white/45">
								Growth Index
							</span>
						</div>
					</CardContent>
				</Card>
			</section>
		</div>
	);
}
