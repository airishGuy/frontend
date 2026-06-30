import { formatTimestamp } from '@/utils';
import { ArrowDownLeft, ArrowUpRight, Zap, ExternalLink } from 'lucide-react';
import { truncateAddress } from '../utils';

interface Transaction {
    id: string;
    type: string;
    user: string;
    collection: string;
    tokenId: string;
    timestamp: string;
    txHash: string;
}

interface TransactionsProps {
    transactions: Transaction[]
}

const Transactions = ({ transactions }: TransactionsProps) => {

    const getTransactionIcon = (type: string) => {
        if (type.toLowerCase().includes('mint')) return <ArrowDownLeft className="w-5 h-5 text-gray-700" />;
        if (type.toLowerCase().includes('burn')) return <ArrowUpRight className="w-5 h-5 text-red-500" />;
        if (type.toLowerCase().includes('transfer')) return <ArrowUpRight className="w-5 h-5 text-purple-500" />;
        return <Zap className="w-5 h-5 text-yellow-500" />;
    };

    const getTransactionBadgeColor = (type: string) => {
        if (type.toLowerCase().includes('mint')) return 'bg-gray-100 border-gray-300 text-gray-700';
        if (type.toLowerCase().includes('burn')) return 'bg-red-50 border-red-200 text-red-600';
        if (type.toLowerCase().includes('transfer')) return 'bg-purple-50 border-purple-200 text-purple-600';
        return 'bg-yellow-50 border-yellow-200 text-yellow-600';
    };

    return (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500 uppercase">Type</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500 uppercase">User</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500 uppercase">CA</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500 uppercase">Token ID</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-gray-500 uppercase">Timestamp</th>
                            <th className="px-6 py-4 text-center text-sm font-semibold text-gray-500 uppercase">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {transactions.map((tx) => (
                            <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-gray-100 rounded-lg">
                                            {getTransactionIcon(tx.type)}
                                        </div>
                                        <span className={`px-3 py-1 rounded-lg text-sm font-semibold border ${getTransactionBadgeColor(tx.type)}`}>
                                            {tx.type}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <code className="text-sm font-mono text-gray-700 bg-gray-100 px-3 py-1.5 rounded">
                                        {truncateAddress(tx.user)}
                                    </code>
                                </td>
                                <td className="px-6 py-4">
                                    <code className="text-sm font-mono text-gray-700 bg-gray-100 px-3 py-1.5 rounded">
                                        {truncateAddress(tx.collection)}
                                    </code>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-gray-700 font-semibold">
                                        {tx.type === "COLLECTION_CREATED" ? "" : `#${tx.tokenId}`}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-gray-500 text-sm">{formatTimestamp(tx.timestamp)}</span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <a
                                        href={`https://liteforge.explorer.caldera.xyz//tx/${tx.txHash}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-gray-500 hover:text-gray-900 transition-colors"
                                        title="View on Explorer"
                                    >
                                        <ExternalLink className="w-4 h-4" />
                                    </a>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="lg:hidden space-y-4 p-4">
                {transactions.map((tx: Transaction) => (
                    <div key={tx.id} className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3 hover:bg-gray-100 transition-colors">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white rounded-lg border border-gray-200">
                                    {getTransactionIcon(tx.type)}
                                </div>
                                <span className={`px-3 py-1 rounded-lg text-xs font-semibold border ${getTransactionBadgeColor(tx.type)}`}>
                                    {tx.type}
                                </span>
                            </div>
                            <a
                                href={`https://liteforge.explorer.caldera.xyz//tx/${tx.txHash}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-gray-500 hover:text-gray-900 transition-colors"
                            >
                                <ExternalLink className="w-4 h-4" />
                            </a>
                        </div>

                        <div className="space-y-2 text-sm">
                            <div>
                                <p className="text-gray-400 text-xs mb-1">User</p>
                                <code className="text-gray-700 bg-gray-100 px-2 py-1 rounded text-xs block truncate">
                                    {truncateAddress(tx.user)}
                                </code>
                            </div>
                            <div>
                                <p className="text-gray-400 text-xs mb-1">Collection</p>
                                <code className="text-gray-700 bg-gray-100 px-2 py-1 rounded text-xs block truncate">
                                    {truncateAddress(tx.collection)}
                                </code>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-gray-400 text-xs mb-1">Token ID</p>
                                    <p className="text-gray-700 font-semibold">#{tx.tokenId}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400 text-xs mb-1">Time</p>
                                    <p className="text-gray-600 text-xs">{formatTimestamp(tx.timestamp)}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Transactions;