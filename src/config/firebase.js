import { initializeApp, getApps } from 'firebase/app';
import { 
  initializeAuth, 
  getReactNativePersistence, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  updateProfile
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
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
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
      console.log("Firebase initialized successfully.");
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

// Helper to load current user from storage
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
    callback(mockCurrentUser); // Emit current state immediately
    return () => mockAuthListeners.delete(callback);
  },
  register: async (email, password, displayName) => {
    await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network latency
    const usersStr = await AsyncStorage.getItem('@mock_users') || '[]';
    const users = JSON.parse(usersStr);
    
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("auth/email-already-in-use");
    }

    const newUser = {
      uid: 'mock-user-' + Math.random().toString(36).substring(2, 9),
      email: email.toLowerCase(),
      password, // In a real app password is encrypted
      displayName: displayName || email.split('@')[0],
    };

    users.push(newUser);
    await AsyncStorage.setItem('@mock_users', JSON.stringify(users));
    
    // Auto-login after registration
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
  }
};

const mockDbService = {
  getTransactions: async (userId) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const allTransactionsStr = await AsyncStorage.getItem('@mock_transactions') || '[]';
    const allTransactions = JSON.parse(allTransactionsStr);
    // Filter by current user
    const filtered = allTransactions.filter(t => t.userId === userId);
    // Sort by date descending
    return filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
  },
  addTransaction: async (userId, transaction) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const allTransactionsStr = await AsyncStorage.getItem('@mock_transactions') || '[]';
    const allTransactions = JSON.parse(allTransactionsStr);
    
    const newTransaction = {
      id: 'mock-tx-' + Math.random().toString(36).substring(2, 9),
      userId,
      ...transaction,
      createdAt: new Date().toISOString()
    };
    
    allTransactions.push(newTransaction);
    await AsyncStorage.setItem('@mock_transactions', JSON.stringify(allTransactions));
    return newTransaction;
  },
  updateTransaction: async (userId, transactionId, updatedFields) => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const allTransactionsStr = await AsyncStorage.getItem('@mock_transactions') || '[]';
    const allTransactions = JSON.parse(allTransactionsStr);
    
    const index = allTransactions.findIndex(t => t.id === transactionId && t.userId === userId);
    if (index === -1) throw new Error("Transaction not found");
    
    allTransactions[index] = {
      ...allTransactions[index],
      ...updatedFields,
      updatedAt: new Date().toISOString()
    };
    
    await AsyncStorage.setItem('@mock_transactions', JSON.stringify(allTransactions));
    return allTransactions[index];
  },
  deleteTransaction: async (userId, transactionId) => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const allTransactionsStr = await AsyncStorage.getItem('@mock_transactions') || '[]';
    const allTransactions = JSON.parse(allTransactionsStr);
    
    const filtered = allTransactions.filter(t => !(t.id === transactionId && t.userId === userId));
    await AsyncStorage.setItem('@mock_transactions', JSON.stringify(filtered));
    return transactionId;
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
  }
};

export const dbService = {
  getTransactions: async (userId) => {
    if (useMock) {
      return mockDbService.getTransactions(userId);
    }
    const q = query(
      collection(db, "transactions"), 
      where("userId", "==", userId),
      orderBy("date", "desc")
    );
    const querySnapshot = await getDocs(q);
    const list = [];
    querySnapshot.forEach((doc) => {
      list.push({ id: doc.id, ...doc.data() });
    });
    return list;
  },
  addTransaction: async (userId, transaction) => {
    if (useMock) {
      return mockDbService.addTransaction(userId, transaction);
    }
    const txData = {
      userId,
      ...transaction,
      createdAt: new Date().toISOString()
    };
    const docRef = await addDoc(collection(db, "transactions"), txData);
    return { id: docRef.id, ...txData };
  },
  updateTransaction: async (userId, transactionId, updatedFields) => {
    if (useMock) {
      return mockDbService.updateTransaction(userId, transactionId, updatedFields);
    }
    const docRef = doc(db, "transactions", transactionId);
    await updateDoc(docRef, updatedFields);
    return { id: transactionId, ...updatedFields };
  },
  deleteTransaction: async (userId, transactionId) => {
    if (useMock) {
      return mockDbService.deleteTransaction(userId, transactionId);
    }
    const docRef = doc(db, "transactions", transactionId);
    await deleteDoc(docRef);
    return transactionId;
  }
};

export { useMock };
