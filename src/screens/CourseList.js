import { MaterialIcons } from '@expo/vector-icons';
import { useContext, useState } from 'react';
import { Alert, FlatList, Keyboard } from 'react-native';
import styled from 'styled-components/native';
import { PlanContext } from '../contexts/PlanContext';

const Container = styled.SafeAreaView`
  flex: 1;
  background-color: ${({ theme }) => theme.background};
  padding: 20px;
`;

const Title = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${({ theme }) => theme.text};
  margin-bottom: 20px;
  margin-top: 10px;
`;

const InputContainer = styled.View`
  flex-direction: row;
  margin-bottom: 20px;
`;

const Input = styled.TextInput`
  flex: 1;
  background-color: ${({ theme }) => theme.white};
  padding: 15px;
  border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.imageBackground};
  font-size: 16px;
  margin-right: 10px;
`;

const ActionButton = styled.TouchableOpacity`
  background-color: ${({ theme, isEditing }) => isEditing ? theme.pastelPurple : theme.main};
  justify-content: center;
  align-items: center;
  padding: 15px;
  border-radius: 10px;
`;

const CourseItem = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  background-color: ${({ theme }) => theme.white};
  padding: 15px;
  border-radius: 12px;
  margin-bottom: 12px;
  elevation: 2;
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.1;
  shadow-radius: 4px;
  border-left-width: 5px;
  border-left-color: ${props => props.color};
`;

const CourseInfo = styled.View`
  flex-direction: row;
  align-items: center;
  flex: 1;
`;

const CourseText = styled.Text`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.text};
  margin-left: 10px; 
`;

const ButtonGroup = styled.View`
  flex-direction: row;
`;

const IconButton = styled.TouchableOpacity`
  padding: 5px;
  margin-left: 5px;
`;

const CourseList = () => {
  const { courses, addCourse, deleteCourse, editCourse } = useContext(PlanContext);
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState(null);

  // 과목 추가 또는 수정 처리
  const handleAddOrUpdate = () => {
    if (text.trim().length === 0) {
      Alert.alert('알림', '과목명을 입력해주세요.');
      return;
    }

    if (editingId) {
      editCourse(editingId, text);
      setEditingId(null);
    } else {
      addCourse(text);
    }
    
    setText('');
    Keyboard.dismiss();
  };

  // 과목 삭제: 확인 다이얼로그 표시
  const handleDelete = (id) => {
    Alert.alert('삭제 확인', '이 과목을 삭제하시겠습니까?', [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: () => deleteCourse(id) },
    ]);
  };

  const handleEditPress = (course) => {
    setText(course.title);
    setEditingId(course.id);
  };

  return (
    <Container>
      <Title>과목 관리</Title>
      
      <InputContainer>
        <Input 
          placeholder={editingId ? "과목명을 수정하세요" : "새로운 과목 추가 (예: 운영체제)"}
          value={text}
          onChangeText={setText}
          onSubmitEditing={handleAddOrUpdate}
        />
        <ActionButton onPress={handleAddOrUpdate} isEditing={!!editingId}>
          <MaterialIcons 
            name={editingId ? "check" : "add"} 
            size={24} 
            color="white" 
          />
        </ActionButton>
      </InputContainer>

      <FlatList
        data={courses}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <CourseItem color={item.color}>
            <CourseInfo>
              <CourseText>{item.title}</CourseText>
            </CourseInfo>
            
            <ButtonGroup>
              <IconButton onPress={() => handleEditPress(item)}>
                <MaterialIcons name="edit" size={24} color="#7f8c8d" />
              </IconButton>

              <IconButton onPress={() => handleDelete(item.id)}>
                <MaterialIcons name="delete-outline" size={24} color="#e84118" />
              </IconButton>
            </ButtonGroup>
          </CourseItem>
        )}
        ListEmptyComponent={
          <CourseText style={{ textAlign: 'center', marginTop: 50, color: '#aaa', fontSize: 14 }}>
            등록된 과목이 없습니다.
          </CourseText>
        }
      />
    </Container>
  );
};

export default CourseList;