# YieldZen - Simplified Yield Farming & Staking Platform

This is a Next.js application for YieldZen, a platform designed to simplify DeFi concepts like staking and yield farming, featuring AI-powered strategy recommendations and direct smart contract integration for staking.

## Tech Stack

- **Framework**: Next.js (with App Router)
- **UI**: React
- **Styling**: Tailwind CSS
- **Components**: ShadCN UI
- **AI Integration**: Genkit (for AI flows and model interaction)
- **Blockchain Interaction**: Ethers.js
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js (version 18 or higher recommended)
- npm or yarn
- A Git provider (GitHub, GitLab, Bitbucket)
- A Vercel account
- MetaMask browser extension (or another Ethereum-compatible wallet)

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <your-repository-url>
    cd <repository-name>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```

### Environment Variables

For local development, create a `.env.local` file in the root of the project.
For production, you will set these in the Vercel dashboard.

```bash
touch .env.local
```
Add any necessary environment variables.
*   For Genkit/Google AI:
    ```env
    GOOGLE_API_KEY=your_google_api_key_here
    ```
*   To specify the target blockchain network (defaults to Sepolia testnet `0xaa36a7` if not set):
    ```env
    # Example for Ethereum Mainnet
    # NEXT_PUBLIC_TARGET_CHAIN_ID=0x1
    # Example for Polygon Mainnet
    # NEXT_PUBLIC_TARGET_CHAIN_ID=0x89 
    NEXT_PUBLIC_TARGET_CHAIN_ID=0xaa36a7
    ```
Refer to the Genkit and Google AI documentation for details on obtaining API keys.

## Deployment with Vercel

The recommended way to deploy YieldZen is through Vercel.

1.  **Push to Git**: Make sure your project is pushed to a Git repository (e.g., GitHub).
2.  **Import to Vercel**: Go to your Vercel dashboard, click "Add New... > Project", and import your Git repository.
3.  **Configure Environment Variables**: In the Vercel project settings, add the environment variables defined above (`GOOGLE_API_KEY`, `NEXT_PUBLIC_TARGET_CHAIN_ID`). This is a critical step for the application to function correctly.
4.  **Deploy**: Vercel will automatically detect that this is a Next.js project and deploy it. Once complete, you'll have a public URL.

## Smart Contract Setup

The core staking functionality is powered by two smart contracts located in the `/contracts` directory of this project. **You should compile and deploy these contracts from your local machine using a tool like Hardhat.**

### 1. Set Up a Local Hardhat Project

On your local machine (outside of this Firebase Studio environment), create a new project for your smart contracts.

-   **Install Hardhat (if you haven't already):**
    ```bash
    npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox @nomicfoundation/hardhat-ethers ethers
    ```
-   **Create a new Hardhat project:**
    ```bash
    npx hardhat
    ```
    When prompted, choose "Create a TypeScript project" and follow the on-screen instructions.

-   **Copy the contracts:**
    *   Navigate to the `/contracts` directory in this YieldZen project.
    *   Copy the content of `YieldZenToken.sol` and `YieldZenStaking.sol`.
    *   Paste them into your new local Hardhat project's `/contracts` directory, replacing any sample contracts.

### 2. Configure Hardhat for Deployment

You will need to set up a `.env` file in your local Hardhat project to store your private key and a network RPC URL (e.g., from Alchemy or Infura) to deploy to a testnet like Sepolia.

-   **Install `dotenv`:** `npm install dotenv`
-   Create a `hardhat.config.ts` file similar to this, configuring it for the Sepolia testnet:
    ```typescript
    import { HardhatUserConfig } from "hardhat/config";
    import "@nomicfoundation/hardhat-toolbox";
    import "dotenv/config";

    const config: HardhatUserConfig = {
      solidity: "0.8.24",
      networks: {
        sepolia: {
          url: process.env.SEPOLIA_RPC_URL || "",
          accounts: process.env.PRIVATE_KEY !== undefined ? [process.env.PRIVATE_KEY] : [],
        },
      },
    };
    export default config;
    ```

### 3. Create Deployment Scripts

In your local Hardhat project's `/scripts` directory, you'll need two scripts.

-   **`deploy-token.ts`:**
    ```typescript
    import { ethers } from "hardhat";

    async function main() {
      const yieldZenToken = await ethers.deployContract("YieldZenToken");
      await yieldZenToken.waitForDeployment();
      console.log(`YieldZenToken deployed to: ${yieldZenToken.target}`);
    }
    main().catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
    ```

-   **`deploy-staking.ts`:**
    ```typescript
    import { ethers } from "hardhat";

    async function main() {
      // IMPORTANT: Paste the deployed YieldZenToken address here
      const tokenAddress = "PASTE_YOUR_DEPLOYED_TOKEN_ADDRESS_HERE"; 
      
      const yieldZenStaking = await ethers.deployContract("YieldZenStaking", [tokenAddress]);
      await yieldZenStaking.waitForDeployment();
      console.log(`YieldZenStaking deployed to: ${yieldZenStaking.target}`);
    }
    main().catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
    ```

### 4. Compile and Deploy

-   **Compile the contracts:**
    ```bash
    npx hardhat compile
    ```
-   **Deploy `YieldZenToken.sol` first:**
    ```bash
    npx hardhat run scripts/deploy-token.ts --network sepolia
    ```
    **Copy the deployed address of your token from the console.**

-   **Deploy `YieldZenStaking.sol` next:**
    *   Open `scripts/deploy-staking.ts` and paste the token address you just copied.
    *   Run the script:
    ```bash
    npx hardhat run scripts/deploy-staking.ts --network sepolia
    ```
    **Copy the deployed address of the staking contract.**

### 5. Configure Contract Addresses and ABI in Frontend

After deploying both contracts, come back to this Firebase Studio project.

1.  **Update Contract Addresses:**
    Open `src/lib/contractDetails.ts` and replace the placeholder addresses:
    *   `YIELDZEN_STAKING_CONTRACT_ADDRESS`: Set this to the deployed address of your `YieldZenStaking` contract.
    *   `STAKING_TOKEN_ADDRESS`: Set this to the deployed address of your `YieldZenToken` contract.
    *   Update `STAKING_TOKEN_SYMBOL` and `STAKING_TOKEN_DECIMALS` to match your token (defaults are `YZT` and `18`).

2.  **Update ABI (Highly Recommended):**
    The `src/lib/contractDetails.ts` file contains a minimal ABI. For production, it's best to replace `YIELDZEN_STAKING_ABI` and `ERC20_ABI` with the full ABIs generated by your Hardhat compilation. These are usually found in your local project under an `artifacts` directory (e.g., `artifacts/contracts/YieldZenStaking.sol/YieldZenStaking.json`).

3. **Redeploy to Vercel**: After updating the contract addresses and ABIs, commit and push the changes to your Git repository. Vercel will automatically trigger a new deployment with the updated configuration, bringing your dApp fully to life.

## Development

### 1. Running the Next.js Frontend

This command starts the Next.js development server, typically on `http://localhost:9002`.

```bash
npm run dev
# or
yarn dev
```
Ensure your MetaMask is connected to the network specified by `NEXT_PUBLIC_TARGET_CHAIN_ID` (or Sepolia if not set) and that you have configured the correct contract addresses in `src/lib/contractDetails.ts`.

### 2. Running the Genkit Development Server

Genkit flows are defined in the `src/ai/flows` directory. To run the Genkit development server (which allows you to inspect and test flows), use:

```bash
npm run genkit:dev
# or
yarn genkit:dev
```
This will usually start the Genkit development UI on `http://localhost:4000`.

For auto-reloading of Genkit flows on change:
```bash
npm run genkit:watch
# or
yarn genkit:watch
```

## Project Structure

-   **`src/app`**: Contains the Next.js pages and layouts.
-   **`src/components`**: Reusable React components.
-   **`src/contexts`**: React Context providers (e.g., `WalletContext.tsx`).
-   **`src/hooks`**: Custom React hooks (e.g., `useWallet.ts`).
-   **`src/ai`**: Genkit related files.
-   **`src/lib`**: Utility functions, library-specific code, contract details, and services.
-   **`contracts/`**: Solidity smart contracts.
-   **`public/`**: Static assets.
-   **`package.json`**: Project dependencies and scripts.

```