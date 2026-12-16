import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useAuth } from "./AuthContext";

const RESERVATIONS_URL = "http://localhost:5000/api/reservations";

// Call the reservations API and return the data, or throw its error message
async function reservationRequest(path = "", method = "GET", body) {
  const response = await fetch(`${RESERVATIONS_URL}${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    credentials: "include",
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Reservation request failed.");
  }

  return data;
}

const RestaurantContext = createContext(null);

export function RestaurantProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id;
  // Remember whose list this is, so it is never shown to another account
  const [loaded, setLoaded] = useState({ userId: null, list: [] });
  const reservations = userId && loaded.userId === userId ? loaded.list : [];

  // ---- Reservations (saved in MySQL) ----
  const refreshReservations = useCallback(async () => {
    if (!userId) return;

    try {
      const list = await reservationRequest();
      setLoaded({ userId, list });
    } catch (error) {
      console.error("Load reservations error:", error);
    }
  }, [userId]);

  useEffect(() => {
    refreshReservations();
  }, [refreshReservations]);

  // Add or replace one reservation returned by the server
  function storeReservation(saved) {
    setLoaded((current) => ({
      userId,
      list: [
        ...(current.userId === userId ? current.list : []).filter(
          (r) => r.id !== saved.id
        ),
        saved,
      ],
    }));
    return saved;
  }

  async function addReservation(data) {
    return storeReservation(await reservationRequest("", "POST", data));
  }

  async function updateReservation(id, changes) {
    return storeReservation(await reservationRequest(`/${id}`, "PUT", changes));
  }

  async function cancelReservation(id) {
    return storeReservation(
      await reservationRequest(`/${id}/cancel`, "PATCH")
    );
  }

  async function confirmReservation(id) {
    return storeReservation(
      await reservationRequest(`/${id}/confirm`, "PATCH")
    );
  }

  const value = {
    reservations,
    refreshReservations,
    addReservation,
    updateReservation,
    cancelReservation,
    confirmReservation,
  };

  return (
    <RestaurantContext.Provider value={value}>
      {children}
    </RestaurantContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRestaurant() {
  const context = useContext(RestaurantContext);
  if (!context) {
    throw new Error("useRestaurant must be used inside RestaurantProvider");
  }
  return context;
}
