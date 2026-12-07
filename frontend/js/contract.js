// Interaction avec le Smart Contract SecurePortfolio

const ContractUtils = {
    // ⚠️ REMPLACE PAR L'ADRESSE DE TON CONTRAT DÉPLOYÉ
    CONTRACT_ADDRESS: '0x45F9eaEB101CaCB1a7cBB9d62a47A45FF8F38AD1',
    
    // ⚠️ REMPLACE PAR L'ABI DE TON CONTRAT (copiée depuis Remix)
    CONTRACT_ABI: [
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_recruiter",
        "type": "address"
      }
    ],
    "name": "authorizeRecruiter",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_ipfsCID",
        "type": "string"
      },
      {
        "internalType": "bytes32",
        "name": "_portfolioHash",
        "type": "bytes32"
      }
    ],
    "name": "createPortfolio",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "candidate",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "ipfsCID",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "hash",
        "type": "bytes32"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      }
    ],
    "name": "PortfolioCreated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "candidate",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "recruiter",
        "type": "address"
      }
    ],
    "name": "RecruiterAuthorized",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "candidate",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "recruiter",
        "type": "address"
      }
    ],
    "name": "RecruiterRevoked",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_recruiter",
        "type": "address"
      }
    ],
    "name": "revokeRecruiter",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "authorizedRecruiters",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_candidate",
        "type": "address"
      }
    ],
    "name": "getPortfolio",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      },
      {
        "internalType": "bytes32",
        "name": "",
        "type": "bytes32"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      },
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
        "internalType": "address",
        "name": "_candidate",
        "type": "address"
      },
      {
        "internalType": "bytes32",
        "name": "_hash",
        "type": "bytes32"
      }
    ],
    "name": "isPortfolioHashValid",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "_candidate",
        "type": "address"
      },
      {
        "internalType": "address",
        "name": "_recruiter",
        "type": "address"
      }
    ],
    "name": "isRecruiterAuthorized",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "portfolios",
    "outputs": [
      {
        "internalType": "string",
        "name": "ipfsCID",
        "type": "string"
      },
      {
        "internalType": "bytes32",
        "name": "portfolioHash",
        "type": "bytes32"
      },
      {
        "internalType": "uint256",
        "name": "version",
        "type": "uint256"
      },
      {
        "internalType": "uint256",
        "name": "createdAt",
        "type": "uint256"
      },
      {
        "internalType": "bool",
        "name": "exists",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
    ],

    // Config réseau zkSync Sepolia
    NETWORK_CONFIG: {
        chainId: '0x12c', // 300 en hex
        chainName: 'zkSync Sepolia Testnet',
        rpcUrl: 'https://sepolia.era.zksync.dev',
        blockExplorer: 'https://sepolia.explorer.zksync.io',
        nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 }
    },

    provider: null,
    signer: null,
    contract: null,

    // Connecter MetaMask
    connectWallet: async () => {
        if (typeof window.ethereum === 'undefined') {
            throw new Error('MetaMask n\'est pas installé !');
        }

        // Demander connexion
        const accounts = await window.ethereum.request({ 
            method: 'eth_requestAccounts' 
        });

        // Vérifier le réseau
        const chainId = await window.ethereum.request({ 
            method: 'eth_chainId' 
        });

        if (chainId !== ContractUtils.NETWORK_CONFIG.chainId) {
            // Essayer de switcher vers zkSync Sepolia
            try {
                await window.ethereum.request({
                    method: 'wallet_switchEthereumChain',
                    params: [{ chainId: ContractUtils.NETWORK_CONFIG.chainId }]
                });
            } catch (switchError) {
                // Si le réseau n'existe pas, l'ajouter
                if (switchError.code === 4902) {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [ContractUtils.NETWORK_CONFIG]
                    });
                } else {
                    throw new Error('Veuillez switcher manuellement vers zkSync Sepolia (Chain ID 300)');
                }
            }
        }

        // Créer provider et signer
        ContractUtils.provider = new ethers.BrowserProvider(window.ethereum);
        ContractUtils.signer = await ContractUtils.provider.getSigner();
        ContractUtils.contract = new ethers.Contract(
            ContractUtils.CONTRACT_ADDRESS,
            ContractUtils.CONTRACT_ABI,
            ContractUtils.signer
        );

        return accounts[0];
    },

    // Créer un portfolio
    createPortfolio: async (ipfsCID, portfolioHash) => {
        const tx = await ContractUtils.contract.createPortfolio(ipfsCID, portfolioHash);
        await tx.wait();
        return tx.hash;
    },

    // Autoriser un recruteur
    authorizeRecruiter: async (recruiterAddress) => {
        const tx = await ContractUtils.contract.authorizeRecruiter(recruiterAddress);
        await tx.wait();
        return tx.hash;
    },

    // Révoquer un recruteur
    revokeRecruiter: async (recruiterAddress) => {
        const tx = await ContractUtils.contract.revokeRecruiter(recruiterAddress);
        await tx.wait();
        return tx.hash;
    },

    // Vérifier si un recruteur est autorisé
    isRecruiterAuthorized: async (candidateAddress, recruiterAddress) => {
        return await ContractUtils.contract.isRecruiterAuthorized(
            candidateAddress, 
            recruiterAddress
        );
    },

    // Obtenir un portfolio
    getPortfolio: async (candidateAddress) => {
        const result = await ContractUtils.contract.getPortfolio(candidateAddress);
        return {
            ipfsCID: result[0],
            portfolioHash: result[1],
            version: result[2].toString(),
            createdAt: new Date(Number(result[3]) * 1000).toLocaleString('fr-FR')
        };
    },

    // Vérifier l'intégrité d'un hash
    isPortfolioHashValid: async (candidateAddress, hash) => {
        return await ContractUtils.contract.isPortfolioHashValid(
            candidateAddress, 
            hash
        );
    }
};