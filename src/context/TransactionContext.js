import React, { createContext, useState, useEffect, useContext } from 'react';
import { dbService } from '../config/firebase';
import { useAuth } from './AuthContext';

const TransactionContext = createContext();

export const TransactionProvider = ({ children }) => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load transactions whenever the user changes
  useEffect(() => {
    if (user) {
      fetchTransactions();
    } else {
      setTransactions([]);
    }
  }, [user]);

  const fetchTransactions = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await dbService.getTransactions(user.uid);
      setTransactions(data);
    } catch (err) {
      console.error("Error fetching transactions:", err);
      setError("Failed to load transactions.");
    } finally {
      setLoading(false);
    }
  };

  const addTransaction = async (txData) => {
    setError(null);
    try {
      const newTx = await dbService.addTransaction(user.uid, {
        amount: parseFloat(txData.amount),
        description: txData.description,
        category: txData.category,
        date: txData.date, // format YYYY-MM-DD
        type: txData.type, // 'income' or 'expense'
      });
      setTransactions(prev => [newTx, ...prev]);
      return { success: true };
    } catch (err) {
      console.error("Error adding transaction:", err);
      setError("Failed to add transaction.");
      return { success: false, error: err.message };
    }
  };

  const updateTransaction = async (id, updatedFields) => {
    setError(null);
    try {
      const fields = {
        ...updatedFields,
        amount: updatedFields.amount ? parseFloat(updatedFields.amount) : undefined
      };
      // Clean undefined keys
      Object.keys(fields).forEach(key => fields[key] === undefined && delete fields[key]);
      
      const updatedTx = await dbService.updateTransaction(user.uid, id, fields);
      
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updatedTx } : t));
      return { success: true };
    } catch (err) {
      console.error("Error updating transaction:", err);
      setError("Failed to update transaction.");
      return { success: false, error: err.message };
    }
  };

  const deleteTransaction = async (id) => {
    setError(null);
    try {
      await dbService.deleteTransaction(user.uid, id);
      setTransactions(prev => prev.filter(t => t.id !== id));
      return { success: true };
    } catch (err) {
      console.error("Error deleting transaction:", err);
      setError("Failed to delete transaction.");
      return { success: false, error: err.message };
    }
  };

  // ------------------------------------
  // CALCULATIONS / STATS FOR DASHBOARD
  // ------------------------------------
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  // Get summary of spending by category for the chart
  const getCategoryStats = () => {
    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    const categoriesMap = {};

    expenseTransactions.forEach(t => {
      const cat = t.category || 'Other';
      categoriesMap[cat] = (categoriesMap[cat] || 0) + t.amount;
    });

    const colorsMap = {
      'Food': '#F87171',        // Red
      'Shopping': '#60A5FA',    // Blue
      'Rent/Bills': '#F59E0B',  // Amber
      'Entertainment': '#A78BFA', // Purple
      'Travel': '#34D399',      // Green
      'Health': '#F472B6',      // Pink
      'Other': '#94A3B8'        // Slate
    };

    return Object.keys(categoriesMap).map(key => ({
      name: key,
      value: categoriesMap[key],
      color: colorsMap[key] || '#818CF8',
      percentage: totalExpense > 0 ? Math.round((categoriesMap[key] / totalExpense) * 100) : 0
    })).sort((a, b) => b.value - a.value);
  };

  // Get monthly trends (last 6 months summary)
  const getMonthlyTrends = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const trends = {};

    // Get last 6 months list dynamically
    const last6Months = [];
    const d = new Date();
    for (let i = 5; i >= 0; i--) {
      const targetDate = new Date(d.getFullYear(), d.getMonth() - i, 1);
      const year = targetDate.getFullYear();
      const monthIdx = targetDate.getMonth();
      const key = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
      last6Months.push({
        key,
        label: `${months[monthIdx]}`,
        income: 0,
        expense: 0
      });
    }

    transactions.forEach(t => {
      if (!t.date) return;
      const txYearMonth = t.date.substring(0, 7); // "YYYY-MM"
      const monthObj = last6Months.find(m => m.key === txYearMonth);
      if (monthObj) {
        if (t.type === 'income') {
          monthObj.income += t.amount;
        } else {
          monthObj.expense += t.amount;
        }
      }
    });

    return last6Months;
  };

  return (
    <TransactionContext.Provider value={{
      transactions,
      loading,
      error,
      fetchTransactions,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      balance,
      totalIncome,
      totalExpense,
      getCategoryStats,
      getMonthlyTrends
    }}>
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = () => useContext(TransactionContext);
