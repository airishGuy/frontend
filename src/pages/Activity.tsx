import { useState, useEffect } from 'react'
import { gql } from "@apollo/client";
import { useQuery, useApolloClient } from "@apollo/client/react";
import { client } from '@/lib/apollo-client';
import { formatEther } from 'ethers';
import Transactions from "@/components/Transactions";

const GET_TRANSACTIONS = gql`
  query GetTransactions ($orderBy: String!, $orderDirection: String!) {
    transactions (orderBy: $orderBy, orderDirection: $orderDirection) {
        id
        type
        user
        collection
        tokenId
        timestamp
        txHash
    }
  }
`;    

const GET_ALL_COLLECTION_IDS = gql`
  query GetAllCollectionIds($orderBy: String!, $orderDirection: String!) {
    collectionCreateds (orderBy: $orderBy, orderDirection: $orderDirection) {
      id
    }
  }
`;

const GET_ALL_MINTERS = gql`
  query GetAllMinters {
    collectionMinters(first: 1000) {
      minter
    }
  }
`;

interface Transaction {
    id: string;
    type: string;
    user: string;
    collection: string;
    tokenId: string;
    timestamp: string;
    txHash: string;
}

interface PlatformStats {
    totalMinted: bigint;
    totalVolume: bigint;
    uniqueMinters: bigint;
    totalCollections: bigint;
}

interface GetTransactionsResponse {
  transactions: Transaction[];
}

interface GetCollectionIdsResponse {
  collectionCreateds: { id: string }[];
}

interface GetMintersDataResponse {
  collectionMinters: { minter: string }[];
}

const ZERO_STATS: PlatformStats = {
    totalMinted: 0n,
    totalVolume: 0n,
    uniqueMinters: 0n,
    totalCollections: 0n,
};

const StatCard = ({ label, value, sub }: { label: string; value: string; sub?: string }) => (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col gap-1">
        <p className="text-gray-400 text-xs uppercase tracking-widest font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {sub && <p className="text-gray-400 text-xs">{sub}</p>}
    </div>
);

const Page = () => {
    const [sortBy, setSortBy] = useState("timestamp");
    const [orderDirection, setOrderDirection] = useState('desc');
    const [platformStats, setPlatformStats] = useState<PlatformStats>(ZERO_STATS);
    const [uniqueMinters, setUniqueMinters] = useState<bigint>(0n);

    const { data: txData, error: txError } = useQuery<GetTransactionsResponse>(GET_TRANSACTIONS, {
        variables: { orderBy: sortBy, orderDirection }
    });
    
    const { data: mintersData } = useQuery<GetMintersDataResponse>(GET_ALL_MINTERS);


    const { data: collectionsData, error: collectionsError, loading: collectionsLoading } = useQuery<GetCollectionIdsResponse>(GET_ALL_COLLECTION_IDS, {
        variables: { orderBy: 'blockTimestamp', orderDirection: 'asc' }
    });
    if (collectionsError) console.error('[Collections] error:', collectionsError.message);
    console.log('[Collections] data:', collectionsData);
    console.log('[Stats] loading:', collectionsLoading, 'data:', collectionsData, 'error:', collectionsError);


    useEffect(() => {
        console.log('[Stats] collectionsData:', collectionsData);  // add this
        console.log('[Stats] collectionsError:', collectionsError); // add this

        const ids = collectionsData?.collectionCreateds?.map((c) => c.id) ?? [];
        console.log('[Stats] collection IDs:', ids);
        if (ids.length === 0) return;

        // Build a single query with one alias per collection: s0, s1, s2 ...
        const aliases = ids
            .map((id, i) => `s${i}: collectionStats(id: "${id}") { totalMinted totalVolume uniqueMinters }`)
            .join('\n');
        const query = gql`query BatchCollectionStats { ${aliases} }`;
        console.log('[Stats] firing batch query for', ids.length, 'collections');

         
        client.query({ query, fetchPolicy: 'network-only' }).then(({ data }) => {
    const totals = Object.values(
        data as Record<string, { totalMinted: string; totalVolume: string; uniqueMinters: string } | null>
    )
    .reduce(
    (acc, s) => ({
        totalMinted: acc.totalMinted + BigInt(s?.totalMinted ?? '0'),
        totalVolume: acc.totalVolume + BigInt(s?.totalVolume ?? '0'),
        // uniqueMinters: acc.uniqueMinters + BigInt(s?.uniqueMinters ?? '0'),
        uniqueMinters: 0n,
        totalCollections: acc.totalCollections + 1n,
    }),
    ZERO_STATS
)
    setPlatformStats(totals);
    console.log('[Stats] totals:', totals);
})
        
        .catch((e) => {
            console.error('[Stats] batch query error:', e)

        });
    }, [collectionsData, client]);


useEffect(() => {
    if (!mintersData) return;
    const uniqueWallets = new Set(
        mintersData.collectionMinters.map((m: { minter: string }) => m.minter)
    );
    console.log("hello world oooooooooooooooooooooooooooo")
    console.log({uniqueWallets: BigInt(uniqueWallets.size)})
    setUniqueMinters(BigInt(uniqueWallets.size))
    setPlatformStats(prev => ({
        ...prev,
        uniqueMinters: BigInt(uniqueWallets.size)
    }));
}, [mintersData]);

    if (txError) return (
        <div className="min-h-screen bg-[#f0f0f0] flex items-center justify-center">
            <div className="text-center">
                <p className="text-red-500 text-lg font-semibold mb-2">Error loading transactions</p>
                <p className="text-gray-500">{txError.message}</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#f0f0f0] text-gray-900 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">

                {/* Platform Stats */}
                <div className="mb-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-1 h-8 bg-gray-800 rounded-full" />
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">SparkMint Stats</h2>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <StatCard
                            label="Total NFTs Minted"
                            value={Number(platformStats.totalMinted).toLocaleString()}
                        />
                        <StatCard
                            label="Total Volume"
                            value={parseFloat(formatEther(platformStats.totalVolume)).toFixed(4)}
                            sub="zkLTC"
                        />
                        <StatCard
                            label="Collections"
                            value={Number(platformStats.totalCollections).toLocaleString()}
                        />
                        <StatCard
                            label="Unique Minters"
                            value={Number(uniqueMinters).toLocaleString()}
                        />
                    </div>
                </div>

                {/* Transactions */}
                <div className="mb-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-1 h-8 bg-gray-800 rounded-full" />
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                            Transactions
                        </h1>
                    </div>
                    <p className="text-gray-500 ml-4">Latest activity on the network</p>
                </div>

                <div className="mb-6 flex gap-2 flex-wrap">
                    <button
                        onClick={() => {
                            setSortBy("timestamp")
                            setOrderDirection(prev => prev === "asc" ? "desc" : "asc");
                        }}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                            sortBy === "timestamp"
                                ? "bg-gray-900 text-white shadow"
                                : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
                        }`}
                    >
                        Latest First
                    </button>
                    <button
                        onClick={() => {
                            setSortBy("type")
                            setOrderDirection(prev => prev === "asc" ? "desc" : "asc")
                        }}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                            sortBy === "type"
                                ? "bg-gray-900 text-white shadow"
                                : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
                        }`}
                    >
                        By Type
                    </button>
                </div>

                <Transactions transactions={txData?.transactions || []} />
                {txData?.transactions.length === 0 && (
                    <div className="text-center py-16">
                        <p className="text-gray-400 text-lg">No transactions found</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Page;


