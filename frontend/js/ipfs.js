// Intégration IPFS via Pinata API

const IPFSUtils = {
    // ⚠️ Remplace par TES clés Pinata (à créer sur pinata.cloud)
    PINATA_API_KEY: 'c91032751d4c5f5bf435',
    PINATA_SECRET_KEY: 'a3af7e6593fe231cbd4bb6091201943dede6c2e12e835b5da4daa9cdd68300bf',
    PINATA_API_URL: 'https://api.pinata.cloud',

    // Uploader un fichier sur Pinata
    uploadFile: async (file) => {
        const formData = new FormData();
        formData.append('file', file);

        const metadata = JSON.stringify({
            name: file.name,
            keyvalues: {
                project: 'SecurePortfolio'
            }
        });
        formData.append('pinataMetadata', metadata);

        const options = JSON.stringify({
            cidVersion: 1
        });
        formData.append('pinataOptions', options);

        const response = await fetch(`${IPFSUtils.PINATA_API_URL}/pinning/pinFileToIPFS`, {
            method: 'POST',
            headers: {
                'pinata_api_key': IPFSUtils.PINATA_API_KEY,
                'pinata_secret_api_key': IPFSUtils.PINATA_SECRET_KEY
            },
            body: formData
        });

        if (!response.ok) {
            throw new Error('Erreur upload Pinata: ' + response.statusText);
        }

        const data = await response.json();
        return data.IpfsHash; // CID
    },

    // Télécharger un fichier depuis IPFS
    downloadFile: async (cid) => {
        const url = `https://gateway.pinata.cloud/ipfs/${cid}`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Erreur téléchargement IPFS');
        }

        return await response.arrayBuffer();
    },

    // Convertir ArrayBuffer en Blob pour téléchargement
    arrayBufferToBlob: (arrayBuffer, mimeType = 'application/zip') => {
        return new Blob([arrayBuffer], { type: mimeType });
    },

    // Télécharger un Blob
    downloadBlob: (blob, filename) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
};