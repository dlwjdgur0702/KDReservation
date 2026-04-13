import { Icons } from '../common';
import PropTypes from 'prop-types';

const ListView = ({
    columns = [],
    data = [],
    loading = false,
    emptyMessage = '데이터가 없습니다',
    renderLoading = false,
    renderEmpty
}) => {
    // 로딩 상태
    if (loading) {
        if (renderLoading) {
            return renderLoading();
        }
        return (
            <div className="flex items-center justify-center py-12">
                <Icons.loading className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    // 빈 데이터 상태
    if (data.length === 0) {
        if (renderEmpty) {
            return renderEmpty();
        }
        return (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                <Icons.calendar className="w-16 h-16 mb-4 opacity-50" />
                <p className="text-lg">{emptyMessage}</p>
            </div>
        );
    }

    // 테이블 렌더링
    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-dark-border/50">
                        {columns.map((column) => (
                            <th
                                key={column.key || column.label}
                                className={`px-4 py-3 text-sm font-medium text-gray-400 ${
                                    column.align === 'center' ? 'text-center' :
                                    column.align === 'right' ? 'text-right' :
                                    'text-left'
                                } ${column.width || ''}`}
                            >
                                {column.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {data.map((row, rowIndex) => (
                        <tr
                            key={row.id || rowIndex}
                            className="border-b border-dark-border/30 hover:bg-dark-border/20 transition-colors"
                        >
                            {columns.map((column) => (
                                <td
                                    key={column.key || column.label}
                                    className={`px-4 py-4 text-sm text-gray-300 ${
                                        column.align === 'center' ? 'text-center' :
                                        column.align === 'right' ? 'text-right' :
                                        'text-left'
                                    }`}
                                >
                                    {column.render ? column.render(row) : row[column.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

ListView.propTypes = {
    columns: PropTypes.arrayOf(
        PropTypes.shape({
            key: PropTypes.string,
            label: PropTypes.string.isRequired,
            width: PropTypes.string,
            align: PropTypes.oneOf(['left', 'center', 'right']),
            render: PropTypes.func
        })
    ).isRequired,
    data: PropTypes.array.isRequired,
    loading: PropTypes.bool,
    emptyMessage: PropTypes.string,
    renderLoading: PropTypes.func,
    renderEmpty: PropTypes.func
};

export default ListView;
