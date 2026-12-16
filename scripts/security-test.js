const { ethers } = require("hardhat");
const assert = require("node:assert/strict");

let passed = 0;
let failed = 0;

// ==========================================
// TEST HELPER
// ==========================================

async function test(name, callback) {

    try {

        await callback();

        console.log("[PASS]", name);
        passed++;

    } catch (error) {

        console.log("[FAIL]", name);
        console.log("       ", error.message);

        failed++;

    }

}

async function expectRevert(callback, expectedMessage) {

    await assert.rejects(callback, error => {

        const message = [
            error.reason,
            error.shortMessage,
            error.message
        ].filter(Boolean).join(" ");

        return message.includes(expectedMessage);

    });

}

// ==========================================
// MAIN SECURITY TEST
// ==========================================

async function main() {

    const network = await ethers.provider.getNetwork();

    if (network.chainId !== 31337n) {

        throw new Error(
            "Security testing must use local Hardhat."
        );

    }

    console.log("====================================");
    console.log("   CERTITRUST - SECURITY TESTING");
    console.log("====================================");

    const [owner, nonOwner] = await ethers.getSigners();

    const CertiTrust = await ethers.getContractFactory(
        "CertiTrust",
        owner
    );

    const contract = await CertiTrust.deploy();

    await contract.waitForDeployment();

    console.log("Network: Local Hardhat");
    console.log("Contract:", await contract.getAddress());
    console.log("Owner:", owner.address);
    console.log("Non-owner:", nonOwner.address);
    console.log("====================================");
    console.log("");

    const ID = "SECURITY-TEST-001";
    const NAME = "Mahasiswa Demo";
    const TITLE = "Seminar Cyber Security";

    // CID dummy untuk pengujian lokal.
    const CID = "demo-cid-for-local-testing";

    // ======================================
    // TEST 1 - OWNER ISSUE
    // ======================================

    await test("Owner can issue certificate", async () => {

        const tx = await contract.issueCertificate(
            ID,
            NAME,
            TITLE,
            CID
        );

        await tx.wait();

        const certificate =
            await contract.verifyCertificate(ID);

        assert.equal(certificate.exists, true);
        assert.equal(certificate.isValid, true);
        assert.equal(certificate.certificateId, ID);

    });

    // ======================================
    // TEST 2 - ACCESS CONTROL
    // ======================================

    await test("Non-owner cannot issue certificate", async () => {

        await expectRevert(

            () => contract.connect(nonOwner)
                .issueCertificate.staticCall(
                    "TEST-002",
                    NAME,
                    TITLE,
                    CID
                ),

            "Access denied"

        );

    });

    // ======================================
    // TEST 3 - DUPLICATE CERTIFICATE
    // ======================================

    await test("Duplicate certificate is rejected", async () => {

        await expectRevert(

            () => contract.issueCertificate.staticCall(
                ID,
                NAME,
                TITLE,
                CID
            ),

            "Certificate already exists"

        );

    });

    // ======================================
    // TEST 4 - EMPTY CERTIFICATE ID
    // ======================================

    await test("Empty certificate ID is rejected", async () => {

        await expectRevert(

            () => contract.issueCertificate.staticCall(
                "",
                NAME,
                TITLE,
                CID
            ),

            "Certificate ID is required"

        );

    });

    // ======================================
    // TEST 5 - EMPTY RECIPIENT NAME
    // ======================================

    await test("Empty recipient name is rejected", async () => {

        await expectRevert(

            () => contract.issueCertificate.staticCall(
                "TEST-003",
                "",
                TITLE,
                CID
            ),

            "Recipient name is required"

        );

    });

    // ======================================
    // TEST 6 - EMPTY IPFS CID
    // ======================================

    await test("Empty IPFS CID is rejected", async () => {

        await expectRevert(

            () => contract.issueCertificate.staticCall(
                "TEST-004",
                NAME,
                TITLE,
                ""
            ),

            "IPFS CID is required"

        );

    });

    // ======================================
    // TEST 7 - UNKNOWN CERTIFICATE
    // ======================================

    await test("Unknown certificate is rejected", async () => {

        await expectRevert(

            () => contract.verifyCertificate(
                "CERT-NOT-FOUND"
            ),

            "Certificate not found"

        );

    });

    // ======================================
    // TEST 8 - UNAUTHORIZED REVOKE
    // ======================================

    await test("Non-owner cannot revoke certificate", async () => {

        await expectRevert(

            () => contract.connect(nonOwner)
                .revokeCertificate.staticCall(ID),

            "Access denied"

        );

    });

    // ======================================
    // TEST 9 - OWNER REVOKE
    // ======================================

    await test("Owner can revoke certificate", async () => {

        const tx =
            await contract.revokeCertificate(ID);

        await tx.wait();

        const certificate =
            await contract.verifyCertificate(ID);

        assert.equal(certificate.isValid, false);

    });

    // ======================================
    // TEST 10 - DOUBLE REVOKE
    // ======================================

    await test("Double revocation is rejected", async () => {

        await expectRevert(

            () => contract.revokeCertificate.staticCall(ID),

            "Certificate already revoked"

        );

    });

    // ======================================
    // SUMMARY
    // ======================================

    console.log("");
    console.log("====================================");
    console.log("        SECURITY TEST RESULT");
    console.log("====================================");

    console.log("Total Tests :", passed + failed);
    console.log("Passed      :", passed);
    console.log("Failed      :", failed);

    console.log("====================================");

    if (failed === 0) {

        console.log("ALL TESTS PASSED");

    } else {

        console.log("SOME TESTS FAILED");

        process.exitCode = 1;

    }

}

main().catch(error => {

    console.error(error);

    process.exitCode = 1;

});