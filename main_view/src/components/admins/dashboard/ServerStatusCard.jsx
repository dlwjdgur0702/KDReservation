import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import DashboardCard from './DashboardCard';

const ServerStatusCard = ({ servers = [] }) => {
    const [pulseIndex, setPulseIndex] = useState(0);

    // Animate pulse indicator
    useEffect(() => {
        const timer = setInterval(() => {
            setPulseIndex((prev) => (prev + 1) % (servers.length || 1));
        }, 2000);
        return () => clearInterval(timer);
    }, [servers.length]);

    const defaultServers = servers.length > 0 ? servers : [
        { name: 'API Server', status: 'healthy', uptime: '99.9%', responseTime: 45 },
        { name: 'Database', status: 'healthy', uptime: '99.95%', responseTime: 12 },
        { name: 'Redis Cache', status: 'healthy', uptime: '99.8%', responseTime: 2 },
        { name: 'Kafka Broker', status: 'healthy', uptime: '99.7%', responseTime: 8 },
    ];

    const getStatusColor = (status) => {
        switch (status) {
            case 'healthy': return 'from-emerald-500/20 to-emerald-600/20 border-emerald-500/30';
            case 'warning': return 'from-amber-500/20 to-amber-600/20 border-amber-500/30';
            case 'error': return 'from-red-500/20 to-red-600/20 border-red-500/30';
            default: return 'from-gray-500/20 to-gray-600/20 border-gray-500/30';
        }
    };

    const getStatusIndicator = (status) => {
        switch (status) {
            case 'healthy': return 'bg-emerald-500 shadow-lg shadow-emerald-500/50';
            case 'warning': return 'bg-amber-500 shadow-lg shadow-amber-500/50';
            case 'error': return 'bg-red-500 shadow-lg shadow-red-500/50';
            default: return 'bg-gray-500';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'healthy': return '정상';
            case 'warning': return '경고';
            case 'error': return '오류';
            default: return '알 수 없음';
        }
    };

    return (
        <DashboardCard accentColor="emerald">
            {/* Circuit pattern background */}
            <div className="absolute inset-0 opacity-5 -z-10">
                <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <pattern id="circuit" width="30" height="30" patternUnits="userSpaceOnUse">
                            <path d="M0 15h15M15 0v15" fill="none" stroke="currentColor" strokeWidth="0.5"/>
                            <circle cx="15" cy="15" r="1" fill="currentColor"/>
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#circuit)" />
                </svg>
            </div>

            {/* Header */}
            <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        {/* Animated pulse ring */}
                        <div className="absolute inset-0 rounded-xl bg-emerald-500/30 blur-xl animate-ping" style={{ animationDuration: '2s' }} />
                        <div className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 border border-emerald-500/30 flex items-center justify-center">
                            <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                            </svg>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">서버 상태</h3>
                        <p className="text-xs text-gray-500">시스템 헬스 체크</p>
                    </div>
                </div>

                {/* Overall status badge */}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/30">
                    <div className="relative">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping" style={{ animationDuration: '1.5s' }} />
                    </div>
                    <span className="text-xs font-bold text-emerald-400">ALL SYSTEMS GO</span>
                </div>
            </div>

            {/* Server list */}
            <div className="space-y-2.5">
                {defaultServers.map((server, index) => (
                    <div
                        key={server.name}
                        className={`group/item relative overflow-hidden rounded-lg bg-gradient-to-r ${getStatusColor(server.status)} border p-3.5 transition-all duration-300 hover:scale-[1.01] hover:shadow-lg`}
                    >
                        {/* Hover glow */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity duration-300" />

                        <div className="relative flex items-center justify-between">
                            {/* Server name and status */}
                            <div className="flex items-center gap-3">
                                <div className="relative">
                                    <span className={`w-2.5 h-2.5 rounded-full ${getStatusIndicator(server.status)} ${pulseIndex === index ? 'animate-pulse' : ''}`} />
                                    {pulseIndex === index && server.status === 'healthy' && (
                                        <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping" style={{ animationDuration: '1s' }} />
                                    )}
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-white group-hover/item:text-emerald-300 transition-colors">{server.name}</p>
                                    <p className="text-xs text-gray-500">{getStatusText(server.status)}</p>
                                </div>
                            </div>

                            {/* Metrics */}
                            <div className="flex items-center gap-4">
                                <div className="text-right">
                                    <p className="text-xs text-gray-500">응답시간</p>
                                    <p className="text-sm font-bold text-white tabular-nums">{server.responseTime}<span className="text-xs text-gray-500 ml-0.5">ms</span></p>
                                </div>
                                <div className="w-px h-8 bg-gray-700/50" />
                                <div className="text-right">
                                    <p className="text-xs text-gray-500">가동률</p>
                                    <p className="text-sm font-bold text-emerald-400 tabular-nums">{server.uptime}</p>
                                </div>
                            </div>
                        </div>

                        {/* Status bar */}
                        <div className="mt-2.5 h-1 bg-dark-bg/30 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                    server.status === 'healthy' ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 w-full' :
                                    server.status === 'warning' ? 'bg-gradient-to-r from-amber-500 to-amber-400 w-3/4' :
                                    'bg-gradient-to-r from-red-500 to-red-400 w-1/2'
                                }`}
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Last updated */}
            <div className="mt-4 flex items-center justify-between text-xs text-gray-600">
                <span>마지막 업데이트</span>
                <span className="font-mono">방금 전</span>
            </div>
        </DashboardCard>
    );
};

ServerStatusCard.propTypes = {
    servers: PropTypes.array,
};

export default ServerStatusCard;
