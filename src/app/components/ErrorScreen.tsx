import { useNavigate, useRouteError, isRouteErrorResponse } from "react-router";
import { AlertTriangle, RefreshCcw, Home, ChevronRight, ChevronDown, Terminal } from "lucide-react";
import { useState } from "react";
import errorIllustration from "../../assets/error_illustration.png";

export default function ErrorScreen({ manualError }: { manualError?: any }) {
  console.log("ErrorScreen: Component Mounting. ManualError:", manualError);
  const [showTechnical, setShowTechnical] = useState(false);

  let error = manualError;
  let errorMessage = "An unexpected application error occurred.";
  let errorSubmessage = "We're sorry for the inconvenience. Our team has been notified.";
  let technicalDetails = "";

  if (error instanceof Error) {
    errorMessage = "Application Crash";
    errorSubmessage = "A critical error occurred while rendering this page.";
    technicalDetails = error.stack || error.message;
  } else if (error && typeof error === 'object') {
    technicalDetails = JSON.stringify(error, null, 2);
  } else if (typeof error === 'string') {
    technicalDetails = error;
  }

  const handleReset = () => {
    window.location.reload();
  };

  const handleGoHome = () => {
    window.location.href = "/";
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#07090d] p-6 text-slate-100">
      {/* Abstract Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -left-1/4 top-0 h-[600px] w-[600px] rounded-full bg-red-900/10 blur-[120px]" />
        <div className="absolute -right-1/4 bottom-0 h-[600px] w-[600px] rounded-full bg-amber-900/5 blur-[120px]" />
      </div>

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        {/* Illustration Container */}
        <div className="relative mb-8 flex h-48 w-48 items-center justify-center sm:h-64 sm:w-64">
           <div className="absolute inset-0 scale-125 rounded-full bg-red-600/5 blur-3xl" />
           <img 
            src={errorIllustration} 
            alt="Error Illustration" 
            className="relative h-full w-full object-contain animate-[float_6s_ease-in-out_infinite]"
           />
           <div className="absolute -bottom-2 flex h-10 w-10 items-center justify-center rounded-2xl bg-red-500/20 text-red-400 backdrop-blur-xl border border-red-500/30">
              <AlertTriangle size={20} />
           </div>
        </div>

        {/* Message */}
        <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
            {errorMessage}
        </h1>
        <p className="mt-4 text-base font-medium text-slate-400 sm:text-lg max-w-md">
            {errorSubmessage}
        </p>

        {/* Actions */}
        <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <button 
                onClick={handleReset}
                className="group relative flex items-center justify-center gap-2 rounded-2xl bg-red-600 px-8 py-4 text-sm font-bold text-white transition-all hover:bg-red-700 hover:shadow-[0_0_20px_rgba(220,38,38,0.3)] active:scale-95"
            >
                <RefreshCcw size={18} className="group-hover:rotate-180 transition-transform duration-500" />
                Try Again
            </button>
            <button 
                onClick={handleGoHome}
                className="flex items-center justify-center gap-2 rounded-2xl bg-slate-800 px-8 py-4 text-sm font-bold text-white transition-all hover:bg-white hover:text-slate-900 active:scale-95"
            >
                <Home size={18} />
                Dashboard
            </button>
        </div>

        {/* Technical Details Toggle */}
        {technicalDetails && (
          <div className="mt-12 w-full">
            <button 
                onClick={() => setShowTechnical(!showTechnical)}
                className="flex items-center gap-2 mx-auto text-xs font-black uppercase tracking-[0.2em] text-slate-600 hover:text-slate-400 transition-colors"
            >
                <Terminal size={14} />
                Technical Details
                {showTechnical ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
            
            {showTechnical && (
              <div className="mt-4 rounded-[2rem] border border-slate-800 bg-slate-900/50 p-6 text-left backdrop-blur-sm animate-[slide-down_0.3s_ease-out]">
                <pre className="overflow-x-auto text-[10px] font-mono text-slate-500 leading-relaxed custom-scrollbar">
                    {technicalDetails}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />
    </div>
  );
}
