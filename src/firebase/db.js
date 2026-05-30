import { db, isDemoMode } from "./config";
import { mockDb } from "./mockDb";
import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  onSnapshot,
  orderBy,
  writeBatch
} from "firebase/firestore";

// CYCLES
export const subscribeCycles = (uid, callback) => {
  if (isDemoMode) {
    return mockDb.subscribeCycles(callback);
  }
  const q = query(
    collection(db, "cycles"), 
    where("ownerId", "==", uid),
    orderBy("createdAt", "desc")
  );
  return onSnapshot(q, (snapshot) => {
    const cycles = [];
    snapshot.forEach((doc) => {
      cycles.push({ cycleId: doc.id, ...doc.data() });
    });
    callback(cycles);
  }, (error) => {
    console.error("Error subscribing to cycles:", error);
  });
};

export const createCycle = async (uid, name, startDate) => {
  if (isDemoMode) {
    return mockDb.createCycle(name, startDate);
  }
  
  // First, find and mark any existing active cycles as completed
  // Batch write or simple update
  // Let's do a batch/multiple updates if there are any active cycles.
  // Actually, we can just add the new cycle, and update any active cycle.
  // For simplicity, we can fetch active cycle and set status to completed.
  // Let's create the new active cycle:
  const cycleRef = doc(collection(db, "cycles"));
  await setDoc(cycleRef, {
    ownerId: uid,
    name,
    startDate: new Date(startDate).toISOString(),
    endDate: null,
    status: "active",
    createdAt: new Date().toISOString()
  });
  return { cycleId: cycleRef.id };
};

export const endCycle = async (cycleId) => {
  if (isDemoMode) {
    return mockDb.endCycle(cycleId);
  }
  const cycleRef = doc(db, "cycles", cycleId);
  await updateDoc(cycleRef, {
    status: "completed",
    endDate: new Date().toISOString()
  });
};

// FAMILIES
export const subscribeFamilies = (uid, callback) => {
  if (isDemoMode) {
    return mockDb.subscribeFamilies(callback);
  }
  const q = query(
    collection(db, "families"), 
    where("ownerId", "==", uid),
    orderBy("name", "asc")
  );
  return onSnapshot(q, (snapshot) => {
    const families = [];
    snapshot.forEach((doc) => {
      families.push({ familyId: doc.id, ...doc.data() });
    });
    callback(families);
  }, (error) => {
    console.error("Error subscribing to families:", error);
  });
};

export const addFamily = async (uid, name, phone, address, notes) => {
  if (isDemoMode) {
    return mockDb.addFamily(name, phone, address, notes);
  }
  const familyRef = doc(collection(db, "families"));
  const familyData = {
    ownerId: uid,
    name,
    phone: phone || null,
    address: address || null,
    notes: notes || null,
    createdAt: new Date().toISOString()
  };
  await setDoc(familyRef, familyData);
  return { familyId: familyRef.id, ...familyData };
};

export const updateFamily = async (familyId, name, phone, address, notes) => {
  if (isDemoMode) {
    return mockDb.updateFamily(familyId, name, phone, address, notes);
  }
  const familyRef = doc(db, "families", familyId);
  await updateDoc(familyRef, {
    name,
    phone: phone || null,
    address: address || null,
    notes: notes || null
  });
};

export const deleteFamily = async (familyId) => {
  if (isDemoMode) {
    return mockDb.deleteFamily(familyId);
  }
  const familyRef = doc(db, "families", familyId);
  await deleteDoc(familyRef);
};

// BRICK ENTRIES
export const subscribeEntries = (uid, callback) => {
  if (isDemoMode) {
    return mockDb.subscribeEntries(callback);
  }
  const q = query(
    collection(db, "brickEntries"), 
    where("ownerId", "==", uid),
    orderBy("date", "desc")
  );
  return onSnapshot(q, (snapshot) => {
    const entries = [];
    snapshot.forEach((doc) => {
      entries.push({ entryId: doc.id, ...doc.data() });
    });
    callback(entries);
  }, (error) => {
    console.error("Error subscribing to brick entries:", error);
  });
};

export const saveBrickEntry = async (uid, cycleId, familyId, familyName, date, brickCount, rate, notes) => {
  if (isDemoMode) {
    return mockDb.saveBrickEntry(cycleId, familyId, familyName, date, brickCount, rate, notes);
  }
  // For firestore duplicate check, we can check or query first. But to keep it robust and offline-first:
  // We can generate a unique ID based on `${cycleId}_${familyId}_${date}` to automatically avoid duplicates!
  // This is highly robust, offline-capable, and avoids read queries!
  const entryId = `${cycleId}_${familyId}_${date.replace(/-/g, '_')}`;
  const entryRef = doc(db, "brickEntries", entryId);
  
  await setDoc(entryRef, {
    ownerId: uid,
    cycleId,
    familyId,
    familyName,
    date,
    brickCount: Number(brickCount),
    rate: Number(rate),
    earned: Number(brickCount) * Number(rate),
    notes: notes || null,
    createdAt: new Date().toISOString()
  });
};

export const saveQuickEntries = async (uid, cycleId, date, entriesList) => {
  if (isDemoMode) {
    return mockDb.saveQuickEntries(cycleId, date, entriesList);
  }
  const batch = writeBatch(db);
  for (const item of entriesList) {
    if (item.brickCount === '' || item.brickCount === null || isNaN(Number(item.brickCount)) || Number(item.brickCount) <= 0) continue;
    
    const entryId = `${cycleId}_${item.familyId}_${date.replace(/-/g, '_')}`;
    const entryRef = doc(db, "brickEntries", entryId);
    
    batch.set(entryRef, {
      ownerId: uid,
      cycleId,
      familyId: item.familyId,
      familyName: item.familyName,
      date,
      brickCount: Number(item.brickCount),
      rate: Number(item.rate),
      earned: Number(item.brickCount) * Number(item.rate),
      notes: item.notes || null,
      createdAt: new Date().toISOString()
    });
  }
  await batch.commit();
};

export const deleteBrickEntry = async (entryId) => {
  if (isDemoMode) {
    return mockDb.deleteBrickEntry(entryId);
  }
  const entryRef = doc(db, "brickEntries", entryId);
  await deleteDoc(entryRef);
};

// ADVANCES
export const subscribeAdvances = (uid, callback) => {
  if (isDemoMode) {
    return mockDb.subscribeAdvances(callback);
  }
  const q = query(
    collection(db, "advances"), 
    where("ownerId", "==", uid),
    orderBy("date", "desc")
  );
  return onSnapshot(q, (snapshot) => {
    const advances = [];
    snapshot.forEach((doc) => {
      advances.push({ advanceId: doc.id, ...doc.data() });
    });
    callback(advances);
  }, (error) => {
    console.error("Error subscribing to advances:", error);
  });
};

export const addAdvance = async (uid, cycleId, familyId, familyName, date, amount, category, notes) => {
  if (isDemoMode) {
    return mockDb.addAdvance(cycleId, familyId, familyName, date, amount, category, notes);
  }
  const advanceRef = doc(collection(db, "advances"));
  await setDoc(advanceRef, {
    ownerId: uid,
    cycleId,
    familyId,
    familyName,
    date,
    amount: Number(amount),
    category,
    notes: notes || null,
    createdAt: new Date().toISOString()
  });
  return { advanceId: advanceRef.id };
};

export const deleteAdvance = async (advanceId) => {
  if (isDemoMode) {
    return mockDb.deleteAdvance(advanceId);
  }
  const advanceRef = doc(db, "advances", advanceId);
  await deleteDoc(advanceRef);
};
