import { NodeCondition } from '../types/schema';

/**
 * 엑셀 형식의 조건 문자열을 NodeCondition 객체로 파싱합니다.
 * 예: "층<3, 마트=0" -> { comparisons: ["층<3", "마트=0"] }
 * (실제 더 정교한 파싱은 이 함수 내에 추가)
 */
export function parseConditionString(conditionStr: string): NodeCondition {
  if (!conditionStr) return {};
  
  const conditions = conditionStr.split(',').map(s => s.trim()).filter(Boolean);
  return {
    comparisons: conditions
  };
}

/**
 * 인벤토리와 NodeCondition을 대조하여 노드나 선택지가 노출될 수 있는지 판별합니다.
 */
export function evaluateCondition(condition?: NodeCondition, inventory: Record<string, number> = {}): boolean {
  if (!condition) return true; // 조건이 없으면 무조건 통과

  // 1. 특정 아이템이 정확히 필요한지 검사 (예: {"열쇠": 1})
  if (condition.requiredItems) {
    for (const [key, amount] of Object.entries(condition.requiredItems)) {
      if ((inventory[key] || 0) < amount) return false;
    }
  }

  // 2. 특정 아이템이 없어야 하는지 검사 (예: {"마트": 0})
  if (condition.blockedItems) {
    for (const [key, amount] of Object.entries(condition.blockedItems)) {
      if ((inventory[key] || 0) > amount) return false;
    }
  }

  // 3. 텍스트 연산자 배열 평가 (예: "층<3")
  if (condition.comparisons && condition.comparisons.length > 0) {
    for (const comp of condition.comparisons) {
      // 심플한 정규식을 사용해 항목, 연산자, 숫자를 분리 ("층", "<", "3")
      const match = comp.match(/^([a-zA-Z가-힣]+)([<>=]+)(\d+)$/);
      if (match) {
        const itemKeys = match[1];
        const operator = match[2];
        const targetValue = parseInt(match[3], 10);
        const myValue = inventory[itemKeys] || 0;

        switch(operator) {
          case '<': if (!(myValue < targetValue)) return false; break;
          case '<=': if (!(myValue <= targetValue)) return false; break;
          case '>': if (!(myValue > targetValue)) return false; break;
          case '>=': if (!(myValue >= targetValue)) return false; break;
          case '=': 
          case '==': 
            if (myValue !== targetValue) return false; break;
        }
      } else {
        // 매치되지 않는 복잡한 조건식 처리 (임시로 통과)
        console.warn(`Unparsable condition: ${comp}`);
      }
    }
  }

  return true;
}

/**
 * 아이템및스탯 변동 문자열 파싱
 * 예: "밧줄+1, 이성적+1" -> {"밧줄": 1, "이성적": 1}
 */
export function parseMutations(mutationStr: string): Record<string, number> {
  const mutations: Record<string, number> = {};
  if (!mutationStr) return mutations;

  const parts = mutationStr.split(',').map(s => s.trim()).filter(Boolean);
  parts.forEach(part => {
    // "밧줄+1", "HP-1" 매치
    const match = part.match(/^([a-zA-Z가-힣]+)([+-]\d+)$/);
    if (match) {
      mutations[match[1]] = parseInt(match[2], 10);
    }
  });

  return mutations;
}
