import React, { useEffect, useState } from 'react';
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";
import { useImageLoader } from '@/hooks/useImageLoader';
import { useAccount } from 'wagmi';
import { ethers, EventLog, formatEther, formatUnits, getAddress, parseUnits } from 'ethers';
import { useParams } from 'react-router-dom';

import { useErrorPopup } from '@/hooks/useErrorPopup';
import { ErrorPopup } from '@/components/popups/ErrorPopup';
import { useToastify } from '@/hooks/useToastify';
import { ToastPopup } from '@/components/popups/ToastPopup';
import { toast } from 'sonner';

import NFTManager from "@/abi/NFTManager.json";
import { ExternalLink } from 'lucide-react';
import { formatRelativeTime, getTokenURI, truncateAddress } from '@/utils';
import USDCAbi from "@/abi/USDC.json";
import MintSuccessModal from '@/components/MintSuccessModal';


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

interface GetCollectionResponse {
    collectionCreated: Collection;
}

interface CollectionStats {
    id: string;
    totalMinted: string;
    totalVolume: string;
    firstMintTime: string;
    latestMintTime: string;
    uniqueMinters: string;
}

interface GetCollectionStatsResponse {
    collectionStats: CollectionStats | null;
}

interface MintEventObj {
    contractAddress: string;
    owner: string;
    name: string;
    symbol: string;
    description: string;
    tokenId: number;
    createdAt: number;
}

const GET_COLLECTION = gql`
  query GetCollection ($id: ID!) {
    collectionCreated (id: $id) {
        id
        collectionAddress
        name
        symbol
        description
        owner
        timeCreated
        price
        maxSupply
        imageURI
        blockNumber
        blockTimestamp
        transactionHash
    }
  }
`;

const GET_COLLECTION_STATS = gql`
  query GetcollectionStats ($id: ID!) {
    collectionStats (id: $id) {
        id
        totalMinted
        totalVolume
        firstMintTime
        latestMintTime
        uniqueMinters
    }
  }
`;

const Page = () => {

    const params = useParams();
    const id = params.id as string;

    const [loadingMessage, setLoadingMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [contractETHBalance, setContractETHBalance] = useState("0");
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [isMinting, setIsMinting] = useState(false);
    const [isWithdrawing, setIsWithdrawing] = useState(false);
    const [isUpdatingPrice, setIsUpdatingPrice] = useState(false);
    const [newPriceInput, setNewPriceInput] = useState("");

    const [eventObj, setEventObj] = useState<MintEventObj>({
        contractAddress: "",
        owner: "",
        name: "",
        symbol: "",
        description: "",
        tokenId: 0,
        createdAt: 0,
    });

    const { isOpen: isToastOpen, openPopup: openToastPopup, closePopup: closeToastPopup } = useToastify();
    const { isOpen: isErrorOpen, openPopup: openErrorPopup, closePopup: closeErrorPopup } = useErrorPopup();

    const { loading, data, error } = useQuery<GetCollectionResponse>(GET_COLLECTION, {
        variables: { id }
    });

    const { loading: collectionStatLoading, data: collectionStat, error: collectionStatError, refetch } = useQuery<GetCollectionStatsResponse>(GET_COLLECTION_STATS, {
        variables: { id }
    });

    const { imageSrc, isLoading } = useImageLoader(data?.collectionCreated?.imageURI || "");
    const { address } = useAccount();

    const stats = collectionStat?.collectionStats || {
        id: id,
        totalMinted: "0",
        totalVolume: "0",
        firstMintTime: "0",
        latestMintTime: "0",
        uniqueMinters: "0"
    };

    const withdrawETHFromContract = async () => {
        try {
            setIsWithdrawing(true);
            openToastPopup();
            setLoadingMessage("Withdrawing zkLTC from contract...");

            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const contract = new ethers.Contract(
                NFTManager.address,
                NFTManager.abi,
                signer
            );

            const tx = await contract.withdrawFromCollection(id);
            await tx.wait();

            toast.success("zkLTC withdrawn successsfully.")
            setIsWithdrawing(false);
            closeToastPopup();
            setLoadingMessage("");
            setContractETHBalance("0");
        } catch (err) {
            closeToastPopup();
            setErrorMessage(String(err));
            openErrorPopup();
        }
    };

    const handleUpdatePrice = async () => {
        if (!newPriceInput || isNaN(Number(newPriceInput))) return;
        try {
            setIsUpdatingPrice(true);
            openToastPopup();
            setLoadingMessage("Updating price...");

            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const contract = new ethers.Contract(NFTManager.address, NFTManager.abi, signer);

            const newPriceWei = parseUnits(newPriceInput, 18);
            const tx = await contract.updatePriceForCollection(id, newPriceWei);
            await tx.wait();

            toast.success(`Price updated to ${newPriceInput} zkLTC`);
            setNewPriceInput("");
        } catch (err) {
            setErrorMessage(String(err));
            openErrorPopup();
        } finally {
            setIsUpdatingPrice(false);
            closeToastPopup();
            setLoadingMessage("");
        }
    };

    const handleMint = async () => {
        try {
            setIsMinting(true);
            openToastPopup();
            setLoadingMessage("Pinning Metadata to IPFS")
            // prepare tokenURI
            const metadata = {
                name: data?.collectionCreated.name, // next time
                description: data?.collectionCreated.description,
                image: data?.collectionCreated.imageURI,
            };
            console.log(metadata);
            const tokenURI = await getTokenURI(metadata);
            console.log({ tokenURI });

            setLoadingMessage("Minting NFT...");

            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const contract = new ethers.Contract(
                NFTManager.address,
                NFTManager.abi,
                signer
            );

            // Read the price directly from the NFT collection contract on-chain
            // (subgraph value can be stale or in wrong units for older collections)
            const nftCollectionAbi = ["function price() view returns (uint256)"];
            const nftCollectionContract = new ethers.Contract(id, nftCollectionAbi, provider);
            const mintPrice: bigint = await nftCollectionContract.price();
            console.log({ mintPrice, mintPrice_:ethers.formatEther(mintPrice) });
            console.log({ id, tokenURI, mintPrice: mintPrice.toString() });

            // mintNFTFromCollection is payable — send price as both amount arg and msg.value
            const tx = await contract.mintNFTFromCollection(id, tokenURI, mintPrice, { value: mintPrice });
            const response = await tx.wait();
            console.log({ response });
            console.log({ logs: response.logs });

            const filter = contract.filters.NFTCreated();
            const events = (await contract.queryFilter(filter, response.blockNumber)) as unknown as Array<EventLog>;
            console.log({ events });

            const eventObj = {
                contractAddress: events[0].args[0],
                owner: events[0].args[1],
                name: events[0].args[2],
                symbol: events[0].args[3],
                description: events[0].args[4],
                tokenId: Number(String(events[0].args[5])),
                createdAt: Number(String(events[0].args[6])),
            };

            setEventObj(eventObj);

            closeToastPopup();
            setLoadingMessage("");
            setIsMinting(false);

            setIsModalOpen(true);

            refetch({ id });

        } catch (err) {
            closeToastPopup();
            setErrorMessage(String(err));
            openErrorPopup();
            setIsMinting(false);
        }
    };

    useEffect(() => {
        const fetchBalance = async () => {
            try {
                const provider = new ethers.BrowserProvider(window.ethereum);
                // Fetch native zkLTC balance held by the NFT collection contract
                const balance = await provider.getBalance(id);
                setContractETHBalance(String(balance));
            } catch (err) {
                console.log(err);
            }
        };
        fetchBalance();
    }, [id, address]);

    if (error) return (
        <div className="min-h-screen bg-[#f0f0f0] flex items-center justify-center">
            <p className="text-red-500 text-lg">Error: {error.message}</p>
        </div>
    );

    const collection = data?.collectionCreated;

    return (
        <div className="min-h-screen bg-[#f0f0f0] text-gray-900 py-14 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                <ErrorPopup
                    isOpen={isErrorOpen}
                    onClose={closeErrorPopup}
                    message={errorMessage}
                />
                <ToastPopup
                    isVisible={isToastOpen}
                    message={loadingMessage}

                />
                {/* Main Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                    {/* Left: Image */}
                    <div className="flex items-center justify-center">
                        <div className="relative w-full aspect-square max-w-md shrink-0">
                            <img
                                src={imageSrc}
                                alt={collection?.name}
                                className="w-full h-full object-cover rounded-2xl border border-gray-300 shadow-xl"
                            />
                        </div>
                    </div>

                    {/* Right: Info */}
                    <div className="flex flex-col justify-center space-y-6">
                        {/* Collection Header */}
                        <div>
                            <h1 className="md:text-2xl sm:text-xl font-bold mb-2">{collection?.name}<span className='pl-2'>{`(${collection?.symbol})`}</span></h1>
                            {collection?.description && (
                                <p className="text-gray-500 leading-relaxed text-sm">{collection.description}</p>
                            )}
                        </div>

                        {/* Creator & Timeline */}
                        <div className="bg-white border border-gray-200 rounded-lg p-4 flex justify-between items-center shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="min-w-0">
                                    <p className="text-gray-400 text-sm">Creator</p>
                                    <p className="text-base font-mono text-gray-900">{truncateAddress(collection?.owner || "")}</p>
                                </div>
                            </div>

                            <a
                                href={`https://liteforge.explorer.caldera.xyz//address/${id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-2 text-gray-600 hover:text-gray-900 hover:underline transition-colors py-2"
                            >
                                View on Explorer
                                <ExternalLink className="w-4 h-4 shrink-0" />
                            </a>
                        </div>
                        <div className="flex items-center gap-3 border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
                            <div>
                                <p className="text-gray-400 text-sm">Created</p>
                                <p className="text-base text-gray-900">{formatRelativeTime(collection?.timeCreated || "")}</p>
                            </div>
                        </div>

                        {/* Key Info */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                                <p className="text-gray-400 text-sm uppercase tracking-wide mb-1">Price</p>
                                <p className="font-bold text-gray-900">{formatEther(collection?.price || "0")} zkLTC</p>
                            </div>
                            <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                                <p className="text-gray-400 text-sm uppercase tracking-wide mb-1">Max Supply</p>
                                <p className="font-bold text-gray-900">{Number(collection?.maxSupply).toLocaleString()}</p>
                            </div>
                        </div>

                        {/* Collection Stats */}
                        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4 shadow-sm">
                            <h3 className="text-lg font-bold mb-4 text-gray-900">Collection Stats</h3>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex items-start gap-3">
                                    <div className="min-w-0">
                                        <p className="text-gray-400 text-sm">Total Minted</p>
                                        <p className="font-bold text-gray-900">{Number(stats.totalMinted).toLocaleString()}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="min-w-0">
                                        <p className="text-gray-400 text-sm">Unique Minters</p>
                                        <p className="font-bold text-gray-900">{Number(stats.uniqueMinters).toLocaleString()}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="min-w-0">
                                        <p className="text-gray-400 text-sm">Total Volume</p>
                                        <p className="font-bold text-gray-900">{formatEther(stats.totalVolume || "0")} zkLTC</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="min-w-0">
                                        <p className="text-gray-400 text-sm">Latest Mint</p>
                                        <p className="font-bold text-gray-900">
                                            {Number(stats.latestMintTime) == 0 ? "No mint yet" : formatRelativeTime(Number(stats.latestMintTime))}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="space-y-3 pt-4">
                            <button
                                onClick={handleMint}
                                className="w-full bg-gray-900 hover:bg-gray-700 text-white font-bold py-4 px-8 rounded-lg disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-200 shadow flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                            >
                                {isMinting ? "Minting..." : "Mint NFT"}
                            </button>



                            {address && collection?.owner && getAddress(String(address)) === getAddress(collection?.owner) && (
                                <>
                                    <button
                                        onClick={withdrawETHFromContract}
                                        className="w-full bg-white text-black font-bold py-4 px-8 rounded-lg hover:bg-white/90 disabled:bg-white/50 disabled:cursor-not-allowed transition-colors flex justify-center shrink-0"
                                    >
                                        {isWithdrawing ? "Withdrawing zkLTC" : `Withdraw my zkLTC balance from contract: ${formatEther(contractETHBalance)} zkLTC`}
                                    </button>

                                    {/* Update Price */}
                                    <div className="flex gap-2 mt-1">
                                        <input
                                            type="number"
                                            value={newPriceInput}
                                            onChange={(e) => setNewPriceInput(e.target.value)}
                                            placeholder="New price (zkLTC)"
                                            min="0"
                                            step="any"
                                            className="flex-1 bg-gray-900 border border-gray-700 text-white rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-gray-500"
                                        />
                                        <button
                                            onClick={handleUpdatePrice}
                                            disabled={isUpdatingPrice || !newPriceInput}
                                            className="bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:cursor-not-allowed text-white font-semibold px-5 py-3 rounded-lg transition-colors text-sm shrink-0 cursor-pointer"
                                        >
                                            {isUpdatingPrice ? "Updating..." : "Update Price"}
                                        </button>
                                    </div>
                                </>
                            )}





                        </div>
                    </div>
                </div>
            </div>

            <ErrorPopup isOpen={isErrorOpen} onClose={closeErrorPopup} message={errorMessage} />
            <ToastPopup
                isVisible={isToastOpen}
                message={loadingMessage}
            />

            <MintSuccessModal
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                }}
                eventObj={eventObj}
                imageURI={collection?.imageURI || ""}
            />
        </div>
    );
};

export default Page;


