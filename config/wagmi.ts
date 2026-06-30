import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { http } from 'wagmi';
import { defineChain } from 'viem';

export const liteForgeTestnet = defineChain({
    id: 4441,
    name: 'LiteForge Testnet',
    nativeCurrency: {
        name: 'zkLTC',
        symbol: 'zkLTC',
        decimals: 18,
    },
    rpcUrls: {
        default: {
            http: ['https://liteforge.rpc.caldera.xyz/http'],
        },
    }
});

export const wagmiConfig = getDefaultConfig({
    appName: 'sparkmint',
    projectId: '94995f5e4564f8a0664f16eac1852573',
    chains: [liteForgeTestnet],
    transports: {
        [liteForgeTestnet.id]: http(),
    },
});
