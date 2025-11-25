# Encrypted Art Renderer

A decentralized application for generating and rendering encrypted generative art using Fully Homomorphic Encryption (FHE) on the blockchain.

## Project Structure

This project consists of two main components:

### `fhevm-hardhat-template/`
Smart contract development environment using Hardhat with FHEVM support.

- **Contracts**: Solidity smart contracts for encrypted art rendering
- **Deploy**: Deployment scripts for localhost and Sepolia testnet
- **Tests**: Comprehensive test suite for contract functionality
- **Tasks**: Custom Hardhat tasks for contract interaction

### `ear-frontend/`
Next.js frontend application for interacting with encrypted art contracts.

- **Components**: React components for art preview and navigation
- **Hooks**: Custom hooks for FHEVM integration and contract interaction
- **FHEVM**: FHEVM client setup with Relayer SDK and mock utilities
- **Pages**: Collection, mint, and traits pages

## Features

- Fully Homomorphic Encryption (FHE) enabled smart contracts
- Encrypted art generation and rendering
- Web3 wallet integration with MetaMask
- Support for both local development (mock) and testnet (Relayer SDK)
- Static site generation for deployment

## Getting Started

### Prerequisites

- Node.js 20 or higher
- npm or yarn
- MetaMask or compatible Web3 wallet

### Installation

1. Install dependencies for both projects:

```bash
# Install contract dependencies
cd fhevm-hardhat-template
npm install

# Install frontend dependencies
cd ../ear-frontend
npm install
```

2. Set up environment variables for contracts:

```bash
cd fhevm-hardhat-template
npx hardhat vars set MNEMONIC
npx hardhat vars set INFURA_API_KEY
```

3. Compile contracts:

```bash
npm run compile
```

4. Run tests:

```bash
npm run test
```

### Development

#### Local Development (Mock Mode)

```bash
cd ear-frontend
npm run dev:mock
```

#### Testnet Development (Relayer SDK)

```bash
cd ear-frontend
npm run dev
```

### Building

Build the frontend for production:

```bash
cd ear-frontend
npm run build
```

The static export will be available in the `out/` directory.

## License

This project is licensed under the BSD-3-Clause-Clear License.

