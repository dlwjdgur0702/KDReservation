import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { userSelectors } from "../../../store/user/selectors"
import { userActions } from '../../../store/user/actions';
import { ListView, ErrorMessage, AdminContentHeader } from '@/components';
import { formatDateTime } from "@/utils/dateUtil"; // 경로 확인 필요
import { useUserStore } from "../../../store/user";
import Pagination from "../../../components/common/Pagination";
import SearchFilterBar from "@/components/admins/users/SearchFilterBar";


const UserListPage = () => {

    const navigate = useNavigate();

    // const users = userSelectors.useUsers();
    // const loading = userSelectors.useLoading();
    const error = userSelectors.useError();

    // ✅ 필터창 열림/닫힘 상태
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const keyword = userSelectors.useKeyword()
    const storeFilters = userSelectors.useFilters();
    const { setFilters, updateFilters, resetFilters } = useUserStore.getState()

    //Seclector를 통해 스토어에서 필요한 데이터 가져오기
    const loading = userSelectors.useLoading()
    const users = userSelectors.useUsers()
    const pagination = userSelectors.usePagination()
    

    //페이징 데이터 꺼내오기 -> Deprecated
    // const totalElements = userSelectors.useTotalElements()
    // const totalPages = userSelectors.useTotalPages()
    // const currentPage = userSelectors.useCurrentPage()
    // const pageNumberList = useUserStore((state) => state.pageNumberList);
    // const prev = useUserStore((state) => state.prev);
    // const next = useUserStore((state) => state.next);
    // const prevPage = useUserStore((state) => state.prevPage);
    // const nextPage = useUserStore((state) => state.nextPage);
    // const lastPageNumber = userSelectors.useLastPageNumber()

    //초기 데이터 로드 및 필터/페이지 변경
    useEffect(() => {
        userActions.fetchUser({page: 1, size: 10})
    }, []);

    // const fetchUsers = async (keyword = null, filterParams = null) => {
    //     const params = {
    //         page: currentPage,
    //         size: 10,
    //         keyword: keyword || searchKeyword,
    //         options: filterParams?.options || filters.options,
    //         providers: filterParams?.provider || filters.provider,
    //     };
    //     await userActions.fetchUser(params);
    // }

     //필터 변경 핸들러
    const handleFilterChange = (key, value) => {
        console.log(key,value)
        updateFilters(key, value)
        // setLocalFilters(prev => ({ ...prev, [key]: value }));
        // newFilter를 받도록 되어 있음
        // userActions.updateSearchFilter({[key]: value});
    };

    // 검색/필터 핸들러 (적용 버튼 누른 후)
    const handleSearch = () => {
        userActions.fetchUser(storeFilters)
        // userActions.updateSearchFilter('page',1); //검색 시 1페이지로
        // userActions.fetchUser();
        // userActions.changePage(1);
    };

    // 키워드 변경
    const handleKeywordChange = (value) => {
        updateFilters('keyword', value)
    }
  
    //필터 초기화
    const handleFilterReset = () => {
        resetFilters()
        userActions.fetchUser({page: 1, size: 10})
    }

    //페이지 변경 핸들러
    const handlePageChange = (newPage) => {
        const { filters } = useUserStore.getState();
        filters.page = newPage
        userActions.fetchUser(filters).then(() => {
            window.scrollTo({ top: 0, behavior: 'smooth' }); //화면 맨 위로 이동
        })
        // userActions.changePage(newPage) //changePage 호출
        
    };

    // ListView 컬럼 정의 (순번, 이메일, 이름, 로그인 방식, 가입일, 활동 상태)
    const columns = [
        {
            key: 'index',
            lable : '',
            width : 'w-12',
            align : 'center',
            render : (row) => (pagination.current -1)*10 + users.indexOf(row) +1
        },

        {
            key: 'email',
            label: '이메일(ID)',
            width: 'w-auto',
            align: 'center',
            render: (row) => (
                <button
                    onClick={() => navigate(`/admin/users/${row.id}`)}
                    className="hover:text-primary transition-colors font-medium"
                >
                    {row.email}
                </button>
            )
        },
        //전화번호 추가
        {
            key: 'phone',
            label: '전화번호',
            width: 'w-auto',
            align: 'center',
            render : (row) => row.phone? row.phone : <span className="text-gray-500">없음</span>
        },
        {
            key: 'name',
            label: '이름',
            width: 'w-32',
            align: 'center',
            render: (row) => (
                <button
                onClick={() => navigate(`/admin/users/${row.id}`)}
                className="hover:text-primary transition-colors font-medium">
                {row.name}
                </button>
            )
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
            width: 'w-auto',
            align: 'center',
            render: (row) => formatDateTime(row.createdAt)
        },
        {
            key : 'status',
            label : '계정 상태',
            width : 'w-24',
            align : 'center',
            render: (row) => {
                const statusMap = {
                    'ACTIVE' : {text : "활동", color : 'text-green-500'},
                    'DORMANT' : {text : "휴면", color : 'text-yellow-500'},
                    'WITHDRAWN' : {text : "탈퇴", color : 'text-red-500'}
                };
                const current = statusMap[row.status] || {text : '알수 없음', color: 'text-gray-500'};

                return <span className={`${current.color} font-medium`}>{current.text}</span>
            }
        }
    ];

    return (
        <div className="p-6 md:p-8 max-w-7xl mx-auto animate-fade-in-up">


            <AdminContentHeader
                title={"회원"}
                summery={`총 ${pagination.totalCount}명의 사용자를 관리 중입니다.`}
                searchValue={keyword}
                onSearchChange={handleKeywordChange}
                onSearch={handleSearch}
                searchPlaceholder="검색어를 입력하세요"
                isFilterOpen={isFilterOpen}
                onFilterToggle={() => setIsFilterOpen(!isFilterOpen)}
                filterContent={
                    <SearchFilterBar 
                        filters={storeFilters}
                        onFilterChange={handleFilterChange}
                        onSearch={handleSearch}
                        onReset={handleFilterReset}
                    />
                    // <div className="flex flex-wrap gap-4 p-4 bg-dark-surface rounded-lg border border-dark-border">
                    //     {/* 검색 조건 선택 (EMAIL, NAME, PHONE) */}
                    //     <select
                    //         // storeFilter.options가 null이거나 비어있을 때 기본값으로 보여줌
                    //         value={storeFilters.options || ''}
                    //         onChange={(e) => handleFilterChange('options', e.target.value)}
                    //         className="bg-dark-bg border border-dark-border rounded px-3 py-2 text-sm text-white"
                    //     >
                    //         <option value="">모든 방식</option>
                    //         <option value="NAME">이름</option>
                    //         <option value="EMAIL">이메일</option>
                    //         <option value="PHONE">전화번호</option>
                    //     </select>

                    //     {/* 로그인 방식 필터 */}
                    //     <select
                    //         value={storeFilters.provider || ''}
                    //         onChange={(e) => handleFilterChange('provider', e.target.value)}
                    //         className="bg-dark-bg border border-dark-border rounded px-3 py-2 text-sm text-white"
                    //     >
                    //         <option value="">모든 방식</option>
                    //         <option value="LOCAL">일반</option>
                    //         <option value="GOOGLE">구글</option>
                    //         <option value="KAKAO">카카오</option>
                    //     </select>

                    //     <button onClick={handleSearch} className="btn-primary px-4 py-2 rounded text-sm">적용</button>
                    //     <button onClick={handleFilterReset} className="btn-secondary px-4 py-2 rounded text-sm">초기화</button>
                    // </div>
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
                현재 페이지: {pagination.current} / 전체 페이지: {pagination.lastPageNumber}
            </div>
            
            <div className="flex justify-center w-full mt-8 mb-4">
                <Pagination pageData={pagination} onPageChange={handlePageChange} />
            </div>

        </div>
    );
};

export default UserListPage;