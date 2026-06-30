
import React from 'react';
import { formatRelativeTime } from '@/utils';
import { Link } from 'react-router-dom';
import { useImageLoader } from '@/hooks/useImageLoader';
import { formatUnits } from 'ethers';
import { ArrowUpRight } from 'lucide-react';

interface Collection {
    id: string;
    collectionAddress: string;
    name: string;
    symbol: string;
    description: string;
    owner: string;
    timeCreated: string;
    price: string;
    maxSupply: string;
    imageURI: string;
    blockNumber: string;
    blockTimestamp: string;
    transactionHash: string;
}

interface CollectionCardProps {
    collection: Collection;
}

export const CollectionCard: React.FC<CollectionCardProps> = ({
    collection,
}) => {

    const { imageSrc } = useImageLoader(collection.imageURI);

    return (
        <Link to={`/collection/${collection.id}`}>
            <div className="group bg-white rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer border border-gray-200 hover:border-gray-300">
                {/* Image Container */}
                <div className="relative h-48 overflow-hidden bg-gray-100">
                    <img
                        src={imageSrc}
                        alt={collection.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Badge */}
                    <div className="absolute top-3 right-3 bg-gray-900/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-white">
                        {collection.symbol}
                    </div>
                </div>

                {/* Content */}
                <div className="p-5">
                    <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-1 group-hover:text-gray-600 transition-colors">
                        {collection.name}
                    </h3>

                    <div>
                        <div className="grid grid-cols-2 gap-3 mb-4 pb-4 border-b border-gray-100">
                            <div className="flex items-center gap-2">
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wide">Supply</p>
                                    <p className="text-sm font-semibold text-gray-800">{Number(collection.maxSupply).toLocaleString()}</p>
                                </div>
                            </div>

                            <div>
                                <p className="text-xs text-gray-400 uppercase tracking-wide">Price</p>
                                <p className="text-sm font-semibold text-gray-900">{formatUnits(String(collection.price), 18)} zkLTC</p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                                <p className="text-xs text-gray-400">Created</p>
                                <p className="text-xs font-medium text-gray-600">
                                    {formatRelativeTime(collection.timeCreated)}
                                </p>
                            </div>
                            <div className="flex items-center gap-1 text-gray-400 group-hover:text-gray-700 transition-colors">
                                <span className="text-xs">View</span>
                                <ArrowUpRight className="w-4 h-4" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
};
