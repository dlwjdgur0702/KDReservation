// src/hooks/admin/useStadiumDetail.js
// import { useEffect } from 'react';
// import { useSeatSectionStore, stadiumActions, useStadiumStore } from '@/store';

// export const useStadiumDetail = (id) => {
//   const { currentStadium, loading: stadiumLoading } = useStadiumStore();
//   const { sections, loading: sectionLoading, reset: resetSections } = useSeatSectionStore();

//   useEffect(() => {
//     stadiumActions.fetchStadiumDetailWithSections(id);

//     return () => {
//       resetSections();
//     };
//   }, [id, resetSections]);

//   return {
//     stadium: currentStadium,
//     sections,
//     loading: stadiumLoading || sectionLoading,
//   };
// };
