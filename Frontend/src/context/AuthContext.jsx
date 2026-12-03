
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

const AuthContext = createContext(null);

const USERS_KEY = "loyalLukkhaUsers";
const CURRENT_USER_KEY = "loyalLukkhaUser";

// =====================================
// HELPER FUNCTIONS
// =====================================

// Get registered accounts
const getUsers = () => {
  try {
    const users = JSON.parse(
      localStorage.getItem(USERS_KEY) || "[]"
    );

    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
};

// Read temporary login session
const getSavedSession = () => {
  try {
    // Remove old persistent login session
    localStorage.removeItem(CURRENT_USER_KEY);

    const savedUser = sessionStorage.getItem(CURRENT_USER_KEY);

    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
};

// Normalize values
const normalize = (value) => {
  return String(value || "").trim().toLowerCase();
};

// Normalize user roles
const normalizeRole = (role) => {
  const value = normalize(role);

  if (value === "staff") return "Staff";

  if (value === "cafe owner" || value === "owner") {
    return "Cafe Owner";
  }

  return "Customer";
};

// =====================================
// AUTH PROVIDER
// =====================================

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedSession);

  // SAVE TEMPORARY LOGIN SESSION
  useEffect(() => {
    try {
      if (user) {
        sessionStorage.setItem(
          CURRENT_USER_KEY,
          JSON.stringify(user)
        );
      } else {
        sessionStorage.removeItem(CURRENT_USER_KEY);
      }
    } catch (error) {
      console.error("Unable to save login session:", error);
    }
  }, [user]);

  // =====================================
  // REGISTER
  // =====================================

  const register = (userData) => {
    const users = getUsers();

    const name = userData.name?.trim();
    const email = normalize(userData.email);
    const phone = userData.phone?.trim() || "";
    const role = normalizeRole(userData.role);
    const staffId = userData.staffId?.trim() || "";
    const password = userData.password;

    if (!name || !email || !password) {
      return {
        success: false,
        message: "Please fill in all required fields.",
      };
    }

    if (role === "Staff" && !staffId) {
      return {
        success: false,
        message: "Please enter your Staff ID.",
      };
    }

    const existingEmail = users.some(
      (item) => normalize(item.email) === email
    );

    if (existingEmail) {
      return {
        success: false,
        message: "This email is already registered.",
      };
    }

    if (role === "Staff") {
      const existingStaffId = users.some(
        (item) =>
          normalize(item.staffId) === normalize(staffId)
      );

      if (existingStaffId) {
        return {
          success: false,
          message: "This Staff ID is already registered.",
        };
      }
    }

    const newUser = {
      name,
      email,
      phone,
      role,
      password,
      ...(role === "Staff" ? { staffId } : {}),
    };

    users.push(newUser);

    localStorage.setItem(
      USERS_KEY,
      JSON.stringify(users)
    );

    const loggedInUser = {
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      role: newUser.role,
      ...(newUser.staffId
        ? { staffId: newUser.staffId }
        : {}),
    };

    setUser(loggedInUser);

    return {
      success: true,
      user: loggedInUser,
    };
  };

  // =====================================
  // LOGIN
  // =====================================

  const login = (credentials, selectedRole) => {
    const users = getUsers();

    let loginData = {};

    // Support old login(email, password) calls
    if (typeof credentials === "string") {
      loginData = {
        email: credentials,
        password: selectedRole,
        role: "Customer",
      };

      selectedRole = "Customer";
    } else {
      loginData = credentials || {};

      selectedRole =
        selectedRole || loginData.role || "Customer";
    }

    const role = normalizeRole(selectedRole);

    let foundUser = null;

    // =====================================
    // CUSTOMER LOGIN: EMAIL + PASSWORD
    // =====================================

    if (role === "Customer") {
      if (!loginData.email?.trim() || !loginData.password) {
        return {
          success: false,
          message: "Please enter your email and password.",
        };
      }

      foundUser = users.find(
        (item) =>
          normalizeRole(item.role) === "Customer" &&
          normalize(item.email) === normalize(loginData.email) &&
          item.password === loginData.password
      );
    }

    // =====================================
    // STAFF LOGIN: STAFF ID + PASSWORD
    // =====================================

    else if (role === "Staff") {
      if (!loginData.staffId?.trim() || !loginData.password) {
        return {
          success: false,
          message: "Please enter your Staff ID and Password.",
        };
      }

      foundUser = users.find(
        (item) =>
          normalizeRole(item.role) === "Staff" &&
          normalize(item.staffId) === normalize(loginData.staffId) &&
          item.password === loginData.password
      );
    }

    // =====================================
    // CAFE OWNER LOGIN: EMAIL + PASSWORD
    // =====================================

    else if (role === "Cafe Owner") {
      if (!loginData.email?.trim() || !loginData.password) {
        return {
          success: false,
          message: "Please enter your email and password.",
        };
      }

      foundUser = users.find(
        (item) =>
          normalizeRole(item.role) === "Cafe Owner" &&
          normalize(item.email) === normalize(loginData.email) &&
          item.password === loginData.password
      );
    }

    // =====================================
    // INVALID LOGIN
    // =====================================

    if (!foundUser) {
      return {
        success: false,
        message:
          "Invalid login details or account type. Please check your information.",
      };
    }

    // =====================================
    // CREATE LOGIN SESSION
    // =====================================

    const loggedInUser = {
      name: foundUser.name,
      email: foundUser.email,
      phone: foundUser.phone || "",
      role: normalizeRole(foundUser.role),
      ...(foundUser.staffId
        ? { staffId: foundUser.staffId }
        : {}),
    };

    setUser(loggedInUser);

    return {
      success: true,
      user: loggedInUser,
    };
  };

  // =====================================
  // LOGOUT
  // =====================================

  const logout = () => {
    sessionStorage.removeItem(CURRENT_USER_KEY);
    setUser(null);
  };

  // =====================================
  // CONTEXT PROVIDER
  // =====================================

  return (
    <AuthContext.Provider
      value={{
        user,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// =====================================
// CUSTOM AUTH HOOK
// =====================================

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside an AuthProvider."
    );
  }

  return context;
}
