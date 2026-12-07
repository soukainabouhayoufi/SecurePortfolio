// ⚠️ TRÈS IMPORTANT : Remplace cette adresse par celle de ton contrat DÉPLOYÉ SUR SEPOLIA !
const contractAddress = "0xDcd0a83e37ED8D2355dE911Ee88f02D88aD1f06b";

const abi = [
    {
        "inputs": [
            { "internalType": "string", "name": "_name", "type": "string" },
            { "internalType": "string", "name": "_cne", "type": "string" },
            { "internalType": "string", "name": "_filiere", "type": "string" },
            { "internalType": "uint8", "name": "_age", "type": "uint8" }
        ],
        "name": "addStudent",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "string", "name": "_cne", "type": "string" }
        ],
        "name": "getStudent",
        "outputs": [
            { "internalType": "string", "name": "", "type": "string" },
            { "internalType": "string", "name": "", "type": "string" },
            { "internalType": "string", "name": "", "type": "string" },
            { "internalType": "uint8", "name": "", "type": "uint8" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "string", "name": "_cne", "type": "string" }
        ],
        "name": "deleteStudent",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "anonymous": false,
        "inputs": [
            { "indexed": false, "internalType": "string", "name": "cne", "type": "string" },
            { "indexed": false, "internalType": "string", "name": "name", "type": "string" },
            { "indexed": false, "internalType": "string", "name": "filiere", "type": "string" },
            { "indexed": false, "internalType": "uint8", "name": "age", "type": "uint8" }
        ],
        "name": "StudentAdded",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            { "indexed": false, "internalType": "string", "name": "cne", "type": "string" }
        ],
        "name": "StudentDeleted",
        "type": "event"
    }
];

let provider, signer, contract;

// Chain ID de Sepolia en décimal et en hexadécimal (requis par MetaMask)
const SEPOLIA_CHAIN_ID_DEC = 11155111;
const SEPOLIA_CHAIN_ID_HEX = "0xaa36a7"; 

async function init() {
    const statusDiv = document.getElementById("status");
    if (typeof window.ethereum === 'undefined') {
        statusDiv.textContent = "❌ MetaMask non détecté";
        return;
    }
    
    try {
        provider = new ethers.providers.Web3Provider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        signer = provider.getSigner();
        
        const network = await provider.getNetwork();
        
        // 🌟 VÉRIFICATION ET CHANGEMENT AUTOMATIQUE DE RÉSEAU
        if (network.chainId !== SEPOLIA_CHAIN_ID_DEC) {
            statusDiv.textContent = "⚠️ Changement vers le réseau Sepolia en cours...";
            try {
                // Essayer de changer vers Sepolia
                await window.ethereum.request({
                    method: 'wallet_switchEthereumChain',
                    params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
                });
            } catch (switchError) {
                // Si le réseau Sepolia n'est pas encore ajouté dans MetaMask, on l'ajoute
                if (switchError.code === 4902) {
                    await window.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [{
                            chainId: SEPOLIA_CHAIN_ID_HEX,
                            chainName: 'Sepolia Test Network',
                            rpcUrls: ['https://ethereum-sepolia-rpc.publicnode.com'], // Le RPC validé précédemment
                            nativeCurrency: { name: 'Sepolia ETH', symbol: 'ETH', decimals: 18 },
                            blockExplorerUrls: ['https://sepolia.etherscan.io']
                        }]
                    });
                } else {
                    throw switchError;
                }
            }
            // Recharger la page ou réinitialiser le provider après le switch
            window.location.reload(); 
            return;
        }
        
        contract = new ethers.Contract(contractAddress, abi, signer);
        const walletAddress = await signer.getAddress();
        statusDiv.textContent = `✅ Connecté à Sepolia - Compte: ${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`;
        
        setupEventListeners();
        
    } catch (err) {
        console.error(err);
        statusDiv.textContent = "❌ Erreur de connexion : " + err.message;
    }
}

function setupEventListeners() {
    const eventLog = document.getElementById("eventLog");
    
    contract.on("StudentAdded", (cne, name, filiere, age) => {
        const msg = `🟢 [AJOUT] ${name} (${cne}), Âge: ${age}, Filière: ${filiere}`;
        eventLog.innerHTML = msg + "<br>" + eventLog.innerHTML;
    });

    contract.on("StudentDeleted", (cne) => {
        const msg = `🔴 [SUPPRESSION] L'étudiant avec le CNE ${cne} a été supprimé.`;
        eventLog.innerHTML = msg + "<br>" + eventLog.innerHTML;
    });
}

async function addStudent() {
    const name = document.getElementById("name").value.trim();
    const cne = document.getElementById("cne").value.trim();
    const filiere = document.getElementById("filiere").value.trim();
    const age = document.getElementById("age").value.trim();
    
    if (!name || !cne || !filiere || !age) {
        alert("Veuillez remplir tous les champs.");
        return;
    }
    
    try {
        const tx = await contract.addStudent(name, cne, filiere, parseInt(age));
        alert("⏳ Transaction en cours...");
        await tx.wait();
        alert("✅ Étudiant ajouté avec succès !");
        
        document.getElementById("name").value = "";
        document.getElementById("cne").value = "";
        document.getElementById("filiere").value = "";
        document.getElementById("age").value = "";
    } catch (err) {
        alert("Erreur : " + (err.reason || err.message));
    }
}

async function getStudent() {
    const cne = document.getElementById("searchCNE").value.trim();
    if (!cne) { alert("Entrez un CNE."); return; }
    
    try {
        const student = await contract.getStudent(cne);
        // Vérification si l'étudiant existe (si le nom est vide, c'est qu'il n'existe pas selon ton contrat Solidity)
        if (!student[0]) {
            document.getElementById("result").innerHTML = `<span style="color:red">❌ Étudiant non trouvé</span>`;
            return;
        }
        document.getElementById("result").innerHTML = 
            `<strong>✅ Étudiant trouvé :</strong><br>` +
            `<strong>Nom :</strong> ${student[0]}<br>` +
            `<strong>CNE :</strong> ${student[1]}<br>` +
            `<strong>Filière :</strong> ${student[2]}<br>` +
            `<strong>Âge :</strong> ${student[3]} ans`;
    } catch (err) {
        document.getElementById("result").innerHTML = `<span style="color:red">❌ ${err.reason || "Non trouvé"}</span>`;
    }
}

async function deleteStudent() {
    const cne = document.getElementById("deleteCNE").value.trim();
    if (!cne) { alert("Entrez un CNE à supprimer."); return; }
    
    if(!confirm(`Êtes-vous sûr de vouloir supprimer l'étudiant avec le CNE : ${cne} ?`)) return;

    try {
        const tx = await contract.deleteStudent(cne);
        alert("⏳ Suppression en cours...");
        await tx.wait();
        alert("✅ Étudiant supprimé avec succès !");
        document.getElementById("deleteCNE").value = "";
        document.getElementById("result").innerHTML = ""; 
    } catch (err) {
        alert("Erreur : " + (err.reason || err.message));
    }
}

window.onload = init;