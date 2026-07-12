import { initializeApp, getApps } from 'firebase/app';
import { 
  initializeAuth, 
  getReactNativePersistence, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  updateProfile,
  sendPasswordResetEmail,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy 
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Placeholder firebase credentials. 
// The user can replace these with their own config in Firebase console.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "AIzaSyA45u9DpArVxQg03JIczh2PFAA8QK-Rvio",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "test-5a2b7.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "test-5a2b7",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "test-5a2b7.firebasestorage.app",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "969460807890",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:969460807890:web:b03729b98fdec9be55950b",
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-5E1EQ4J1JQ"
};


// Check if credentials have been replaced with real ones
const isConfigured = firebaseConfig.apiKey && !firebaseConfig.apiKey.includes("YOUR_");

let app;
let auth;
let db;
let useMock = !isConfigured;

if (isConfigured) {
  try {
    if (getApps().length === 0) {
      app = initializeApp(firebaseConfig);
      auth = initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage)
      });
      db = getFirestore(app);
      console.log("Firebase initialized successfully for SaveWise.");
    } else {
      app = getApps()[0];
      auth = initializeAuth(app);
      db = getFirestore(app);
    }
  } catch (error) {
    console.warn("Failed to initialize Firebase, falling back to Mock Engine:", error);
    useMock = true;
  }
} else {
  console.log("Firebase is not configured. Running in Mock Engine mode (AsyncStorage).");
}

// ==========================================
// MOCK SERVICE ENGINE (Fallback Local Storage)
// ==========================================
const mockAuthListeners = new Set();
let mockCurrentUser = null;

const initMockAuth = async () => {
  try {
    const userStr = await AsyncStorage.getItem('@mock_user');
    if (userStr) {
      mockCurrentUser = JSON.parse(userStr);
      notifyMockAuthListeners();
    }
  } catch (e) {
    console.error("Failed to load mock auth", e);
  }
};
initMockAuth();

const notifyMockAuthListeners = () => {
  mockAuthListeners.forEach(listener => listener(mockCurrentUser));
};

const mockAuthService = {
  onAuthStateChanged: (callback) => {
    mockAuthListeners.add(callback);
    callback(mockCurrentUser);
    return () => mockAuthListeners.delete(callback);
  },
  register: async (email, password, displayName) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const usersStr = await AsyncStorage.getItem('@mock_users') || '[]';
    const users = JSON.parse(usersStr);
    
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("auth/email-already-in-use");
    }

    const newUser = {
      uid: 'mock-user-' + Math.random().toString(36).substring(2, 9),
      email: email.toLowerCase(),
      password,
      displayName: displayName || email.split('@')[0],
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    await AsyncStorage.setItem('@mock_users', JSON.stringify(users));
    
    mockCurrentUser = { uid: newUser.uid, email: newUser.email, displayName: newUser.displayName };
    await AsyncStorage.setItem('@mock_user', JSON.stringify(mockCurrentUser));
    notifyMockAuthListeners();
    return mockCurrentUser;
  },
  login: async (email, password) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const usersStr = await AsyncStorage.getItem('@mock_users') || '[]';
    const users = JSON.parse(usersStr);
    
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) {
      throw new Error("auth/invalid-credential");
    }

    mockCurrentUser = { uid: user.uid, email: user.email, displayName: user.displayName };
    await AsyncStorage.setItem('@mock_user', JSON.stringify(mockCurrentUser));
    notifyMockAuthListeners();
    return mockCurrentUser;
  },
  logout: async () => {
    await new Promise(resolve => setTimeout(resolve, 300));
    mockCurrentUser = null;
    await AsyncStorage.removeItem('@mock_user');
    notifyMockAuthListeners();
  },
  resetPassword: async (email) => {
    await new Promise(resolve => setTimeout(resolve, 600));
    const usersStr = await AsyncStorage.getItem('@mock_users') || '[]';
    const users = JSON.parse(usersStr);
    if (!users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("auth/user-not-found");
    }
    return true; // simulated reset email
  },
  updateProfileInfo: async (displayName) => {
    if (!mockCurrentUser) throw new Error("No user logged in");
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Update local session
    mockCurrentUser.displayName = displayName;
    await AsyncStorage.setItem('@mock_user', JSON.stringify(mockCurrentUser));
    
    // Update database register
    const usersStr = await AsyncStorage.getItem('@mock_users') || '[]';
    const users = JSON.parse(usersStr);
    const index = users.findIndex(u => u.uid === mockCurrentUser.uid);
    if (index !== -1) {
      users[index].displayName = displayName;
      await AsyncStorage.setItem('@mock_users', JSON.stringify(users));
    }
    notifyMockAuthListeners();
    return mockCurrentUser;
  },
  changePassword: async (currentPassword, newPassword) => {
    if (!mockCurrentUser) throw new Error("No user logged in");
    await new Promise(resolve => setTimeout(resolve, 600));
    
    const usersStr = await AsyncStorage.getItem('@mock_users') || '[]';
    const users = JSON.parse(usersStr);
    const index = users.findIndex(u => u.uid === mockCurrentUser.uid);
    if (index === -1 || users[index].password !== currentPassword) {
      throw new Error("auth/invalid-credential");
    }
    
    users[index].password = newPassword;
    await AsyncStorage.setItem('@mock_users', JSON.stringify(users));
    return true;
  }
};

const mockDbService = {
  getGoals: async (userId) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const allGoalsStr = await AsyncStorage.getItem('@mock_goals') || '[]';
    const allGoals = JSON.parse(allGoalsStr);
    const filtered = allGoals.filter(g => g.userId === userId);
    // Sort goals by targetDate ascending
    return filtered.sort((a, b) => new Date(a.targetDate) - new Date(b.targetDate));
  },
  addGoal: async (userId, goal) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const allGoalsStr = await AsyncStorage.getItem('@mock_goals') || '[]';
    const allGoals = JSON.parse(allGoalsStr);
    
    const newGoal = {
      id: 'mock-goal-' + Math.random().toString(36).substring(2, 9),
      userId,
      ...goal,
      createdAt: new Date().toISOString()
    };
    
    allGoals.push(newGoal);
    await AsyncStorage.setItem('@mock_goals', JSON.stringify(allGoals));
    return newGoal;
  },
  updateGoal: async (userId, goalId, updatedFields) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const allGoalsStr = await AsyncStorage.getItem('@mock_goals') || '[]';
    const allGoals = JSON.parse(allGoalsStr);
    
    const index = allGoals.findIndex(g => g.id === goalId && g.userId === userId);
    if (index === -1) throw new Error("Goal not found");
    
    allGoals[index] = {
      ...allGoals[index],
      ...updatedFields,
      updatedAt: new Date().toISOString()
    };
    
    await AsyncStorage.setItem('@mock_goals', JSON.stringify(allGoals));
    return allGoals[index];
  },
  deleteGoal: async (userId, goalId) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const allGoalsStr = await AsyncStorage.getItem('@mock_goals') || '[]';
    const allGoals = JSON.parse(allGoalsStr);
    
    const filtered = allGoals.filter(g => !(g.id === goalId && g.userId === userId));
    await AsyncStorage.setItem('@mock_goals', JSON.stringify(filtered));
    return goalId;
  }
};

// ==========================================
// UNIFIED API EXPORTS
// ==========================================

export const authService = {
  onAuthStateChanged: (callback) => {
    if (useMock) {
      return mockAuthService.onAuthStateChanged(callback);
    }
    return auth.onAuthStateChanged(callback);
  },
  register: async (email, password, displayName) => {
    if (useMock) {
      return mockAuthService.register(email, password, displayName);
    }
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName });
    return userCredential.user;
  },
  login: async (email, password) => {
    if (useMock) {
      return mockAuthService.login(email, password);
    }
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  },
  logout: async () => {
    if (useMock) {
      return mockAuthService.logout();
    }
    await signOut(auth);
  },
  resetPassword: async (email) => {
    if (useMock) {
      return mockAuthService.resetPassword(email);
    }
    await sendPasswordResetEmail(auth, email);
    return true;
  },
  updateProfileInfo: async (displayName) => {
    if (useMock) {
      return mockAuthService.updateProfileInfo(displayName);
    }
    const user = auth.currentUser;
    if (user) {
      await updateProfile(user, { displayName });
      return user;
    }
    throw new Error("No user active");
  },
  changePassword: async (currentPassword, newPassword) => {
    if (useMock) {
      return mockAuthService.changePassword(currentPassword, newPassword);
    }
    const user = auth.currentUser;
    if (user) {
      // Reauthenticate user
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      return true;
    }
    throw new Error("No user active");
  }
};

export const dbService = {
  getGoals: async (userId) => {
    if (useMock) {
      return mockDbService.getGoals(userId);
    }
    const q = query(
      collection(db, "goals"), 
      where("userId", "==", userId),
      orderBy("targetDate", "asc")
    );
    const querySnapshot = await getDocs(q);
    const list = [];
    querySnapshot.forEach((doc) => {
      list.push({ id: doc.id, ...doc.data() });
    });
    return list;
  },
  addGoal: async (userId, goal) => {
    if (useMock) {
      return mockDbService.addGoal(userId, goal);
    }
    const goalData = {
      userId,
      ...goal,
      createdAt: new Date().toISOString()
    };
    const docRef = await addDoc(collection(db, "goals"), goalData);
    return { id: docRef.id, ...goalData };
  },
  updateGoal: async (userId, goalId, updatedFields) => {
    if (useMock) {
      return mockDbService.updateGoal(userId, goalId, updatedFields);
    }
    const docRef = doc(db, "goals", goalId);
    await updateDoc(docRef, updatedFields);
    return { id: goalId, ...updatedFields };
  },
  deleteGoal: async (userId, goalId) => {
    if (useMock) {
      return mockDbService.deleteGoal(userId, goalId);
    }
    const docRef = doc(db, "goals", goalId);
    await deleteDoc(docRef);
    return goalId;
  }
};

export { useMock };
