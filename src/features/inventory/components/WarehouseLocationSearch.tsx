import { useState, useEffect, useRef } from "react";
import { Search, MapPin, Loader2 } from "lucide-react";
import * as B from "../../../core/styles/BaseComponents.styles";
import { cn } from "../../../app/components/ui/utils";

interface LocationResult {
	place_id: number;
	display_name: string;
	lat: string;
	lon: string;
	class?: string;
	type?: string;
	name?: string;
	address?: {
		suburb?: string;
		neighbourhood?: string;
		village?: string;
		town?: string;
		city?: string;
		[key: string]: any;
	};
	namedetails?: {
		name?: string;
		[key: string]: any;
	};
}

interface WarehouseLocationSearchProps {
	value: string;
	onSelect: (
		address: string,
		lat: string,
		lon: string,
		fullResult?: LocationResult,
	) => void;
	placeholder?: string;
}

export default function WarehouseLocationSearch({
	value,
	onSelect,
	placeholder = "Search for a location...",
}: WarehouseLocationSearchProps) {
	const [query, setQuery] = useState(value);
	const [results, setResults] = useState<LocationResult[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [isOpen, setIsOpen] = useState(false);
	const dropdownRef = useRef<HTMLDivElement>(null);
	const searchTimeout = useRef<any>(null);

	useEffect(() => {
		setQuery(value);
	}, [value]);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (
				dropdownRef.current &&
				!dropdownRef.current.contains(event.target as Node)
			) {
				setIsOpen(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	const searchLocation = async (text: string) => {
		if (text.length < 3) {
			setResults([]);
			return;
		}

		setIsLoading(true);
		try {
			// Expanded viewbox bias for Southern/Central Cebu (123.2, 10.5, 124.1, 9.4) to include Moalboal
			const response = await fetch(
				`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(text)}&addressdetails=1&namedetails=1&limit=25&countrycodes=ph&viewbox=123.2,10.5,124.1,9.4`,
			);
			const data = await response.json();
			setResults(data);
			setIsOpen(data.length > 0);
		} catch (error) {
			console.error("Geocoding error:", error);
		} finally {
			setIsLoading(false);
		}
	};

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const text = e.target.value;
		setQuery(text);

		if (searchTimeout.current) clearTimeout(searchTimeout.current);
		searchTimeout.current = setTimeout(() => {
			searchLocation(text);
		}, 500);
	};

	const handleSelect = (result: LocationResult) => {
		setQuery(result.display_name);
		setIsOpen(false);
		onSelect(result.display_name, result.lat, result.lon, result);
	};

	const formatLandmarkType = (type?: string) => {
		if (!type) return "";
		return type.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
	};

	return (
		<div className="relative w-full" ref={dropdownRef}>
			<div className="relative">
				<div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
					{isLoading ? (
						<Loader2 size={16} className="animate-spin" />
					) : (
						<Search size={16} />
					)}
				</div>
				<B.Input
					placeholder={placeholder}
					value={query}
					onChange={handleInputChange}
					onFocus={() => results.length > 0 && setIsOpen(true)}
					className="pl-11"
				/>
			</div>

			{isOpen && results.length > 0 && (
				<div className="absolute z-[60] mt-2 w-full overflow-hidden rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl shadow-slate-200/50 dark:shadow-none">
					<div className="max-h-80 overflow-y-auto custom-scrollbar">
						{results.map((result) => {
							const isLandmark =
								result.class &&
								!["place", "boundary", "highway", "boundary"].includes(
									result.class,
								);
							const mainTitle =
								result.namedetails?.name || result.display_name.split(",")[0];
							const secondaryTitle = result.display_name
								.split(",")
								.slice(1)
								.join(",")
								.trim();

							return (
								<button
									key={result.place_id}
									onClick={() => handleSelect(result)}
									className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 border-b border-slate-50 dark:border-slate-800 last:border-0 group"
								>
									<div
										className={cn(
											"mt-0.5 h-8 w-8 rounded-full flex items-center justify-center shrink-0 transition-colors",
											isLandmark
												? "bg-amber-50 dark:bg-amber-950/20 text-amber-500 group-hover:bg-amber-100 dark:group-hover:bg-amber-900/30"
												: "bg-blue-50 dark:bg-blue-950/20 text-blue-500 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30",
										)}
									>
										<MapPin size={14} />
									</div>
									<div className="flex flex-col gap-0.5 min-w-0">
										<div className="flex items-center gap-2 flex-wrap">
											<span className="text-[11px] font-black leading-relaxed text-slate-700 dark:text-slate-300 truncate">
												{mainTitle}
											</span>
											{(isLandmark || result.type) && (
												<span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[8px] font-black uppercase tracking-tighter">
													{formatLandmarkType(result.type || result.class)}
												</span>
											)}
										</div>
										<span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 truncate">
											{secondaryTitle}
										</span>
									</div>
								</button>
							);
						})}
					</div>
				</div>
			)}
		</div>
	);
}
