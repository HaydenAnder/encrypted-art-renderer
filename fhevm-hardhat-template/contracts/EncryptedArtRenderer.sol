// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint8, euint32, externalEuint8, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title EncryptedArtRenderer
/// @notice Mint on-chain generative art features while keeping user inputs encrypted.
contract EncryptedArtRenderer is ZamaEthereumConfig {
    uint256 private _tokenIdCounter;

    mapping(uint256 => euint32[2]) private _encryptedFeatures32;
    mapping(uint256 => euint8[2]) private _encryptedFeatures8;

    mapping(uint256 => address) private _minters;

    mapping(uint256 => uint256) private _mintTimestamps;

    /// @notice Fired when a token is minted.
    event ArtMinted(uint256 indexed tokenId, address indexed minter);

    /// @notice Mint a token by submitting encrypted preferences.
    /// @dev `inputProofs` must include one proof per parameter, in the same order.
    function mintArt(
        externalEuint32 redWeight,
        externalEuint32 greenWeight,
        externalEuint32 blueWeight,
        externalEuint8 shapeComplexity,
        externalEuint32 symmetryPreference,
        externalEuint8 textureDensity,
        bytes[] calldata inputProofs
    ) external {
        require(inputProofs.length == 6, "Invalid input proofs length");

        euint32 encryptedRed = FHE.fromExternal(redWeight, inputProofs[0]);
        euint32 encryptedGreen = FHE.fromExternal(greenWeight, inputProofs[1]);
        euint32 encryptedBlue = FHE.fromExternal(blueWeight, inputProofs[2]);
        euint8 encryptedShapeComplexity = FHE.fromExternal(shapeComplexity, inputProofs[3]);
        euint32 encryptedSymmetry = FHE.fromExternal(symmetryPreference, inputProofs[4]);
        euint8 encryptedTextureDensity = FHE.fromExternal(textureDensity, inputProofs[5]);

        FHE.allowThis(encryptedRed);
        FHE.allowThis(encryptedGreen);
        FHE.allowThis(encryptedBlue);
        FHE.allowThis(encryptedShapeComplexity);
        FHE.allowThis(encryptedSymmetry);
        FHE.allowThis(encryptedTextureDensity);

        // Encrypted randomness mixed into the final features.
        euint32 randomSalt1 = FHE.randEuint32();
        euint32 randomSalt2 = FHE.randEuint32();
        euint8 randomSalt3 = FHE.randEuint8();
        euint8 randomSalt4 = FHE.randEuint8();

        FHE.allowThis(randomSalt1);
        FHE.allowThis(randomSalt2);
        FHE.allowThis(randomSalt3);
        FHE.allowThis(randomSalt4);

        euint32 colorComponent1 = FHE.mul(encryptedRed, randomSalt1);
        euint32 colorComponent2 = FHE.mul(encryptedGreen, randomSalt2);
        euint32 colorComponent3 = FHE.mul(encryptedBlue, randomSalt1);
        euint32 colorEncoding = FHE.add(colorComponent1, colorComponent2);
        colorEncoding = FHE.add(colorEncoding, colorComponent3);

        euint8 shapeIndex = FHE.add(encryptedShapeComplexity, randomSalt3);

        euint32 symmetryComponent = FHE.mul(encryptedSymmetry, randomSalt2);
        euint32 finalSymmetry = FHE.add(symmetryComponent, randomSalt1);

        euint8 finalTexture = FHE.add(encryptedTextureDensity, randomSalt4);

        // Let the minter decrypt their own features later.
        FHE.allowThis(colorEncoding);
        FHE.allow(colorEncoding, msg.sender);
        FHE.allowThis(shapeIndex);
        FHE.allow(shapeIndex, msg.sender);
        FHE.allowThis(finalSymmetry);
        FHE.allow(finalSymmetry, msg.sender);
        FHE.allowThis(finalTexture);
        FHE.allow(finalTexture, msg.sender);

        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _encryptedFeatures32[tokenId][0] = colorEncoding;
        _encryptedFeatures32[tokenId][1] = finalSymmetry;
        _encryptedFeatures8[tokenId][0] = shapeIndex;
        _encryptedFeatures8[tokenId][1] = finalTexture;

        _minters[tokenId] = msg.sender;
        _mintTimestamps[tokenId] = block.timestamp;

        emit ArtMinted(tokenId, msg.sender);
    }

    /// @notice Read encrypted features for a token.
    function getEncryptedFeatures(uint256 tokenId)
        external
        view
        returns (euint32[2] memory features32, euint8[2] memory features8)
    {
        require(_minters[tokenId] != address(0), "Token does not exist");
        return (_encryptedFeatures32[tokenId], _encryptedFeatures8[tokenId]);
    }

    /// @notice Read the minter for a token.
    function getMinter(uint256 tokenId) external view returns (address) {
        require(_minters[tokenId] != address(0), "Token does not exist");
        return _minters[tokenId];
    }

    /// @notice Read the mint timestamp for a token.
    function getMintTimestamp(uint256 tokenId) external view returns (uint256) {
        require(_minters[tokenId] != address(0), "Token does not exist");
        return _mintTimestamps[tokenId];
    }

    /// @notice Total minted tokens.
    function totalSupply() external view returns (uint256) {
        return _tokenIdCounter;
    }
}

