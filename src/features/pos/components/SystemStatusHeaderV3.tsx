import React, { useState, useEffect } from "react";
import {
	faWifi,
	faClock,
	faUser,
	faTerminal,
	faRightFromBracket,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as S from "../pages/POSTerminalV3.styles";

interface SystemStatusHeaderV3Props {
	cashierName: string;
	terminalId: string;
	onLogout?: () => void;
	onTimeOut?: () => void;
}

export const SystemStatusHeaderV3: React.FC<SystemStatusHeaderV3Props> = ({
	cashierName,
	terminalId,
	onLogout,
	onTimeOut,
}) => {
	const [time, setTime] = useState(new Date().toLocaleTimeString());

	useEffect(() => {
		const timer = setInterval(
			() => setTime(new Date().toLocaleTimeString()),
			1000,
		);
		return () => clearInterval(timer);
	}, []);

	return (
		<S.Header>
			<div className="flex items-center gap-6">
				<div className="flex items-center gap-2 text-slate-700">
					<div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shadow-inner">
						<FontAwesomeIcon icon={faUser} style={{ fontSize: "14px" }} />
					</div>
					<div className="flex flex-col">
						<span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
							Cashier
						</span>
						<span className="text-xs font-bold text-slate-900">
							{cashierName}
						</span>
					</div>
				</div>
				<div className="h-6 w-px bg-slate-200"></div>
				<div className="flex items-center gap-2 text-slate-700">
					<FontAwesomeIcon
						icon={faTerminal}
						style={{ fontSize: "14px" }}
						className="text-slate-400"
					/>
					<div className="flex flex-col">
						<span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
							Terminal
						</span>
						<span className="text-xs font-bold text-slate-900">
							{terminalId}
						</span>
					</div>
				</div>
			</div>

			<div className="flex items-center gap-6">
				<div className="flex items-center gap-2 text-slate-700">
					<FontAwesomeIcon icon={faWifi} style={{ fontSize: "14px" }} />
					<span className="text-[10px] font-bold uppercase tracking-widest">
						Connected
					</span>
				</div>
				<div className="flex items-center gap-2 text-slate-600">
					<FontAwesomeIcon icon={faClock} style={{ fontSize: "14px" }} />
					<span className="text-[10px] font-bold uppercase tracking-widest tabular-nums">
						{time}
					</span>
				</div>
				{onTimeOut && (
					<button
						onClick={onTimeOut}
						title="Shift Time Out / Clock Out"
						className="ml-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-600 transition-all hover:bg-red-100"
					>
						<FontAwesomeIcon icon={faClock} style={{ fontSize: "14px" }} />
						<span className="text-[9px] font-black uppercase tracking-widest">
							Time Out
						</span>
					</button>
				)}
				{onLogout && (
					<button
						onClick={onLogout}
						title="Sign Out / Terminate Session"
						className="ml-2 flex items-center gap-2 rounded-lg border border-slate-900 bg-black px-3 py-2 text-white transition-all hover:bg-slate-950"
					>
						<FontAwesomeIcon
							icon={faRightFromBracket}
							style={{ fontSize: "14px" }}
						/>
						<span className="text-[9px] font-black uppercase tracking-widest">
							Exit
						</span>
					</button>
				)}
			</div>
		</S.Header>
	);
};
