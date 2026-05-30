import { auth, db, isDemoMode } from "./config";
import { mockAuth } from "./mockDb";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as fbSignOut, 
  onAuthStateChanged as fbOnAuthStateChanged
} from "firebase/auth";
import { doc, setDoc, getDoc, updateDoc } from "firebase/firestore";

export const loginUser = async (email, password) => {
  if (isDemoMode) {
    return mockAuth.signIn(email, password);
  }
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};

export const registerUser = async (email, password, name, factoryName) => {
  if (isDemoMode) {
    return mockAuth.signUp(email, name, factoryName);
  }
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  
  // Save user profile details in Firestore users collection
  const userDocRef = doc(db, "users", user.uid);
  await setDoc(userDocRef, {
    email,
    name,
    factoryName,
    role: "owner",
    createdAt: new Date().toISOString()
  });
  return user;
};

export const logoutUser = async () => {
  if (isDemoMode) {
    return mockAuth.signOut();
  }
  await fbSignOut(auth);
};

export const updateOwnerProfile = async (uid, name, factoryName) => {
  if (isDemoMode) {
    return mockAuth.updateProfile(name, factoryName);
  }
  const userDocRef = doc(db, "users", uid);
  await updateDoc(userDocRef, { name, factoryName });
};

export const subscribeAuthState = (callback) => {
  if (isDemoMode) {
    return mockAuth.onAuthStateChanged(callback);
  }
  return fbOnAuthStateChanged(auth, async (user) => {
    if (user) {
      try {
        const userDocRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          callback({ ...user, ...userDoc.data() });
        } else {
          // If Firestore doc is not found yet, return base user
          callback({
            uid: user.uid,
            email: user.email,
            name: "Factory Owner",
            factoryName: "My Brick Factory",
            role: "owner"
          });
        }
      } catch (err) {
        console.error("Error fetching user profile:", err);
        callback(user);
      }
    } else {
      callback(null);
    }
  });
};
