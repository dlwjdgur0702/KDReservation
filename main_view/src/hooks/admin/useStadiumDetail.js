// src/hooks/admin/useStadiumDetail.js
import { useEffect } from 'react';
import { useStadiumStore } from '../../store/stadium';
import { stadiumActions } from '../../store/stadium/actions';
import { useSectionStore } from '../../store/stadium/sectionStore';

export const useStadiumDetail = (id) => {
  const { currentStadium, loading: stadiumLoading } = useStadiumStore();
  const { sections, fetchSections, loading: sectionLoading, reset: resetSections } = useSectionStore();

  useEffect(() => {
    const loadStadiumData = async () => {
      try {
        if (!id) {
          // 1. id가 없으면 마이팀의 기본 구장(우선순위 0)을 가져옴
          await stadiumActions.fetchMyTeamDefaultStadium();
        } else {
          // 2. id가 있으면 해당 구장 정보를 가져옴 (필요 시 추가 구현 가능)
          // await stadiumActions.fetchStadium(id);
        }
      } catch (error) {
        console.error("구장 데이터를 불러오는데 실패했습니다:", error);
      }
    };

    loadStadiumData();

    return () => {
      // 컴포넌트 언마운트 시 초기화 로직이 필요하면 여기에 추가
      resetSections();
    };
  }, [id, fetchSections, resetSections]);

  // 구장이 로드되면 해당 구장의 구역 정보를 가져옴
  useEffect(() => {
    if (currentStadium?.id) {
      fetchSections(currentStadium.id);
    }
  }, [currentStadium?.id, fetchSections]);

  return {
    stadium: currentStadium,
    sections,
    loading: stadiumLoading || sectionLoading,
  };
};
