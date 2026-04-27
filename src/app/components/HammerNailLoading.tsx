import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

interface Spark {
	id: string | number;
	x: number;
	y: number;
	angle: number;
}

interface HammerLoadingProps {
	isComplete?: boolean;
	onFinished?: () => void;
}

export function HammerNailLoading({
	isComplete,
	onFinished,
}: HammerLoadingProps) {
	const [sparks, setSparks] = useState<Spark[]>([]);
	const [impactCount, setImpactCount] = useState(0);
	const maxImpacts = 5;

	const triggerImpact = useCallback(() => {
		const impactId = Math.random().toString(36).substring(2, 9);
		const newSparks: Spark[] = Array.from({ length: 8 }).map((_, i) => ({
			id: `${impactId}-${i}` as any,
			x: 50,
			y: 80,
			angle: i * 45 + Math.random() * 20,
		}));

		setSparks((s) => [...s, ...newSparks]);
		setImpactCount((prev) => prev + 1);

		setTimeout(() => {
			setSparks((s) =>
				s.filter((spark) => !newSparks.find((ns) => ns.id === spark.id)),
			);
		}, 600);
	}, []);

	const impactRef = useRef(triggerImpact);
	useEffect(() => {
		impactRef.current = triggerImpact;
	}, [triggerImpact]);

	useEffect(() => {
		if (isComplete) {
			const timer = setInterval(() => {
				setImpactCount((prev) => {
					if (prev >= maxImpacts) {
						clearInterval(timer);
						onFinished?.();
						return prev;
					}
					impactRef.current();
					return prev + 1;
				});
			}, 150);
			return () => clearInterval(timer);
		}
	}, [isComplete, onFinished, maxImpacts]);

	useEffect(() => {
		if (isComplete || impactCount >= maxImpacts) return;

		const startTimeout = setTimeout(() => {
			impactRef.current();

			const interval = setInterval(() => {
				if (impactCount < maxImpacts) {
					impactRef.current();
				}
			}, 900);

			return () => clearInterval(interval);
		}, 135);

		return () => clearTimeout(startTimeout);
	}, [isComplete, impactCount, maxImpacts]);

	return (
		<div className="relative flex flex-col items-center justify-center p-8 sm:p-12 scale-[1.2] sm:scale-[1.8]">
			<svg
				width="200"
				height="200"
				viewBox="0 0 100 100"
				className="overflow-visible"
			>
				<defs>
					<linearGradient
						id="hammer-head-svg"
						x1="0%"
						y1="0%"
						x2="100%"
						y2="100%"
					>
						<stop offset="0%" stopColor="#94a3b8" />
						<stop offset="100%" stopColor="#475569" />
					</linearGradient>
					<linearGradient
						id="hammer-handle-svg"
						x1="0%"
						y1="0%"
						x2="100%"
						y2="100%"
					>
						<stop offset="0%" stopColor="#78350f" />
						<stop offset="100%" stopColor="#451a03" />
					</linearGradient>
					<filter id="glow-svg">
						<feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
						<feMerge>
							<feMergeNode in="coloredBlur" />
							<feMergeNode in="SourceGraphic" />
						</feMerge>
					</filter>
				</defs>

				{/* Ground Line (The "Flat") */}
				<line
					x1="20"
					y1="80"
					x2="80"
					y2="80"
					stroke="currentColor"
					strokeWidth="3"
					strokeLinecap="round"
					className="text-foreground/20"
				/>

				{/* Custom SVG Hammer (Re-oriented to strike with the head) */}
				<motion.g
					initial={{ rotate: -50, x: -10, y: -20 }}
					animate={{
						rotate: [-50, 40, -50],
						x: [-10, 5, -10],
						y: [-20, 10, -20],
					}}
					transition={{
						duration: 0.9,
						repeat: Infinity,
						ease: [0.4, 0, 0.2, 1],
						times: [0, 0.15, 1],
					}}
					style={{ originX: "20px", originY: "40px" }}
				>
					<g transform="translate(40, 40) rotate(45)">
						{/* Hammer Handle */}
						<rect
							x="-3"
							y="10"
							width="6"
							height="35"
							rx="3"
							fill="url(#hammer-handle-svg)"
						/>
						{/* Hammer Head */}
						<g transform="translate(0, 10)">
							{/* Metal Body */}
							<path
								d="M-15 -10 L15 -10 L18 -5 L18 5 L15 10 L-15 10 L-18 5 L-18 -5 Z"
								fill="url(#hammer-head-svg)"
							/>
							{/* Claw */}
							<path
								d="M-15 -10 Q -25 -10 -25 -20 L -20 -20 Q -20 -10 -15 -10"
								fill="#334155"
							/>
							{/* Striking Face */}
							<rect x="14" y="-7" width="6" height="14" rx="2" fill="#cbd5e1" />
						</g>
					</g>
				</motion.g>

				{/* Sparks from Ground Impact */}
				<AnimatePresence>
					{sparks.map((spark) => (
						<motion.rect
							key={spark.id}
							initial={{
								x: spark.x,
								y: 80,
								opacity: 1,
								scale: 1,
								rotate: spark.angle,
							}}
							animate={{
								x: spark.x + Math.cos((spark.angle * Math.PI) / 180) * 50,
								y: 80 - Math.abs(Math.sin((spark.angle * Math.PI) / 180)) * 30,
								opacity: 0,
								scale: 0.5,
								rotate: spark.angle + 180,
							}}
							exit={{ opacity: 0 }}
							transition={{ duration: 0.4, ease: "easeOut" }}
							width="5"
							height="1.5"
							rx="0.5"
							fill="#fbbf24"
							filter="url(#glow-svg)"
						/>
					))}
				</AnimatePresence>
			</svg>

			<div className="mt-6 flex flex-col items-center gap-2">
				<div className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/80 animate-pulse">
					{impactCount >= maxImpacts
						? "System Calibrated"
						: "Setting Foundations"}
				</div>
				<div className="h-1.5 w-32 overflow-hidden rounded-full bg-border/40">
					<motion.div
						className="h-full bg-primary"
						initial={{ width: 0 }}
						animate={{
							width: `${Math.min((impactCount / maxImpacts) * 100, 100)}%`,
						}}
						transition={{ type: "spring", stiffness: 100, damping: 20 }}
					/>
				</div>
			</div>
		</div>
	);
}
