<div align="center">

# 스터디 플래너 (Study Planner)

**과목별 공부 시간을 타이머로 기록하고, 하루 타임테이블로 한눈에 보여 주는 React Native(Expo) 앱**

2025.11 ~ 2025.12 · 강남대학교 인공지능융합공학부 · 팀 프로젝트

![React Native](https://img.shields.io/badge/React_Native-0.81-20232A?logo=react)
![Expo](https://img.shields.io/badge/Expo-SDK_54-000020?logo=expo)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

<img src="docs/images/preview.png" width="800" alt="스터디 플래너 화면: 로그인, 홈, 타이머, 과목 관리">

</div>

## 목차
- [소개](#소개)
- [주요 기능](#주요-기능)
- [화면](#화면)
- [구조](#구조)
- [기술 스택](#기술-스택)
- [시작하기](#시작하기)
- [폴더 구조](#폴더-구조)
- [어려웠던 점과 해결](#어려웠던-점과-해결)
- [만든 사람](#만든-사람)

## 소개
- **배경**: 공부 시간을 따로 적거나 앱 여러 개를 오가며 기록하면 번거롭고, 하루에 무엇을 얼마나 했는지 한눈에 보기 어려움
- **해결**: 과목을 고르고 타이머를 누르면 실제 시작·종료 시각이 기록되고, 홈 화면의 10분 단위 타임테이블에 과목 색으로 바로 표시됨
- **특징**: 회원가입·서버 없이 닉네임만으로 시작하고, 기록은 기기 안(AsyncStorage)에 닉네임별로 저장되어 앱을 다시 켜도 유지됨

## 주요 기능
| 기능 | 설명 |
| --- | --- |
| 닉네임 로그인 | 회원가입 없이 닉네임으로 시작, 같은 닉네임으로 들어오면 이전 과목·기록을 불러옴 (처음이면 기본 과목 2개 생성) |
| 공부 타이머 | 과목별 1초 단위 측정, 다른 과목이 측정 중이면 시작을 막음, 종료할 때 저장할지 선택 |
| 오늘 학습 현황 | 오늘의 총 공부 시간, 할 일(과목) 체크와 달성률 표시 |
| 하루 타임테이블 | 6시 ~ 다음 날 5시를 10분 칸으로 나눠, 공부한 구간을 과목 색으로 칠함 |
| 과목 관리 | 과목 추가·이름 수정·삭제 (삭제 전 확인 창), 과목마다 파스텔 색 자동 지정 |
| 데이터 저장 | 과목·학습 기록을 AsyncStorage에 닉네임별로 저장, 로그아웃 후 다시 들어와도 유지 |

## 화면
| 로그인 | 홈 | 타이머 | 과목 관리 |
| :---: | :---: | :---: | :---: |
| <img src="docs/images/login.png" width="190"> | <img src="docs/images/home.png" width="190"> | <img src="docs/images/timer.png" width="190"> | <img src="docs/images/courses.png" width="190"> |
| 닉네임만 입력해서 시작 | 오늘 현황·할 일·타임테이블 | 과목을 골라 측정 | 과목 추가·수정·삭제 |

## 구조
```text
LoginScreen ── login(닉네임) ──▶ PlanContext ◀── 불러오기·저장 ──▶ AsyncStorage (`<닉네임>_data`)
                                   │  user · courses · logs
            ┌──────────────────────┼───────────────────────┐
            ▼                      ▼                       ▼
     TimerScreen              Home (홈)               CourseList
  측정 → addLog()       오늘 기록 → 총 시간·       addCourse / editCourse
  (시작·종료 시각)       달성률·타임테이블          / deleteCourse
```
- 전역 상태는 `PlanContext`(React Context API) 하나에서 관리하고, 바뀔 때마다 AsyncStorage에 저장
- 로그인 전에는 `AuthStack`(로그인 화면), 로그인 후에는 아래 탭 3개(Home · Timer · Courses)를 보여 줌
- 홈 화면의 계산(오늘 기록 거르기, 총 시간, 달성률)은 `useMemo`로 기록이 바뀔 때만 다시 계산

## 기술 스택
| 분야 | 사용 |
| --- | --- |
| 앱 | React Native 0.81, Expo SDK 54, React 19, JavaScript |
| 상태 관리 | React Context API |
| 화면 이동 | React Navigation (Bottom Tabs, Stack) |
| 스타일 | styled-components, Material Icons |
| 저장 | AsyncStorage (기기 안 저장, 서버 없음) |
| 도구 | ESLint (`eslint-config-expo`) |

## 시작하기

### 필요한 것
- Node.js 20 이상 (개발은 22에서 함)
- 휴대폰의 [Expo Go](https://expo.dev/go) 앱 (SDK 54) 또는 Android 에뮬레이터·iOS 시뮬레이터
- 설정값·API 키는 필요 없음

### 설치
```bash
git clone https://github.com/Sungeun02/Study-planner.git
cd Study-planner
npm install
```

### 실행
```bash
npm start
```
- 터미널에 나온 QR 코드를 Expo Go로 찍으면 휴대폰에서 실행됨
- 에뮬레이터는 `npm run android` / `npm run ios`, 웹은 `npm run web`

## 폴더 구조
```text
Study-planner/
├── src/
│   ├── App.js           # 진입점, 로그인 상태에 따라 로그인 화면 / 탭 화면 분기
│   ├── contexts/        # PlanContext: 사용자·과목·기록 전역 상태와 저장
│   ├── navigations/     # AuthStack: 로그인 화면 스택
│   ├── screens/         # Login, Home, Timer, CourseList 화면
│   └── utils/           # theme: 메인 색·과목 파스텔 색
├── assets/              # 앱 아이콘·스플래시 이미지
├── docs/                # 코드 분석 보고서, 작업 규칙, README 이미지
├── app.json             # Expo 설정
└── package.json
```

## 어려웠던 점과 해결
- **타임테이블 위치**: 타이머가 센 초만 저장하면 하루 중 언제 공부했는지 알 수 없음 → 시작 시각을 따로 저장하고, 기록할 때 실제 시작·종료 시각을 함께 남겨 10분 칸마다 겹치는 구간만큼 칠하도록 함
- **불러온 기록의 시간 형식**: AsyncStorage는 JSON 문자열로 저장해서, 불러온 시각 값이 숫자가 아닐 수 있음 → 불러올 때 `Number()`로 바꿔 시간 계산 오류를 막음
- **과목 색 겹침**: 처음엔 `과목 수 % 색 개수`로 색을 골라, 과목을 지운 뒤 추가하면 남은 과목과 색이 같아졌음 → 마지막 과목 색의 다음 색을 고르도록 수정

## 만든 사람
| 이름 | 역할 |
| --- | --- |
| 이성은 · [@Sungeun02](https://github.com/Sungeun02) | 기획, 화면 설계, 앱 개발 전체 (로그인·홈·타이머·과목 관리, 상태 관리·저장) |

## 참고
- 코드 설명: [docs/코드_분석_보고서.md](docs/코드_분석_보고서.md)
- 작업 규칙: [docs/GIT_WORKFLOW.md](docs/GIT_WORKFLOW.md)
