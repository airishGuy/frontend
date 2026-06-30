'use client';
import { Clock, DollarSign, SortAsc } from 'lucide-react';

interface CollectionSortProps {
    onSort: (id: string) => void;
    activeSort: string;
}

const CollectionSort: React.FC<CollectionSortProps> = ({ onSort, activeSort }) => {
    const sortOptions = [
        { id: 'name', label: 'Name', icon: <SortAsc className="w-4 h-4" /> },
        {
            id: 'timeCreated',
            label: 'Time Created',
            icon: <Clock className="w-4 h-4" />,
        },
        {
            id: 'price',
            label: 'Price',
            icon: <DollarSign className="w-4 h-4" />,
        },
    ];

    return (
        <div className="flex flex-wrap gap-2 p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
            <span className="text-gray-500 flex items-center mr-2 text-sm">
                Sort by:
            </span>
            <div className="flex flex-wrap gap-2">
                {sortOptions.map((option) => (
                    <button
                        key={option.id}
                        onClick={() => onSort(option.id)}
                        className={`
              flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm font-medium
              ${
                  activeSort === option.id
                      ? 'bg-gray-900 text-white shadow'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200'
              }
            `}
                    >
                        {option.icon}
                        <span>{option.label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default CollectionSort;
