import React, { useState } from 'react'; // 🚨 useState 추가됨!
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const StadiumAddPage = () => {
  const navigate = useNavigate();

  // 1. 입력 데이터 상태 관리
  const [stadiumData, setStadiumData] = useState({
    name: '',
    address: '',
  });

  // 2. 로딩 상태
  const [isLoading, setIsLoading] = useState(false);

  // 3. 입력값 변경 핸들러
  const handleChange = (e) => {
    const { name, value } = e.target;
    setStadiumData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // 4. 구장 등록 실행 함수
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stadiumData.name || !stadiumData.address) {
      alert('구장 이름과 주소를 모두 입력해주세요.');
      return;
    }

    setIsLoading(true);

    try {
      // 백엔드 API 호출 (Postman 성공 주소)
      const response = await axios.post('http://localhost:8080/api/stadiums', {
        name: stadiumData.name,
        address: stadiumData.address,
      });

      // 서버에서 200(OK)이나 201(Created)을 주면 성공
      if (response.status === 200 || response.status === 201) {
        const newStadiumId = response.data; 
        alert('구장이 성공적으로 등록되었습니다!');
        
        // ✅ 등록 성공 후 새 구장의 상세 요약 페이지(/admin/stadiums/1)로 이동
        navigate(`/admin/stadiums/${newStadiumId}`);
      }
    } catch (error) {
      console.error('구장 등록 오류:', error);
      alert('등록 실패! 백엔드 서버의 CORS 설정이나 서버 구동 여부를 확인해 봐.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6">
      <div className="w-full max-w-md bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold mb-6 text-gray-800 border-l-4 border-blue-600 pl-3">
          새 구장 등록
        </h2>
        
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">구장 이름</label>
            <input
              type="text"
              name="name"
              value={stadiumData.name}
              onChange={handleChange}
              placeholder="예: 인천 SSG 랜더스 필드"
              className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">주소</label>
            <input
              type="text"
              name="address"
              value={stadiumData.address}
              onChange={handleChange}
              placeholder="구장의 정확한 주소를 입력하세요"
              className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`mt-4 w-full py-3 rounded-lg font-bold text-white transition-all ${
              isLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-lg'
            }`}
          >
            {isLoading ? '등록 중...' : '구장 등록하기'}
          </button>
        </form>

        <button
          onClick={() => navigate('/admin/stadiums')}
          className="mt-4 w-full py-2 text-gray-500 hover:text-gray-700 text-sm font-medium underline"
        >
          취소하고 목록으로 돌아가기
        </button>
      </div>
    </div>
  );
};

export default StadiumAddPage;