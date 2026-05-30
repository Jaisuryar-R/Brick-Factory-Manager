// WhatsApp Share Feature

/**
 * Formats a passbook report and opens a WhatsApp redirect window
 */
export const shareFamilyReportWhatsApp = ({
  familyName,
  todayBricks = 0,
  todayEarned = 0,
  totalBricks = 0,
  totalEarned = 0,
  totalAdvances = 0,
  balanceDue = 0,
  workingDays = 0,
  factoryName = "Brick Factory"
}) => {
  const todayStr = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  const message = 
`🧱 *${familyName} Report*
📅 *Date:* ${todayStr}
━━━━━━━━━━━━━━━━━
🧱 Bricks Today: ${todayBricks}
💵 Earned Today: ₹${todayEarned.toLocaleString("en-IN")}
━━━━━━━━━━━━━━━━━
📦 Total Bricks: ${totalBricks.toLocaleString("en-IN")}
💰 Total Earned: ₹${totalEarned.toLocaleString("en-IN")}
💸 Advance Taken: ₹${totalAdvances.toLocaleString("en-IN")}
✅ *Balance Due: ₹${balanceDue.toLocaleString("en-IN")}*
📅 Days Worked: ${workingDays}
━━━━━━━━━━━━━━━━━
🏭 ${factoryName}`;

  const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank");
};
