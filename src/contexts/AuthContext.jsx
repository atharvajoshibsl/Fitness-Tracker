import { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUsers, getLoggedInUserId, loginUser, logoutUser } from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      const allUsers = await getUsers();
      setUsers(allUsers);
      const savedId = getLoggedInUserId();
      if (savedId) {
        const found = allUsers.find(u => u.id === savedId);
        if (found) {
          setCurrentUser(found);
        }
      }
      setLoading(false);
    }
    init();
  }, []);

  function handleLogin(user) {
    loginUser(user.id);
    setCurrentUser(user);
    navigate('/', { replace: true });
  }

  function handleLogout() {
    logoutUser();
    setCurrentUser(null);
    navigate('/', { replace: true });
  }

  function refreshUsers(updatedUsers) {
    setUsers(updatedUsers);
  }

  return (
    <AuthContext.Provider value={{ currentUser, users, loading, login: handleLogin, logout: handleLogout, refreshUsers }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
