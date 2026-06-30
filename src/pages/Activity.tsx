import React, { useState } from 'react'
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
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

interface Transaction {
    id: string;
    type: string;
    user: string;
    collection: string;
    tokenId: string;
    timestamp: string;
    txHash: string;
}

interface GetTransactionsResponse {
  transactions: Transaction[];
}

const Page = () => {
    const [sortBy, setSortBy] = useState("timestamp");
    const [orderDirection, setOrderDirection] = useState('desc');

    const { loading, data, error } = useQuery<GetTransactionsResponse>(GET_TRANSACTIONS, {
        variables: { orderBy: sortBy, orderDirection }
    });



    if (error) return (
        <div className="min-h-screen bg-[#f0f0f0] flex items-center justify-center">
            <div className="text-center">
                <p className="text-red-500 text-lg font-semibold mb-2">Error loading transactions</p>
                <p className="text-gray-500">{error.message}</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#f0f0f0] text-gray-900 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                <div className="mb-10">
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

                
                <Transactions transactions={data?.transactions || []} />
                {data?.transactions.length === 0 && (
                    <div className="text-center py-16">
                        <p className="text-gray-400 text-lg">No transactions found</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Page;
