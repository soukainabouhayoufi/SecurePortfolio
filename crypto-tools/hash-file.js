const fs = require('fs');
const { keccak256 } = require('ethers');

// Chemin vers le fichier chiffré
const encPath = 'C:/Users/hp/Documents/blockchain_TP3/candidate-dossier.enc';

// Lire le fichier
const encryptedFile = fs.readFileSync(encPath);

// Calculer le hash Keccak-256
const portfolioHash = keccak256(encryptedFile);

console.log("Hash Keccak-256 calculé :");
console.log(portfolioHash);