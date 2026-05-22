# Todo 앱 프로젝트 — Claude 학습 메모

## 프로젝트 개요

Next.js + TypeScript + Tailwind CSS로 만든 할일 관리 앱.

## 기술 스택

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Storage**: localStorage (별도 백엔드 없음)
- **DnD**: @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/modifiers, @dnd-kit/utilities

## 폴더 컨벤션 (중요)

```text
src/
├── app/                        # Next.js 라우팅
├── containers/                 # 비즈니스 로직 담당. 상태/핸들러를 props로 컴포넌트에 전달
├── components/                 # 순수 뷰(UI)만 담당. props 받아서 렌더링만 함
├── hooks/                      # 재사용 가능한 커스텀 훅
├── utils/                      # 순수 함수 유틸리티 (부수효과 없음)
└── types/                      # TypeScript 타입/인터페이스 정의
```

**규칙:**

- `containers/` 는 hook을 조합하고, 필터링/핸들러 등 로직을 처리한 뒤 props로 내려줌
- `components/` 는 state나 비즈니스 로직을 직접 갖지 않음 (UI 전용 로컬 state 제외)
- `hooks/` 는 상태 + localStorage 동기화 등 재사용 가능한 단위로 분리
- `utils/` 는 순수 함수만 (날짜 포맷, 상태 판별 등)

## 전체 파일 구조

```text
src/
├── app/
│   ├── globals.css                   # @custom-variant dark 설정 포함
│   ├── layout.tsx
│   └── page.tsx                      # TodoAppContainer 렌더링
├── containers/
│   └── TodoAppContainer.tsx          # 비즈니스 로직 (useTodos, useDarkMode 조합)
├── components/
│   ├── TodoApp.tsx                   # 전체 레이아웃 뷰 (props만 받음)
│   └── TodoItem.tsx                  # 개별 항목 뷰 (편집 UI state, useSortable 포함)
├── hooks/
│   ├── useTodos.ts                   # Todo CRUD + localStorage 동기화
│   └── useDarkMode.ts                # 다크모드 상태 + localStorage + classList 제어
├── utils/
│   └── dateUtils.ts                  # getDueDateStatus, formatDueDate, dueDateColorMap
└── types/
    ├── todo.ts                       # Todo 인터페이스
    └── filter.ts                     # Filter 타입 ("all" | "active" | "completed")
```

## 구현된 기능

- 할일 추가 (Enter 키 또는 버튼) + 마감일 동시 입력
- 완료 표시 토글
- 항목 삭제 (hover 시 X 버튼)
- 인라인 편집 (텍스트 더블클릭 → Enter/Blur 저장, Escape 취소)
- 마감일 설정 (항목 hover 시 날짜 수정, 오늘/기한초과/예정 색상 구분)
- 드래그앤드롭 정렬 (@dnd-kit, 세로축 고정)
- 다크모드 (토글 버튼 + 시스템 설정 자동 감지 + localStorage 저장)
- 필터링 탭 (전체 / 진행중 / 완료)
- 완료 항목 일괄 삭제

## 주요 설계 결정

- `TodoItem`의 `editing` / `editText`는 UI 로컬 state이므로 컴포넌트 안에 유지 (비즈니스 로직 아님)
- `useSortable` (drag 인터랙션)도 UI 관심사이므로 `TodoItem` 컴포넌트 안에 유지
- DnD 센서 설정(`useSensors`)은 뷰 관심사이므로 `TodoApp` 컴포넌트 안에 유지
- `Filter` 타입은 container와 component 양쪽에서 쓰므로 `types/filter.ts`로 분리
- 다크모드: Tailwind v4 `@custom-variant dark (&:where(.dark, .dark *))` 사용

## 작업 히스토리

| 날짜 | 작업 내용 |
| ---- | --------- |
| 2026-05-22 | Next.js 프로젝트 초기화 |
| 2026-05-22 | Todo 기본 기능 구현 (추가/완료/삭제/localStorage) |
| 2026-05-22 | 고도화: 인라인 편집, 마감일, 드래그앤드롭, 다크모드 |
| 2026-05-22 | 리팩토링: containers/hooks/utils 폴더 컨벤션 적용 |

## 협업 규칙 (Claude에게)

- **질문은 반드시 한국어로** 할 것
- Bash 명령어 설명(description)도 한국어로 작성할 것
- 새 기능 추가 전에 한국어로 방향 먼저 확인할 것
- 대화 후 CLAUDE.md를 항상 최신 상태로 업데이트할 것
- 새 기능은 반드시 containers/hooks/utils/components 컨벤션에 맞게 배치할 것

## 다음 고도화 후보

- 카테고리/태그 분류
- 우선순위 설정 (높음/보통/낮음)
- 검색 기능
- Vercel 배포
