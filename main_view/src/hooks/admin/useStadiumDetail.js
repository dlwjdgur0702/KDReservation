// src/hooks/admin/useStadiumDetail.js
import { useEffect } from 'react';
import { useStadiumStore } from '../../store/stadium';
import { stadiumActions } from '../../store/stadium/actions';
import { useSectionStore } from '../../store/stadium/sectionStore';

export const useStadiumDetail = (id) => {
  const { currentStadium, loading: stadiumLoading } = useStadiumStore();
  const { sections, loading: sectionLoading, reset: resetSections } = useSectionStore();

  useEffect(() => {
    stadiumActions.fetchStadiumDetailWithSections(id);

    return () => {
      resetSections();
    };
  }, [id, resetSections]);

  return {
    stadium: currentStadium,
    sections,
    loading: stadiumLoading || sectionLoading,
  };
};
