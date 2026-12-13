import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { registerSW, requestInstallPrompt } from "./pwa/registerSW.js";
import { SplashScreen } from "./components/screens/SplashScreen.jsx";

registerSW();
requestInstallPrompt();

createRoot(document.getElementById("root")).render(
  // <App />
  <SplashScreen />,
);
