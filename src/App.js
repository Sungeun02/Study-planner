import { MaterialIcons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { useContext } from 'react';
import { ActivityIndicator, Text as RNText, View } from 'react-native';
import { ThemeProvider } from 'styled-components/native';
import { PlanContext, PlanProvider } from './contexts/PlanContext';
import { theme } from './utils/theme';

import AuthStack from './navigations/AuthStack';
import CourseList from './screens/CourseList';
import Home from './screens/Home';
import TimerScreen from './screens/TimerScreen';

const Tab = createBottomTabNavigator();

// 메인 탭 네비게이션: Home, Timer, Courses
const TabNavigation = () => {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = 'dashboard';
          else if (route.name === 'Timer') iconName = 'timer';
          else if (route.name === 'Courses') iconName = 'list-alt';
          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.main,
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Timer" component={TimerScreen} />
      <Tab.Screen name="Courses" component={CourseList} />
    </Tab.Navigator>
  );
};

// 네비게이션 분기: 로그인 상태에 따라 화면 전환
const Navigation = () => {
  const { user, isLoading } = useContext(PlanContext); 

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.background }}>
        <ActivityIndicator size="large" color={theme.main} />
        <RNText style={{ color: theme.text, marginTop: 10 }}>데이터 로드 중...</RNText>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <TabNavigation /> : <AuthStack />}
    </NavigationContainer>
  );
};

// 앱 진입점: Provider로 감싸서 전역 상태와 테마 제공
export default function App() {
  return (
    <PlanProvider>
      <ThemeProvider theme={theme}>
        <Navigation /> 
      </ThemeProvider>
    </PlanProvider>
  );
}