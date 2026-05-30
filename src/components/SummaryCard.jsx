
export const SummaryCard = ({ title, value, icon: Icon, color = "orange", description }) => {
  const colorClasses = {
    orange: {
      bg: "bg-orange-50 dark:bg-orange-950/20 border-orange-200/60 dark:border-orange-900/50",
      iconBg: "bg-orange-500 text-white shadow-orange-500/20",
      text: "text-orange-600 dark:text-orange-400"
    },
    green: {
      bg: "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200/60 dark:border-emerald-900/50",
      iconBg: "bg-emerald-500 text-white shadow-emerald-500/20",
      text: "text-emerald-600 dark:text-emerald-400"
    },
    blue: {
      bg: "bg-sky-50 dark:bg-sky-950/20 border-sky-200/60 dark:border-sky-900/50",
      iconBg: "bg-sky-500 text-white shadow-sky-500/20",
      text: "text-sky-600 dark:text-sky-400"
    },
    red: {
      bg: "bg-rose-50 dark:bg-rose-950/20 border-rose-200/60 dark:border-rose-900/50",
      iconBg: "bg-rose-500 text-white shadow-rose-500/20",
      text: "text-rose-600 dark:text-rose-400"
    },
    purple: {
      bg: "bg-purple-50 dark:bg-purple-950/20 border-purple-200/60 dark:border-purple-900/50",
      iconBg: "bg-purple-500 text-white shadow-purple-500/20",
      text: "text-purple-600 dark:text-purple-400"
    }
  };

  const currentStyle = colorClasses[color] || colorClasses.orange;

  return (
    <div className={`p-5 rounded-2xl border ${currentStyle.bg} shadow-sm flex items-center justify-between`}>
      <div className="flex flex-col gap-1">
        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          {title}
        </span>
        <span className="text-2xl font-black text-slate-800 dark:text-white leading-tight">
          {value}
        </span>
        {description && (
          <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
            {description}
          </span>
        )}
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-md ${currentStyle.iconBg}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
};

export default SummaryCard;
