// src/store/seatSelection/actions.ts

// @ts-expect-error - .js file import
import api from "../../apis/axios";
import {
  getSeatsBySection,
  // @ts-expect-error - .js file import
} from "../../apis/seat.js"
import { useSeatSelectionStore } from "./index";


const API_BASE = "/seats";

export const seatSelectionActions = {
  /**
   * 섹션 기반 좌석 목록 조회
   * (스케줄 필터링은 WebSocket 락 정보로 처리)
   */
  fetchBySection: async (sectionId: number) => {
    const { setLoading, setError, setSeats } = useSeatSelectionStore.getState();

    try {
      setLoading("seats", true);
      setError("seats", null);

      const data = await getSeatsBySection(sectionId)

      setSeats(data);
      return data;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "좌석 정보를 불러오는데 실패했습니다";
      setError("seats", message);
      console.error("좌석 조회 실패:", err);
      throw err;
    } finally {
      setLoading("seats", false);
    }
  },

  /**
   * 좌석 ID로 조회
   */
  fetchById: async (seatId: number) => {
    try {
      const response = await api.get(`${API_BASE}/${seatId}`);
      return response.data;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "좌석 상세 조회에 실패했습니다";
      console.error("좌석 상세 조회 실패:", err);
      throw new Error(message);
    }
  },
};
