import { Trophy, Medal } from "lucide-react";

export const TopProducerBadge = ({ type, name, count }) => {
  if (type === "today") {
    return (
      <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-amber-500/10 to-yellow-500/10 border border-amber-300/50 rounded-2xl shadow-sm">
        <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-yellow-500/20">
          <Medal className="w-7 h-7 stroke-[2.5]" />
        </div>
        <div className="flex flex-col">
          <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">
            Today's Top Producer 🥇
          </span>
          <span className="text-base font-bold text-slate-800 dark:text-white leading-tight mt-0.5">
            {name}
          </span>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
            {count.toLocaleString("en-IN")} Bricks made
          </span>
        </div>
      </div>
    );
  }

  // Cycle Top Producer
  return (
    <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-yellow-500/15 to-orange-500/10 border border-yellow-300/50 rounded-2xl shadow-md">
      <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-yellow-500/25">
        <Trophy className="w-7 h-7 stroke-[2.5] animate-bounce-slow" />
      </div>
      <div className="flex flex-col">
        <span className="text-[11px] font-bold text-amber-800 dark:text-yellow-400 uppercase tracking-wider">
          Cycle Champion 🏆
        </span>
        <span className="text-base font-bold text-slate-800 dark:text-white leading-tight mt-0.5">
          {name}
        </span>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
          {count.toLocaleString("en-IN")} Bricks total
        </span>
      </div>
    </div>
  );
};

// Add custom bounce animation for the trophy
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  @keyframes bounceSlow {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-3px); }
  }
  .animate-bounce-slow {
    animation: bounceSlow 2s ease-in-out infinite;
  }
`;
document.head.appendChild(styleSheet);

export default TopProducerBadge;
