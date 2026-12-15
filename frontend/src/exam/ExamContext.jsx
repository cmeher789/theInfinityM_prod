import React, { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const ExamContext = createContext(null);

export function ExamProvider({ children }) {
  const [examToken, setExamToken] = useState(() => localStorage.getItem('exam_token'));
  const [examUser, setExamUser] = useState(null);

  const examApi = useCallback((config) => {
    return axios({
      ...config,
      headers: { ...(config.headers || {}), 'X-Exam-Token': examToken },
    });
  }, [examToken]);

  const login = useCallback((token, user) => {
    localStorage.setItem('exam_token', token);
    setExamToken(token);
    setExamUser(user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('exam_token');
    setExamToken(null);
    setExamUser(null);
  }, []);

  return (
    <ExamContext.Provider value={{ examToken, examUser, setExamUser, examApi, login, logout }}>
      {children}
    </ExamContext.Provider>
  );
}

export function useExam() {
  return useContext(ExamContext);
}
