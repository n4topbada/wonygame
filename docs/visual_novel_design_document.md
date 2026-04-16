# 비주얼 노벨 프레임워크 풀스택 설계 문서 (Comprehensive GDD & TDD)
> **목적**: 본 파일 하나만으로도 개발자가 프론트엔드 UI, 상태 관리, 스크립트 파싱 엔진, 세이브/로드 기능 등 게임 전체를 다시 만들 수 있도록 구체화된 아키텍처, 스키마, 기획 세부 내용을 담은 문서입니다.

---

## 1. 코어 아키텍처 및 시스템 비전 (Core Architecture & Vision)
본 프레임워크는 일반적인 선형 V-Novel을 넘어, **[로비(메타 환경) ↔ 인게임 텍스트 어드벤처 ↔ 글로벌 변수/인벤토리]**가 유기적으로 상호작용하는 다중 분기 시스템입니다.

### 1-1. 코어 메커니즘
- **비선형성 (Non-Linearity)**: 선택지뿐 아니라 현재 **플레이어의 HP(생명력), 인벤토리 보유 아이템, 과거 조회 기록 누적치(가챠 확률 기반)**에 따라 다음 씬이 무작위 혹은 분기형으로 결합됨.
- **블록형 원고 시스템 (Block-based Manuscript System)**: 전체 스토리가 하드코딩되지 않고 독립된 '블록(Block)'으로 나뉨. 각 블록은 진입 조건절(Conditions)과 종결 조건절(Terminators)을 가짐.

---

## 2. 블록 통제 시스템 및 실제 스크립트 데이터 구조 (Block & Script Data Schema)

### 2-1. 실제 파싱 스크립트 기반 데이터 모델 (Excel / CSV 구조 적용)
기획 파일 `컴백2026(최종원고)` 스프레드시트를 파싱하여 게임 내 데이터 모델로 매핑하는 구조입니다.
현재 확인된 **실제 데이터 컬럼 구조**에 기반한 TypeScript 인터페이스는 다음과 같습니다. 문서를 재구축할 때 반드시 해당 스키마를 준수하여 파서(Parser)를 제작해야 합니다.

```typescript
// 구글 시트 원본 데이터를 애플리케이션으로 파싱할 때 사용하는 모델
interface SheetDataRow {
  eventId: string;           // '이벤트ID' (예: "N00100", "C00100")
  background: string;        // '배경' 리소스 식별자 (예: "고양이별_도시")
  options?: string;          // '옵션' (조건식 예: "층<3, 마트=0,극장=1" 등)
  content: string;           // '내용1' (출력될 대사 및 지문 텍스트)
  branchText?: string;       // '분기' (선택지 텍스트)
  probability?: string;      // '확률' (가챠/확률형 전환 비율, 예: "40%")
  nextEventId: string;       // '연결ID' (다음으로 이동할/호출할 이벤트ID)
  itemAndStats?: string;     // '아이템및스텟' (변동값 예: "밧줄+1, 이성적+1")
  note?: string;             // '비고' (내부 주석)
}

// 런타임 단계에서 인게임 노드로 캡슐화된 상태의 Node 구조
interface StoryNode {
  nodeId: string;            // `eventId` 연결 객체
  backgroundId: string;      // 해당 씬의 뒷배경 로드 식별자
  text: string;              // 게임 스크린에 출력될 텍스트 버블 데이터
  
  // 파서가 '옵션' 컬럼("층<3, 극장=1")을 런타임 조건 체커로 역추적하여 변환시킨 객체
  conditions?: {
    requiredItemObj?: Record<string, number>; 
    comparisons?: string;    // eval이나 별도의 파서 트리로 비교분석할 문장 구조
  };

  // 동일한 이벤트ID를 가졌거나, 분기가 갈려져 나온 하위 선택지/확률 리스트
  choices: {
    label: string;           // `branchText` (예: "건물로 진입한다")
    probability?: number;    // `probability` 문자열의 숫자화값 (예: 40)
    targetNodeId: string;    // `nextEventId` (눌렀을 때 점프해야 할 이벤트 노드)
    onSelectAction?: Record<string, number>; // `itemAndStats` 파싱값 (예: {"이성적": 1, "밧줄": 1})
  }[];
}
```

### 2-2. 상태 관리 스키마 (Global State Management)
```typescript
interface GlobalGameState {
  player: {
    hp: number;              // 최대 3 (단, 0이 된다고 즉시 게임오버가 아님. 이벤트 분기용)
    inventory: string[];     // ["ITEM_FLASHLIGHT", "ITEM_WRENCH"]
    flags: Record<string, boolean | number>; // 게임 내 모든 진행 변수 추적
  };
  navigation: {
    unlockedPlanets: string[]; // 해금된 행성/챕터 리스트
    currentPlanet: string;
  };
  encyclopedia: {
    unlockedCharacters: string[]; // 도감 해금
    affectionLevels: Record<string, number>; // 호감도
  };
  settings: {
    textSpeed: number;       // 0.5 ~ 5.0
    bgmVolume: number;
    sfxVolume: number;
    language: string;        // 최대 12개 국어 지원
  };
}
```

---

## 3. 게임 플로우 차트 (Game Flow & Logic)

아래 명시된 흐름을 기반으로 씬 제어(Scene Director)를 구축해야 합니다.

```mermaid
graph TD
    Start[게임 실행] --> LoadCheck{세이브 데이터 존재?}
    LoadCheck -- Yes --> InGameRestore[마지막 대화 상태로 복원]
    LoadCheck -- No --> MainLobby[우주선 로비 (Spaceship Cockpit)]
    
    SubGraph1[로비 시스템]
    MainLobby --> PlanetSelect[행성 선택 탭 (가로 스크롤)]
    MainLobby --> Encyclopedia[백과사전 탭 (도감/호감도)]
    MainLobby --> LogBook[항해일지 탭 (타임라인/세이브로드)]
    MainLobby --> Settings[설정 (속도 0.5~5x, 12개국어 지원)]
    
    PlanetSelect --> |해금된 행성 터치| InitStory[해당 챕터 진입 조건 로드]
    
    InitStory --> StoryLoop(블록 시스템 매니저 호출)
    
    StoryLoop --> ConditionCheck{현재 HP, 인벤토리, 확률 변수 검사}
    ConditionCheck --> |매칭| ExecuteBlock[지정된 StoryBlock 노출]
    
    ExecuteBlock --> EncounterType{인카운터 타입}
    EncounterType --> |아이템 획득| AddItem[인벤토리 추가]
    EncounterType --> |HP 차감 이벤트| DecHP[플레어어 HP 감소]
    EncounterType --> |선택지| PlayerSelect[플레이어 선택 입력]
    
    PlayerSelect --> |엔딩 도달| ChapterClear[세그먼트 클리어]
    ChapterClear --> MainLobby
    PlayerSelect --> |루프 지속| StoryLoop
```

---

## 4. UI/UX 컴포넌트 명세 (UI/UX Architecture)

이 게임의 UI 프레임워크는 크게 두 가지 큰 컴포넌트 기반으로 설계되어야 합니다.

### 4-1. 로비 씬 (Lobby Layout - Space Cockpit)
- **Background Layer**: 우주선의 창 밖 풍경 (Live2D 혹은 파티클 애니메이션). 행성들의 상태 변화 시각화.
- **Center Console**:
  - `Planetary Carousel`: 좌우 스와이프가 가능한 행성 가판대. 한 화면에 3개 행성 노출.
  - `Status Badge`: 행성별 [진입 가능(컬러)], [예정(회색/자물쇠)], [완료(다크컬러/체크)] 아이콘 처리.
- **Bottom Navigation Bar**:
  - `Tab 1: 인물 도감 (Encyclopedia)`: 획득한 캐릭터들의 일러스트 나열. 해금 전엔 `?` 실루엣 처리.
  - `Tab 2: 성지도 (Map)`: 행성 상세 리스트 뷰 및 스토리 진입 버튼.
  - `Tab 3: 일지 (LogBook)`: 선택지 히스토리 타임라인 트리. 특정 시점으로의 롤백 기능 제공 공간.

### 4-2. 탐험/인게임 씬 (Exploration Layout)
- **Top HUD**:
  - `Character Profile`: 화면 최상단 좌측에 원형 아바타와 화자 이름.
  - `HP Container`: 화면 상단 우측에 **하트 3개 (Heart x3)** 나열.
- **Middle Container (Chat View)**:
  - 메신저 형태의 버블 레이아웃으로 텍스트 위에서 아래로 누적.
- **Bottom Action Area**:
  - `Choice Container`: 최대 3개까지 버튼 나열. (특정 아이템 보유 시 버튼 활성화 로직 필요).
- **Overlay UI - Inventory Grid**:
  - 상시 호출 가능한 가방 UI. 클릭 시 딤(Dim) 처리 후 아이템 섬네일 위주 그리드 팝업. 상호작용 대기 상태일 때 아이템을 선택하여 컷신에 개입.

---

## 5. 코어 엔진 모듈 (Core Engine Modules)

이 게임을 기술적으로 조립하기 위해 아래 매니저 클래스(또는 훅)들을 반드시 구현해야 합니다.

1. **`ScriptParser`**: `Data/StoryData.xlsx` (혹은 빌드 내 변환된 `.nani`/JSON 자산)을 파싱하여 메모리에 `StoryBlock[]` 으로 로드하는 유틸.
2. **`GameDirector`**: 글로벌 스테이트(`GlobalGameState`)와 `StoryBlock`의 조건식을 대조하여, Array 중 "어떤 블록을 재생할지"와 "확률 기반 재현"을 처리하는 핵심 순서도 제어기.
3. **`SaveLoadManager`**: 예기치 않은 앱 강제종료를 대비하여 Action이 일어날 때마다 기기 로컬 스토리지에 `GlobalGameState`와 `currentBlockId`를 직렬화하여 자동 저장(Auto-save) 및 슬롯(1칸) 기반 저장 지원.

---

## 6. 에셋 및 리소스 폴더 아키텍처 (Resource Directory)
번들링 시 런타임에 동적으로 컴포넌트 이미지를 관리해야 하므로 아래 명명/폴더 규칙을 준수하여 구조를 잡습니다.

```text
/src
 ├─ components/     # 로비, 대화, 인벤토리 등 UI 단위
 ├─ core/
 │   ├─ parser/     # 엑셀 데이터 파싱 및 스크립트 컴파일
 │   ├─ store/      # GlobalGameState 및 세이브로드 관리
 │   └─ manager/    # 게임루트 통제(확률 관리, 블록 매칭)
/public (or Build/Client_Data/Resources)
 ├─ Audio
 │   ├─ BGM/
 │   └─ SFX/
 ├─ CharacterAvatars     # 대화창 상단용 원형 프로필 등
 ├─ CutScene             # 이벤트 일러스트 등
 └─ Scripts              # 파싱된 원고 JSON 또는 .nani 블록 모음
```

## 7. 시스템 예외 설정 가이드
1. **생명력(하트)의 0 도달 시 주의점**: HP가 0이 되어도 게임이 멈추지 않습니다. 이 값은 특정 다이얼로그 블록(배드 엔딩, 특수 루트)의 진입 트리거로만 기능합니다.
2. **세이브 훼손**: `AutoSave` 시점은 사용자가 "선택지"를 클릭한 직후, 혹은 새로운 블록 로딩 직후로 한정하여 데이터 무결성을 보장합니다.

>(위 정의된 문서 항목 및 JSON 스키마들을 기반으로 바로 컴포넌트 프레이밍 및 데이터 구축이 가능합니다.)
