import { MaterialIcons } from '@expo/vector-icons';
import { useContext, useEffect, useRef, useState } from 'react';
import { Alert, Platform, StatusBar, TouchableOpacity, View } from 'react-native';
import styled from 'styled-components/native';
import { PlanContext } from '../contexts/PlanContext';

const Container = styled.SafeAreaView`
  flex: 1;
  background-color: ${({ theme }) => theme.background};
  padding-top: ${Platform.OS === 'android' ? StatusBar.currentHeight : 0}px;
`;

const TopSection = styled.View`
  align-items: center;
  justify-content: center;
  padding: 20px 0;
  border-bottom-width: 1px;
  border-bottom-color: #eee;
  background-color: ${({ theme }) => theme.background};
  z-index: 10;
`;

const SubjectTitle = styled.Text`
  font-size: 26px;
  font-weight: bold;
  color: ${({ theme }) => theme.main};
  margin-bottom: 20px;
  text-align: center;
`;

const TimerContainer = styled.View`
  width: 220px;
  height: 220px;
  border-radius: 110px;
  border-width: 4px;
  border-color: ${({ theme }) => theme.main};
  align-items: center;
  justify-content: center;
  background-color: ${({ theme }) => theme.white};
  elevation: 5;
  margin-bottom: 20px;
`;

const TimeText = styled.Text`
  font-size: 48px;
  font-weight: bold;
  color: ${({ theme }) => theme.text};
  font-variant: tabular-nums;
`;

const BottomSection = styled.View`
  flex: 1;
  width: 100%;
  background-color: #f8f9fa;
`;

const ScrollContainer = styled.ScrollView`
  padding: 20px;
`;

const SectionTitle = styled.Text`
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 15px;
  color: ${({ theme }) => theme.text};
`;

const CourseItem = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background-color: white;
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 10px;
  elevation: 2;
  border-left-width: 5px;
  border-left-color: ${({ color }) => color};
`;

const CourseText = styled.Text`
  font-size: 16px;
  color: ${({ theme }) => theme.text};
  font-weight: 600;
  flex: 1;
`;

const RightContainer = styled.View`
  flex-direction: row;
  align-items: center;
`;

const StudyTimeText = styled.Text`
  font-size: 14px;
  color: #888;
  margin-right: 10px;
  font-weight: 500;
  font-variant: tabular-nums;
`;

// 버튼 스타일: disabled(공부중인 내 과목)일 때만 회색
const SmallPlayButton = styled.TouchableOpacity`
  background-color: ${({ theme, disabled }) => disabled ? '#ccc' : theme.main};
  padding: 8px 15px;
  border-radius: 20px;
  flex-direction: row;
  align-items: center;
`;

// 텍스트 스타일
const SmallButtonText = styled.Text`
  color: ${({ disabled }) => disabled ? '#333' : 'white'};
  font-size: 14px;
  font-weight: bold;
  margin-left: 5px;
`;

const TimerScreen = () => {
  const { courses, logs, addLog } = useContext(PlanContext);
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [currentSubject, setCurrentSubject] = useState(null);
  const startTimeRef = useRef(null); // 시작 시간 저장 (정확한 시간 계산용)

  // 타이머: 1초마다 카운터 증가
  useEffect(() => {
    let interval = null;
    if (isRunning) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const formatTimeHHMMSS = (totalSeconds) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    
    const hh = h.toString().padStart(2, '0');
    const mm = m.toString().padStart(2, '0');
    const ss = s.toString().padStart(2, '0');
    
    return `${hh}:${mm}:${ss}`;
  };

  // 각 과목별 오늘의 누적 학습 시간 계산
  const getCourseTodayTime = (courseId) => {
    const today = new Date();
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    const todayKey = `${year}-${month}-${day}`;

    const courseLogs = logs.filter(log => log.date === todayKey && log.courseId === courseId);
    const totalSec = courseLogs.reduce((acc, curr) => acc + curr.studyTime, 0);
    
    if (totalSec === 0) return ""; 
    return formatTimeHHMMSS(totalSec);
  };

  // 과목 선택 및 타이머 시작
  const handleStartCourse = (course) => {
    if (isRunning && currentSubject?.id === course.id) return;

    if (isRunning && currentSubject?.id !== course.id) {
      Alert.alert("알림", "현재 측정 중인 과목을 먼저 정지해주세요.");
      return;
    }
    
    if (!isRunning) {
        setSeconds(0);
        startTimeRef.current = Date.now(); 
    }
    
    setCurrentSubject(course);
    setIsRunning(true);
  };

  // 타이머 정지 및 저장 여부 확인
  const handleStop = () => {
    setIsRunning(false);
    if (currentSubject) {
      const endTime = Date.now();
      const startTime = startTimeRef.current || (endTime - seconds * 1000);

      Alert.alert(
        "학습 종료",
        `[${currentSubject.title}] 기록을 저장할까요?`,
        [
          { 
            text: "아니요 (초기화)", 
            style: "cancel", 
            onPress: () => { 
               setSeconds(0);         
               setCurrentSubject(null);
               startTimeRef.current = null;
            } 
          },
          { 
            text: "네 (저장)", 
            onPress: () => { 
              addLog(currentSubject.id, currentSubject.title, seconds, startTime, endTime); 
              setSeconds(0);         
              setCurrentSubject(null);
              startTimeRef.current = null;
            } 
          }
        ]
      );
    }
  };

  return (
    <Container>
      <TopSection>
        <SubjectTitle>
          {currentSubject ? currentSubject.title : "공부할 과목을 선택하세요"}
        </SubjectTitle>
        <TimerContainer>
          <TimeText>{formatTimeHHMMSS(seconds)}</TimeText>
        </TimerContainer>
        {isRunning && (
          <TouchableOpacity onPress={handleStop} style={{ backgroundColor: '#e84118', padding: 10, borderRadius: 50 }}>
            <MaterialIcons name="pause" size={40} color="white" />
          </TouchableOpacity>
        )}
      </TopSection>

      <BottomSection>
        <ScrollContainer>
          <SectionTitle>할 일 목록</SectionTitle>
          {courses.map((course) => {
            const isThisSubjectRunning = isRunning && currentSubject?.id === course.id;

            return (
              <CourseItem key={course.id} color={course.color}>
                <CourseText>{course.title}</CourseText>
                
                <RightContainer>
                  <StudyTimeText>{getCourseTodayTime(course.id)}</StudyTimeText>
                  <SmallPlayButton 
                    onPress={() => handleStartCourse(course)}
                    disabled={isThisSubjectRunning} 
                  >
                    <MaterialIcons 
                      name={isThisSubjectRunning ? "hourglass-bottom" : "play-arrow"} 
                      size={20} 
                      color={isThisSubjectRunning ? "#333" : "white"} 
                    />
                    <SmallButtonText disabled={isThisSubjectRunning}>
                      {isThisSubjectRunning ? "공부중" : "시작"}
                    </SmallButtonText>
                  </SmallPlayButton>
                </RightContainer>
              </CourseItem>
            );
          })}
          <View style={{ height: 50 }} />
        </ScrollContainer>
      </BottomSection>
    </Container>
  );
};

export default TimerScreen;