// src/utils/theme.js
// 앱 전체에서 사용할 색상을 정의합니다.

const colors = {
  white: '#ffffff',
  black: '#000000',
  grey_0: '#d5d5d5',
  grey_1: '#a6a6a6',
  red: '#e84118', // 경고나 정지 버튼 등에 사용
  
  // 메인 테마: 진한 보라색 (Deep Purple)
  deepPurple: '#4834d4', 

  // 🎨 과목별 파스텔 팔레트 (다양한 색상)
  pastelPalette: [
    '#FFB7B2', // 파스텔 핑크
    '#FFDAC1', // 살구색
    '#c6efbeff', // 연두색
    '#A0D4FF', // 파스텔 파랑
    '#d3c0eaff', // 연보라
    '#F0E68C', // 카키
    '#DDA0DD', // 플럼
    '#98D8C8', // 틸
    '#FFD700', // 골드
    '#FFA07A', // 라이트 새먼
  ],
};

export const theme = {
  background: colors.white, // 기본 배경색
  text: colors.black,       // 기본 글자색
  errorText: colors.red,    // 에러 메시지 색상
  imageBackground: colors.grey_0,
  // 앱의 메인 브랜드 컬러를 '진한 보라색'으로 지정합니다.
  main: colors.deepPurple, 
  ...colors,
};