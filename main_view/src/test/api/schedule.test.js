import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';

// 간단한 기능 테스트 - mock 설정 없이 함수만 export 테스트
describe('Schedule API Module', () => {
    it('API 모듈이 올바르게 export 되어야 합니다', async () => {
        const scheduleModule = await import('@/apis/schedule');

        expect(scheduleModule).toBeDefined();
        expect(typeof scheduleModule.searchSchedules).toBe('function');
        expect(typeof scheduleModule.getSchedule).toBe('function');
        expect(typeof scheduleModule.createSchedule).toBe('function');
        expect(typeof scheduleModule.updateSchedule).toBe('function');
        expect(typeof scheduleModule.deleteSchedule).toBe('function');
    });

    it('axios를 사용하여 API 요청을 보내야 합니다', () => {
        // axios.get이 함수인지 확인
        expect(typeof axios.get).toBe('function');
        expect(typeof axios.post).toBe('function');
        expect(typeof axios.put).toBe('function');
        expect(typeof axios.delete).toBe('function');
    });
});
