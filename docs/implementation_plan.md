# 🚀 통합 비주얼 노벨 프레임워크 마스터 설계도 및 구현 계획 (Master Architecture)

> **Goal Description**
엑셀 의존성을 완전히 제거하고 **[게임 클라이언트 - 관리자 CMS - GCP 백엔드 - AI 에이전트 자동 생성]**이 결합된 풀스택 웹앱 프레임워크 구성을 확정합니다. 향후 외부 문서를 참조하지 않고 **오직 본 문서(솔루션 트루스)**만을 기준으로 제작 스캐폴딩 및 에셋 구축을 시작합니다.

---

## 1. 전체 시스템 아키텍처 (GCP & Agent 기반)

모든 데이터는 서버 사이드(GCP)에 존재하며, 관리자 페이지(Admin)와 AI가 콘텐츠를 주입/생성하고, 게임 클라이언트가 이를 소비하는 파이프라인입니다.

```mermaid
graph TD
    subgraph Frontend - Web Apps [Next.js 기반 웹 플랫폼]
        Admin[어드민 CMS 페이지\n(기획자용 편집기)] 
        GameClient[게임 클라이언트\n(유저 플레이용)]
        AutoAgent[AI 에이전트 대시보드\n(자동 생성 파이프라인)]
    end

    subgraph GCP Backend [Google Cloud Platform]
        CloudRun[Cloud Run - API & SSR]
        Firestore[(Firestore / DB : 노드 구조체)]
        CloudStorage[(Cloud Storage : 이미지/사운드)]
        VertexAI((Vertex AI / Gemini\n: 텍스트/분기 자동 생성))
    end

    Admin <-->|노드 작성 및 배포| CloudRun
    AutoAgent -->|프롬프트 전송| VertexAI
    VertexAI -->|생성된 JSON 반환| AutoAgent
    AutoAgent -->|어드민이 승인 후 저장| CloudRun
    
    CloudRun <--> Firestore
    CloudRun <--> CloudStorage
    
    GameClient -->|읽기/세이브로드| CloudRun
```

---

## 2. 모듈화된 핵심 데이터 스키마 (결정본)

엑셀 방식을 폐기하고, DB(Firestore)와 JSON을 통해 오가는 최종 노드 구조체입니다. AI 에이전트가 자동 생성할 때도 이 타입을 엄격히 준수하도록 강제(JSON Schema)합니다.

```typescript
// 1. 코어 스토리 노드 모듈 (DB 저장 단위)
interface StoryNode {
  nodeId: string;             // 고유 식별자 (예: "C001_ROOT")
  backgroundId: string;       // Storage 상의 배경 이미지 에셋명
  text: string;               // 대사 및 메인 지문
  
  // 상황 평가 모듈 (Condition Engine)
  conditions?: NodeCondition;
  
  // 파생 경로 배열 (Agent가 자동 생성하거나 기획자가 수기 작성한 분기들)
  choices: ChoiceAction[];    
}

// 2. 선택지 액션 및 부가 스탯 모듈
interface ChoiceAction {
  label: string;              // 유저가 누르는 텍스트 ("건물 안으로 간다")
  targetNodeId: string;       // 행동 시 넘어갈 다음 nodeId
  probability?: number;       // 자동 주사위 연출용 (0~100)
  
  // State Mutation 객체 (옵션, 스탯 등의 직접 연계)
  mutations?: Record<string, number>; // 예: { "이성적": 1, "밧줄": 1, "HP": -1 }
}

// 3. 조건 평가 트리 모듈 (문자열 연산 대신 구조화)
interface NodeCondition {
  // DB 혹은 게임엔진에서 평가할 값
  requiredItems?: Record<string, number>; // 예: { "층": 3 } (층이 3 이상일때 출현)
  blockedItems?: Record<string, number>;  // 예: { "마트": 0 } (마트가 0이어야만 출현)
}

// 4. 유저 글로벌 상태 (인벤토리 및 진행도)
interface PlayerState {
  userId: string;
  hp: number;
  inventory: Record<string, number>;  // {"밧줄": 1, "이성적": 5}
  unlockedCharacters: string[];
  currentNodeId: string;              // 최신 저장 위치
}
```

---

## 3. 관리자 페이지(CMS) 및 AI 에이전트화 방향성

단순한 데이터 입력을 넘어 **에이전트 기반 콘텐츠 확장(Auto Content Generation)**을 전제로 설계된 관리자 시스템입니다.

### A. 블록 에디터 (Node Visualiser)
- 엑셀 라인을 보는 대신, 노드(Node) 박스들이 서로 선으로 연결된 **노드 기반 에디터 포맷(React Flow 등 활용)**을 어드민에 도입.
- 노드의 조건식(`mutations`, `conditions`)을 UI 입력폼(Input/Select)으로 직관적으로 통제.

### B. AI 에이전트 자동 생성 파이프라인 (Vertex AI 연동)
- **Generative Button**: 어드민에서 특정 `StoryNode` 옆에 `[AI 분기 생성]` 버튼 배치.
- **Workflow**: 
  1. 기획자가 `[배경 상황: 어두운 골목, 목적: 전투 조우 3갈래 생성]` 입력 후 전송.
  2. 서버(Cloud Run)가 Vertex AI에 기존 노드 컨텍스트와 스키마를 JSON 형태로 주입 (`response_schema` 강제).
  3. AI가 3갈래의 다른 `StoryNode`들과 해당되는 `mutations(스탯 증감)`을 포함한 완벽한 JSON 반환.
  4. 어드민 UI에 실시간 임시 랜더링, 기획자가 `[승인]` 클릭 시 Firestore 정식 등록.

---

## 4. 제안하는 개발 페이즈 (Roadmap & Implementation Steps)

향후 이 마스터 플랜에 따라 코드를 자동 전개하기 위한 실행 순서입니다.

### Phase 1: 기반 설정 및 GCP 셋업 [기초 공사]
- Next.js (App Router) + Zustand 프로젝트 Init.
- GCP Firebase/Firestore 초기 연동 및 DB 컬렉션 구축.
- 기본 UI 라이브러리(Tailwind, shadcn/ui) 적용.

### Phase 2: Data & Core Engine 구현 [논리 설계]
- 프론트엔드 환경에서 `StoryNode` JSON 구조체를 읽고 `player.inventory` 등 전역 State를 바탕으로 조건부를 평가하는 **Core Condition Evaluator** 컴포넌트 개발.

### Phase 3: 강력한 Admin CMS + 에이전트 뷰 개발 [운영 툴]
- 작성, 수정, 제거(CRUD)가 가능한 CMS 웹 구축.
- Vertex AI 프롬프트 체이닝을 통한 `JSON Auto-Generation API` 엔드포인트 연동.

### Phase 4: 게임 클라이언트 시각화 (Game UI) [퍼블리싱]
- 메신저형 대화창 버블 UI (Framer Motion 부착).
- 로비(우주선 조종석) 및 인벤토리 인터랙션 개발.

---
> [!IMPORTANT]
> **User Review Required** <br/>
> 이 통합 마스터 구조(GCP 백엔드화, 노드 구조체 정립, 관리자와 에이전트 기반 자동 생성 플로우 결합)가 이 게임이 나아갈 완벽한 '단일 소스(Single Source of Truth)'로 적합한가요? 맞다면 승인(Approve)해주시면 바로 Phase 1 셋업과 코드 레벨 아키텍처 생성을 시작합니다.
