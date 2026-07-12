# SmartSpend - Expense Tracker Mobile Application

SmartSpend is a premium, cross-platform mobile application designed to help users track their personal finances, analyze income vs. expense cash flows, and manage transactions seamlessly. 

Developed as the final coursework project for the module **ITS 2127 - Advanced Mobile Developer (AMD)** under the supervision of Course Coordinator **Shamodha Sahan**.

---

## 📱 Features

### 🔐 Secure Authentication
- **User Registration**: Register an account with your name, email, and password.
- **User Login**: Securely authenticate and save user credentials.
- **User Logout**: Log out safely and clear local auth cache.
- **Firebase Auth Integration**: Real-time cloud user authentication with validation error messages.

### 💰 Complete Transaction CRUD
- **Create**: Add transaction records specifying Amount (LKR), Type (Income vs. Expense), Category, Description, and Date.
- **Read**: Dynamic dashboard showing a list of recent transactions.
- **Update**: Edit existing transaction details instantly.
- **Delete**: Quick swipe or long-press options to delete transactions with confirmation prompts.

### 📊 Rich Visualizations & Analytics (Bonus Features)
- **Monthly Trends Chart**: Visual bar-chart representation comparing Income vs. Expense over the last 6 months.
- **Category Distribution**: Structured progress indicator showing percentage breakdown by expense category (Food, Shopping, Travel, etc.).
- **Live Balances**: Dynamically updated summary card indicating **Total Balance**, **Total Income**, and **Total Expense**.
- **Financial Statistics**: Custom statistics tab in profile showing total record counts and savings rate percentages.

### 🗂 Robust State Management & Themes
- **React Context API**: Decoupled, centralized global state handling for authentication, transactions CRUD, and application themes.
- **Dynamic Dark Mode Toggle**: Custom-themed Light/Dark mode switcher that caches user choices using `AsyncStorage`.
- **Elegant Hybrid Service Adapter**: Built-in automatic fallback engine. If Firebase configuration keys are left default, the app seamlessly runs using local `AsyncStorage` caching so you can test it instantly without setting up databases.

---

## 🛠 Tech Stack

- **Frontend**: React Native, Expo SDK 54, React Navigation (Native Stack + Bottom Tabs).
- **Backend / DB**: Firebase Auth & Firebase Firestore.
- **Local Persistence**: React Native Async Storage.
- **Icons**: Expo Vector Icons (Feather).

---

## 📂 Project Structure

```text
├── App.js                     # Main application entry point wrapping context providers
├── index.js                   # Expo root registration
├── app.json                   # Expo configuration metadata
├── package.json               # Project dependencies and script declarations
├── README.md                  # Project documentation (this file)
└── src/
    ├── config/
    │   └── firebase.js        # Firebase config and local AsyncStorage mock engine adapter
    ├── context/
    │   ├── AuthContext.js     # User registration, login, and session context
    │   ├── ThemeContext.js    # Theme mode states and curated color systems
    │   └── TransactionContext.js # CRUD actions, balance aggregates, and analytics calculations
    ├── navigation/
    │   └── AppNavigator.js    # Stack & bottom tab navigator routing config
    ├── components/
    │   ├── SummaryCard.js     # Total balance, income, and expense indicator card
    │   ├── TransactionItem.js # Individual list item showing icons, date, amount, and delete trigger
    │   └── CustomChart.js     # Bar chart comparisons and progress bars
    └── screens/
        ├── LoginScreen.js     # Auth Sign In UI
        ├── RegisterScreen.js  # Auth Sign Up UI
        ├── HomeScreen.js      # Dashboard metrics, chart tabs, and transaction lists
        ├── AddTransactionScreen.js # Create transaction screen with category pickers
        ├── EditTransactionScreen.js # Update/Delete screen for modifying records
        └── ProfileScreen.js   # Settings, Dark Mode switcher, metrics, and Logout UI
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. **Clone the Repository**:
   ```bash
   git clone <repository-url>
   cd "Mobile Application"
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

### ⚙ Firebase Configuration

1. Locate the Firebase setup file: [firebase.js](file:///src/config/firebase.js).
2. Replace the `firebaseConfig` keys with your own Firebase Web Credentials from the [Firebase Console](https://console.firebase.google.com/):
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_FIREBASE_API_KEY",
     authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_PROJECT_ID.appspot.com",
     messagingSenderId: "YOUR_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```
3. *Note: If you leave the credentials as default, SmartSpend will automatically fall back to **Demo Mode (AsyncStorage Mock Engine)**, allowing full sign-in and CRUD testing locally on your device without configuration.*

### Running the App Locally

Start the Expo Development Server:
```bash
npm start
```
- Open **Expo Go** on your physical iOS/Android device and scan the QR code displayed in the terminal.
- Alternatively, run `npm run android` or `npm run ios` to launch the application inside an emulator.
