// =====================================
// CERTITRUST - SEPOLIA WEB3 APPLICATION
// =====================================

let provider = null;
let signer = null;
let contract = null;
let account = null;
let isOwner = false;
let toastTimer;

const $ = id => document.getElementById(id);

// =====================================
// ERROR HANDLER
// =====================================

function getErrorMessage(error) {

    return error.reason ||
        error.shortMessage ||
        error.message ||
        "Unexpected error.";

}

function handleError(error) {

    console.error(error);

    showToast(
        getErrorMessage(error),
        "error"
    );

}

// =====================================
// NOTIFICATION
// =====================================

function showToast(message, type = "success") {

    const toast = $("toast");

    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.className = `toast show ${type}`;

    toastTimer = setTimeout(() => {

        toast.className = "toast";

    }, 3500);

}

// =====================================
// NAVIGATION
// =====================================

function showPage(pageId) {

    document.querySelectorAll(".page").forEach(page => {

        page.classList.remove("active");

    });

    document.querySelectorAll(".nav-link").forEach(link => {

        link.classList.toggle(
            "active",
            link.dataset.page === pageId
        );

    });

    $(pageId)?.classList.add("active");

    const titles = {

        dashboard: "Dashboard",
        issue: "Issue Certificate",
        verify: "Verify Certificate",
        manage: "Manage Certificates",
        transactions: "Transactions"

    };

    $("pageTitle").textContent =
        titles[pageId] || "CertiTrust";

    if (contract) {

        if (pageId === "dashboard") {

            loadDashboard().catch(handleError);

        }

        if (pageId === "manage") {

            loadCertificates().catch(handleError);

        }

        if (pageId === "transactions") {

            loadTransactions().catch(handleError);

        }

    }

}

// =====================================
// CONNECT METAMASK
// =====================================

async function connectBlockchain() {

    const button = $("connectWallet");

    button.disabled = true;

    try {

        if (typeof ethers === "undefined") {

            throw new Error(
                "Ethers.js failed to load."
            );

        }

        if (
            CONFIG.ACTIVE_NETWORK !== "SEPOLIA" ||
            CONFIG.CHAIN_ID !== 11155111
        ) {

            throw new Error(
                "CertiTrust only supports Sepolia Testnet."
            );

        }

        if (
            !window.ethereum ||
            !window.ethereum.isMetaMask
        ) {

            throw new Error(
                "Open this website in a browser with MetaMask."
            );

        }

        if (!ethers.isAddress(CONFIG.CONTRACT_ADDRESS)) {

            throw new Error(
                "Invalid contract address."
            );

        }

        const chainId = await window.ethereum.request({

            method: "eth_chainId"

        });

        if (BigInt(chainId) !== 11155111n) {

            throw new Error(
                "Select Sepolia Testnet in MetaMask, then connect again."
            );

        }

        await window.ethereum.request({

            method: "eth_requestAccounts"

        });

        provider = new ethers.BrowserProvider(
            window.ethereum
        );

        const network = await provider.getNetwork();

        if (network.chainId !== 11155111n) {

            throw new Error(
                "Incorrect network. Sepolia only."
            );

        }

        const code = await provider.getCode(
            CONFIG.CONTRACT_ADDRESS
        );

        if (code === "0x") {

            throw new Error(
                "Smart Contract not found."
            );

        }

        signer = await provider.getSigner();

        account = await signer.getAddress();

        contract = new ethers.Contract(

            CONFIG.CONTRACT_ADDRESS,

            CONFIG.CONTRACT_ABI,

            signer

        );

        const owner = await contract.owner();

        isOwner =
            owner.toLowerCase() ===
            account.toLowerCase();

        button.textContent =

            account.slice(0, 6) +
            "..." +
            account.slice(-4);

        $("networkStatus").textContent =
            "Connected";

        const dot = document.querySelector(
            ".network-dot"
        );

        if (dot) {

            dot.style.background = "#22c55e";
            dot.style.boxShadow = "0 0 10px #22c55e";

        }

        console.log("Account:", account);
        console.log("Owner:", owner);
        console.log("Admin:", isOwner);

        const results = await Promise.allSettled([

            loadDashboard(),

            loadCertificates(),

            loadTransactions()

        ]);

        results.forEach(result => {

            if (result.status === "rejected") {

                console.error(result.reason);

            }

        });

        showToast(
            "MetaMask connected to Sepolia!"
        );

    } catch (error) {

        provider = null;
        signer = null;
        contract = null;
        account = null;
        isOwner = false;

        $("networkStatus").textContent =
            "Not Connected";

        button.textContent =
            "Connect MetaMask";

        $("totalCertificates").textContent = "—";
        $("validCertificates").textContent = "—";
        $("revokedCertificates").textContent = "—";

        const dot = document.querySelector(
            ".network-dot"
        );

        if (dot) {

            dot.style.background = "#94a3b8";
            dot.style.boxShadow = "none";

        }

        handleError(error);

    } finally {

        button.disabled = false;

    }

}

// =====================================
// ACCESS CONTROL
// =====================================

async function requireOwner() {

    if (!contract || !signer || !provider) {

        throw new Error(
            "Connect blockchain first."
        );

    }

    const network = await provider.getNetwork();

    const currentChain = await window.ethereum.request({

        method: "eth_chainId"

    });

    if (

        CONFIG.ACTIVE_NETWORK !== "SEPOLIA" ||

        network.chainId !== 11155111n ||

        BigInt(currentChain) !== 11155111n

    ) {

        throw new Error(
            "Only Sepolia Testnet is allowed."
        );

    }

    const owner = await contract.owner();

    const address = await signer.getAddress();

    if (owner.toLowerCase() !== address.toLowerCase()) {

        throw new Error(
            "Access denied. Owner only."
        );

    }

}

// =====================================
// GAS LIMIT
// =====================================

function calculateGasLimit(estimate) {

    const gasLimit = estimate * 120n / 100n;

    if (gasLimit > 16777216n) {

        throw new Error(
            "Transaction gas limit exceeded."
        );

    }

    return gasLimit;

}

// =====================================
// CID FORMAT CHECK
// =====================================

function isValidCID(cid) {

    return /^[a-zA-Z0-9]{20,120}$/.test(cid);

}

// =====================================
// SAFE DISPLAY HELPERS
// =====================================

function appendDetails(container, details) {

    for (const [label, value] of details) {

        const p = document.createElement("p");

        p.style.margin = "8px 0";
        p.style.overflowWrap = "anywhere";

        const strong = document.createElement(
            "strong"
        );

        strong.textContent = label + ": ";

        p.appendChild(strong);

        p.appendChild(

            document.createTextNode(
                String(value)
            )

        );

        container.appendChild(p);

    }

}

// =====================================
// IPFS LINK
// =====================================

function appendIPFSLink(container, cid) {

    if (!isValidCID(cid)) return;

    const link = document.createElement("a");

    link.href =

        CONFIG.IPFS_GATEWAY +

        encodeURIComponent(cid);

    link.target = "_blank";

    link.rel = "noopener noreferrer";

    link.className = "primary-btn";

    link.textContent =
        "View Certificate PDF";

    link.style.display = "inline-flex";

    link.style.marginTop = "15px";

    link.style.textDecoration = "none";

    container.appendChild(link);

}

// =====================================
// TABLE HELPERS
// =====================================

function createCell(value) {

    const td = document.createElement("td");

    td.textContent = String(value);

    return td;

}

function createBadge(label, type) {

    const badge = document.createElement("span");

    badge.className = `badge ${type}`;

    badge.textContent = label;

    return badge;

}

function showEmptyTable(tbody, columns, message) {

    if (!tbody) return;

    tbody.replaceChildren();

    const row = document.createElement("tr");

    const cell = document.createElement("td");

    cell.colSpan = columns;

    cell.className = "empty-state";

    cell.textContent = message;

    row.appendChild(cell);

    tbody.appendChild(row);

}

function shortenHash(hash) {

    return hash.slice(0, 10) +

        "..." +

        hash.slice(-8);

}

// =====================================
// READ CERTIFICATES
// =====================================

async function getCertificates() {

    const ids = await contract.getCertificateIds();

    const certificates = [];

    for (const id of ids) {

        const cert =
            await contract.verifyCertificate(id);

        certificates.push(cert);

    }

    return certificates;

}

// =====================================
// DASHBOARD
// =====================================

async function loadDashboard() {

    if (!contract) return;

    const certificates = await getCertificates();

    const valid = certificates.filter(

        cert => cert.isValid

    ).length;

    const revoked = certificates.length - valid;

    $("totalCertificates").textContent =
        certificates.length;

    $("validCertificates").textContent =
        valid;

    $("revokedCertificates").textContent =
        revoked;

}

// =====================================
// ISSUE CERTIFICATE
// =====================================

async function issueCertificate(event) {

    event.preventDefault();

    const result = $("issueResult");

    const button = event.currentTarget.querySelector(

        'button[type="submit"]'

    );

    const id = $("certificateId").value.trim();

    const name = $("recipientName").value.trim();

    const title = $("certificateTitle").value.trim();

    const cid = $("ipfsCID").value.trim();

    if (!id || !name || !title || !cid) {

        return showToast(

            "Complete all fields.",

            "error"

        );

    }

    if (!isValidCID(cid)) {

        return showToast(

            "Invalid CID format.",

            "error"

        );

    }

    if (button) button.disabled = true;

    try {

        await requireOwner();

        result.className = "result-box";

        result.textContent =
            "Processing blockchain transaction...";

        const estimate =

            await contract.issueCertificate.estimateGas(

                id,

                name,

                title,

                cid

            );

        const tx = await contract.issueCertificate(

            id,

            name,

            title,

            cid,

            {

                gasLimit: calculateGasLimit(estimate)

            }

        );

        result.textContent =
            "Waiting for confirmation...";

        const receipt = await tx.wait();

        if (!receipt || receipt.status !== 1) {

            throw new Error(
                "Transaction failed."
            );

        }

        result.replaceChildren();

        result.className = "result-box success";

        const heading = document.createElement("h3");

        heading.textContent =
            "CERTIFICATE ISSUED SUCCESSFULLY";

        result.appendChild(heading);

        appendDetails(result, [

            ["Certificate ID", id],

            ["Recipient", name],

            ["Title", title],

            ["IPFS CID", cid],

            ["Transaction Hash", tx.hash],

            ["Block Number", receipt.blockNumber],

            ["Status", "Confirmed"]

        ]);

        $("issueForm").reset();

        showToast(
            "Certificate issued successfully!"
        );

        await refreshAll();

    } catch (error) {

        result.className = "result-box error";

        result.textContent = getErrorMessage(error);

        handleError(error);

    } finally {

        if (button) button.disabled = false;

    }

}

// =====================================
// VERIFY CERTIFICATE
// =====================================

async function verifyCertificate(event) {

    event.preventDefault();

    if (!contract) {

        return showToast(

            "Connect blockchain first.",

            "error"

        );

    }

    const id = $("verifyId").value.trim();

    const result = $("verifyResult");

    const button = event.currentTarget.querySelector(

        'button[type="submit"]'

    );

    if (!id) {

        return showToast(

            "Enter Certificate ID.",

            "error"

        );

    }

    if (button) button.disabled = true;

    try {

        result.className = "result-box";

        result.textContent =
            "Verifying certificate...";

        const cert =

            await contract.verifyCertificate(id);

        result.replaceChildren();

        result.className = cert.isValid

            ? "result-box success"

            : "result-box error";

        const heading = document.createElement("h3");

        heading.textContent = cert.isValid

            ? "VALID CERTIFICATE"

            : "REVOKED CERTIFICATE";

        result.appendChild(heading);

        appendDetails(result, [

            ["Certificate ID", cert.certificateId],

            ["Recipient", cert.recipientName],

            ["Title", cert.certificateTitle],

            ["Issuer", cert.issuer],

            ["IPFS CID", cert.ipfsCID],

            ["Issued At", new Date(

                Number(cert.issuedAt) * 1000

            ).toLocaleString("id-ID")],

            ["Status", cert.isValid ? "Valid" : "Revoked"]

        ]);

        appendIPFSLink(
            result,
            cert.ipfsCID
        );

        const note = document.createElement("p");

        note.textContent =

            "Status reflects the blockchain record, " +

            "not independent verification of PDF contents.";

        note.style.fontSize = "12px";

        note.style.marginTop = "12px";

        result.appendChild(note);

        showToast(

            cert.isValid

                ? "Certificate is valid."

                : "Certificate has been revoked.",

            cert.isValid ? "success" : "error"

        );

    } catch (error) {

        result.className = "result-box error";

        result.textContent = getErrorMessage(error);

        handleError(error);

    } finally {

        if (button) button.disabled = false;

    }

}

// =====================================
// MANAGE CERTIFICATES
// =====================================

async function loadCertificates() {

    const tbody = $("certificateList");

    if (!contract) {

        showEmptyTable(

            tbody,

            5,

            "Connect blockchain first."

        );

        return;

    }

    const certificates = await getCertificates();

    tbody.replaceChildren();

    if (certificates.length === 0) {

        showEmptyTable(

            tbody,

            5,

            "No certificates found."

        );

        return;

    }

    for (const cert of certificates) {

        const row = document.createElement("tr");

        row.appendChild(

            createCell(cert.certificateId)

        );

        row.appendChild(

            createCell(cert.recipientName)

        );

        row.appendChild(

            createCell(cert.certificateTitle)

        );

        const statusCell = document.createElement("td");

        statusCell.appendChild(

            createBadge(

                cert.isValid ? "Valid" : "Revoked",

                cert.isValid ? "valid" : "revoked"

            )

        );

        row.appendChild(statusCell);

        const actionCell = document.createElement("td");

        const verifyButton =

            document.createElement("button");

        verifyButton.type = "button";

        verifyButton.className = "secondary-btn";

        verifyButton.textContent = "View";

        verifyButton.addEventListener("click", () => {

            showPage("verify");

            $("verifyId").value = cert.certificateId;

            $("verifyForm").requestSubmit();

        });

        actionCell.appendChild(verifyButton);

        if (cert.isValid && isOwner) {

            const revokeButton =

                document.createElement("button");

            revokeButton.type = "button";

            revokeButton.className = "danger-btn";

            revokeButton.textContent = "Revoke";

            revokeButton.style.marginLeft = "8px";

            revokeButton.addEventListener("click", () => {

                revokeCertificate(

                    cert.certificateId,

                    revokeButton

                );

            });

            actionCell.appendChild(revokeButton);

        }

        row.appendChild(actionCell);

        tbody.appendChild(row);

    }

}

// =====================================
// REVOKE CERTIFICATE
// =====================================

async function revokeCertificate(id, button) {

    const confirmed = window.confirm(

        "Revoke certificate " + id + "?\n\n" +

        "This action cannot be undone."

    );

    if (!confirmed) return;

    if (button) button.disabled = true;

    try {

        await requireOwner();

        const estimate =

            await contract.revokeCertificate.estimateGas(id);

        const tx = await contract.revokeCertificate(

            id,

            {

                gasLimit: calculateGasLimit(estimate)

            }

        );

        showToast(
            "Waiting for confirmation..."
        );

        const receipt = await tx.wait();

        if (!receipt || receipt.status !== 1) {

            throw new Error(
                "Transaction failed."
            );

        }

        showToast(
            "Certificate revoked successfully!"
        );

        await refreshAll();

    } catch (error) {

        handleError(error);

    } finally {

        if (button) button.disabled = false;

    }

}

// =====================================
// TRANSACTION HISTORY
// =====================================

async function loadTransactions() {

    if (!contract) return;

    const latestBlock = await provider.getBlockNumber();

    const issuedEvents = [];

    const revokedEvents = [];

    const start = CONFIG.DEPLOYMENT_BLOCK;

    if (!Number.isSafeInteger(start) || start < 0) {

        throw new Error(
            "Invalid deployment block."
        );

    }

    for (

        let from = start;

        from <= latestBlock;

        from += 1000

    ) {

        const to = Math.min(

            from + 999,

            latestBlock

        );

        const issued = await contract.queryFilter(

            contract.filters.CertificateIssued(),

            from,

            to

        );

        const revoked = await contract.queryFilter(

            contract.filters.CertificateRevoked(),

            from,

            to

        );

        issuedEvents.push(...issued);

        revokedEvents.push(...revoked);

    }

    const transactions = [

        ...issuedEvents.map(event => ({

            id: event.args.certificateId,

            activity: "Certificate Issued",

            hash: event.transactionHash,

            block: event.blockNumber,

            index: event.index

        })),

        ...revokedEvents.map(event => ({

            id: event.args.certificateId,

            activity: "Certificate Revoked",

            hash: event.transactionHash,

            block: event.blockNumber,

            index: event.index

        }))

    ];

    transactions.sort((a, b) =>

        b.block - a.block ||

        b.index - a.index

    );

    renderTransactions(

        $("transactionList"),

        transactions,

        true

    );

    renderTransactions(

        $("recentTransactions"),

        transactions.slice(0, 5),

        false

    );

}

// =====================================
// RENDER TRANSACTION TABLE
// =====================================

function renderTransactions(

    tbody,

    transactions,

    includeBlock

) {

    if (!tbody) return;

    tbody.replaceChildren();

    if (transactions.length === 0) {

        showEmptyTable(

            tbody,

            includeBlock ? 5 : 4,

            "No transactions yet."

        );

        return;

    }

    for (const tx of transactions) {

        const row = document.createElement("tr");

        row.appendChild(

            createCell(tx.id)

        );

        row.appendChild(

            createCell(tx.activity)

        );

        const hashCell = document.createElement("td");

        const hashLink = document.createElement("a");

        hashLink.className = "secondary-btn";

        hashLink.textContent = shortenHash(tx.hash);

        hashLink.title =
            "View transaction on Sepolia Etherscan";

        hashLink.href =

            CONFIG.EXPLORER_URL +

            "/tx/" +

            tx.hash;

        hashLink.target = "_blank";

        hashLink.rel = "noopener noreferrer";

        hashCell.appendChild(hashLink);

        row.appendChild(hashCell);

        if (includeBlock) {

            row.appendChild(

                createCell(tx.block)

            );

        }

        const statusCell = document.createElement("td");

        statusCell.appendChild(

            createBadge(

                "Confirmed",

                "success"

            )

        );

        row.appendChild(statusCell);

        tbody.appendChild(row);

    }

}

// =====================================
// REFRESH ALL DATA
// =====================================

async function refreshAll() {

    const results = await Promise.allSettled([

        loadDashboard(),

        loadCertificates(),

        loadTransactions()

    ]);

    for (const result of results) {

        if (result.status === "rejected") {

            console.error(result.reason);

            showToast(

                "Transaction confirmed, but refresh failed.",

                "error"

            );

        }

    }

}

// =====================================
// INITIALIZATION
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    document.querySelectorAll(".nav-link").forEach(link => {

        link.addEventListener("click", () => {

            showPage(link.dataset.page);

        });

    });

    document.querySelectorAll("[data-target]").forEach(button => {

        button.addEventListener("click", () => {

            showPage(button.dataset.target);

        });

    });

    document.querySelectorAll(

        ".network-info strong, .network-text"

    ).forEach(element => {

        element.textContent =
            CONFIG.NETWORK_NAME;

    });

    $("connectWallet").textContent =
        "Connect MetaMask";

    $("connectWallet").addEventListener(

        "click",

        connectBlockchain

    );

    $("issueForm").addEventListener(

        "submit",

        issueCertificate

    );

    $("verifyForm").addEventListener(

        "submit",

        verifyCertificate

    );

    $("refreshCertificates").addEventListener(

        "click",

        () => {

            loadCertificates().catch(handleError);

        }

    );

    showEmptyTable(

        $("certificateList"),

        5,

        "Connect blockchain first."

    );

    showEmptyTable(

        $("transactionList"),

        5,

        "No transactions yet."

    );

    showEmptyTable(

        $("recentTransactions"),

        4,

        "No transactions yet."

    );

    console.log("====================================");
    console.log("CERTITRUST BLOCKCHAIN SYSTEM");
    console.log("Application initialized.");
    console.log("Network:", CONFIG.NETWORK_NAME);
    console.log("Contract:", CONFIG.CONTRACT_ADDRESS);
    console.log("====================================");

});

// =====================================
// METAMASK EVENT LISTENERS
// =====================================

if (window.ethereum?.on) {

    window.ethereum.on("accountsChanged", () => {

        if (account) {

            window.location.reload();

        }

    });

    window.ethereum.on("chainChanged", () => {

        if (account) {

            window.location.reload();

        }

    });

}