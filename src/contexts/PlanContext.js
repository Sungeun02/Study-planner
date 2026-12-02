import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { theme } from '../utils/theme';

export const PlanContext = createContext();

export const PlanProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // 로딩 상태: 초기값 true
  const [isLoading, setIsLoading] = useState(true); 
  const [courses, setCourses] = useState([]);
  const [logs, setLogs] = useState([]);
  const [timeTable, setTimeTable] = useState({});

  const defaultCourses = [
    { id: '1', title: '전공', color: theme.pastelPalette[0], completed: false },
    { id: '2', title: '토익', color: theme.pastelPalette[1], completed: false },
  ];

  // AsyncStorage에 데이터 저장
  const saveData = async (newCourses, newLogs, targetUser = user) => {
    if (!targetUser) return;
    try {
      const data = { courses: newCourses, logs: newLogs };
      await AsyncStorage.setItem(`${targetUser}_data`, JSON.stringify(data));
    } catch (e) {
      console.error("데이터 저장 실패:", e);
    }
  };

  // 로그인: 저장된 데이터 로드 또는 기본 데이터 생성
  const login = async (nickname) => {
    setIsLoading(true); 
    try {
      const savedData = await AsyncStorage.getItem(`${nickname}_data`);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        setCourses(parsedData.courses || []);
        // startTime, endTime을 숫자 타입으로 보장
        const logs = (parsedData.logs || []).map(log => ({
          ...log,
          startTime: Number(log.startTime),
          endTime: Number(log.endTime)
        }));
        setLogs(logs);
      } else {
        setCourses(defaultCourses);
        setLogs([]);
        await saveData(defaultCourses, [], nickname); 
      }
      setUser(nickname); 
    } catch (e) {
      console.error("데이터 로드/로그인 실패:", e);
    } finally {
      setIsLoading(false); // 로그인 성공 시 로딩 해제
    }
  };

  // 무한 로딩 방지: 로그인 전 상태에서 강제 로딩 해제
  useEffect(() => {
    if (!user && isLoading) {
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 100); 

        return () => clearTimeout(timer); // 클린업 함수
    }
  }, [user, isLoading]); 

  // 로그아웃: 상태 초기화
  const logout = () => {
    setUser(null);
    setCourses([]);
    setLogs([]);
    setIsLoading(false); // 로그아웃 후 로딩 상태를 바로 해제하여 LoginScreen이 뜨도록 보장
  };

  // 데이터 초기화: 기본 상태로 복구
  const resetData = async () => {
    if (!user) return;
    try {
      await AsyncStorage.removeItem(`${user}_data`); 
      setCourses(defaultCourses); 
      setLogs([]);
      await saveData(defaultCourses, [], user); 
      Alert.alert("초기화 완료", "데이터가 초기 상태로 복구되었습니다.");
    } catch (e) {
      console.error("초기화 실패:", e);
    }
  };

  // 날짜를 YYYY-MM-DD 형식으로 변환
  const getFormattedDate = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;
    return [year, month, day].join('-');
  };

  // 과목 추가: 마지막 과목의 색상을 기준으로 다음 색상 자동 할당
  const addCourse = (title) => {
    let nextColorIndex = 0;

    // 마지막 과목이 있으면 그 색상의 다음 색상을 선택
    if (courses.length > 0) {
      const lastCourse = courses[courses.length - 1];
      const lastColorIndex = theme.pastelPalette.indexOf(lastCourse.color);

      // 색상을 찾았다면 그 다음 순서, 못 찾았다면(혹시 모를 오류 대비) 개수 기준
      if (lastColorIndex !== -1) {
        nextColorIndex = (lastColorIndex + 1) % theme.pastelPalette.length;
      } else {
        nextColorIndex = courses.length % theme.pastelPalette.length;
      }
    } else {
      // 과목이 없으면 첫 번째 색상 사용
      nextColorIndex = 0;
    }

    const newCourse = { 
      id: Date.now().toString(), 
      title, 
      color: theme.pastelPalette[nextColorIndex], 
      completed: false 
    };

    const nextCourses = [...courses, newCourse];
    setCourses(nextCourses);
    saveData(nextCourses, logs); 
  };

  const editCourse = (id, newTitle) => {
    const nextCourses = courses.map(course => 
      course.id === id ? { ...course, title: newTitle } : course
    );
    setCourses(nextCourses);
    saveData(nextCourses, logs);
  };

  const deleteCourse = (id) => {
    const nextCourses = courses.filter(course => course.id !== id);
    setCourses(nextCourses);
    saveData(nextCourses, logs);
  };

  const toggleCourseComplete = (id) => {
    const nextCourses = courses.map(course => 
      course.id === id ? { ...course, completed: !course.completed } : course
    );
    setCourses(nextCourses);
    saveData(nextCourses, logs);
  };

  // 학습 로그 추가: 날짜, 시간 정보 포함
  const addLog = (courseId, courseTitle, studyTimeSec, startTime, endTime) => {
    const todayStr = getFormattedDate(new Date(startTime));
    const newLog = {
      id: Date.now().toString(), date: todayStr, courseId, courseTitle, 
      studyTime: studyTimeSec, startTime, endTime,
    };
    const nextLogs = [...logs, newLog];
    setLogs(nextLogs);
    saveData(courses, nextLogs); 
  };

  const toggleTimeCell = (key, color) => {
    setTimeTable(prev => {
      const newData = { ...prev };
      if (newData[key] === color) delete newData[key];
      else newData[key] = color;
      return newData;
    });
  };

  return (
    <PlanContext.Provider value={{ 
      user, login, logout, resetData, 
      courses, logs, timeTable,
      isLoading, 
      addLog, addCourse, editCourse, deleteCourse, toggleCourseComplete, toggleTimeCell
    }}>
      {children}
    </PlanContext.Provider>
  );
};