import React, { useState, useEffect } from 'react';
import { Wifi, Clock, User, Terminal } from 'lucide-react';
import * as S from '../pages/POSTerminalV3.styles';

interface SystemStatusHeaderV3Props {
    cashierName: string;
    terminalId: string;
}

export const SystemStatusHeaderV3: React.FC<SystemStatusHeaderV3Props> = ({
    cashierName,
    terminalId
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
                    <Terminal size={16} className="text-blue-600" />
                    <span className="text-xs font-black uppercase tracking-widest text-slate-900">WareSense POS</span>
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
                <div className="flex items-center gap-2 text-emerald-500">
                    <Wifi size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Connected</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500">
                    <Clock size={14} />
                    <span className="text-[10px] font-bold uppercase tracking-widest tabular-nums">{time}</span>
                </div>
            </div>
        </S.Header>
    );
};
