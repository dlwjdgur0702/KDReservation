// src/pages/admin/stadium/StadiumSectionModifyPage.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import BaseForm from '../../../components/common/BaseForm';
import { seatSectionActions, seatSectionSelectors } from '@/store';

const sectionFields = [
  {
    name: 'name',
    label: '구역 이름',
    type: 'text',
    required: true,
    placeholder: '예: VIP 라운지',
    validation: { required: '구역 이름을 입력해주세요' }
  },
  {
    name: 'floor',
    label: '층수',
    type: 'text',
    required: true,
    placeholder: '예: 2 (층수만 입력)',
    validation: {
      required: '층수를 입력해주세요',
      maxLength: { value: 1, message: '층수는 한 자리만 입력 가능합니다' }
    }
  },
  {
    name: 'properName',
    label: '구역 ID',
    type: 'text',
    required: true,
    placeholder: '예: 310B',
    validation: {
      required: '구역 ID를 입력해주세요',
      // maxLength: { value: 1, message: '층수는 한 자리만 입력 가능합니다' }
    }
  },
  {
    name: 'price',
    label: '가격 (원)',
    type: 'number',
    required: true,
    placeholder: '예: 172000',
    validation: {
      required: '가격을 입력해주세요',
      min: { value: 0, message: '가격은 0 이상이어야 합니다' }
    }
  },
  {
    name: 'priceMultiplier',
    label: '가격 증가율',
    type: 'float',
    required: true,
    placeholder: '예: 1.2',
    validation: {
      required: '증가율을 입력해주세요',
      min: { value: 1, message: '가격은 1 이상이어야 합니다' },
      max: { value: 3, message: '가격은 3 이하이어야 합니다' }
    }
  },
  {
    name: 'seatStartDirection',
    label: '좌석 시작 방향',
    type: 'select',
    required: true,
    options: [
      { value: 'LEFT', label: '왼쪽' },
      { value: 'RIGHT', label: '오른쪽' }
    ],
    // validation: { required: '상태를 선택해주세요' }
  },
  {
    name: 'status',
    label: '상태',
    type: 'select',
    required: true,
    options: [
      { value: 'available', label: '정상 운영' },
      { value: 'construction', label: '공사중' }
    ],
    validation: { required: '상태를 선택해주세요' }
  }
];

const StadiumSectionModifyPage = () => {
  const { id, sectionId } = useParams();
  const navigate = useNavigate();
  const [initialData, setInitialData] = useState(null);

  const loading = seatSectionSelectors.useLoading();
  const error = seatSectionSelectors.useError();

  const targetSectionId = sectionId || id;

  useEffect(() => {
    if (targetSectionId) {
      seatSectionActions.fetchById(Number(targetSectionId))
        .then((data) => {
          setInitialData({
            name: data.name,
            floor: data.floor,
            price: data.price,
            status: data.status?.toLowerCase(),
            priceMultiplier: data.priceMultiplier,
            seatStartDirection: data.seatStartDirection
          });
        })
        .catch((err) => {
          console.error('구역 정보 조회 실패:', err);
        });
    }
  }, [targetSectionId]);

  const handleSubmit = async (data) => {
    if (!targetSectionId) {
      alert('구역 정보를 찾을 수 없습니다. 다시 시도해 주세요.');
      return;
    }

    try {
      await seatSectionActions.updateSection(Number(targetSectionId), {
        ...data,
        price: Number(data.price),
      });
      navigate(-1);
    } catch (error) {
      console.error('구역 수정 실패:', error);
      throw new Error(error.message || '구역 수정 중 오류가 발생했습니다.');
    }
  };

  if (loading && !initialData) {
    return (
      <div className="p-8 min-h-screen text-white flex items-center justify-center">
        <p>로딩 중...</p>
      </div>
    );
  }

  return (
    <div className="p-8 min-h-screen text-white relative">
      <div className="flex flex-col mb-10">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-400 hover:text-primary transition-colors mb-4 group w-fit"
        >
          <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span>
          <span className="text-sm">목록으로</span>
        </button>

        <div className="flex items-center gap-3">
          <div className="w-2 h-8 bg-primary rounded-full" />
          <h2 className="text-3xl font-bold tracking-tight">
            구역 <span className="text-primary">정보 수정</span>
          </h2>
        </div>
      </div>

      <div className="max-w-3xl mx-auto">
        <BaseForm
          fields={sectionFields}
          initialData={initialData}
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
          submitText="변경 사항 저장하기"
          isLoading={loading}
        />
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10" />
    </div>
  );
};

export default StadiumSectionModifyPage;
