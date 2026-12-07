// Application principale SecurePortfolio

document.addEventListener('DOMContentLoaded', () => {
    // Gestion des onglets
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.dataset.tab).classList.add('active');
        });
    });

    // Connexion MetaMask au chargement
    initWallet();

    // === CANDIDATE DASHBOARD ===
    
    // Chiffrer & Uploader
    document.getElementById('btn-encrypt-upload').addEventListener('click', async () => {
        const fileInput = document.getElementById('zip-file');
        const statusDiv = document.getElementById('upload-status');
        
        if (!fileInput.files.length) {
            showStatus(statusDiv, 'Veuillez sélectionner un fichier ZIP', 'error');
            return;
        }

        const file = fileInput.files[0];
        showStatus(statusDiv, '🔒 Chiffrement en cours...', 'info');

        try {
            // 1. Chiffrer
            const { encrypted, keyHex } = await CryptoUtils.encryptFile(file);
            
            // Sauvegarder la clé (à transmettre au recruteur)
            localStorage.setItem('aesKey', keyHex);
            
            showStatus(statusDiv, '📤 Upload sur IPFS en cours...', 'info');

            // 2. Uploader sur IPFS
            const encryptedBlob = new Blob([encrypted], { type: 'application/octet-stream' });
            const encryptedFile = new File([encryptedBlob], 'candidate-dossier.enc', { 
                type: 'application/octet-stream' 
            });
            
            const cid = await IPFSUtils.uploadFile(encryptedFile);
            
            // 3. Calculer le hash
            const hash = CryptoUtils.calculateHash(encrypted);

            // 4. Remplir les champs
            document.getElementById('ipfs-cid').value = cid;
            document.getElementById('portfolio-hash').value = hash;

            showStatus(statusDiv, `✅ Upload réussi ! CID: ${cid}<br>🔑 Clé AES: ${keyHex}`, 'success');
        } catch (error) {
            showStatus(statusDiv, `❌ Erreur: ${error.message}`, 'error');
        }
    });

    // Créer le portfolio
    document.getElementById('btn-create-portfolio').addEventListener('click', async () => {
        const cid = document.getElementById('ipfs-cid').value.trim();
        const hash = document.getElementById('portfolio-hash').value.trim();
        const statusDiv = document.getElementById('portfolio-status');

        if (!cid || !hash) {
            showStatus(statusDiv, 'Veuillez remplir le CID et le hash', 'error');
            return;
        }

        showStatus(statusDiv, '⛓️ Transaction en cours...', 'info');

        try {
            const txHash = await ContractUtils.createPortfolio(cid, hash);
            showStatus(statusDiv, `✅ Portfolio créé ! TX: ${txHash}`, 'success');
        } catch (error) {
            showStatus(statusDiv, `❌ Erreur: ${error.message}`, 'error');
        }
    });

    // Autoriser un recruteur
    document.getElementById('btn-authorize').addEventListener('click', async () => {
        const recruiterAddress = document.getElementById('recruiter-address').value.trim();
        const statusDiv = document.getElementById('access-status');

        if (!recruiterAddress) {
            showStatus(statusDiv, 'Veuillez saisir l\'adresse du recruteur', 'error');
            return;
        }

        showStatus(statusDiv, '✅ Autorisation en cours...', 'info');

        try {
            const txHash = await ContractUtils.authorizeRecruiter(recruiterAddress);
            showStatus(statusDiv, `✅ Recruteur autorisé ! TX: ${txHash}`, 'success');
        } catch (error) {
            showStatus(statusDiv, `❌ Erreur: ${error.message}`, 'error');
        }
    });

    // Révoquer un recruteur
    document.getElementById('btn-revoke').addEventListener('click', async () => {
        const recruiterAddress = document.getElementById('recruiter-address').value.trim();
        const statusDiv = document.getElementById('access-status');

        if (!recruiterAddress) {
            showStatus(statusDiv, 'Veuillez saisir l\'adresse du recruteur', 'error');
            return;
        }

        showStatus(statusDiv, '❌ Révocation en cours...', 'info');

        try {
            const txHash = await ContractUtils.revokeRecruiter(recruiterAddress);
            showStatus(statusDiv, `❌ Accès révoqué ! TX: ${txHash}`, 'success');
        } catch (error) {
            showStatus(statusDiv, `❌ Erreur: ${error.message}`, 'error');
        }
    });

    // === RECRUITER DASHBOARD ===

    // Consulter un portfolio
    document.getElementById('btn-get-portfolio').addEventListener('click', async () => {
        const candidateAddress = document.getElementById('candidate-address-recruiter').value.trim();
        const dataDiv = document.getElementById('portfolio-data');

        if (!candidateAddress) {
            showStatus(dataDiv, 'Veuillez saisir l\'adresse du candidat', 'error');
            return;
        }

        showStatus(dataDiv, '📂 Chargement...', 'info');

        try {
            const portfolio = await ContractUtils.getPortfolio(candidateAddress);
            dataDiv.innerHTML = `
                <div class="info">
                    <strong>CID IPFS:</strong> ${portfolio.ipfsCID}<br>
                    <strong>Hash:</strong> ${portfolio.portfolioHash}<br>
                    <strong>Version:</strong> ${portfolio.version}<br>
                    <strong>Créé le:</strong> ${portfolio.createdAt}
                </div>
            `;
        } catch (error) {
            showStatus(dataDiv, `❌ Erreur: ${error.message}`, 'error');
        }
    });

    // Télécharger depuis IPFS
    document.getElementById('btn-download').addEventListener('click', async () => {
        const cid = document.getElementById('portfolio-data').querySelector('strong')?.textContent;
        const statusDiv = document.getElementById('download-status');

        // Récupérer le CID depuis les données affichées
        const portfolioData = document.getElementById('portfolio-data');
        const cidText = portfolioData.textContent.match(/bafybei[a-z2-7]{50,}/i);
        
        if (!cidText) {
            showStatus(statusDiv, 'Veuillez d\'abord consulter un portfolio', 'error');
            return;
        }

        showStatus(statusDiv, '⬇️ Téléchargement...', 'info');

        try {
            const arrayBuffer = await IPFSUtils.downloadFile(cidText[0]);
            const blob = IPFSUtils.arrayBufferToBlob(arrayBuffer);
            IPFSUtils.downloadBlob(blob, 'candidate-dossier.enc');
            showStatus(statusDiv, '✅ Fichier téléchargé !', 'success');
        } catch (error) {
            showStatus(statusDiv, `❌ Erreur: ${error.message}`, 'error');
        }
    });

    // Déchiffrer
    document.getElementById('btn-decrypt').addEventListener('click', async () => {
        const keyHex = document.getElementById('aes-key').value.trim();
        const statusDiv = document.getElementById('decrypt-status');

        if (!keyHex) {
            showStatus(statusDiv, 'Veuillez saisir la clé AES', 'error');
            return;
        }

        // Récupérer le fichier téléchargé (via input file caché ou localStorage)
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.enc';
        fileInput.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            showStatus(statusDiv, '🔓 Déchiffrement...', 'info');

            try {
                const arrayBuffer = await file.arrayBuffer();
                const decrypted = await CryptoUtils.decryptFile(arrayBuffer, keyHex);
                const blob = new Blob([decrypted], { type: 'application/zip' });
                IPFSUtils.downloadBlob(blob, 'dossier-dechiffre.zip');
                showStatus(statusDiv, '✅ Déchiffrement réussi !', 'success');
            } catch (error) {
                showStatus(statusDiv, `❌ Erreur (clé incorrecte ?): ${error.message}`, 'error');
            }
        };
        fileInput.click();
    });

    // === VERIFICATION DASHBOARD ===

    // Vérifier l'intégrité
    document.getElementById('btn-verify').addEventListener('click', async () => {
        const candidateAddress = document.getElementById('candidate-address-verify').value.trim();
        const hash = document.getElementById('hash-to-verify').value.trim();
        const resultDiv = document.getElementById('verification-result');

        if (!candidateAddress || !hash) {
            showStatus(resultDiv, 'Veuillez remplir tous les champs', 'error');
            return;
        }

        showStatus(resultDiv, '🔍 Vérification...', 'info');

        try {
            const isValid = await ContractUtils.isPortfolioHashValid(candidateAddress, hash);
            if (isValid) {
                showStatus(resultDiv, '✅ Hash valide ! Le fichier est authentique.', 'success');
            } else {
                showStatus(resultDiv, '❌ Hash invalide ! Le fichier a été modifié.', 'error');
            }
        } catch (error) {
            showStatus(resultDiv, `❌ Erreur: ${error.message}`, 'error');
        }
    });

    // Obtenir les infos
    document.getElementById('btn-get-info').addEventListener('click', async () => {
        const candidateAddress = document.getElementById('candidate-address-info').value.trim();
        const infoDiv = document.getElementById('portfolio-info');

        if (!candidateAddress) {
            showStatus(infoDiv, 'Veuillez saisir l\'adresse du candidat', 'error');
            return;
        }

        showStatus(infoDiv, '📋 Chargement...', 'info');

        try {
            const portfolio = await ContractUtils.getPortfolio(candidateAddress);
            infoDiv.innerHTML = `
                <div class="info">
                    <strong>CID:</strong> ${portfolio.ipfsCID}<br>
                    <strong>Hash:</strong> ${portfolio.portfolioHash}<br>
                    <strong>Version:</strong> ${portfolio.version}<br>
                    <strong>Date:</strong> ${portfolio.createdAt}
                </div>
            `;
        } catch (error) {
            showStatus(infoDiv, `❌ Erreur: ${error.message}`, 'error');
        }
    });
});

// Initialiser le wallet
async function initWallet() {
    try {
        const address = await ContractUtils.connectWallet();
        document.getElementById('address-display').textContent = 
            address.substring(0, 6) + '...' + address.substring(38);
        document.getElementById('network-badge').textContent = 'zkSync Sepolia';
        document.getElementById('network-badge').classList.add('connected');
    } catch (error) {
        console.error('Erreur connexion wallet:', error);
    }
}

// Afficher un statut
function showStatus(element, message, type) {
    element.className = type;
    element.innerHTML = message;
}

// Écouter les changements de compte/réseau MetaMask
if (window.ethereum) {
    window.ethereum.on('accountsChanged', () => {
        window.location.reload();
    });
    window.ethereum.on('chainChanged', () => {
        window.location.reload();
    });
}