
 // SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract CertiTrust {

    address public owner;

    struct Certificate {
        string certificateId;
        string recipientName;
        string certificateTitle;
        string ipfsCID;
        address issuer;
        uint256 issuedAt;
        bool isValid;
        bool exists;
    }

    mapping(string => Certificate) private certificates;

    string[] private certificateIds;

    event CertificateIssued(
        string certificateId,
        address indexed issuer,
        string ipfsCID,
        uint256 issuedAt
    );

    event CertificateRevoked(
        string certificateId,
        address indexed revokedBy
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Access denied");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function issueCertificate(
        string memory _certificateId,
        string memory _recipientName,
        string memory _certificateTitle,
        string memory _ipfsCID
    ) public onlyOwner {

        require(
            bytes(_certificateId).length > 0,
            "Certificate ID is required"
        );

        require(
            !certificates[_certificateId].exists,
            "Certificate already exists"
        );

        require(
            bytes(_recipientName).length > 0,
            "Recipient name is required"
        );

        require(
            bytes(_certificateTitle).length > 0,
            "Certificate title is required"
        );

        require(
            bytes(_ipfsCID).length > 0,
            "IPFS CID is required"
        );

        certificates[_certificateId] = Certificate({
            certificateId: _certificateId,
            recipientName: _recipientName,
            certificateTitle: _certificateTitle,
            ipfsCID: _ipfsCID,
            issuer: msg.sender,
            issuedAt: block.timestamp,
            isValid: true,
            exists: true
        });

        certificateIds.push(_certificateId);

        emit CertificateIssued(
            _certificateId,
            msg.sender,
            _ipfsCID,
            block.timestamp
        );
    }

    function verifyCertificate(
        string memory _certificateId
    ) public view returns (Certificate memory) {

        require(
            certificates[_certificateId].exists,
            "Certificate not found"
        );

        return certificates[_certificateId];
    }

    function revokeCertificate(
        string memory _certificateId
    ) public onlyOwner {

        require(
            certificates[_certificateId].exists,
            "Certificate not found"
        );

        require(
            certificates[_certificateId].isValid,
            "Certificate already revoked"
        );

        certificates[_certificateId].isValid = false;

        emit CertificateRevoked(
            _certificateId,
            msg.sender
        );
    }

    function getTotalCertificates()
        public view returns (uint256) {

        return certificateIds.length;
    }

    function getCertificateIds()
        public view returns (string[] memory) {

        return certificateIds;
    }
}
