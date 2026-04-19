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

  // Log error to console for debugging as requested
  if (technicalDetails) {
    console.error("Application Crash Technical Details:", technicalDetails);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black p-8 text-white">
      <div className="w-full max-w-lg space-y-8 text-center">
        <div className="space-y-4">
          <p className="text-sm font-black uppercase tracking-[0.3em] text-red-500">System Error</p>
          <h1 className="text-4xl font-black tracking-tighter sm:text-6xl uppercase">
              {errorMessage}
          </h1>
          <p className="mx-auto max-w-sm text-sm font-medium text-slate-400">
              {errorSubmessage}
          </p>
        </div>

        <div className="flex flex-col gap-3 pt-8">
            <button 
                onClick={handleReset}
                className="w-full rounded-full bg-white py-4 text-sm font-black uppercase tracking-widest text-black transition-all hover:bg-slate-200 active:scale-95"
            >
                Retry System
            </button>
            <button 
                onClick={handleGoHome}
                className="w-full rounded-full border border-slate-800 py-4 text-sm font-black uppercase tracking-widest text-slate-400 transition-all hover:border-slate-600 hover:text-white active:scale-95"
            >
                Return to Command
            </button>
        </div>

        <p className="pt-12 text-[10px] font-bold uppercase tracking-widest text-slate-800">
          Error log transmitted to developer console.
        </p>
      </div>
    </div>
  );
}
