# CertiTrust

### Decentralized Certificate Verification System

![Solidity](https://img.shields.io/badge/Solidity-0.8.20-blue)
![Ethereum](https://img.shields.io/badge/Ethereum-Sepolia-purple)
![Node.js](https://img.shields.io/badge/Node.js-Backend-green)
![IPFS](https://img.shields.io/badge/Storage-IPFS-teal)
![Tests](https://img.shields.io/badge/Tests-10%2F10%20Passed-brightgreen)

## About CertiTrust

CertiTrust is a Full-Stack Web3 Decentralized Application
(DApp) designed to issue, verify, and revoke digital
certificates using blockchain technology and decentralized
file storage.

The application uses Ethereum Sepolia Testnet to record
certificate metadata and IPFS Content Identifiers (CID).
Certificate PDF files are stored using Pinata or local IPFS.

This project was developed as a final project for the
Blockchain course at Universitas Pancasakti Tegal.

## Features

- Interactive blockchain dashboard
- MetaMask wallet integration
- Ethereum Sepolia Testnet integration
- Digital certificate issuance
- Certificate verification
- Certificate revocation
- Automatic PDF upload to IPFS
- Automatic CID generation
- Pinata API integration
- Local IPFS storage support
- Blockchain transaction history
- Etherscan transaction links
- Owner-based access control
- Smart contract security testing

## Technology Stack

| Technology | Purpose |
|---|---|
| Solidity 0.8.20 | Smart Contract |
| Ethereum Sepolia | Blockchain Network |
| Hardhat | Development and Testing |
| Ethers.js v6 | Web3 Integration |
| MetaMask | Wallet Authentication |
| HTML | Frontend Structure |
| CSS | User Interface |
| JavaScript | Application Logic |
| Node.js | Backend Runtime |
| Express.js | REST API |
| Multer | PDF Upload |
| Dotenv | Environment Configuration |
| IPFS Kubo | Local Storage |
| Pinata | Public IPFS Storage |

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[CertiTrust Frontend]

    B --> C[Ethers.js]
    C --> D[MetaMask]
    D --> E[Sepolia Smart Contract]

    B --> F[Node.js and Express]
    F --> G[Pinata API]
    F --> H[Local IPFS Kubo]

    G --> I[IPFS Storage]
    H --> I

    I -->|CID| F
    F -->|CID| B
    B -->|Certificate Metadata and CID| C

    E --> J[Sepolia Etherscan]
```

## Smart Contract Deployment

| Information | Value |
|---|---|
| Network | Ethereum Sepolia Testnet |
| Chain ID | 11155111 |
| Solidity Version | 0.8.20 |
| Optimizer | Enabled |
| Optimizer Runs | 200 |
| EVM Version | Paris |
| Deployment Block | 12347988 |
| Verification | Verified |

Contract Address:

```text
0x2D4D8492a718C75aeDE4Dd8d4AB0B1b662C281f8
```

Verified Smart Contract:

https://sepolia.etherscan.io/address/0x2D4D8492a718C75aeDE4Dd8d4AB0B1b662C281f8#code

## Project Structure

```text
CertiTrust/
|
|-- backend/
|   |-- .env.example
|   |-- package.json
|   |-- package-lock.json
|   |-- server.js
|
|-- contracts/
|   |-- CertiTrust.sol
|
|-- frontend/
|   |-- index.html
|   |-- style.css
|   |-- config.js
|   |-- app.js
|   |-- upload.js
|
|-- scripts/
|   |-- deploy.js
|   |-- security-test.js
|
|-- documentation/
|   |-- security-test-result.txt
|
|-- .gitignore
|-- hardhat.config.js
|-- package.json
|-- start_CertiTrust.bat
|-- README.md
```

## Installation

Install the project dependencies:

```bash
npm install
```

Install the backend dependencies:

```bash
cd backend
npm install
```

Create a local `.env` file using `.env.example`.

```env
STORAGE_PROVIDER=local
PINATA_JWT=
```

Local storage requires a running IPFS Kubo daemon.

For Pinata mode, an authorized service administrator
must configure the storage provider and API credentials.

Never commit the `.env` file or API credentials.

## Running the Application

For local IPFS testing, start Kubo:

```bash
ipfs daemon --offline
```

Start the backend from the backend directory:

```bash
node server.js
```

Open the application in Firefox:

http://127.0.0.1:8001

The Windows launcher is also available:

```cmd
start_CertiTrust
```

The launcher assumes the configured Firefox and Kubo
installation paths exist on the user's computer.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Backend configuration status |
| POST | /api/upload | Upload PDF to IPFS |

Maximum PDF upload size: 10 MB.

## Smart Contract Functions

| Function | Description |
|---|---|
| issueCertificate() | Register a new certificate |
| verifyCertificate() | Read certificate information |
| revokeCertificate() | Revoke certificate validity |
| getTotalCertificates() | Retrieve total certificates |
| getCertificateIds() | Retrieve certificate IDs |
| owner() | Retrieve contract owner |

## Security Implementation

CertiTrust implements:

- Owner-based access control
- Solidity require-based input validation
- Duplicate certificate prevention
- Revocation validation
- Solidity arithmetic safety checks
- No external calls in issue and revoke functions
- Server-side PDF validation
- Environment-based API credential storage
- Testnet network validation

## Security Testing

Security tests are performed using the local Hardhat network.

Run the tests from the project root:

```bash
npx hardhat run scripts/security-test.js --network hardhat
```

### Test Results

| Test Scenario | Result |
|---|---|
| Owner certificate issuance | PASS |
| Unauthorized certificate issuance | PASS |
| Duplicate certificate ID | PASS |
| Empty certificate ID | PASS |
| Empty recipient name | PASS |
| Empty IPFS CID | PASS |
| Unknown certificate verification | PASS |
| Unauthorized certificate revocation | PASS |
| Owner certificate revocation | PASS |
| Double certificate revocation | PASS |

Total Tests: 10

Passed: 10

Failed: 0

Test Pass Rate: 100%

These results apply to the tested scenarios and do not
constitute a comprehensive smart contract security audit.

## Limitations

- The application is deployed on a testnet.
- Certificate issuance is restricted to the contract owner.
- IPFS availability depends on storage and pinning services.
- PDF content is not automatically compared with blockchain
  metadata.
- Local IPFS offline mode does not guarantee public access.
- Public blockchain and IPFS records should not contain
  confidential personal information.

## Academic Information

- University: Universitas Pancasakti Tegal
- Study Program: Information Systems
- Course: Blockchain
- Project: Final Examination (UAS)
- Project Name: CertiTrust
- Year: 2026

## Disclaimer

CertiTrust is an educational blockchain prototype.
It uses testnet tokens and fictional certificate documents
for development and demonstration purposes.