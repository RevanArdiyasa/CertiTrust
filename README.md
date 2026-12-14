

# 🛡️ CertiTrust



### Decentralized Certificate Verification System



![Solidity](https://img.shields.io/badge/Solidity-0.8.20-blue)

![Blockchain](https://img.shields.io/badge/Blockchain-Ethereum-purple)

![Hardhat](https://img.shields.io/badge/Hardhat-Development-yellow)

![IPFS](https://img.shields.io/badge/Storage-IPFS-teal)

![Status](https://img.shields.io/badge/Status-Local_Prototype-green)



## 📖 About CertiTrust



CertiTrust is a decentralized application (DApp) designed to manage and verify digital certificates using blockchain technology and decentralized storage.



The application records certificate metadata on an Ethereum-compatible blockchain and stores supporting PDF documents using IPFS.



This project was developed as a university Blockchain final project.



## ✨ Features



- Interactive blockchain dashboard

- Digital certificate issuance

- Certificate verification

- Certificate revocation

- IPFS document storage

- Blockchain transaction history

- Owner-based access control

- Duplicate certificate prevention

- Input validation

- Network validation



## 🛠️ Technology Stack



| Technology | Purpose |

|---|---|

| Solidity | Smart contract development |

| Hardhat | Local blockchain environment |

| Ethereum | Blockchain architecture |

| Ethers.js | Blockchain interaction |

| HTML | Frontend structure |

| CSS | User interface design |

| JavaScript | Application logic |

| IPFS | Decentralized file storage |

| Pinata | IPFS file pinning |

| Python | Local HTTP server |



## 🏗️ System Architecture



    User Interface

          |

          v

       Ethers.js

          |

          v

    Ethereum Blockchain

          |

          v

    CertiTrust Smart Contract

          |

          v

    Certificate Metadata & IPFS CID

          |

          v

    IPFS Document Storage



## 📂 Project Structure



    CertiTrust/

    ├── contracts/

    │   └── CertiTrust.sol

    ├── frontend/

    │   ├── index.html

    │   ├── style.css

    │   ├── app.js

    │   └── config.js

    ├── scripts/

    │   └── deploy.js

    ├── documentation/

    ├── hardhat.config.js

    ├── package.json

    ├── package-lock.json

    ├── .gitignore

    └── README.md



## 🚀 Installation



Requirements:



- Node.js

- npm

- Python

- Git



Install dependencies:



    npm ci



Compile the smart contract:



    npx hardhat compile



Start the local blockchain:



    npx hardhat node --hostname 127.0.0.1



Open another terminal and deploy the contract:



    npx hardhat run scripts/deploy.js --network localhost



Copy the deployed contract address into:



    frontend/config.js



Start the frontend server:



    cd frontend

    python -m http.server 8000 --bind 127.0.0.1



Open the application:



    http://127.0.0.1:8000



## 🔐 Security Features



- Owner-only certificate issuance

- Owner-only certificate revocation

- Duplicate certificate rejection

- Required field validation

- Blockchain network validation

- Smart contract existence validation

- Transaction confirmation checking



## 🧪 Testing Results



| Test Case | Result |

|---|---|

| Certificate issuance | PASS |

| Certificate verification | PASS |

| Certificate revocation | PASS |

| Duplicate certificate rejection | PASS |

| Unknown certificate rejection | PASS |

| Unauthorized issuance simulation | PASS |

| Unauthorized revocation simulation | PASS |

| Empty certificate ID rejection | PASS |

| Empty recipient rejection | PASS |

| Empty certificate title rejection | PASS |

| Empty IPFS CID rejection | PASS |



## 🌐 Network Configuration



- Current network: Hardhat Local Blockchain

- Chain ID: 31337

- RPC URL: http://127.0.0.1:8545

- Sepolia deployment: Pending

- MetaMask integration: Pending

- Etherscan verification: Pending



## ⚠️ Limitations



- This application is an educational prototype.

- Local blockchain data is reset when the node is restarted.

- Blockchain records do not independently guarantee the authenticity of PDF contents.

- Public IPFS files should not contain confidential information.

- IPFS availability depends on file retention and pinning.

- CID validation is limited.

- The project has not undergone a professional security audit.

- Local test accounts must never be used on public networks.

- Some dependency security advisories remain unresolved.



## 🗺️ Roadmap



- [x] Smart contract development

- [x] Frontend development

- [x] Local blockchain deployment

- [x] IPFS integration

- [x] Functional testing

- [x] Basic security testing

- [ ] MetaMask integration

- [ ] Sepolia testnet deployment

- [ ] Etherscan contract verification

- [ ] Final project whitepaper



## 🎓 Academic Project



CertiTrust — Decentralized Certificate Verification System



Developed for a university Blockchain course.



## 📌 Disclaimer



This project is intended for educational and research purposes only. It is not intended for production certificate issuance or real financial transactions.



