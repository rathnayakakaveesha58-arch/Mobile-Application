# 🌱 Plant Care Mobile Application

A premium, feature-rich React Native mobile application built with Expo and Firebase designed to help users track, manage, and care for their plants. Features include automated advisor guides, disease identification logs, detailed plant status tracking, and a dynamic interactive dashboard.

---

## 📱 Features

- **🔐 Secure Authentication**: Integrated Firebase Authentication (Sign Up, Log In, Password Reset) with smooth screen transitions.
- **📊 Interactive Dashboard**: A centralized hub showcasing recent activities, summary metrics, and quick action shortcuts.
- **🌿 Plant Catalog & Details**: Add, update, and manage your collection of plants with custom statuses, age tracking, and care guidelines.
- **🩺 Disease Diagnosis & History**: Logs to keep track of plant health status and disease history.
- **💡 Smart Advisor**: Curated guides and tips specifically tailored for growing and nurturing different types of plants.
- **⚙️ Profile & System Settings**: Access personalization options, dark/light theme switching, and custom notification configuration.

---

## 🛠️ Tech Stack & Architecture

- **Framework**: [Expo](https://expo.dev/) (SDK 54) & [React Native](https://reactnative.dev/)
- **Navigation**: [React Navigation 7](https://reactnavigation.org/) (Native Stack & Bottom Tabs)
- **Database & Services**: [Firebase](https://firebase.google.com/) (Firestore, Auth) with local storage adapters and fallback mechanisms.
- **State Management**: React Context API for Global Auth, Theme, and Transactions.
- **Styling**: Modern, premium UI styled using React Native StyleSheet (custom palettes, smooth borders, shadows, and interactive state indicators).

---

## 🚀 Installation & Setup

Follow these steps to set up and run the project locally on your machine:

### Prerequisiets

- Install **Node.js** (v18 or higher recommended)
- Install **Git**
- Install the Expo Go app on your [iOS](https://apps.apple.com/app/expo-go/id984023788) or [Android](https://play.google.com/store/apps/details?id=host.exp.exponent) device to test the application on a physical device.

### 1. Clone the Repository

```bash
git clone https://github.com/rathnayakakaveesha58-arch/Mobile-Application.git
cd Mobile-Application
```

### 2. Install Dependencies

Install all project dependencies using npm:

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file in the root directory based on the `.env.example` template:

```bash
cp .env.example .env
```

Open the newly created `.env` file and replace the placeholder credentials with your own Firebase Project Configuration keys:

```ini
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key_here
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id_here
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id_here
```

### 4. Run the Application

Start the Expo Development Server:

```bash
npm start
```

Use the following hotkeys on your terminal window to launch the app:
- Press `a` to run on an Android Emulator.
- Press `i` to run on an iOS Simulator.
- Scan the QR code using the **Expo Go** app on your physical device.

---

## 📂 Project Directory Structure

```text
├── .expo/                 # Expo build configurations
├── assets/                # App icons, splash screens, and images
├── src/
│   ├── components/        # Reusable UI components (GoalItem, Custom Inputs, Buttons)
│   ├── config/            # Firebase client setup and service adapters
│   ├── context/           # React State Contexts (AuthContext, ThemeContext, PlantContext)
│   ├── navigation/        # Stack and Bottom Tab Navigators
│   └── screens/           # Main screen components (Dashboard, Plants, Advisor, settings)
├── App.js                 # App entry component
├── app.json               # Expo configuration settings
├── package.json           # Node dependencies and scripts
└── README.md              # Project documentation
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
