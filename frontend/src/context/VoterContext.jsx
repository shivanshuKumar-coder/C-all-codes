import React, { createContext, useContext, useEffect, useState } from "react";

const VoterContext = createContext(null);

export const VoterProvider = ({ children }) => {
  const [voter, setVoter] = useState(() => {
    try {
      const raw = localStorage.getItem("voter");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [admin, setAdmin] = useState(() => {
    return localStorage.getItem("admin_token") ? { token: localStorage.getItem("admin_token") } : null;
  });

  useEffect(() => {
    if (voter) localStorage.setItem("voter", JSON.stringify(voter));
    else localStorage.removeItem("voter");
  }, [voter]);

  const loginAdmin = (token) => {
    localStorage.setItem("admin_token", token);
    setAdmin({ token });
  };
  const logoutAdmin = () => {
    localStorage.removeItem("admin_token");
    setAdmin(null);
  };

  const clearVoter = () => setVoter(null);

  return (
    <VoterContext.Provider value={{ voter, setVoter, clearVoter, admin, loginAdmin, logoutAdmin }}>
      {children}
    </VoterContext.Provider>
  );
};

export const useVoter = () => useContext(VoterContext);
