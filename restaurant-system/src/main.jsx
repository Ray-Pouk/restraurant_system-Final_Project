import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./App.css";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { NotifyProvider } from "./context/NotifyContext.jsx";
import { RestaurantProvider } from "./context/RestaurantContext.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <RestaurantProvider>
          <NotifyProvider>
            <App />
          </NotifyProvider>
        </RestaurantProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);