import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { userSelectors } from "../../../store/user/selectors"
import { userActions } from '../../../store/user/actions';
import { ListView, ErrorMessage, AdminContentHeader } from '@/components';
import { formatDateTime } from "@/utils/dateUtil"; // 경로 확인 필요
import { useUserStore } from "../../../store/user";
import Pagination from "../../../components/common/Pagination";


const UserListPage = () => {

    const navigate = useNavigate();

    // const users = userSelectors.useUsers();
    // const loading = userSelectors.useLoading();
    const error = userSelectors.useError();

    // ✅ 필터창 열림/닫힘 상태
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const storeFilters = userSelectors.useFilters();

    //Seclector를 통해 스토어에서 필요한 데이터 가져오기
    const searchKeyword = userSelectors.useKeyword()
    const loading = userSelectors.useLoading()
    const totalElements = userSelectors.useTotalElements()
    const users = userSelectors.useUsers()
    const currentPage = userSelectors.useCurrentPage()
    const totalPages = userSelectors.useTotalPages()




    //초기 데이터 로드 및 필터/페이지 변경
    useEffect(() => {
        userActions.fetchUser();
    }, []);

    const fetchUsers = async (keyword = null, filterParams = null) => {
        const params = {
            page: currentPage,
            size: 10,
            keyword: keyword || searchKeyword,
            options: filterParams?.options || filters.options,
            providers: filterParams?.provider || filters.provider,
            delFlag: filterParams?.delFlag ?? filters.delFlag
        };
        await userActions.fetchUser(params);
    }

     //필터 변경 핸들러
    const handleFilterChange = (key, value) => {
        // setLocalFilters(prev => ({ ...prev, [key]: value }));
        userActions.updateSearchFilter(key, value);
    };

    // 검색/필터 핸들러
    const handleSearch = () => {
        userActions.updateSearchFilter('page',1); //검색 시 1페이지로
        userActions.fetchUser();
    };
  
    //필터 초기화
    const handleFilterReset = () => {
        // setSearchKeyword('');
        // setLocalFilters({ options: 'NAME', provider: '', delFlag: false });
        // userActions.resetFilters();
        userActions.resetFilterAndFetch();
    }


    //페이지 변경 핸들러
    const handlePageChange = (newPage) => {
        // userActions.updateSearchFilter({page:newPage});
        // window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // ListView 컬럼 정의 (이메일, 이름, 로그인 방식, 가입일)
    const columns = [
        {
            key: 'email',
            label: '이메일(ID)',
            width: 'w-auto',
            align: 'left',
            render: (row) => (
                <button
                    onClick={() => navigate(`/admin/users/${row.id}`)}
                    className="hover:text-primary transition-colors font-medium"
                >
                    {row.email}
                </button>
            )
        },
        {
            key: 'name',
            label: '이름',
            width: 'w-32',
            align: 'left',
            render: (row) => row.name
        },
        {
            key: 'provider',
            label: '로그인 방식',
            width: 'w-32',
            align: 'center',
            render: (row) => {
                const colors = {
                    GOOGLE: 'bg-red-500/10 text-red-500',
                    KAKAO: 'bg-yellow-500/10 text-yellow-500',
                    LOCAL: 'bg-blue-500/10 text-blue-500'
                };
                return (
                    <span className={`px-2 py-1 text-xs rounded-md ${colors[row.provider] || 'bg-gray-500/10 text-gray-400'}`}>
                        {row.provider || '일반'}
                    </span>
                );
            }
        },
        {
            key: 'createdAt',
            label: '가입일',
            width: 'w-40',
            align: 'left',
            render: (row) => formatDateTime(row.createdAt)
        },
        {
            key: 'actions',
            label: '상세',
            width: 'w-20',
            align: 'center',
            render: (row) => (
                <button
                    onClick={() => navigate(`/admin/users/${row.id}`)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-all"
                >
                    🔍
                </button>
            )
        }
    ];



    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto animate-fade-in-up">


            <AdminContentHeader
                title={"회원"}
                summery={`총 ${totalElements}명의 사용자를 관리 중입니다. ><`}
                searchValue={searchKeyword}
                onSearchChange={userActions.setKeyword}
                onSearch={handleSearch}
                searchPlaceholder="검색어를 입력하세요"
                isFilterOpen={isFilterOpen}
                onFilterToggle={() => setIsFilterOpen(!isFilterOpen)}
                filterContent={
                    <div className="flex flex-wrap gap-4 p-4 bg-dark-surface rounded-lg border border-dark-border">
                        {/* 검색 조건 선택 (EMAIL, NAME, PHONE) */}
                        <select
                            value={storeFilters.options}
                            onChange={(e) => handleFilterChange('options', e.target.value)}
                            className="bg-dark-bg border border-dark-border rounded px-3 py-2 text-sm text-white"
                        >
                            <option value="NAME">이름</option>
                            <option value="EMAIL">이메일</option>
                            <option value="PHONE">전화번호</option>
                        </select>

                        {/* 로그인 방식 필터 */}
                        <select
                            value={storeFilters.provider}
                            onChange={(e) => handleFilterChange('provider', e.target.value)}
                            className="bg-dark-bg border border-dark-border rounded px-3 py-2 text-sm text-white"
                        >
                            <option value="">모든 방식</option>
                            <option value="LOCAL">일반</option>
                            <option value="GOOGLE">구글</option>
                            <option value="KAKAO">카카오</option>
                        </select>

                        <button onClick={handleSearch} className="btn-primary px-4 py-2 rounded text-sm">적용</button>
                        <button onClick={handleFilterReset} className="btn-secondary px-4 py-2 rounded text-sm">초기화</button>
                    </div>
                }
            />


            <ErrorMessage message={error} />

            <div className="bg-dark-surface/50 border border-dark-border/50 rounded-xl overflow-hidden mt-6">
                <ListView
                    columns={columns}
                    data={users} // 스토어의 회원 데이터
                    loading={loading}
                    emptyMessage="등록된 회원이 없습니다"
                />
            </div>

            <div className="text-gray-400">
                현재 페이지: {currentPage} / 전체 페이지: {totalPages}
            </div>
            
            <Pagination></Pagination>

        </div>
    );
};

export default UserListPage;