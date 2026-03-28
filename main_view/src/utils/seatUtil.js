// src/utils/seatUtil.js

/**
 * 좌석 행(rows) 데이터를 기반으로 활성화된(active: true) 좌석의 총 개수를 계산합니다.
 * @param {Object} rows - { [rowName]: Seat[] } 형태의 데이터
 * @returns {number} 활성화된 좌석의 총 개수
 */
export const calculateActiveSeats = (rows) => {
  if (!rows || Object.keys(rows).length === 0) return 0;

  let activeCount = 0;
  Object.values(rows).forEach(row => {
    if (Array.isArray(row)) {
      // seat 객체가 있고, id가 부여된(DB에 저장된) 좌석만 카운트
      activeCount += row.filter(seat => seat && seat.id).length;
    }
  });
  return activeCount;
};

/**
 * 로컬 스토리지에서 특정 구역의 좌석 데이터를 읽어와 활성화된 좌석 수를 반환합니다.
 * @param {string|number} sectionId 
 * @param {number} defaultSeats - 데이터가 없을 경우 반환할 기본 좌석 수
 * @returns {number}
 */
export const getActiveSeatsFromStorage = (sectionId, defaultSeats = 0) => {
  try {
    const storedData = localStorage.getItem(`seats_${sectionId}`);
    if (storedData) {
      const rows = JSON.parse(storedData);
      return calculateActiveSeats(rows);
    }
  } catch (e) {
    console.error(`Error calculating seats for section ${sectionId}:`, e);
  }
  return defaultSeats;
};

export const transformSeatListToRows = (seatList) => {
  if (!Array.isArray(seatList)) return {};

  const rows = {};
  seatList.forEach((seat) => {
    // 백엔드 엔티티의 rowName(예: 'A')을 기준으로 그룹화
    const rowName = seat.rowName || 'A'; 
    if (!rows[rowName]) {
      rows[rowName] = [];
    }
    rows[rowName].push({
      ...seat,
      active: true // DB에 있는 건 기본적으로 활성 상태로 간주
    });
  });

  // 행 내부에서 colX(좌석 번호) 순서대로 정렬
  Object.keys(rows).forEach(row => {
    rows[row].sort((a, b) => a.colX - b.colX);
  });

  return rows;
};
