const crypto = require('crypto');
const fs = require('fs');

const zipPath = 'C:/Users/hp/Documents/blockchain_TP3/Candidature_dossier.zip';
const encPath = 'C:/Users/hp/Documents/blockchain_TP3/candidate-dossier.enc';
const keyPath = 'C:/Users/hp/Documents/blockchain_TP3/candidate-key.hex';

const fileBuffer = fs.readFileSync(zipPath);
const key = crypto.randomBytes(32);
const iv = crypto.randomBytes(16);

const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
let encrypted = cipher.update(fileBuffer);
encrypted = Buffer.concat([encrypted, cipher.final()]);
const authTag = cipher.getAuthTag();

fs.writeFileSync(encPath, Buffer.concat([iv, authTag, encrypted]));
fs.writeFileSync(keyPath, key.toString('hex'));

console.log("Chiffrement reussi !");
console.log("Fichier : " + encPath);
console.log("Cle : ", key.toString('hex'));