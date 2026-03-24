// src/hooks/admin/useStadiumDetail.js
import { useEffect } from 'react';
import { useStadiumStore } from '../../store/stadium';
import { useSectionStore } from '../../store/stadium/sectionStore';

export const useStadiumDetail = (id) => {
  const { currentStadium, setCurrentStadium, loading: stadiumLoading } = useStadiumStore();
  const { sections, fetchSections, loading: sectionLoading, reset: resetSections } = useSectionStore();

  useEffect(() => {
    // Mocking stadium detail fetch
    const mockStadium = {
      id: parseInt(id),
      name: "인천 SSG 랜더스 필드",
      address: "인천 어딘가",
      capacity: 24000,
      established: "2000.03.01",
    };
    setCurrentStadium(mockStadium);
    fetchSections(id);

    return () => {
      setCurrentStadium(null);
      resetSections();
    };
  }, [id, setCurrentStadium, fetchSections, resetSections]);

  return {
    stadium: currentStadium,
    sections,
    loading: stadiumLoading || sectionLoading,
  };
};
