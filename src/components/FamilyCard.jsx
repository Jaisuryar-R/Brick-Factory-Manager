import React from "react";
import { Link } from "react-router-dom";
import { Phone, MapPin, Notebook, Eye, Edit, Trash2, AlertCircle } from "lucide-react";

export const FamilyCard = ({ 
  family, 
  stats = null, 
  onEdit, 
  onDelete 
}) => {
  const { familyId, name, phone, address, notes } = family;

  // Status badge styling
  const statusConfig = {
    green: {
      bg: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50",
      label: "Fully Settled"
    },
    yellow: {
      bg: "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border-amber-200 dark:border-amber-900/50",
      label: "Partial Pending"
    },
    red: {
      bg: "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 border-rose-200 dark:border-rose-900/50",
      label: "High Pending"
    }
  };

  const status = stats ? stats.status : "green";
  const currentStatus = statusConfig[status];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col gap-4">
      {/* Header: Name and Status */}
      <div className="flex justify-between items-start gap-2">
        <div className="flex flex-col">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white leading-tight">
            {name}
          </h3>
          {phone && (
            <a 
              href={`tel:${phone}`} 
              className="text-xs text-slate-500 hover:text-orange-500 font-semibold flex items-center gap-1 mt-1.5 w-fit"
            >
              <Phone className="w-3.5 h-3.5" />
              {phone}
            </a>
          )}
        </div>
        {stats && (
          <span className={`px-2.5 py-1 border rounded-full text-xs font-bold ${currentStatus.bg}`}>
            {currentStatus.label}
          </span>
        )}
      </div>

      {/* Address & Notes */}
      <div className="flex flex-col gap-1.5 text-xs text-slate-600 dark:text-slate-400">
        {address && (
          <p className="flex items-center gap-1.5 font-medium">
            <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span className="truncate">{address}</span>
          </p>
        )}
        {notes && (
          <p className="flex items-start gap-1.5 italic text-slate-500 bg-slate-50 dark:bg-slate-800/30 p-2 rounded-xl border border-slate-100 dark:border-slate-800/80">
            <Notebook className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
            <span>{notes}</span>
          </p>
        )}
      </div>

      {/* Financial Summary */}
      {stats && (
        <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-900/50 rounded-2xl text-center">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Bricks</span>
            <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200 mt-0.5">
              {stats.totalBricks.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex flex-col border-x border-slate-200 dark:border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Advances</span>
            <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200 mt-0.5">
              ₹{stats.totalAdvances.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Balance</span>
            <span className="text-sm font-black text-orange-500 dark:text-orange-400 mt-0.5">
              ₹{stats.balanceDue.toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      )}

      {/* Warning on high balance */}
      {stats?.lowBalanceWarning && (
        <div className="flex items-center gap-1.5 px-3 py-2 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 rounded-xl text-xs font-semibold">
          <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
          <span>Advances exceed 80% of earned amount!</span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-2 mt-auto pt-2 border-t border-slate-100 dark:border-slate-800">
        <Link
          to={`/family/${familyId}`}
          className="flex items-center justify-center gap-1 px-2.5 py-2 border border-slate-200 dark:border-slate-850 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-350 transition-colors min-h-[40px]"
        >
          <Eye className="w-4 h-4" />
          Ledger
        </Link>
        <button
          onClick={() => onEdit(family)}
          className="flex items-center justify-center gap-1 px-2.5 py-2 border border-orange-100 dark:border-orange-950/20 bg-orange-500/5 hover:bg-orange-500/10 rounded-xl text-xs font-bold text-orange-600 dark:text-orange-450 transition-colors min-h-[40px]"
        >
          <Edit className="w-4 h-4" />
          Edit
        </button>
        <button
          onClick={() => onDelete(familyId)}
          className="flex items-center justify-center gap-1 px-2.5 py-2 border border-rose-100 dark:border-rose-950/20 bg-rose-500/5 hover:bg-rose-500/10 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-450 transition-colors min-h-[40px]"
        >
          <Trash2 className="w-4 h-4" />
          Delete
        </button>
      </div>
    </div>
  );
};

export default FamilyCard;
