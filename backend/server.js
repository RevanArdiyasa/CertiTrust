require("dotenv").config({
    path: require("path").join(__dirname, ".env")
});

const express = require("express");
const multer = require("multer");
const path = require("path");

const app = express();

const HOST = "127.0.0.1";
const PORT = 8001;
const ORIGIN = `http://${HOST}:${PORT}`;

const STORAGE = process.env.STORAGE_PROVIDER || "local";

const PINATA_JWT = process.env.PINATA_JWT || "";

const LOCAL_IPFS_API =
    "http://127.0.0.1:5001/api/v0/add?pin=true&cid-version=1";

const PINATA_API =
    "https://uploads.pinata.cloud/v3/files";

app.disable("x-powered-by");

app.use(express.json({ limit: "100kb" }));

// ==========================================
// VALIDATE CONFIGURATION
// ==========================================

if (!["local", "pinata"].includes(STORAGE)) {
    throw new Error("Invalid storage provider.");
}

if (STORAGE === "pinata" && !PINATA_JWT) {
    throw new Error("Pinata configuration is missing.");
}

// ==========================================
// PDF UPLOAD
// ==========================================

const upload = multer({

    storage: multer.memoryStorage(),

    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 1
    },

    fileFilter: (req, file, callback) => {

        const extension = path.extname(
            file.originalname
        ).toLowerCase();

        if (
            file.mimetype === "application/pdf" &&
            extension === ".pdf"
        ) {
            return callback(null, true);
        }

        callback(new Error("Only PDF files are allowed."));

    }

});

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {

    res.json({
        success: true,
        application: "CertiTrust",
        backend: "Running",
        network: "Sepolia Testnet",
        storage: STORAGE,
        port: PORT
    });

});

// ==========================================
// LOCAL IPFS STORAGE
// ==========================================

async function uploadLocal(buffer) {

    const formData = new FormData();

    formData.append(
        "file",
        new Blob([buffer], {
            type: "application/pdf"
        }),
        "certificate.pdf"
    );

    const response = await fetch(LOCAL_IPFS_API, {

        method: "POST",
        body: formData,
        signal: AbortSignal.timeout(60000)

    });

    if (!response.ok) {
        throw new Error("Local IPFS upload failed.");
    }

    const result = await response.json();

    if (!result.Hash) {
        throw new Error("IPFS CID not returned.");
    }

    return {
        cid: result.Hash,
        provider: "local",
        url: `http://127.0.0.1:8080/ipfs/${result.Hash}`
    };

}

// ==========================================
// PINATA STORAGE
// ==========================================

async function uploadPinata(buffer) {

    const formData = new FormData();

    formData.append("network", "public");

    formData.append(
        "file",
        new Blob([buffer], {
            type: "application/pdf"
        }),
        "certificate.pdf"
    );

    const response = await fetch(PINATA_API, {

        method: "POST",

        headers: {
            Authorization: `Bearer ${PINATA_JWT}`
        },

        body: formData,

        signal: AbortSignal.timeout(60000)

    });

    if (!response.ok) {
        throw new Error(
            `Pinata upload failed: ${response.status}`
        );
    }

    const result = await response.json();

    const cid = result.data?.cid;

    if (!cid) {
        throw new Error("Pinata CID not returned.");
    }

    return {
        cid: cid,
        provider: "pinata",
        url: `https://ipfs.io/ipfs/${cid}`
    };

}

// ==========================================
// UPLOAD ENDPOINT
// ==========================================

app.post(

    "/api/upload",

    (req, res, next) => {

        if (req.get("origin") !== ORIGIN) {

            return res.status(403).json({
                success: false,
                message: "Invalid request origin."
            });

        }

        next();

    },

    upload.single("file"),

    async (req, res) => {

        try {

            if (!req.file) {

                return res.status(400).json({
                    success: false,
                    message: "Please select a PDF file."
                });

            }

            const signature = req.file.buffer
                .subarray(0, 5)
                .toString();

            if (signature !== "%PDF-") {

                return res.status(400).json({
                    success: false,
                    message: "Invalid PDF file."
                });

            }

            const result = STORAGE === "pinata"

                ? await uploadPinata(req.file.buffer)

                : await uploadLocal(req.file.buffer);

            console.log("Upload successful");
            console.log("Provider:", result.provider);
            console.log("CID:", result.cid);

            res.json({
                success: true,
                message: "Certificate uploaded successfully.",
                ...result
            });

        } catch (error) {

            console.error("Upload error:", error.message);

            res.status(502).json({
                success: false,
                message: "Storage upload failed."
            });

        }

    }

);

// ==========================================
// FRONTEND
// ==========================================

app.use(
    express.static(
        path.join(__dirname, "../frontend")
    )
);

// ==========================================
// ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {

    console.error(error.message);

    res.status(400).json({

        success: false,

        message: error.code === "LIMIT_FILE_SIZE"
            ? "Maximum PDF size is 10 MB."
            : "Invalid file or upload request."

    });

});

// ==========================================
// START SERVER
// ==========================================

const server = app.listen(PORT, HOST, () => {

    console.log("====================================");
    console.log("       CERTITRUST FULL STACK");
    console.log("====================================");
    console.log("Backend : Running");
    console.log("Network : Sepolia Testnet");
    console.log("Storage :", STORAGE);
    console.log(`Website : http://${HOST}:${PORT}`);
    console.log(`API     : http://${HOST}:${PORT}/api/health`);
    console.log("====================================");

});

server.on("error", error => {

    console.error("Server failed:", error.message);

    process.exitCode = 1;

});