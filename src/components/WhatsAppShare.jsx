import { MessageSquare } from "lucide-react";
import { shareFamilyReportWhatsApp } from "../utils/whatsapp";

export const WhatsAppShare = ({
  familyName,
  todayBricks = 0,
  todayEarned = 0,
  totalBricks = 0,
  totalEarned = 0,
  totalAdvances = 0,
  balanceDue = 0,
  workingDays = 0,
  factoryName = "Brick Factory",
  variant = "primary" // 'primary' | 'icon-only' | 'secondary'
}) => {

  const handleShare = () => {
    shareFamilyReportWhatsApp({
      familyName,
      todayBricks,
      todayEarned,
      totalBricks,
      totalEarned,
      totalAdvances,
      balanceDue,
      workingDays,
      factoryName
    });
  };

  if (variant === "icon-only") {
    return (
      <button
        onClick={handleShare}
        className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 text-emerald-650 hover:bg-emerald-100 transition-colors flex items-center justify-center shadow-sm"
        title="Share on WhatsApp"
      >
        <MessageSquare className="w-5 h-5 fill-emerald-600/10" />
      </button>
    );
  }

  return (
    <button
      onClick={handleShare}
      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm shadow-md shadow-emerald-600/25 hover:bg-emerald-700 active:scale-98 transition-all min-h-[48px] w-full sm:w-auto"
    >
      <MessageSquare className="w-5 h-5 fill-white/10" />
      Share via WhatsApp
    </button>
  );
};

export default WhatsAppShare;
