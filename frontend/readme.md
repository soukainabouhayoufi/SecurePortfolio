# SecurePortfolio - DApp Frontend

Plateforme décentralisée de gestion sécurisée des portfolios professionnels pour le recrutement.

## 🚀 Installation

1. Cloner le dépôt
2. Ouvrir `index.html` dans un navigateur moderne
3. Avoir MetaMask installé avec le réseau **zkSync Sepolia** (Chain ID 300)

## ⚙️ Configuration

### 1. Smart Contract
- Déployer `SecurePortfolio.sol` sur zkSync Sepolia via Remix
- Copier l'adresse du contrat dans `js/contract.js` → `CONTRACT_ADDRESS`
- Copier l'ABI depuis Remix dans `js/contract.js` → `CONTRACT_ABI`

### 2. Pinata IPFS
- Créer un compte sur [pinata.cloud](https://www.pinata.cloud/)
- Générer une clé API
- Remplacer `PINATA_API_KEY` et `PINATA_SECRET_KEY` dans `js/ipfs.js`

## 🎯 Fonctionnalités

### Candidate Dashboard
- Chiffrement AES-256-GCM des documents
- Upload sur IPFS via Pinata
- Enregistrement sur blockchain (zkSync Sepolia)
- Autorisation/révocation des recruteurs

### Recruiter Dashboard
- Consultation des portfolios autorisés
- Téléchargement depuis IPFS
- Déchiffrement avec la clé AES

### Verification Dashboard
- Vérification de l'intégrité via Keccak-256
- Consultation des métadonnées

## 🛠️ Technologies

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Blockchain**: Ethereum (zkSync Era Sepolia - Chain ID 300)
- **Smart Contract**: Solidity ^0.8.20
- **Stockage**: IPFS (Pinata)
- **Chiffrement**: AES-256-GCM (Web Crypto API)
- **Hash**: Keccak-256 (Ethers.js)
- **Wallet**: MetaMask

## 📁 Structure
