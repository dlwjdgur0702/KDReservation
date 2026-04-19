import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import DashboardCard from './DashboardCard';
import ImageView from '@/components/common/ImageView';

const TeamInfoCard = ({ teamName, stadiumName, logo, teamColor }) => {
    const navigate = useNavigate();

    const handleClick = () => {
        navigate('/admin/stadiums');
    };

    return (
        <DashboardCard accentColor="primary" className="cursor-pointer hover:scale-[1.02] transition-transform duration-200" onClick={handleClick}>
            <div className="flex items-center h-full">
                {/* Logo container with animated ring */}
                <div className="relative flex-shrink-0">
                    {/* Animated ring */}
                    <div className="absolute -inset-2 rounded-2xl bg-gradient-to-r from-primary via-primary-hover to-primary animate-spin-slow opacity-30 blur-md" style={{ animationDuration: '8s' }} />
                    <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-primary/50 to-primary-hover/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-md" />

                    {/* Logo or fallback */}
                    
                        {logo ? (
                            
                            <ImageView
                                image={logo}
                                alt={teamName}
                                byURL={true}
                                className="w-16 h-16 object-contain group-hover:scale-110 transition-transform duration-500"
                            />
                            
                        ) : (
                            <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-dark-bg border-2 border-dark-border/50 group-hover:border-primary/50 transition-all duration-300 flex items-center justify-center">
                            <span className="text-2xl font-black text-primary">
                                {teamName?.charAt(0) || '?'}
                            </span>
                            </div>
                        )}
                    
                </div>

                {/* Team information */}
                <div className="flex-1 min-w-0 ml-4">
                    {/* Team name with animated underline */}
                    <div className="relative mb-1">
                        <h2 className="text-xl font-black text-white tracking-tight group-hover:text-primary-light transition-colors duration-300">
                            {teamName || '팀 이름'}
                        </h2>
                        <div className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-gradient-to-r from-primary to-primary-hover group-hover:w-full transition-all duration-500 ease-out" />
                    </div>

                    {/* Stadium info with icon */}
                    <div className="flex items-center gap-1.5 text-gray-400 group-hover:text-gray-300 transition-colors duration-300">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="text-sm">{stadiumName || '경기장 정보 없음'}</span>
                    </div>
                </div>

                {/* Decorative right element */}
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-3 group-hover:translate-x-0 flex-shrink-0">
                    <span className="text-xs text-primary font-semibold tracking-wider uppercase">Home</span>
                    <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                </div>
            </div>

            {/* Bottom accent line with shimmer effect */}
            <div className="absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-shimmer" />
            </div>
        </DashboardCard>
    );
};

TeamInfoCard.propTypes = {
    teamName: PropTypes.string,
    stadiumName: PropTypes.string,
    logoUrl: PropTypes.string,
    teamColor: PropTypes.string,
};

export default TeamInfoCard;
