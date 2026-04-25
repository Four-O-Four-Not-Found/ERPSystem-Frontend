import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHammer } from "@fortawesome/free-solid-svg-icons";

interface Spark {
	id: string | number;
	x: number;
	y: number;
	angle: number;
}

interface HammerNailLoadingProps {
	isComplete?: boolean;
	onFinished?: () => void;
}

export function HammerNailLoading({
	isComplete,
	onFinished,
}: HammerNailLoadingProps) {
	const [nailDepth, setNailDepth] = useState(0);
	const [sparks, setSparks] = useState<Spark[]>([]);

	const maxDepth = 40;
	const depthPerHit = 8;

	const triggerImpact = useCallback(() => {
		setNailDepth((prev) => {
			if (prev >= maxDepth) return prev;
			const nextDepth = Math.min(prev + depthPerHit, maxDepth);

			// Generate sparks at the current impact point
			// We use prev here because that's where the nail was when hit
			const impactId = Math.random().toString(36).substring(2, 9);
			const newSparks: Spark[] = Array.from({ length: 6 }).map((_, i) => ({
				id: `${impactId}-${i}` as any, // Cast to any to satisfy Spark interface id: number if needed, or change interface
				x: 50,
				y: 60 - prev,
				angle: i * 60 + Math.random() * 30,
			}));

			setSparks((s) => [...s, ...newSparks]);

			setTimeout(() => {
				setSparks((s) =>
					s.filter((spark) => !newSparks.find((ns) => ns.id === spark.id)),
				);
			}, 600);

			return nextDepth;
		});
	}, [maxDepth, depthPerHit]);

	// Use a ref for the latest impact function to avoid dependency loops in interval
	const impactRef = useRef(triggerImpact);
	useEffect(() => {
		impactRef.current = triggerImpact;
	}, [triggerImpact]);

	useEffect(() => {
		if (isComplete) {
			const timer = setInterval(() => {
				setNailDepth((prev) => {
					if (prev >= maxDepth) {
						clearInterval(timer);
						onFinished?.();
						return prev;
					}
					return Math.min(prev + depthPerHit, maxDepth);
				});
			}, 150);
			return () => clearInterval(timer);
		}
	}, [isComplete, onFinished]);

	// Main hammering loop - Synced with 0.9s duration and 0.15 impact time
	useEffect(() => {
		if (isComplete || nailDepth >= maxDepth) return;

		// Initial delay to hit at the first 135ms (15% of 900ms)
		const startTimeout = setTimeout(() => {
			impactRef.current();

			const interval = setInterval(() => {
				impactRef.current();
			}, 900);

			return () => clearInterval(interval);
		}, 135);

		return () => clearTimeout(startTimeout);
	}, [isComplete, nailDepth >= maxDepth]);

	return (
		<div className="relative flex flex-col items-center justify-center p-12 scale-150">
			<svg
				width="200"
				height="200"
				viewBox="0 0 100 100"
				className="overflow-visible"
			>
				<defs>
					<linearGradient id="hammer-head" x1="0%" y1="0%" x2="0%" y2="100%">
						<stop offset="0%" stopColor="#94a3b8" />
						<stop offset="100%" stopColor="#475569" />
					</linearGradient>
					<linearGradient id="hammer-handle" x1="0%" y1="0%" x2="0%" y2="100%">
						<stop offset="0%" stopColor="#78350f" />
						<stop offset="100%" stopColor="#451a03" />
					</linearGradient>
					<linearGradient id="nail-grad" x1="0%" y1="0%" x2="100%" y2="0%">
						<stop offset="0%" stopColor="#cbd5e1" />
						<stop offset="100%" stopColor="#94a3b8" />
					</linearGradient>
					<filter id="glow">
						<feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
						<feMerge>
							<feMergeNode in="coloredBlur" />
							<feMergeNode in="SourceGraphic" />
						</feMerge>
					</filter>
				</defs>

				{/* Ground/Surface with subtle shadow */}
				<rect
					x="15"
					y="80"
					width="70"
					height="1"
					fill="currentColor"
					className="text-border opacity-50"
				/>
				<line
					x1="15"
					y1="80"
					x2="85"
					y2="80"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					className="text-foreground/20"
				/>

				{/* Nail */}
				<motion.g
					animate={{ y: nailDepth }}
					transition={{ type: "spring", stiffness: 400, damping: 15 }}
				>
					{/* Nail Head */}
					<rect
						x="42"
						y="55"
						width="16"
						height="3"
						rx="1.5"
						fill="url(#nail-grad)"
					/>
					{/* Nail Body */}
					<path d="M48 58 L52 58 L51 80 L49 80 Z" fill="#64748b" />
				</motion.g>

				{/* Hammer */}
				<motion.g
					initial={{ rotate: -45, x: 5, y: -5 }}
					animate={{
						rotate: [-45, 35, -45],
						x: [5, 0, 5],
						y: [-5, 5, -5],
					}}
					transition={{
						duration: 0.9,
						repeat: Infinity,
						ease: [0.4, 0, 0.2, 1],
						times: [0, 0.15, 1],
					}}
					style={{ originX: "80px", originY: "40px" }}
				>
					<foreignObject x="10" y="10" width="50" height="50">
						<div className="flex h-full w-full items-center justify-center rotate-[-135deg]">
							<FontAwesomeIcon
								icon={faHammer}
								className="h-full w-full text-slate-600 drop-shadow-md"
								style={{
									filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))",
									color: "var(--primary, #475569)",
								}}
							/>
						</div>
					</foreignObject>
				</motion.g>

				{/* Sparks */}
				<AnimatePresence>
					{sparks.map((spark) => (
						<motion.rect
							key={spark.id}
							initial={{
								x: spark.x,
								y: 60 - nailDepth,
								opacity: 1,
								scale: 1,
								rotate: spark.angle,
							}}
							animate={{
								x: spark.x + Math.cos((spark.angle * Math.PI) / 180) * 40,
								y:
									60 -
									nailDepth -
									Math.abs(Math.sin((spark.angle * Math.PI) / 180)) * 20,
								opacity: 0,
								scale: 0.5,
								rotate: spark.angle + 180,
							}}
							exit={{ opacity: 0 }}
							transition={{ duration: 0.4, ease: "easeOut" }}
							width="4"
							height="1"
							rx="0.5"
							fill="#fcd34d"
							filter="url(#glow)"
						/>
					))}
				</AnimatePresence>
			</svg>

			<div className="mt-6 flex flex-col items-center gap-2">
				<div className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/80 animate-pulse">
					{nailDepth >= maxDepth ? "Workspace ready" : "Building Environment"}
				</div>
				<div className="h-1 w-32 overflow-hidden rounded-full bg-border/40">
					<motion.div
						className="h-full bg-primary"
						initial={{ width: 0 }}
						animate={{ width: `${(nailDepth / maxDepth) * 100}%` }}
						transition={{ type: "spring", stiffness: 100, damping: 20 }}
					/>
				</div>
			</div>
		</div>
	);
}

function ImpactTrigger({
	onImpact,
	nailDepth,
	maxDepth,
}: {
	onImpact: () => void;
	nailDepth: number;
	maxDepth: number;
}) {
	useEffect(() => {
		if (nailDepth >= maxDepth) return;

		// Cycle every 1s (matching hammer animation)
		// The hit happens around 200ms into the 1s cycle
		const interval = setInterval(() => {
			onImpact();
		}, 1000);

		return () => clearInterval(interval);
	}, [onImpact, nailDepth, maxDepth]);

	return null;
}
