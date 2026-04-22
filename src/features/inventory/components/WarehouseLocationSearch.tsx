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
}

interface WarehouseLocationSearchProps {
	value: string;
	onSelect: (address: string, lat: string, lon: string) => void;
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
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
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
			// Added namedetails=1 to get specific landmark names if available
			const response = await fetch(
				`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(text)}&addressdetails=1&namedetails=1&limit=10`,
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
		onSelect(result.display_name, result.lat, result.lon);
	};

	const formatLandmarkType = (type?: string) => {
		if (!type) return "";
		return type.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
	};

	return (
		<div className="relative w-full" ref={dropdownRef}>
			<div className="relative">
				<div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
					{isLoading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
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
				<div className="absolute z-[60] mt-2 w-full overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl shadow-slate-200/50">
					<div className="max-h-80 overflow-y-auto custom-scrollbar">
						{results.map((result) => {
							const isLandmark = result.class && !["place", "boundary", "highway"].includes(result.class);
							return (
								<button
									key={result.place_id}
									onClick={() => handleSelect(result)}
									className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-slate-50 border-b border-slate-50 last:border-0"
								>
									<MapPin 
										size={16} 
										className={cn(
											"mt-0.5 shrink-0 transition-colors",
											isLandmark ? "text-amber-500" : "text-blue-500"
										)} 
									/>
									<div className="flex flex-col gap-0.5">
										<div className="flex items-center gap-2">
											<span className="text-[11px] font-black leading-relaxed text-slate-700">
												{result.display_name.split(',')[0]}
											</span>
											{isLandmark && (
												<span className="px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-600 text-[8px] font-black uppercase tracking-tighter">
													{formatLandmarkType(result.type)}
												</span>
											)}
										</div>
										<span className="text-[9px] font-bold text-slate-400 line-clamp-1">
											{result.display_name.split(',').slice(1).join(',').trim()}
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
