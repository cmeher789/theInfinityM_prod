import React, { createContext, useContext, useCallback } from 'react';
import axios from 'axios';

const ExamContext = createContext(null);

export function ExamProvider({ children }) {
  // Reuse the main app's token — no separate exam login needed
  const examApi = useCallback((config) => {
    const token = localStorage.getItem('token');
    return axios({
      ...config,
      headers: {
        ...(config.headers || {}),
        Authorization: token ? `Bearer ${token}` : '',
      },
    });
  }, []);

  return (
    <ExamContext.Provider value={{ examApi }}>
      {children}
    </ExamContext.Provider>
  );
}

export function useExam() {
  return useContext(ExamContext);
}
