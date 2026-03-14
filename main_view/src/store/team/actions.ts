// src/store/team/actions.ts
// @ts-expect-error - .js file import
import { getTeams, createTeam, deleteTeam } from '../../apis/team.js';
import { useTeamStore } from './index';
import type { Team } from './types.js';

export const teamActions = {
  fetchTeams: async () => {
    const { setLoading, setError, setTeams } = useTeamStore.getState();

    try {
      setLoading(true);
      setError(null);
      const data = await getTeams();
      setTeams(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다';
      setError(message);
      console.error('팀 목록 조회 실패:', err);
    } finally {
      setLoading(false);
    }
  },
  create: async (teamData: Team) => {
    const { setLoading, setError, setTeams } = useTeamStore.getState();

    try {
      setLoading(true);
      setError(null);
      await createTeam(teamData);
      const data = await getTeams()
      setTeams(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다';
      setError(message);
      console.error('팀 목록 조회 실패:', err);
    } finally {
      setLoading(false);
    }
  },
  delete: async (teamId: number) => {
    const { setLoading, setError, setTeams } = useTeamStore.getState();

    try {
      setLoading(true)
      setError(null)
      await deleteTeam(teamId)
      const data = await getTeams()
      setTeams(data)
    } catch (err) {
      const message = err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다'
      setError(message)
      console.error('팀 목록 조회 실패:', err)
    } finally {
      setLoading(false)
    }
  }
};
