
const { ethers } = require("hardhat");

async function main() {

    console.log("====================================");
    console.log("CERTITRUST - SMART CONTRACT DEPLOY");
    console.log("====================================");

    const network = await ethers.provider.getNetwork();

    if (network.chainId !== 31337n) {
        throw new Error(
            "Deployment hanya diizinkan pada blockchain lokal."
        );
    }

    const [deployer] = await ethers.getSigners();

    console.log("Network:", network.name);
    console.log("Chain ID:", network.chainId.toString());
    console.log("Deployer:", deployer.address);

    const balance = await ethers.provider.getBalance(
        deployer.address
    );

    console.log(
        "Test Balance:",
        ethers.formatEther(balance),
        "ETH"
    );

    console.log("\nDeploying CertiTrust...");

    const CertiTrust = await ethers.getContractFactory(
        "CertiTrust"
    );

    // Estimasi kebutuhan gas deployment
    const deployTransaction =
        await CertiTrust.getDeployTransaction();

    const estimatedGas = await ethers.provider.estimateGas({
        ...deployTransaction,
        from: deployer.address
    });

    // Tambahkan cadangan gas sebesar 20%
    const gasLimit = (estimatedGas * 120n) / 100n;

    console.log("Estimated Gas:", estimatedGas.toString());
    console.log("Gas Limit:", gasLimit.toString());

    if (gasLimit > 16777216n) {
        throw new Error("Gas Limit melebihi batas transaksi.");
    }

    const certiTrust = await CertiTrust.deploy({
        gasLimit: gasLimit
    });

    await certiTrust.waitForDeployment();

    const contractAddress = await certiTrust.getAddress();
    const owner = await certiTrust.owner();
    const total = await certiTrust.getTotalCertificates();

    console.log("\n====================================");
    console.log("DEPLOYMENT SUCCESSFUL");
    console.log("====================================");

    console.log("Contract Address:", contractAddress);
    console.log("Contract Owner:", owner);
    console.log("Total Certificates:", total.toString());

    console.log(
        "\nCopy Contract Address to frontend/config.js"
    );
}

main().catch((error) => {
    console.error("Deployment failed:", error);
    process.exitCode = 1;
});
