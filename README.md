
# YieldZen

A Next.js dApp for simplified DeFi yield farming and staking, with AI-powered strategy recommendations.

## Tech Stack

- Next.js, React, Tailwind CSS, ShadCN UI
- Ethers.js, TypeScript, Genkit (AI)

## Quick Start

1. **Install dependencies:**
   ```sh
   npm install
   ```
2. **Set up environment variables:**  
   Create `.env.local` and add your API keys and chain ID.

3. **Run the app:**
   ```sh
   npm run dev
   ```

## Smart Contracts

- Contracts are in `/contracts`
- Deploy using Hardhat (see contract files for details)
- Update deployed addresses in `src/lib/contractDetails.ts`

```