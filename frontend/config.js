// ==========================================
// CERTITRUST - BLOCKCHAIN CONFIGURATION
// ==========================================

const NETWORKS = Object.freeze({

    LOCAL: Object.freeze({
        NETWORK_NAME: "Local Blockchain",
        CHAIN_ID: 31337,
        CHAIN_ID_HEX: "0x7a69",
        RPC_URL: "http://127.0.0.1:8545",
        CONTRACT_ADDRESS: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
        EXPLORER_URL: ""
    }),

    SEPOLIA: Object.freeze({
        NETWORK_NAME: "Sepolia Testnet",
        CHAIN_ID: 11155111,
        CHAIN_ID_HEX: "0xaa36a7",
        RPC_URL: "",
        CONTRACT_ADDRESS: "0x2d4d8492a718c75aede4dd8d4ab0b1b662c281f8",
        DEPLOYMENT_BLOCK: 12347988,
        EXPLORER_URL: "https://sepolia.etherscan.io"
    })

});

const ACTIVE_NETWORK = "SEPOLIA";

const CONFIG = {

    APP_NAME: "CertiTrust",

    ...NETWORKS[ACTIVE_NETWORK],

    ACTIVE_NETWORK: ACTIVE_NETWORK,

    IPFS_GATEWAY: "https://ipfs.io/ipfs/",

    CONTRACT_ABI: [

        "function owner() view returns (address)",

        "function issueCertificate(string _certificateId, string _recipientName, string _certificateTitle, string _ipfsCID)",

        "function verifyCertificate(string _certificateId) view returns (tuple(string certificateId, string recipientName, string certificateTitle, string ipfsCID, address issuer, uint256 issuedAt, bool isValid, bool exists))",

        "function revokeCertificate(string _certificateId)",

        "function getTotalCertificates() view returns (uint256)",

        "function getCertificateIds() view returns (string[])",

        "event CertificateIssued(string certificateId, address indexed issuer, string ipfsCID, uint256 issuedAt)",

        "event CertificateRevoked(string certificateId, address indexed revokedBy)"

    ]

};

Object.freeze(CONFIG.CONTRACT_ABI);
Object.freeze(CONFIG);

console.log("====================================");
console.log("CERTITRUST CONFIGURATION");
console.log("====================================");
console.log("Application:", CONFIG.APP_NAME);
console.log("Network:", CONFIG.NETWORK_NAME);
console.log("Chain ID:", CONFIG.CHAIN_ID);
console.log("Contract:", CONFIG.CONTRACT_ADDRESS);
console.log("Deployment Block:", CONFIG.DEPLOYMENT_BLOCK);
console.log("====================================");