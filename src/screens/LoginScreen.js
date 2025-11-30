import { useContext, useState } from 'react';
import { Alert, Keyboard } from 'react-native';
import styled from 'styled-components/native';
import { PlanContext } from '../contexts/PlanContext';

const Container = styled.SafeAreaView`
  flex: 1;
  justify-content: center;
  align-items: center;
  background-color: ${({ theme }) => theme.background};
  padding: 20px;
`;

const Title = styled.Text`
  font-size: 30px;
  font-weight: bold;
  color: ${({ theme }) => theme.main};
  margin-bottom: 50px;
`;

const Input = styled.TextInput`
  width: 100%;
  background-color: ${({ theme }) => theme.white};
  padding: 15px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.imageBackground};
  font-size: 16px;
  margin-bottom: 20px;
`;

const LoginButton = styled.TouchableOpacity`
  align-self: stretch;
  background-color: ${({ theme }) => theme.main};
  padding: 15px;
  border-radius: 10px;
  align-items: center;
`;

const ButtonText = styled.Text`
  color: white;
  font-size: 18px;
  font-weight: bold;
`;

const LoginScreen = () => {
  const { login } = useContext(PlanContext);
  const [name, setName] = useState('');

  // 로그인 처리: 입력 검증 후 Context의 login 함수 호출
  const handleLogin = () => {
    if (name.trim().length === 0) {
      Alert.alert("알림", "이름을 입력해주세요.");
      return;
    }
    login(name.trim());
    Keyboard.dismiss();
  };

  return (
    <Container>
      <Title>Study Planner</Title>
      <Input 
        placeholder="이름(닉네임)을 입력하세요"
        value={name}
        onChangeText={setName}
        onSubmitEditing={handleLogin}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
      />
      <LoginButton onPress={handleLogin}>
        <ButtonText>시작하기</ButtonText>
      </LoginButton>
    </Container>
  );
};

export default LoginScreen;