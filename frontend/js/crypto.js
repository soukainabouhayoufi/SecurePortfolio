// Chiffrement AES-256-GCM côté navigateur (Web Crypto API)

const CryptoUtils = {
    // Générer une clé AES-256 aléatoire
    generateKey: () => {
        return window.crypto.getRandomValues(new Uint8Array(32));
    },

    // Générer un IV (16 octets)
    generateIV: () => {
        return window.crypto.getRandomValues(new Uint8Array(16));
    },

    // Convertir ArrayBuffer en hex string
    bufferToHex: (buffer) => {
        return Array.from(new Uint8Array(buffer))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    },

    // Convertir hex string en Uint8Array
    hexToBuffer: (hex) => {
        const bytes = new Uint8Array(hex.length / 2);
        for (let i = 0; i < hex.length; i += 2) {
            bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
        }
        return bytes;
    },

    // Chiffrer un fichier avec AES-256-GCM
    encryptFile: async (file) => {
        const arrayBuffer = await file.arrayBuffer();
        const key = CryptoUtils.generateKey();
        const iv = CryptoUtils.generateIV();

        const cryptoKey = await window.crypto.subtle.importKey(
            'raw',
            key,
            { name: 'AES-GCM' },
            false,
            ['encrypt']
        );

        const encrypted = await window.crypto.subtle.encrypt(
            { name: 'AES-GCM', iv: iv },
            cryptoKey,
            arrayBuffer
        );

        // Format : IV (16) + AuthTag (16) + Ciphertext
        const encryptedArray = new Uint8Array(encrypted);
        const result = new Uint8Array(16 + 16 + encryptedArray.length);
        result.set(iv, 0);
        result.set(encryptedArray.slice(encryptedArray.length - 16), 16); // AuthTag
        result.set(encryptedArray.slice(0, encryptedArray.length - 16), 32); // Ciphertext

        return {
            encrypted: result,
            keyHex: CryptoUtils.bufferToHex(key),
            ivHex: CryptoUtils.bufferToHex(iv)
        };
    },

    // Déchiffrer un fichier avec AES-256-GCM
    decryptFile: async (encryptedArrayBuffer, keyHex) => {
        const data = new Uint8Array(encryptedArrayBuffer);
        const iv = data.slice(0, 16);
        const authTag = data.slice(16, 32);
        const ciphertext = data.slice(32);

        // Reconstruire le format attendu par Web Crypto (ciphertext + authTag)
        const fullCiphertext = new Uint8Array(ciphertext.length + 16);
        fullCiphertext.set(ciphertext, 0);
        fullCiphertext.set(authTag, ciphertext.length);

        const key = CryptoUtils.hexToBuffer(keyHex);
        const cryptoKey = await window.crypto.subtle.importKey(
            'raw',
            key,
            { name: 'AES-GCM' },
            false,
            ['decrypt']
        );

        const decrypted = await window.crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: iv },
            cryptoKey,
            fullCiphertext
        );

        return decrypted;
    },

    // Calculer Keccak-256 (via ethers.js)
    calculateHash: (arrayBuffer) => {
        const bytes = new Uint8Array(arrayBuffer);
        return ethers.keccak256(bytes);
    }
};