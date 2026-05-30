import { useState, useEffect } from "react";
import { subscribeEntries, saveBrickEntry as dbSaveEntry, saveQuickEntries as dbSaveQuick, deleteBrickEntry as dbDeleteEntry } from "../firebase/db";
import { useAuth } from "./useAuth";

export const useBrickEntries = () => {
  const { user } = useAuth();
  const [brickEntries, setBrickEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setBrickEntries([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeEntries(user.uid, (data) => {
      setBrickEntries(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const saveEntry = async (cycleId, familyId, familyName, date, brickCount, rate, notes) => {
    if (!user) throw new Error("User not logged in");
    return await dbSaveEntry(user.uid, cycleId, familyId, familyName, date, brickCount, rate, notes);
  };

  const saveQuickEntries = async (cycleId, date, entriesList) => {
    if (!user) throw new Error("User not logged in");
    return await dbSaveQuick(user.uid, cycleId, date, entriesList);
  };

  const deleteEntry = async (entryId) => {
    if (!user) throw new Error("User not logged in");
    return await dbDeleteEntry(entryId);
  };

  return { brickEntries, loading, saveEntry, saveQuickEntries, deleteEntry };
};
export default useBrickEntries;
