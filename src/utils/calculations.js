// Calculations for families, cycles, and brick entries

/**
 * Calculates total days elapsed in a cycle.
 */
export const calculateCycleDays = (startDate, endDate) => {
  if (!startDate) return 0;
  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : new Date();
  
  // Normalize times to midnight to count calendar days
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Inclusive of start day
  return diffDays;
};

/**
 * Computes all work and financial statistics for a family within a specific cycle.
 */
export const getFamilyStats = (familyId, cycleId, brickEntries, advances) => {
  const familyEntries = brickEntries.filter(e => e.familyId === familyId && e.cycleId === cycleId);
  const familyAdvances = advances.filter(a => a.familyId === familyId && a.cycleId === cycleId);

  const totalBricks = familyEntries.reduce((sum, e) => sum + (Number(e.brickCount) || 0), 0);
  const totalEarned = familyEntries.reduce((sum, e) => sum + (Number(e.earned) || 0), 0);
  const totalAdvances = familyAdvances.reduce((sum, a) => sum + (Number(a.amount) || 0), 0);
  
  const balanceDue = totalEarned - totalAdvances;
  
  // Calculate unique days worked
  const uniqueDays = new Set(familyEntries.map(e => e.date));
  const workingDays = uniqueDays.size;

  // Status Color Logic:
  // Green = Fully settled (balance = 0)
  // Yellow = Partial pending (balance > 0 but < 50% earned)
  // Red = High pending (balance >= 50% earned)
  let status = "green";
  if (balanceDue > 0) {
    if (totalEarned === 0 || balanceDue >= 0.5 * totalEarned) {
      status = "red";
    } else {
      status = "yellow";
    }
  } else if (balanceDue < 0) {
    // If balance is negative, it means advances exceed earnings
    status = "yellow";
  }

  // Low balance warning: Alert owner if advances given exceed 80% of total earned
  const lowBalanceWarning = totalEarned > 0 && (totalAdvances > 0.8 * totalEarned);

  // Category breakdowns for detailed passbook ledger
  const totalExpenses = familyAdvances
    .filter(a => a.category !== "advance")
    .reduce((sum, a) => sum + (Number(a.amount) || 0), 0);

  const totalDirectAdvances = familyAdvances
    .filter(a => a.category === "advance")
    .reduce((sum, a) => sum + (Number(a.amount) || 0), 0);

  return {
    totalBricks,
    totalEarned,
    totalAdvances,
    totalExpenses,
    totalDirectAdvances,
    balanceDue,
    workingDays,
    status,
    lowBalanceWarning
  };
};

/**
 * Identifies the top producer families for today and the active cycle.
 */
export const getTopProducers = (cycleId, brickEntries) => {
  if (!cycleId || !brickEntries.length) {
    return { todayTop: null, cycleTop: null };
  }

  const todayStr = new Date().toISOString().split("T")[0];
  
  // 1. Today's Top Producer (sum of bricks made today per family)
  const todayEntries = brickEntries.filter(e => e.date === todayStr && e.cycleId === cycleId);
  const todayGroup = {};
  
  todayEntries.forEach(e => {
    todayGroup[e.familyId] = {
      familyName: e.familyName,
      brickCount: (todayGroup[e.familyId]?.brickCount || 0) + (Number(e.brickCount) || 0)
    };
  });

  let todayTop = null;
  Object.values(todayGroup).forEach(group => {
    if (!todayTop || group.brickCount > todayTop.brickCount) {
      todayTop = group;
    }
  });

  // 2. Cycle's Top Producer (sum of bricks made in this cycle per family)
  const cycleEntries = brickEntries.filter(e => e.cycleId === cycleId);
  const cycleGroup = {};

  cycleEntries.forEach(e => {
    cycleGroup[e.familyId] = {
      familyName: e.familyName,
      brickCount: (cycleGroup[e.familyId]?.brickCount || 0) + (Number(e.brickCount) || 0)
    };
  });

  let cycleTop = null;
  Object.values(cycleGroup).forEach(group => {
    if (!cycleTop || group.brickCount > cycleTop.brickCount) {
      cycleTop = group;
    }
  });

  return {
    todayTop: todayTop && todayTop.brickCount > 0 ? todayTop : null,
    cycleTop: cycleTop && cycleTop.brickCount > 0 ? cycleTop : null
  };
};
