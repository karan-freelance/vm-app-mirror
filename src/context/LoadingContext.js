// src/contexts/LoadingContext.js
import React, {createContext, useState, useContext} from 'react';
import {ActivityIndicator, View, StyleSheet} from 'react-native';
import {Colors} from '@configs';

const LoadingContext = createContext();

export const LoadingProvider = ({children, initialLoading = false}) => {
  const [loading, setLoading] = useState(initialLoading);

  return (
    <LoadingContext.Provider value={{loading, setLoading}}>
      {children}
      {loading && (
        <View style={styles.overlay}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      )}
    </LoadingContext.Provider>
  );
};

export const useLoading = () => useContext(LoadingContext);

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(64, 197, 146, 0.27)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
});
