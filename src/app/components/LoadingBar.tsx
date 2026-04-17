import { useEffect, useState } from "react";

export default function LoadingBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setProgress(20), 100);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return prev;
        const diff = Math.random() * 10;
        return Math.min(prev + diff, 95);
      });
    }, 400);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] h-1 w-full bg-slate-100/50 backdrop-blur-sm">
      <div
        className="h-full bg-[linear-gradient(90deg,#166534_0%,#22c55e_50%,#dc2626_100%)] transition-all duration-500 ease-out"
        style={{ width: `${progress}%`, boxShadow: "0 0 10px rgba(34, 197, 94, 0.4)" }}
      />
    </div>
  );
}
