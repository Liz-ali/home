let web3;
let currentAccount;

async function connectWallet() {
  if (window.ethereum) {
    try {
      web3 = new Web3(window.ethereum);
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      currentAccount = accounts[0];
      displayWalletInfo(currentAccount);
    } catch (error) {
      console.error('Wallet connection failed:', error);
      alert('Failed to connect wallet');
    }
  } else {
    alert('Please install MetaMask or another Web3 wallet');
  }
}

function displayWalletInfo(account) {
  const walletInfo = document.getElementById('walletInfo');
  walletInfo.innerHTML = `
    <div class="alert alert-success">
      <strong>Connected:</strong> ${account}
    </div>
  `;
}

document.getElementById('connectWallet').addEventListener('click', connectWallet);
