import { MaterialIcons } from '@expo/vector-icons';
import { useContext, useMemo } from 'react';
import { Button, Platform, StatusBar, Text, View } from 'react-native';
import styled from 'styled-components/native';
import { PlanContext } from '../contexts/PlanContext';

// 1. 레이아웃 & 상태바
const Container = styled.SafeAreaView`
  flex: 1;
  background-color: #fdfdfd;
  padding-top: ${Platform.OS === 'android' ? StatusBar.currentHeight : 0}px;
`;

const ScrollContainer = styled.ScrollView`
  padding: 20px;
`;

// 2. 헤더
const HeaderSection = styled.View`
  background-color: ${({ theme }) => theme.main};
  padding: 20px;
  border-radius: 15px;
  margin-bottom: 25px;
  align-items: center;
`;

const DateText = styled.Text`
  font-size: 22px;
  font-weight: bold;
  color: white;
`;

// ⭐ 수정된 SubText 스타일 (16px)
const SubText = styled.Text`
  font-size: 16px; 
  font-weight: bold;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 8px; 
`;

// 3. 통계 섹션 (생략)
const SummarySection = styled.View`
  flex-direction: row;
  justify-content: space-between;
  margin-bottom: 20px;
  background-color: white;
  padding: 15px;
  border-radius: 12px;
  border: 1px solid #eee;
  elevation: 2;
`;

const SummaryBox = styled.View`
  align-items: center;
`;

const SummaryLabel = styled.Text`
  font-size: 12px;
  color: #888;
  margin-bottom: 5px;
`;

const SummaryValue = styled.Text`
  font-size: 18px;
  font-weight: bold;
  color: #333;
`;

const VerticalLine = styled.View`
  width: 1px;
  height: 100%;
  background-color: #ddd;
`;

// 4. 플래너 레이아웃 (좌우 분할)
const PlannerRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  margin-bottom: 20px;
`;

const LeftColumn = styled.View`
  flex: 0.45;
  margin-right: 10px;
`;

const RightColumn = styled.View`
  flex: 0.55; 
`;

// 5. 할 일 목록 스타일
const SectionTitle = styled.Text`
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
  margin-top: 5px;
  text-align: center;
`;

const ProgressBarContainer = styled.View`
  height: 6px;
  background-color: #eee;
  border-radius: 3px;
  margin-bottom: 5px;
  margin-top: 5px;
  overflow: hidden;
`;

const ProgressBarFill = styled.View`
  height: 100%;
  background-color: ${({ theme }) => theme.main};
  width: ${props => props.width};
  border-radius: 3px;
`;

const ProgressText = styled.Text`
  font-size: 10px;
  color: #888;
  text-align: right;
  margin-bottom: 10px;
`;

const CourseItem = styled.TouchableOpacity`
  flex-direction: row;
  align-items: center;
  padding: 12px 5px;
  border-bottom-width: 1px;
  border-bottom-color: #f0f0f0;
  opacity: ${props => props.completed ? 0.5 : 1};
`;

const ColorDot = styled.View`
  width: 10px;
  height: 10px;
  border-radius: 5px;
  background-color: ${props => props.color};
  margin-right: 8px;
`;

const CourseText = styled.Text`
  font-size: 14px;
  color: #333;
  flex: 1;
  text-decoration-line: ${props => props.completed ? 'line-through' : 'none'};
`;

// 6. 타임 테이블 스타일 (생략)
const GridContainer = styled.View`
  border: 1px solid #eee;
  background-color: white;
`;

const GridRow = styled.View`
  flex-direction: row;
  height: 25px;
  border-bottom-width: 1px;
  border-bottom-color: #eee;
`;

const HourCell = styled.View`
  width: 30px;
  justify-content: center;
  align-items: center;
  border-right-width: 1px;
  border-right-color: #eee;
  background-color: #f9f9f9;
`;

const HourText = styled.Text`
  font-size: 10px;
  color: #666;
  font-weight: bold;
`;

const MinCell = styled.View`
  flex: 1;
  border-right-width: 1px;
  border-right-color: #f5f5f5;
  position: relative;
`;

const FilledBar = styled.View`
  position: absolute;
  top: 0;
  bottom: 0;
  left: ${props => props.left};
  width: ${props => props.width};
  background-color: ${props => props.color};
`;

// 7. 하루 요약
const ReviewInput = styled.TextInput`
  background-color: #f9f9f9;
  padding: 15px;
  border-radius: 8px;
  font-size: 14px;
  height: 80px;
  text-align-vertical: top;
  border: 1px solid #ddd;
`;

const Home = () => {
  // ⭐ 필요한 user, logout, resetData 상태/함수 가져오기
  const { logs, courses, toggleCourseComplete, user, logout, resetData } = useContext(PlanContext); 

  // 오늘 날짜 계산 (메모이제이션으로 성능 최적화)
  const { dateStr, todayKey } = useMemo(() => {
    const today = new Date();
    const dStr = `${today.getFullYear()}. ${today.getMonth() + 1}. ${today.getDate()}.`;
    const year = today.getFullYear();
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    return { dateStr: dStr, todayKey: `${year}-${month}-${day}` };
  }, []); 

  // 오늘의 학습 로그만 필터링 (메모이제이션)
  const todayLogs = useMemo(() => {
    return logs.filter(log => log.date === todayKey);
  }, [logs, todayKey]);

  // 총 공부 시간 계산: 오늘의 모든 학습 시간 합계
  const totalSeconds = useMemo(() => {
    return todayLogs.reduce((acc, curr) => acc + curr.studyTime, 0);
  }, [todayLogs]);
  
  const formatTimeHHMMSS = (totalSeconds) => {
    const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const hours = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5];

  // 타임테이블: 각 시간 셀(10분 단위)에 겹치는 학습 로그 계산
  const getSegments = (hour, min) => {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const date = today.getDate();
    
    // 타임테이블은 6시부터 시작, 0~5시는 오늘 날짜로 처리
    let cellStart = new Date(year, month, date, hour, min, 0, 0);
    
    const startTs = cellStart.getTime();
    const endTs = startTs + (10 * 60 * 1000); // 10분 = 600000ms

    // 해당 셀과 겹치는 로그 찾기
    const overlappingLogs = todayLogs.filter(log => 
      log.startTime < endTs && log.endTime > startTs
    );

    // 겹치는 부분의 너비와 위치 계산
    return overlappingLogs.map(log => {
      const overlapStart = Math.max(startTs, log.startTime);
      const overlapEnd = Math.min(endTs, log.endTime);
      const duration = overlapEnd - overlapStart;
      const widthPercent = (duration / 600000) * 100;
      const leftPercent = ((overlapStart - startTs) / 600000) * 100;

      const course = courses.find(c => c.id === log.courseId);
      const color = course ? course.color : '#ddd';

      return { id: log.id, width: `${widthPercent}%`, left: `${leftPercent}%`, color: color };
    });
  };

  // 진행률 바
  const { completedCourses, progressPercent } = useMemo(() => {
    const total = courses.length;
    const completed = courses.filter(c => c.completed).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { completedCourses: completed, progressPercent: percent };
  }, [courses]);

  // --- 최종 렌더링 ---
  return (
    <Container>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      
      <ScrollContainer showsVerticalScrollIndicator={false} bounces={false}>
        <HeaderSection>
          {/* ⭐ 유저 닉네임 표시: user가 없으면 (로그인 안 됨) "로딩 중..." 표시 */}
          <SubText>{user ? `${user}님의 스터디 플래너` : "로딩 중..."}</SubText> 
          <DateText>{dateStr} 학습 현황</DateText>
        </HeaderSection>
        {/* ... (중간 컨텐츠 유지) ... */}

        <SummarySection>
          <SummaryBox>
            <SummaryLabel>총 공부 시간</SummaryLabel>
            <SummaryValue>{formatTimeHHMMSS(totalSeconds)}</SummaryValue>
          </SummaryBox>
          <VerticalLine />
          <SummaryBox>
            <SummaryLabel>완료한 과목</SummaryLabel>
            <SummaryValue>{completedCourses}개</SummaryValue>
          </SummaryBox>
        </SummarySection>

        <PlannerRow>
          {/* 좌측 할 일 */}
          <LeftColumn>
            <SectionTitle>할 일</SectionTitle>
            
            {courses.length > 0 && (
              <View>
                <ProgressBarContainer>
                  <ProgressBarFill width={`${progressPercent}%`} />
                </ProgressBarContainer>
                <ProgressText>{progressPercent}% 달성</ProgressText>
              </View>
            )}

            {courses.length === 0 ? (
              <Text style={{ color: '#aaa', margin: 10, fontSize: 12 }}>등록된 과목 없음</Text>
            ) : (
              courses.map((course) => (
                <CourseItem 
                  key={course.id} 
                  onPress={() => toggleCourseComplete(course.id)} 
                  completed={course.completed}
                >
                  <ColorDot color={course.color} />
                  <CourseText completed={course.completed}>{course.title}</CourseText>
                  <MaterialIcons 
                    name={course.completed ? "check-box" : "check-box-outline-blank"} 
                    size={20} 
                    color={course.completed ? "#aaa" : "#333"} 
                  />
                </CourseItem>
              ))
            )}
          </LeftColumn>

          {/* 우측 타임테이블 */}
          <RightColumn>
            <SectionTitle>TIME TABLE</SectionTitle>
            <GridContainer>
              <GridRow style={{ height: 20, backgroundColor: '#f0f0f0' }}>
                <HourCell style={{ backgroundColor: 'transparent' }}><HourText></HourText></HourCell>
                {[10, 20, 30, 40, 50, 60].map(min => (
                  <View key={min} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', borderRightWidth: 1, borderColor: '#eee' }}>
                    <HourText style={{ fontSize: 8 }}>{min}</HourText>
                  </View>
                ))}
              </GridRow>

              {hours.map((hour) => (
                <GridRow key={hour}>
                  <HourCell>
                    <HourText>{hour}</HourText>
                  </HourCell>
                  {[0, 10, 20, 30, 40, 50].map((min) => {
                    const segments = getSegments(hour, min);
                    return (
                      <MinCell key={min}>
                        {segments.map((seg, idx) => (
                          <FilledBar 
                            key={seg.id + idx}
                            width={seg.width}
                            left={seg.left}
                            color={seg.color}
                          />
                        ))}
                      </MinCell>
                    );
                  })}
                </GridRow>
              ))}
            </GridContainer>
          </RightColumn>
        </PlannerRow>

        <SectionTitle style={{ textAlign: 'left', marginBottom: 10 }}>하루 요약</SectionTitle>
        <ReviewInput 
          placeholder="오늘 공부는 어땠나요?"
          multiline={true}
        />
        
        {/* ⭐ 로그아웃 및 초기화 버튼 추가 */}
        <View style={{ marginTop: 30 }}>
          <Button title="로그아웃" onPress={logout} color="#e84118" />
        </View>
        <View style={{ marginTop: 10 }}>
          <Button title="[테스트용] 데이터 초기화" onPress={resetData} color="#7f8c8d" />
        </View>

        <View style={{ height: 50 }} />
      </ScrollContainer>
    </Container>
  );
};

export default Home;