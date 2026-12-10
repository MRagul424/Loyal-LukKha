import { useEffect, useState } from "react";
import { AuthContext } from "./useAuth";

const USERS_KEY = "loyalLukkhaUsers";
const CURRENT_USER_KEY = "loyalLukkhaUser";

// =====================================
// HELPER FUNCTIONS
// =====================================

const getUsers = () => {
  try {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
};

const getSavedSession = () => {
  try {
    localStorage.removeItem(CURRENT_USER_KEY);
    const savedUser = sessionStorage.getItem(CURRENT_USER_KEY);
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
};

const normalize = (value) => String(value || "").trim().toLowerCase();

const normalizeRole = (role) => {
  const value = normalize(role);
  if (value === "staff") return "Staff";
  if (value === "cafe owner" || value === "owner") return "Cafe Owner";
  return "Customer";
};

const isDevOwnerEmail = (email) =>
  /^[a-z0-9._%+-]+@owner$/i.test(
    String(email || "").trim()
  );
  
const toSessionUser = (account) => {
  const role = normalizeRole(account.role);
  return {
    name: account.name,
    email: account.email,
    phone: account.phone || "",
    role,
    ...(account.staffId ? { staffId: account.staffId } : {}),
    ...(account.branch ? { branch: account.branch } : {}),
  };
};

// =====================================
// AUTH PROVIDER
// =====================================

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedSession);

  useEffect(() => {
    try {
      if (user) {
        sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      } else {
        sessionStorage.removeItem(CURRENT_USER_KEY);
      }
    } catch (error) {
      console.error("Unable to save login session:", error);
    }
  }, [user]);

  // =====================================
  // PUBLIC REGISTER (CUSTOMERS ONLY)
  // =====================================

  const register = (userData) => {
    const users = getUsers();

    const name = userData.name?.trim();
    const email = normalize(userData.email);
    const phone = userData.phone?.trim() || "";
    const password = userData.password;

    if (!name || !email || !password) {
      return {
        success: false,
        message: "Please fill in all required fields.",
      };
    }

    if (!email.includes("@")) {
      return {
        success: false,
        message: "Please enter a valid email address.",
      };
    }

    if (isDevOwnerEmail(email)) {
      return {
        success: false,
        message: "Owner accounts cannot be created through public registration.",
      };
    }

    if (String(password).length < 6) {
      return {
        success: false,
        message: "Password must contain at least 6 characters.",
      };
    }

    const existingEmail = users.some((item) => normalize(item.email) === email);
    if (existingEmail) {
      return {
        success: false,
        message: "This email is already registered.",
      };
    }

    const newUser = {
      name,
      email,
      phone,
      role: "Customer",
      password,
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    const loggedInUser = toSessionUser(newUser);
    setUser(loggedInUser);

    return {
      success: true,
      user: loggedInUser,
    };
  };

  // =====================================
  // COMMON LOGIN (CUSTOMER / STAFF / OWNER)
  // =====================================

  const login = (credentials, selectedRole) => {
    const users = getUsers();

    let loginData;
    if (typeof credentials === "string") {
      loginData = {
        email: credentials,
        password: selectedRole,
        role: "Customer",
      };
      selectedRole = "Customer";
    } else {
      loginData = credentials || {};
      selectedRole = selectedRole || loginData.role || "Customer";
    }

    const requestedRole = normalizeRole(selectedRole);
    const rawEmail = normalize(loginData.email);
    const rawStaffId = normalize(loginData.staffId);
    const password = loginData.password;

    // Temporary development Owner recognition via `name@owner`
    if (rawEmail && isDevOwnerEmail(rawEmail)) {
      if (!password) {
        return {
          success: false,
          message: "Please enter your email and password.",
        };
      }

      const existingOwner = users.find(
        (item) => normalizeRole(item.role) === "Cafe Owner" && normalize(item.email) === rawEmail
      );

      if (existingOwner) {
        if (existingOwner.password !== password) {
          return {
            success: false,
            message: "Invalid login details. Please check your password.",
          };
        }
        const loggedInUser = toSessionUser(existingOwner);
        setUser(loggedInUser);
        return { success: true, user: loggedInUser };
      }

      const anyOwner = users.find((item) => normalizeRole(item.role) === "Cafe Owner");
      const displayPrefix = rawEmail.split("@")[0].replace(/[._-]+/g, " ").trim();
      const ownerAccount = {
        name: anyOwner?.name || (displayPrefix && displayPrefix !== "name" ? displayPrefix.replace(/\b\w/g, (c) => c.toUpperCase()) : "Cafe Owner"),
        email: rawEmail,
        phone: anyOwner?.phone || "",
        role: "Cafe Owner",
        password,
      };

      if (!anyOwner) {
        users.push(ownerAccount);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
      }

      const loggedInUser = toSessionUser(ownerAccount);
      setUser(loggedInUser);
      return { success: true, user: loggedInUser };
    }

    let foundUser;

    if (requestedRole === "Staff" || (rawStaffId && !rawEmail)) {
      if (!rawStaffId || !password) {
        return {
          success: false,
          message: "Please enter your Staff ID and Password.",
        };
      }

      foundUser = users.find(
        (item) =>
          normalizeRole(item.role) === "Staff" &&
          (normalize(item.staffId) === rawStaffId || normalize(item.email) === rawStaffId) &&
          item.password === password
      );
    } else {
      if (!rawEmail || !password) {
        return {
          success: false,
          message: "Please enter your email and password.",
        };
      }

      // Common login: authenticate matching email + password and route by assigned role
      foundUser = users.find(
        (item) => normalize(item.email) === rawEmail && item.password === password
      );
    }

    if (!foundUser) {
      return {
        success: false,
        message: "Invalid login details or account type. Please check your information.",
      };
    }

    const loggedInUser = toSessionUser(foundUser);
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
