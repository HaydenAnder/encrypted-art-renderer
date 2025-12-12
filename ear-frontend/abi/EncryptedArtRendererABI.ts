/*
  This file is auto-generated.
  Command: 'npm run genabi'
*/
export const EncryptedArtRendererABI = {
  "abi": [
    {
      "inputs": [],
      "name": "ZamaProtocolUnsupported",
      "type": "error"
    },
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": true,
          "internalType": "uint256",
          "name": "tokenId",
          "type": "uint256"
        },
        {
          "indexed": true,
          "internalType": "address",
          "name": "minter",
          "type": "address"
        }
      ],
      "name": "ArtMinted",
      "type": "event"
    },
    {
      "inputs": [],
      "name": "confidentialProtocolId",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "tokenId",
          "type": "uint256"
        }
      ],
      "name": "getEncryptedFeatures",
      "outputs": [
        {
          "internalType": "euint32[2]",
          "name": "features32",
          "type": "bytes32[2]"
        },
        {
          "internalType": "euint8[2]",
          "name": "features8",
          "type": "bytes32[2]"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "tokenId",
          "type": "uint256"
        }
      ],
      "name": "getMintTimestamp",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "uint256",
          "name": "tokenId",
          "type": "uint256"
        }
      ],
      "name": "getMinter",
      "outputs": [
        {
          "internalType": "address",
          "name": "",
          "type": "address"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    },
    {
      "inputs": [
        {
          "internalType": "externalEuint32",
          "name": "redWeight",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint32",
          "name": "greenWeight",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint32",
          "name": "blueWeight",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint8",
          "name": "shapeComplexity",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint32",
          "name": "symmetryPreference",
          "type": "bytes32"
        },
        {
          "internalType": "externalEuint8",
          "name": "textureDensity",
          "type": "bytes32"
        },
        {
          "internalType": "bytes[]",
          "name": "inputProofs",
          "type": "bytes[]"
        }
      ],
      "name": "mintArt",
      "outputs": [],
      "stateMutability": "nonpayable",
      "type": "function"
    },
    {
      "inputs": [],
      "name": "totalSupply",
      "outputs": [
        {
          "internalType": "uint256",
          "name": "",
          "type": "uint256"
        }
      ],
      "stateMutability": "view",
      "type": "function"
    }
  ]
} as const;

