import React, { useState, useEffect } from 'react';
import { Wifi, Clock, User, Terminal, LogOut } from 'lucide-react';
import * as S from '../pages/POSTerminalV3.styles';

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
    onTimeOut
}) => {
    const [time, setTime] = useState(new Date().toLocaleTimeString());

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <S.Header>
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                    <Terminal size={16} className="text-slate-950" />
                    <span className="text-xs font-black uppercase tracking-widest text-slate-950">WareSense POS</span>
                </div>
                <div className="h-4 w-px bg-slate-200" />
                <S.StatusIndicator>
                    <User size={14} />
                    <span>{cashierName}</span>
                </S.StatusIndicator>
                <S.StatusIndicator>
                    <Terminal size={14} />
                    <span>Terminal: {terminalId}</span>
                </S.StatusIndicator>
            </div>

            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-slate-700">
                    <Wifi size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Connected</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                    <Clock size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-widest tabular-nums">{time}</span>
                </div>
                {onTimeOut && (
                    <button 
                        onClick={onTimeOut}
                        title="Shift Time Out / Clock Out"
                        className="ml-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-red-600 transition-all hover:bg-red-100"
                    >
                        <Clock size={14} />
                        <span className="text-[9px] font-black uppercase tracking-widest">Time Out</span>
                    </button>
                )}
                {onLogout && (
                    <button 
                        onClick={onLogout}
                        title="Sign Out / Terminate Session"
                        className="ml-2 flex items-center gap-2 rounded-lg border border-slate-900 bg-black px-3 py-2 text-white transition-all hover:bg-slate-950"
                    >
                        <LogOut size={14} />
                        <span className="text-[9px] font-black uppercase tracking-widest">Exit</span>
                    </button>
                )}
            </div>
        </S.Header>
    );
};
