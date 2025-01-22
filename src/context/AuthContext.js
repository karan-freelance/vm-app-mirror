import React, {useState, useEffect, createContext} from 'react';
import {
  getStorageData,
  getToken,
  removeStorageData,
  removeToken,
  saveStorageData,
  saveToken,
} from '@configs/authToken';
import {label} from '@configs/label';
import {navigate} from '@configs/NavigationService';
import Routes from '@configs/Routes';
export const AuthContext = createContext();

const AuthProvider = ({children}) => {
  const [user, setUser] = useState(null);
  const [authtoken, setAuthToken] = useState(null);
  const [aloading, setaLoading] = useState(true);

  // Load initial user and token from storage
  useEffect(() => {
    const initializeAuthState = async () => {
      setaLoading(true);
      try {
        const savedUser = await getStorageData(label.loginUser);
        const tokendata = await getToken();

        if (savedUser) {
          setUser(savedUser);
          // console.log('User set:', savedUser);
        }

        if (tokendata) {
          setAuthToken(tokendata);
          // console.log('Token set:', tokendata);
        }
      } catch (error) {
        // console.error('Error during initialization:', error);
      } finally {
        setaLoading(false); // Ensure this runs at the end
      }
    };

    initializeAuthState();
  }, []);

  const login = async userData => {
    setUser(userData.user);
    setAuthToken(userData.token);
    await saveToken(userData.token);
    await saveStorageData(label.loginUser, userData.user); // Save user data
  };

  const logout = async () => {
    setUser(null);
    setAuthToken(null);
    await removeToken();
    await removeStorageData(label.loginUser);
    navigate(Routes.Login, {}, true);
  };

  return (
    <AuthContext.Provider value={{user, authtoken, login, logout, aloading}}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
