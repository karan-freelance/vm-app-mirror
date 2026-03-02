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
import api from '@configs/api';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
export const AuthContext = createContext();

const AuthProvider = ({children}) => {
  const [user, setUser] = useState(null);
  const [authtoken, setAuthToken] = useState(null);
  const [aloading, setaLoading] = useState(true);

  // Configure Google Sign-In once when app starts
  useEffect(() => {
    GoogleSignin.configure({
      webClientId:
        '1081141232818-ipto8idmdhhe1fuik184r7sepkft5jc2.apps.googleusercontent.com',
      offlineAccess: true,
    });
  }, []);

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
          try {
            const response = await api.get('/auth/me');

            // Adjust according to your API response shape
            const apiUser = response?.data;

            if (apiUser) {
              finalUser = apiUser;
              await saveStorageData(label.loginUser, apiUser);
              setUser(apiUser);
            }
          } catch (err) {
            // console.log('Failed to refresh user from API', err);
            // Fallback: use savedUser if available
          }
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

    // Sign out from Google if user was logged in with Google
    try {
      await GoogleSignin.signOut();
    } catch (error) {
      // Silently fail if not signed in with Google
    }

    navigate(Routes.Login, {}, true);
  };

  const updateUser = async newUserData => {
    setUser(newUserData);
    await saveStorageData(label.loginUser, newUserData);
  };

  const switchBranch = async selectedBranch => {
    // console.log('Switching branch to:', selectedBranch);
    const updatedUser = {
      ...user,
      current_branch_id: selectedBranch.id,
      current_branch_name: selectedBranch.name,
    };
    // console.log('Switched to branch:', updatedUser);
    setUser(updatedUser);
    await saveStorageData(label.loginUser, updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authtoken,
        login,
        logout,
        aloading,
        updateUser,
        switchBranch,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
