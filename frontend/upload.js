document.addEventListener("DOMContentLoaded", () => {

    const fileInput = document.getElementById("certificatePDF");
    const uploadButton = document.getElementById("uploadPDF");
    const uploadStatus = document.getElementById("uploadStatus");
    const cidInput = document.getElementById("ipfsCID");

    if (!fileInput || !uploadButton || !uploadStatus || !cidInput) {
        console.error("Upload elements not found.");
        return;
    }

    fileInput.addEventListener("change", () => {

        cidInput.value = "";
        uploadStatus.textContent = "";
        uploadStatus.replaceChildren();

    });

    uploadButton.addEventListener("click", async () => {

        const file = fileInput.files[0];

        if (!file) {
            uploadStatus.textContent = "Please select a PDF file.";
            uploadStatus.style.color = "#ef4444";
            return;
        }

        if (file.type !== "application/pdf") {
            uploadStatus.textContent = "Only PDF files are allowed.";
            uploadStatus.style.color = "#ef4444";
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            uploadStatus.textContent = "Maximum file size is 10 MB.";
            uploadStatus.style.color = "#ef4444";
            return;
        }

        const formData = new FormData();

        formData.append("file", file);

        uploadButton.disabled = true;
        fileInput.disabled = true;
        cidInput.value = "";

        uploadStatus.textContent = "Uploading PDF to IPFS...";
        uploadStatus.style.color = "#38bdf8";

        try {

            const response = await fetch("/api/upload", {

                method: "POST",
                body: formData

            });

            const data = await response.json();

            if (!response.ok || !data.success || !data.cid) {

                throw new Error(
                    data.message || "Upload failed."
                );

            }

            cidInput.value = data.cid;

            uploadStatus.style.color = "#22c55e";

            uploadStatus.textContent =
                "PDF uploaded successfully! CID generated.";

            const previewLink = document.createElement("a");

           previewLink.href = data.url;
            previewLink.target = "_blank";
            previewLink.rel = "noopener noreferrer";
            previewLink.textContent = "Preview PDF";

            previewLink.style.display = "block";
            previewLink.style.marginTop = "10px";
            previewLink.style.color = "#38bdf8";

            uploadStatus.appendChild(previewLink);

            console.log("IPFS CID:", data.cid);

        } catch (error) {

            console.error(error);

            uploadStatus.textContent =
                "Upload failed: " + error.message;

            uploadStatus.style.color = "#ef4444";

        } finally {

            uploadButton.disabled = false;
            fileInput.disabled = false;

        }

    });

});