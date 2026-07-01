# ⚡ SparkMint

> A permissionless NFT minting dApp deployed on the **LiteForge Testnet** — create collections, mint NFTs, and manage everything on-chain with native **zkLTC** tokens.

---

## 🌐 Live Demo

**[https://sparkmint-teal.vercel.app](https://sparkmint-teal.vercel.app)** — Connect your wallet to the LiteForge Testnet and start minting.

---

## ✨ Features

- 🖼️ **Create Collections** — Deploy your own ERC-721 NFT collection on-chain with a name, symbol, description, cover image, price, and total supply
- 🚀 **Mint NFTs** — Mint from any existing collection by paying the set price in zkLTC
- 📊 **Collection Stats** — View real-time stats including total minted, unique minters, total volume, and latest mint time — powered by Goldsky
- 👤 **Profile Page** — See all collections and NFTs owned by your connected wallet
- 📜 **Activity Feed** — Browse recent on-chain minting activity across all collections
- 💰 **Withdraw Earnings** — Collection creators can withdraw their accumulated zkLTC balance directly from the dApp
- 🏷️ **Update Pricing** — Creators can update the mint price of their collection at any time
- 🗂️ **IPFS Storage** — Collection images and NFT metadata are pinned to IPFS via Pinata
- 🔗 **Explorer Links** — Every collection links out to the LiteForge block explorer

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Vite](https://vitejs.dev/) + [React 19](https://react.dev/) + TypeScript |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) |
| Wallet | [RainbowKit](https://www.rainbowkit.com/) + [Wagmi v2](https://wagmi.sh/) |
| Blockchain | [Ethers.js v6](https://docs.ethers.org/v6/) |
| Indexing | [Apollo Client](https://www.apollographql.com/docs/react/) + [Goldsky](https://goldsky.com/) |
| IPFS | [Pinata Web3 SDK](https://docs.pinata.cloud/) |
| Routing | [React Router v7](https://reactrouter.com/) |
| Notifications | [Sonner](https://sonner.emilkowal.ski/) |
| Network | LiteForge Testnet (zkLTC native token) |

---

## 🏗️ Project Structure

```
frontend/
├── abi/                  # Smart contract ABIs (NFTManager, USDC)
├── components/           # Reusable UI components (forms, modals, popups, header, footer)
├── config/               # Wagmi / RainbowKit chain & connector config
├── hooks/                # Custom React hooks (useErrorPopup, useToastify, useImageLoader)
├── lib/                  # Shared library utilities
├── providers/            # App-level providers (Wagmi, RainbowKit, Apollo, React Query)
├── public/               # Static assets
├── src/
│   ├── pages/
│   │   ├── Home.tsx       # Landing / collection browser
│   │   ├── Create.tsx     # Create a new NFT collection
│   │   ├── Collection.tsx # Individual collection detail + mint
│   │   ├── Profile.tsx    # User's collections and NFTs
│   │   └── Activity.tsx   # Global mint activity feed
│   ├── App.tsx            # Route definitions
│   └── main.tsx           # App entry point
├── utils/                # Helper functions (IPFS pinning, formatting)
├── index.html
├── vite.config.ts
└── package.json
```

---

## ⚙️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Bun](https://bun.sh/) (recommended) or npm
- A browser wallet (e.g. MetaMask) configured for **LiteForge Testnet**
- A [Pinata](https://pinata.cloud/) account for IPFS uploads

### 1. Clone the repo

```bash
git clone https://github.com/your-username/sparkmint.git
cd sparkmint/frontend
```

### 2. Install dependencies

```bash
bun install
# or
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_PINATA_JWT=your_pinata_jwt_here
```

> **Note:** Never commit your `.env` file. It is already listed in `.gitignore`.

### 4. Run the development server

```bash
bun run dev
# or
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🌉 Network Configuration

SparkMint runs on the **LiteForge Testnet**. Add the network to your wallet:

| Field | Value |
|---|---|
| Network Name | LiteForge Testnet |
| Currency Symbol | zkLTC |
| Block Explorer | https://liteforge.explorer.caldera.xyz |

> You'll need testnet zkLTC to pay mint fees and gas. Check the LiteForge faucet or community channels.

---

## 📦 Smart Contracts

SparkMint interacts with the **NFTManager** contract — a factory contract that:

- Deploys new ERC-721 NFT collection contracts via `createCollection()`
- Handles minting on behalf of users via `mintNFTFromCollection()`
- Lets collection owners withdraw their zkLTC earnings via `withdrawFromCollection()`
- Allows price updates via `updatePriceForCollection()`

The ABIs live in the `/abi` directory and are imported directly into the frontend.

---

## 📡 Subgraph

Collection and mint data is indexed via **[Goldsky](https://goldsky.com/)**. The subgraph tracks:

- `CollectionCreated` events — collection metadata, creator, price, supply
- `NFTCreated` events — per-token mint data, minter address, timestamps
- `CollectionStats` — aggregated volume, minter counts, first/last mint times

---

## 🚀 Build for Production

```bash
bun run build
# or
npm run build
```

Output goes to the `/dist` directory. The project includes a `vercel.json` for seamless Vercel deployment.

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you'd like to change.

---

## 📄 License

MIT
