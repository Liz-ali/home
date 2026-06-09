import Web3 from 'web3';
import { ethers } from 'ethers';

const CONTRACT_ADDRESSES = {
  tokenFactory: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
  tokenLogic: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
  marketplace: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
};

const ROI_CONFIG = {
  platformFeeRate: 0.02, 
  estimatedGasCost: 0.001, 
  gasPriceGwei: 20,
  dividendRate: 0.05, 
  fundOpportunityCostRate: 0.03, 
};

const TOKEN_FACTORY_ABI = [
  { inputs: [{ name: '_t', type: 'address' }], name: 'constructor', type: 'constructor' },
  { inputs: [{ name: '', type: 'uint256' }], name: 'allProperties', outputs: [{ name: '', type: 'address' }], type: 'function', stateMutability: 'view' },
  { inputs: [], name: 'getAllPropertiesLength', outputs: [{ name: '', type: 'uint256' }], type: 'function', stateMutability: 'view' },
  { inputs: [{ name: '_owner', type: 'address' }], name: 'getOwnerPropertiesLength', outputs: [{ name: '', type: 'uint256' }], type: 'function', stateMutability: 'view' },
  { inputs: [], name: 'logicAddress', outputs: [{ name: '', type: 'address' }], type: 'function', stateMutability: 'view' },
  { inputs: [{ name: 'initialOwner', type: 'address' }, { name: '_id', type: 'string' }, { name: '_address', type: 'string' }, { name: '_area', type: 'uint256' }, { name: '_value', type: 'uint256' }, { name: '_share', type: 'uint256' }], name: 'addProperty', outputs: [], type: 'function', stateMutability: 'nonpayable' },
  { inputs: [{ name: '_owner', type: 'address' }, { name: '', type: 'uint256' }], name: 'userProperty', outputs: [{ name: '', type: 'address' }], type: 'function', stateMutability: 'view' },
  { inputs: [{ name: '_new', type: 'address' }], name: 'update', outputs: [], type: 'function', stateMutability: 'nonpayable' },
];

const TOKEN_PROXY_ABI = [
  { inputs: [{ name: 'initialOwner', type: 'address' }, { name: '_t', type: 'address' }, { name: '_id', type: 'string' }, { name: '_address', type: 'string' }, { name: '_area', type: 'uint256' }, { name: '_value', type: 'uint256' }, { name: '_share', type: 'uint256' }], name: 'constructor', type: 'constructor' },
  { inputs: [], name: 'area', outputs: [{ name: '', type: 'uint256' }], type: 'function', stateMutability: 'view' },
  { inputs: [], name: 'id', outputs: [{ name: '', type: 'string' }], type: 'function', stateMutability: 'view' },
  { inputs: [], name: 'i_address', outputs: [{ name: '', type: 'string' }], type: 'function', stateMutability: 'view' },
  { inputs: [], name: 'name', outputs: [{ name: '', type: 'string' }], type: 'function', stateMutability: 'view' },
  { inputs: [], name: 'share', outputs: [{ name: '', type: 'uint256' }], type: 'function', stateMutability: 'view' },
  { inputs: [], name: 'symbol', outputs: [{ name: '', type: 'string' }], type: 'function', stateMutability: 'view' },
  { inputs: [], name: 'templateAddress', outputs: [{ name: '', type: 'address' }], type: 'function', stateMutability: 'view' },
  { inputs: [], name: 'value', outputs: [{ name: '', type: 'uint256' }], type: 'function', stateMutability: 'view' },
  { inputs: [], name: 'isActive', outputs: [{ name: '', type: 'bool' }], type: 'function', stateMutability: 'view' },
  { inputs: [{ name: '_owner', type: 'address' }], name: 'balanceOf', outputs: [{ name: '', type: 'uint256' }], type: 'function', stateMutability: 'view' },
  { inputs: [], name: 'getShare', outputs: [{ name: '', type: 'uint256' }], type: 'function', stateMutability: 'view' },
  { inputs: [{ name: '_to', type: 'address' }], name: 'buyShare', outputs: [], type: 'function', stateMutability: 'payable' },
  { inputs: [{ name: 'amount', type: 'uint256' }], name: 'redeemShare', outputs: [], type: 'function', stateMutability: 'nonpayable' },
  { inputs: [{ name: '_owner', type: 'address' }, { name: 'amount', type: 'uint256' }], name: 'setShare', outputs: [], type: 'function', stateMutability: 'payable' },
  { inputs: [{ name: '_to', type: 'address' }, { name: '_value', type: 'uint256' }], name: 'transfer', outputs: [{ name: '', type: 'bool' }], type: 'function', stateMutability: 'nonpayable' },
  { inputs: [{ name: '_spender', type: 'address' }, { name: '_value', type: 'uint256' }], name: 'approve', outputs: [{ name: '', type: 'bool' }], type: 'function', stateMutability: 'nonpayable' },
  { inputs: [{ name: '_owner', type: 'address' }, { name: '_spender', type: 'address' }], name: 'allowance', outputs: [{ name: '', type: 'uint256' }], type: 'function', stateMutability: 'view' },
  { inputs: [], name: 'withdraw', outputs: [], type: 'function', stateMutability: 'nonpayable' },
  { inputs: [{ name: '_new', type: 'address' }], name: 'update', outputs: [], type: 'function', stateMutability: 'nonpayable' },
  { anonymous: false, inputs: [{ indexed: true, name: 'from', type: 'address' }, { indexed: true, name: 'to', type: 'address' }, { indexed: false, name: 'value', type: 'uint256' }], name: 'Transfer', type: 'event' },
];

const MARKETPLACE_ABI = [
  { inputs: [], name: 'constructor', type: 'constructor' },
  { inputs: [], name: 'orderCounter', outputs: [{ name: '', type: 'uint256' }], type: 'function', stateMutability: 'view' },
  { inputs: [{ name: '', type: 'uint256' }], name: 'orders', outputs: [{ name: 'orderId', type: 'uint256' }, { name: 'seller', type: 'address' }, { name: 'propertyAddress', type: 'address' }, { name: 'shareAmount', type: 'uint256' }, { name: 'pricePerShare', type: 'uint256' }, { name: 'isActive', type: 'bool' }, { name: 'createdAt', type: 'uint256' }], type: 'function', stateMutability: 'view' },
  { inputs: [{ name: 'propertyAddress', type: 'address' }, { name: 'shareAmount', type: 'uint256' }, { name: 'pricePerShare', type: 'uint256' }], name: 'createOrder', outputs: [], type: 'function', stateMutability: 'nonpayable' },
  { inputs: [{ name: 'orderId', type: 'uint256' }], name: 'buyOrder', outputs: [], type: 'function', stateMutability: 'payable' },
  { inputs: [{ name: 'orderId', type: 'uint256' }], name: 'cancelOrder', outputs: [], type: 'function', stateMutability: 'nonpayable' },
  { inputs: [], name: 'getActiveOrders', outputs: [{ name: '', type: 'tuple[]', components: [{ name: 'orderId', type: 'uint256' }, { name: 'seller', type: 'address' }, { name: 'propertyAddress', type: 'address' }, { name: 'shareAmount', type: 'uint256' }, { name: 'pricePerShare', type: 'uint256' }, { name: 'isActive', type: 'bool' }, { name: 'createdAt', type: 'uint256' }] }], type: 'function', stateMutability: 'view' },
  { inputs: [{ name: 'propertyAddress', type: 'address' }], name: 'getOrdersByProperty', outputs: [{ name: '', type: 'tuple[]', components: [{ name: 'orderId', type: 'uint256' }, { name: 'seller', type: 'address' }, { name: 'propertyAddress', type: 'address' }, { name: 'shareAmount', type: 'uint256' }, { name: 'pricePerShare', type: 'uint256' }, { name: 'isActive', type: 'bool' }, { name: 'createdAt', type: 'uint256' }] }], type: 'function', stateMutability: 'view' },
  { inputs: [{ name: 'seller', type: 'address' }], name: 'getOrdersBySeller', outputs: [{ name: '', type: 'tuple[]', components: [{ name: 'orderId', type: 'uint256' }, { name: 'seller', type: 'address' }, { name: 'propertyAddress', type: 'address' }, { name: 'shareAmount', type: 'uint256' }, { name: 'pricePerShare', type: 'uint256' }, { name: 'isActive', type: 'bool' }, { name: 'createdAt', type: 'uint256' }] }], type: 'function', stateMutability: 'view' },
  { anonymous: false, inputs: [{ indexed: true, name: 'orderId', type: 'uint256' }, { indexed: true, name: 'seller', type: 'address' }, { indexed: true, name: 'propertyAddress', type: 'address' }, { name: 'shareAmount', type: 'uint256' }, { name: 'pricePerShare', type: 'uint256' }], name: 'OrderCreated', type: 'event' },
  { anonymous: false, inputs: [{ indexed: true, name: 'orderId', type: 'uint256' }, { indexed: true, name: 'buyer', type: 'address' }, { name: 'shareAmount', type: 'uint256' }, { name: 'totalPrice', type: 'uint256' }], name: 'OrderFilled', type: 'event' },
  { anonymous: false, inputs: [{ indexed: true, name: 'orderId', type: 'uint256' }, { indexed: true, name: 'seller', type: 'address' }], name: 'OrderCancelled', type: 'event' },
];

let web3;
let currentAccount;
let currentNetworkId = null;
let contracts = {};
let accountChangeCallback = null;
let networkChangeCallback = null;

const LOCAL_NODE_URL = 'http://127.0.0.1:8545';

const TEST_ACCOUNTS = [
  { address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', privateKey: '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80' },
  { address: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', privateKey: '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d' },
];

export function setAccountChangeCallback(callback) {
  accountChangeCallback = callback;
}

export function setNetworkChangeCallback(callback) {
  networkChangeCallback = callback;
}

export function getCurrentNetworkId() {
  return currentNetworkId;
}

export async function initWeb3(accountIndex = 0) {
  try {
    let useLocalNode = false;
    
    if (window.ethereum) {
      try {
        web3 = new Web3(window.ethereum);
        
        window.ethereum.on('accountsChanged', async (accounts) => {
          console.log('账户已切换:', accounts);
          if (accounts.length > 0) {
            currentAccount = accounts[0];
            if (accountChangeCallback) {
              accountChangeCallback(currentAccount);
            }
          } else {
            currentAccount = null;
            if (accountChangeCallback) {
              accountChangeCallback(null);
            }
          }
        });
        
        window.ethereum.on('chainChanged', async (chainId) => {
          console.log('网络已切换:', chainId);
          const newNetworkId = parseInt(chainId, 16);
          currentNetworkId = newNetworkId;
          
          if (networkChangeCallback) {
            networkChangeCallback(newNetworkId);
          }
          
          await initContracts();
          
          if (accountChangeCallback && currentAccount) {
            accountChangeCallback(currentAccount);
          }
        });
        
        await window.ethereum.enable();
        const accounts = await web3.eth.getAccounts();
        if (accounts.length > 0) {
          currentAccount = accounts[0];
        }
        
        const networkId = await web3.eth.net.getId();
        if (networkId !== 31337) {
          console.log(`当前网络 ${networkId} 不是本地网络，切换到本地节点`);
          useLocalNode = true;
        }
      } catch (error) {
        console.log('MetaMask连接失败，使用本地节点:', error.message);
        useLocalNode = true;
      }
    } else {
      useLocalNode = true;
    }
    
    if (useLocalNode) {
      web3 = new Web3(new Web3.providers.HttpProvider(LOCAL_NODE_URL));
      currentAccount = TEST_ACCOUNTS[accountIndex].address;
    }
    
    const networkId = await web3.eth.net.getId();
    currentNetworkId = networkId;
    console.log('连接到网络:', networkId);
    
    await initContracts();
    
    if (accountChangeCallback) {
      accountChangeCallback(currentAccount);
    }
    
    if (networkChangeCallback) {
      networkChangeCallback(networkId);
    }
    
    const balance = await web3.eth.getBalance(currentAccount);
    console.log('当前账户:', currentAccount);
    console.log('账户余额:', web3.utils.fromWei(balance, 'ether'), 'ETH');
    
    return { success: true, account: currentAccount, balance: web3.utils.fromWei(balance, 'ether'), networkId };
  } catch (error) {
    console.error('Web3初始化失败:', error);
    return { success: false, error: error.message };
  }
}

export async function connectWallet(accountIndex = 0) {
  try {
    if (!web3) {
      await initWeb3(accountIndex);
    } else {
      currentAccount = TEST_ACCOUNTS[accountIndex].address;
      
      const balance = await web3.eth.getBalance(currentAccount);
      console.log('账户切换:', currentAccount, '余额:', web3.utils.fromWei(balance, 'ether'), 'ETH');
      
      if (accountChangeCallback) {
        accountChangeCallback(currentAccount);
      }
    }
    
    return { success: true, account: currentAccount };
  } catch (error) {
    console.error('切换账户失败:', error);
    return { success: false, error: error.message };
  }
}

export async function disconnectWallet() {
  currentAccount = null;
  contracts = {};
  if (accountChangeCallback) {
    accountChangeCallback(null);
  }
  return { success: true };
}

async function initContracts() {
  try {
    contracts.tokenFactory = new web3.eth.Contract(
      TOKEN_FACTORY_ABI,
      CONTRACT_ADDRESSES.tokenFactory
    );
    contracts.marketplace = new web3.eth.Contract(
      MARKETPLACE_ABI,
      CONTRACT_ADDRESSES.marketplace
    );
    console.log('合约初始化成功');
  } catch (error) {
    console.warn('合约初始化失败:', error);
  }
}

export function getWeb3() {
  return web3;
}

export function getCurrentAccount() {
  return currentAccount;
}

export function getContracts() {
  return contracts;
}

export async function addProperty(initialOwner, id, address, area, ethValue, share) {
  if (!currentAccount) throw new Error('请先连接账户');
  if (!web3) throw new Error('Web3未初始化');
  
  try {
    console.log('=== 调试信息 ===');
    console.log('当前账户:', currentAccount);
    console.log('网络ID:', await web3.eth.net.getId());
    console.log('合约地址:', CONTRACT_ADDRESSES.tokenFactory);
    
    if (!contracts.tokenFactory) {
      console.log('初始化合约...');
      await initContracts();
    }
    
    if (!contracts.tokenFactory) {
      throw new Error('合约初始化失败');
    }
    
    const code = await web3.eth.getCode(CONTRACT_ADDRESSES.tokenFactory);
    console.log('合约代码长度:', code.length);
    
    if (code === '0x') {
      throw new Error('合约地址无效或未部署');
    }

    const value = web3.utils.toWei(ethValue.toString(), 'ether');
    console.log('调用参数:', { initialOwner, id, address, area, value, share });
    
    console.log('发送交易...');
    
    const data = contracts.tokenFactory.methods
      .addProperty(initialOwner, id, address, Number(area), value, Number(share))
      .encodeABI();
    
    const nonce = await web3.eth.getTransactionCount(currentAccount);
    console.log('Nonce:', nonce, '类型:', typeof nonce);
    
    const estimatedGas = await web3.eth.estimateGas({
      from: currentAccount,
      to: CONTRACT_ADDRESSES.tokenFactory,
      data: data,
    });
    console.log('预估Gas:', estimatedGas, '类型:', typeof estimatedGas);
    
    const chainIdRaw = await web3.eth.net.getId();
    console.log('ChainId:', chainIdRaw, '类型:', typeof chainIdRaw);
    
    const gasLimit = parseInt(estimatedGas.toString()) + 100000;
    const nonceNum = parseInt(nonce.toString());
    const chainIdNum = parseInt(chainIdRaw.toString());
    
    console.log('转换后 - gas:', gasLimit, 'nonce:', nonceNum, 'chainId:', chainIdNum);
    
    const txParams = {
      from: currentAccount,
      to: CONTRACT_ADDRESSES.tokenFactory,
      data: data,
      gas: gasLimit,
      nonce: nonceNum,
      chainId: chainIdNum,
    };
    
    const account = TEST_ACCOUNTS.find(acc => acc.address === currentAccount);
    if (!account) {
      throw new Error('找不到账户私钥');
    }
    
    const wallet = new ethers.Wallet(account.privateKey);
    
    const ethersTx = {
      to: CONTRACT_ADDRESSES.tokenFactory,
      data: data,
      gasLimit: BigInt(gasLimit),
      nonce: BigInt(nonceNum),
      chainId: BigInt(chainIdNum),
      maxFeePerGas: ethers.parseUnits('20', 'gwei'),
      maxPriorityFeePerGas: ethers.parseUnits('5', 'gwei'),
    };
    
    const signedTx = await wallet.signTransaction(ethersTx);
    console.log('交易已签名');
    
    const tx = await web3.eth.sendSignedTransaction(signedTx);
    console.log('交易成功:', tx.transactionHash);
    
    // 自动保存用户添加的房产信息，并初始化持仓
    const propertyData = {
      id: id,
      propertyAddress: address,
      area: area,
      value: ethValue.toString(),
      share: share,
      name: address,
      symbol: id,
      progress: 0,
      // 补充完整信息
      images: [
        'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&h=450&fit=crop',
        'https://images.unsplash.com/photo-1544620347-c4fd215305ad?w=800&h=450&fit=crop',
      ],
      availableShare: share,
      yearBuilt: 2024,
      location: address,
      type: '住宅',
      floors: 1,
      rooms: 3,
      description: `${address}是一处优质的房产资产。`,
      features: ['优质资产', '投资价值'],
    };
    
    // 保存到用户添加的房产列表
    saveUserAddedProperty(id, propertyData);
    
    // 初始化持仓为0份（保持显示在持仓列表中）
    updateUserPortfolio(id, 0, propertyData, true);
    
    return tx;
  } catch (error) {
    console.error('合约调用失败:', error);
    console.error('错误类型:', typeof error);
    console.error('错误消息:', error.message);
    console.error('错误代码:', error.code);
    console.error('错误数据:', error.data);
    console.error('错误堆栈:', error.stack);
    if (error.response) {
      console.error('响应数据:', error.response);
    }
    throw new Error('交易失败: ' + (error.message || '未知错误'));
  }
}

export async function getAllPropertiesLength() {
  if (!contracts.tokenFactory) return 0;
  const length = await contracts.tokenFactory.methods.getAllPropertiesLength().call();
  return parseInt(length);
}

export async function getAllProperties() {
  if (!contracts.tokenFactory) return [];
  const length = await getAllPropertiesLength();
  const properties = [];
  
  for (let i = 0; i < length; i++) {
    const address = await contracts.tokenFactory.methods.allProperties(i).call();
    const propertyInfo = await getPropertyInfo(address);
    properties.push({ address, ...propertyInfo });
  }
  
  return properties;
}

export async function getPropertyByIdFromChain(id) {
  const allProperties = await getAllProperties();
  const found = allProperties.find(p => p.id === id);
  if (found) {
    return found;
  }
  const currentAccount = getCurrentAccount();
  if (currentAccount) {
    const ownerProperties = await getOwnerProperties(currentAccount);
    const foundInOwner = ownerProperties.find(p => p.id === id);
    if (foundInOwner) {
      return foundInOwner;
    }
  }
  return null;
}

export async function getOwnerPropertiesLength(owner) {
  if (!contracts.tokenFactory) return 0;
  if (!owner) return 0;
  try {
    const length = await contracts.tokenFactory.methods.getOwnerPropertiesLength(owner).call();
    return parseInt(length);
  } catch (error) {
    console.error('getOwnerPropertiesLength error:', error);
    return 0;
  }
}

export async function getOwnerProperties(owner) {
  if (!contracts.tokenFactory) return [];
  if (!owner) return [];
  try {
    const length = await getOwnerPropertiesLength(owner);
    const properties = [];
    
    for (let i = 0; i < length; i++) {
      const address = await contracts.tokenFactory.methods.userProperty(owner, i).call();
      const propertyInfo = await getPropertyInfo(address);
      properties.push({ address, ...propertyInfo });
    }
    
    return properties;
  } catch (error) {
    console.error('getOwnerProperties error:', error);
    return [];
  }
}

export async function getPropertyInfo(propertyAddress) {
  if (!web3) return null;
  
  try {
    const contract = new web3.eth.Contract(TOKEN_PROXY_ABI, propertyAddress);
    const [id, i_address, area, value, share, name, symbol] = await Promise.all([
      contract.methods.id().call(),
      contract.methods.i_address().call(),
      contract.methods.area().call(),
      contract.methods.value().call(),
      contract.methods.share().call(),
      contract.methods.name().call(),
      contract.methods.symbol().call(),
    ]);
    
    const availableShare = await contract.methods.getShare().call();
    const totalSupply = await contract.methods.share().call();
    const userBalance = currentAccount ? await contract.methods.balanceOf(currentAccount).call() : '0';
    
    const progress = ((parseInt(totalSupply) - parseInt(availableShare)) / parseInt(totalSupply)) * 100;
    
    return {
      id: String(id || 'FR000'),
      propertyAddress: String(i_address || ''),
      area: parseInt(area) || 0,
      value: web3.utils.fromWei(value, 'ether'),
      share: parseInt(share) || 0,
      availableShare: parseInt(availableShare) || 0,
      userShare: parseInt(userBalance) || 0,
      name: String(name || '未知资产'),
      symbol: String(symbol || 'UNKNOWN'),
      progress: isNaN(progress) ? 0 : Math.round(progress),
    };
  } catch (error) {
    console.error('getPropertyInfo error:', error);
    return null;
  }
}

export async function buyShare(propertyAddress, amount, options) {
  if (!currentAccount) throw new Error('请先连接账户');
  if (!web3) throw new Error('Web3未初始化');

  try {
    console.log('=== buyShare 调试 ===');
    console.log('当前账户:', currentAccount);
    console.log('房产合约地址:', propertyAddress);
    console.log('购买数量:', amount);
    console.log('选项:', options);

    const contract = new web3.eth.Contract(TOKEN_PROXY_ABI, propertyAddress);
    
    const contractBalance = await web3.eth.getBalance(propertyAddress);
    console.log('合约ETH余额:', contractBalance);
    
    const contractShareBalance = await contract.methods.balanceOf(propertyAddress).call();
    console.log('合约份额余额:', contractShareBalance);
    
    const userShareBalance = await contract.methods.balanceOf(currentAccount).call();
    console.log('用户份额余额:', userShareBalance);
    
    const value = await contract.methods.value().call();
    const share = await contract.methods.share().call();
    console.log('房产估值:', value);
    console.log('总份额:', share);
    console.log('单价:', value / share);

    const data = contract.methods.buyShare(currentAccount).encodeABI();
    
    console.log('交易数据:', data);

    const nonce = await web3.eth.getTransactionCount(currentAccount);
    console.log('Nonce:', nonce);

    const valueInWei = options && options.value ? options.value : web3.utils.toWei(amount.toString(), 'ether');
    
    console.log('交易金额(wei):', valueInWei);

    const estimatedGas = await web3.eth.estimateGas({
      from: currentAccount,
      to: propertyAddress,
      data: data,
      value: valueInWei,
    });
    
    console.log('预估Gas:', estimatedGas);
    
    const account = TEST_ACCOUNTS.find(acc => acc.address === currentAccount);
    if (!account) {
      throw new Error('找不到账户私钥');
    }
    
    const wallet = new ethers.Wallet(account.privateKey);
    
    const ethersTx = {
      to: propertyAddress,
      data: data,
      value: BigInt(valueInWei),
      gasLimit: BigInt(Number(estimatedGas) + 100000),
      nonce: BigInt(nonce),
      chainId: BigInt(await web3.eth.net.getId()),
      maxFeePerGas: ethers.parseUnits('20', 'gwei'),
      maxPriorityFeePerGas: ethers.parseUnits('5', 'gwei'),
    };
    
    console.log('签名交易...');
    const signedTx = await wallet.signTransaction(ethersTx);
    console.log('交易已签名:', signedTx);
    
    console.log('发送交易...');
    const tx = await web3.eth.sendSignedTransaction(signedTx);
    console.log('交易成功:', tx.transactionHash);

    return tx;
  } catch (error) {
    console.error('=== buyShare 错误 ===');
    console.error('错误类型:', typeof error);
    console.error('错误消息:', error.message);
    console.error('错误代码:', error.code);
    console.error('错误数据:', error.data);
    if (error.response) {
      console.error('响应数据:', error.response);
    }
    throw new Error('购买失败: ' + (error.message || '未知错误'));
  }
}

export async function setShare(propertyAddress, amount) {
  if (!currentAccount) throw new Error('请先连接账户');
  if (!web3) throw new Error('Web3未初始化');

  const contract = new web3.eth.Contract(TOKEN_PROXY_ABI, propertyAddress);
  const data = contract.methods.setShare(currentAccount, amount).encodeABI();
  
  const nonce = await web3.eth.getTransactionCount(currentAccount);
  const estimatedGas = await web3.eth.estimateGas({
    from: currentAccount,
    to: propertyAddress,
    data: data,
  });
  
  const account = TEST_ACCOUNTS.find(acc => acc.address === currentAccount);
  if (!account) {
    throw new Error('找不到账户私钥');
  }
  
  const wallet = new ethers.Wallet(account.privateKey);
  
  const ethersTx = {
    to: propertyAddress,
    data: data,
    value: 0,
    gasLimit: BigInt(Number(estimatedGas) + 100000),
    nonce: BigInt(nonce),
    chainId: BigInt(await web3.eth.net.getId()),
    maxFeePerGas: ethers.parseUnits('20', 'gwei'),
    maxPriorityFeePerGas: ethers.parseUnits('5', 'gwei'),
  };
  
  const signedTx = await wallet.signTransaction(ethersTx);
  const tx = await web3.eth.sendSignedTransaction(signedTx);

  return tx;
}

export async function redeemShare(propertyAddress, amount) {
  if (!currentAccount) throw new Error('请先连接账户');
  if (!web3) throw new Error('Web3未初始化');

  const contract = new web3.eth.Contract(TOKEN_PROXY_ABI, propertyAddress);
  
  const isActive = await contract.methods.isActive().call();
  console.log('=== redeemShare 调试 ===');
  console.log('房产状态 isActive:', isActive);
  console.log('赎回数量:', amount);
  
  if (!isActive) {
    throw new Error('房产已下架，无法赎回');
  }
  
  const data = contract.methods.redeemShare(amount).encodeABI();
  
  const nonce = await web3.eth.getTransactionCount(currentAccount);
  const estimatedGas = await web3.eth.estimateGas({
    from: currentAccount,
    to: propertyAddress,
    data: data,
  });
  
  const account = TEST_ACCOUNTS.find(acc => acc.address === currentAccount);
  if (!account) {
    throw new Error('找不到账户私钥');
  }
  
  const wallet = new ethers.Wallet(account.privateKey);
  
  const ethersTx = {
    to: propertyAddress,
    data: data,
    value: 0,
    gasLimit: BigInt(Number(estimatedGas) + 100000),
    nonce: BigInt(nonce),
    chainId: BigInt(await web3.eth.net.getId()),
    maxFeePerGas: ethers.parseUnits('20', 'gwei'),
    maxPriorityFeePerGas: ethers.parseUnits('5', 'gwei'),
  };
  
  const signedTx = await wallet.signTransaction(ethersTx);
  const tx = await web3.eth.sendSignedTransaction(signedTx);

  return tx;
}

export async function withdraw(propertyAddress) {
  if (!currentAccount) throw new Error('请先连接账户');
  if (!web3) throw new Error('Web3未初始化');

  const contract = new web3.eth.Contract(TOKEN_PROXY_ABI, propertyAddress);
  
  console.log('=== withdraw 调试 ===');
  console.log('提现前 - 检查 isActive 状态');
  const beforeActive = await contract.methods.isActive().call();
  console.log('提现前 isActive:', beforeActive);
  
  const data = contract.methods.withdraw().encodeABI();
  
  const nonce = await web3.eth.getTransactionCount(currentAccount);
  const estimatedGas = await web3.eth.estimateGas({
    from: currentAccount,
    to: propertyAddress,
    data: data,
  });
  
  const account = TEST_ACCOUNTS.find(acc => acc.address === currentAccount);
  if (!account) {
    throw new Error('找不到账户私钥');
  }
  
  const wallet = new ethers.Wallet(account.privateKey);
  
  const ethersTx = {
    to: propertyAddress,
    data: data,
    value: 0,
    gasLimit: BigInt(Number(estimatedGas) + 100000),
    nonce: BigInt(nonce),
    chainId: BigInt(await web3.eth.net.getId()),
    maxFeePerGas: ethers.parseUnits('20', 'gwei'),
    maxPriorityFeePerGas: ethers.parseUnits('5', 'gwei'),
  };
  
  const signedTx = await wallet.signTransaction(ethersTx);
  const tx = await web3.eth.sendSignedTransaction(signedTx);

  return tx;
}

export async function getUserBalance(propertyAddress) {
  if (!currentAccount) return '0';
  if (!web3) return '0';

  const contract = new web3.eth.Contract(TOKEN_PROXY_ABI, propertyAddress);
  const balance = await contract.methods.balanceOf(currentAccount).call();
  return web3.utils.fromWei(balance, 'ether');
}

export function formatAddress(address) {
  if (!address) return '';
  return address.slice(0, 6) + '...' + address.slice(-4);
}

export function formatValue(weiValue) {
  if (!web3) return '0';
  return web3.utils.fromWei(weiValue, 'ether');
}

export function getTestAccounts() {
  return TEST_ACCOUNTS;
}

export async function getBalance(address) {
  if (!web3) return '0';
  try {
    const balance = await web3.eth.getBalance(address);
    return web3.utils.fromWei(balance, 'ether');
  } catch (error) {
    console.error('获取余额失败:', error);
    return '0';
  }
}

export function getCoupons() {
  const saved = localStorage.getItem('gameCoupons');
  return saved ? parseInt(saved) : 0;
}

export function getTransactionHistory(propertyId) {
  const history = localStorage.getItem(`transactions_${propertyId}`);
  if (history) {
    return JSON.parse(history);
  }
  return [
    {
      id: 1,
      type: 'buy',
      amount: 50,
      price: 0.0250,
      timestamp: '2024-01-15 14:30',
      hash: '0x1234...abcd'
    },
    {
      id: 2,
      type: 'buy',
      amount: 30,
      price: 0.0150,
      timestamp: '2024-01-14 10:20',
      hash: '0x5678...efgh'
    },
    {
      id: 3,
      type: 'sell',
      amount: 20,
      price: 0.0100,
      timestamp: '2024-01-13 16:45',
      hash: '0x9abc...ijkl'
    },
    {
      id: 4,
      type: 'buy',
      amount: 100,
      price: 0.0500,
      timestamp: '2024-01-12 09:15',
      hash: '0xmnnop...qrst'
    }
  ];
}

export function addTransaction(propertyId, transaction) {
  const history = getTransactionHistory(propertyId);
  const newTransaction = {
    ...transaction,
    id: Date.now(),
    timestamp: new Date().toLocaleString('zh-CN'),
    hash: '0x' + Math.random().toString(16).slice(2, 10) + '...' + Math.random().toString(16).slice(2, 6)
  };
  const updatedHistory = [newTransaction, ...history];
  localStorage.setItem(`transactions_${propertyId}`, JSON.stringify(updatedHistory));
  return updatedHistory;
}

export async function getChainTransactionHistory(propertyAddress) {
  if (!web3) return [];
  
  try {
    const contract = new web3.eth.Contract(TOKEN_PROXY_ABI, propertyAddress);
    
    const events = await contract.getPastEvents('Transfer', {
      fromBlock: 0,
      toBlock: 'latest'
    });
    
    const transactions = await Promise.all(events.map(async (event, index) => {
      const from = event.returnValues.from.toLowerCase();
      const to = event.returnValues.to.toLowerCase();
      const contractAddr = propertyAddress.toLowerCase();
      const zeroAddr = '0x0000000000000000000000000000000000000000';
      
      let type = 'buy';
      if (from === contractAddr && to !== zeroAddr) {
        type = 'buy';
      } else if (from !== zeroAddr && to === contractAddr) {
        type = 'sell';
      } else if (from === zeroAddr) {
        type = 'mint';
      } else {
        type = 'transfer';
      }
      
      let blockTimestamp;
      try {
        const block = await web3.eth.getBlock(event.blockNumber);
        blockTimestamp = Number(block.timestamp);
      } catch (e) {
        blockTimestamp = Math.floor(Date.now() / 1000);
      }
      
      const value = event.returnValues.value;
      const amount = typeof value === 'bigint' ? Number(value) : parseInt(value.toString());
      
      return {
        id: index + 1,
        type: type,
        amount: amount,
        timestamp: new Date(blockTimestamp * 1000).toLocaleString('zh-CN'),
        hash: event.transactionHash,
        from: event.returnValues.from,
        to: event.returnValues.to
      };
    }));
    
    return transactions.filter(tx => tx.amount > 0 && (tx.type === 'buy' || tx.type === 'sell')).slice(0, 20);
  } catch (error) {
    console.error('获取链上交易记录失败:', error);
    return [];
  }
}

// 用户添加的房产管理
export function saveUserAddedProperty(id, propertyData) {
  const saved = localStorage.getItem('userAddedProperties');
  const properties = saved ? JSON.parse(saved) : {};
  properties[id] = propertyData;
  localStorage.setItem('userAddedProperties', JSON.stringify(properties));
  console.log('已保存用户添加的房产:', id, propertyData);
}

export function getUserAddedProperties() {
  const saved = localStorage.getItem('userAddedProperties');
  return saved ? JSON.parse(saved) : {};
}

// 用户持仓管理
export function getUserPortfolio() {
  const saved = localStorage.getItem('userPortfolio');
  if (saved) {
    return JSON.parse(saved);
  }
  const initialPortfolio = {
    FR001: {
      amount: 100,
      propertyAddress: '北京·南锣鼓巷四合院',
      area: 280,
      value: '14',
      share: 20000,
      name: '北京四合院',
      symbol: 'FR001',
      progress: 85,
    },
    FR002: {
      amount: 50,
      propertyAddress: '苏州·留园景观房',
      area: 180,
      value: '7.5',
      share: 15000,
      name: '留园景观房',
      symbol: 'FR002',
      progress: 60,
    }
  };
  localStorage.setItem('userPortfolio', JSON.stringify(initialPortfolio));
  return initialPortfolio;
}

export function updateUserPortfolio(propertyId, amountChange, propertyData, keepIfZero = false) {
  const portfolio = getUserPortfolio();
  const currentItem = portfolio[propertyId];
  const currentAmount = currentItem ? currentItem.amount : 0;
  const newAmount = Math.max(0, currentAmount + amountChange);
  
  console.log('更新持仓:', { propertyId, currentAmount, amountChange, newAmount, keepIfZero });
  
  if (newAmount > 0 || keepIfZero) {
    portfolio[propertyId] = {
      amount: newAmount,
      ...propertyData
    };
  } else {
    delete portfolio[propertyId];
  }
  
  localStorage.setItem('userPortfolio', JSON.stringify(portfolio));
  console.log('更新后的持仓:', portfolio);
  return portfolio;
}

export function getPortfolioList() {
  const portfolio = getUserPortfolio();
  const userAddedProperties = getUserAddedProperties();
  
  const defaultProperties = {
    FR001: {
      id: 'FR001',
      propertyAddress: '北京·南锣鼓巷四合院',
      area: 280,
      value: '14',
      share: 20000,
      name: '北京四合院',
      symbol: 'FR001',
      progress: 85,
    },
    FR002: {
      id: 'FR002',
      propertyAddress: '苏州·留园景观房',
      area: 180,
      value: '7.5',
      share: 15000,
      name: '留园景观房',
      symbol: 'FR002',
      progress: 60,
    },
    FR003: {
      id: 'FR003',
      propertyAddress: '杭州·西湖畔别墅',
      area: 350,
      value: '16',
      share: 32000,
      name: '西湖别墅',
      symbol: 'FR003',
      progress: 45,
    },
    FR004: {
      id: 'FR004',
      propertyAddress: '上海·老洋房',
      area: 220,
      value: '22.5',
      share: 45000,
      name: '上海老洋房',
      symbol: 'FR004',
      progress: 40,
    },
    FR005: {
      id: 'FR005',
      propertyAddress: '上海·外滩',
      area: 280,
      value: '14',
      share: 100,
      name: '上海外滩',
      symbol: 'FR005',
      progress: 100,
    },
    FR006: {
      id: 'FR006',
      propertyAddress: '上海·虹桥机场',
      area: 5000,
      value: '50',
      share: 100000,
      name: '虹桥机场',
      symbol: 'FR006',
      progress: 2,
    }
  };
  
  // 合并默认房产和用户添加的房产
  const allProperties = { ...defaultProperties, ...userAddedProperties };
  
  console.log('getPortfolioList - 所有房产:', allProperties);
  console.log('getPortfolioList - 持仓:', portfolio);
  
  return Object.keys(portfolio).map(key => {
    const propertyData = allProperties[key] || {
      id: key,
      propertyAddress: key,
      area: 0,
      value: '0',
      share: 0,
      name: key,
      symbol: key,
      progress: 0,
    };
    return {
      ...propertyData,
      userShare: portfolio[key].amount
    };
  });
}

// 获取单个房产的详细信息（支持用户添加的房产）
// 同步用户添加的房产到持仓
export function syncUserAddedToPortfolio() {
  const portfolio = getUserPortfolio();
  const userAdded = getUserAddedProperties();
  let changed = false;
  
  for (const id in userAdded) {
    if (!portfolio[id]) {
      // 为用户添加的房产补充完整信息
      const fullData = {
        ...userAdded[id],
        images: userAdded[id].images || [
          'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&h=450&fit=crop',
          'https://images.unsplash.com/photo-1544620347-c4fd215305ad?w=800&h=450&fit=crop',
        ],
        availableShare: userAdded[id].availableShare || userAdded[id].share || 100,
        yearBuilt: userAdded[id].yearBuilt || 2024,
        location: userAdded[id].location || userAdded[id].propertyAddress,
        type: userAdded[id].type || '住宅',
        floors: userAdded[id].floors || 1,
        rooms: userAdded[id].rooms || 3,
        description: userAdded[id].description || `${userAdded[id].propertyAddress}是一处优质的房产资产。`,
        features: userAdded[id].features || ['优质资产', '投资价值'],
      };
      
      portfolio[id] = {
        amount: 0,
        ...fullData,
      };
      changed = true;
      console.log('已同步房产到持仓:', id);
    }
  }
  
  if (changed) {
    localStorage.setItem('userPortfolio', JSON.stringify(portfolio));
  }
  
  return portfolio;
}

export async function approveShare(propertyAddress, amount) {
  if (!currentAccount) throw new Error('请先连接账户');
  if (!web3) throw new Error('Web3未初始化');

  try {
    console.log('=== approveShare 调试 ===');
    console.log('当前账户:', currentAccount);
    console.log('房产合约地址:', propertyAddress);
    console.log('授权数量:', amount);

    const contract = new web3.eth.Contract(TOKEN_PROXY_ABI, propertyAddress);
    const data = contract.methods.approve(CONTRACT_ADDRESSES.marketplace, amount).encodeABI();
    
    const nonce = await web3.eth.getTransactionCount(currentAccount);
    const estimatedGas = await web3.eth.estimateGas({
      from: currentAccount,
      to: propertyAddress,
      data: data,
    });

    const account = TEST_ACCOUNTS.find(acc => acc.address === currentAccount);
    if (!account) {
      throw new Error('找不到账户私钥');
    }

    const wallet = new ethers.Wallet(account.privateKey);

    const ethersTx = {
      to: propertyAddress,
      data: data,
      value: 0,
      gasLimit: BigInt(Number(estimatedGas) + 100000),
      nonce: BigInt(nonce),
      chainId: BigInt(await web3.eth.net.getId()),
      maxFeePerGas: ethers.parseUnits('20', 'gwei'),
      maxPriorityFeePerGas: ethers.parseUnits('5', 'gwei'),
    };

    const signedTx = await wallet.signTransaction(ethersTx);
    const tx = await web3.eth.sendSignedTransaction(signedTx);
    console.log('授权成功:', tx.transactionHash);

    return tx;
  } catch (error) {
    console.error('=== approveShare 错误 ===');
    console.error('错误消息:', error.message);
    throw new Error('授权失败: ' + (error.message || '未知错误'));
  }
}

export async function createOrder(propertyAddress, shareAmount, pricePerShare) {
  if (!currentAccount) throw new Error('请先连接账户');
  if (!web3) throw new Error('Web3未初始化');

  try {
    console.log('=== createOrder 调试 ===');
    console.log('当前账户:', currentAccount);
    console.log('房产合约地址:', propertyAddress);
    console.log('挂单数量:', shareAmount, typeof shareAmount);
    console.log('单价(wei):', pricePerShare, typeof pricePerShare);
    console.log('marketplace合约:', contracts.marketplace);

    const data = contracts.marketplace.methods
      .createOrder(propertyAddress, shareAmount, pricePerShare)
      .encodeABI();

    const nonce = await web3.eth.getTransactionCount(currentAccount);
    const estimatedGas = await web3.eth.estimateGas({
      from: currentAccount,
      to: CONTRACT_ADDRESSES.marketplace,
      data: data,
    });

    const account = TEST_ACCOUNTS.find(acc => acc.address === currentAccount);
    if (!account) {
      throw new Error('找不到账户私钥');
    }

    const wallet = new ethers.Wallet(account.privateKey);

    const ethersTx = {
      to: CONTRACT_ADDRESSES.marketplace,
      data: data,
      value: 0,
      gasLimit: BigInt(Number(estimatedGas) + 100000),
      nonce: BigInt(nonce),
      chainId: BigInt(await web3.eth.net.getId()),
      maxFeePerGas: ethers.parseUnits('20', 'gwei'),
      maxPriorityFeePerGas: ethers.parseUnits('5', 'gwei'),
    };

    const signedTx = await wallet.signTransaction(ethersTx);
    const tx = await web3.eth.sendSignedTransaction(signedTx);
    console.log('挂单成功:', tx.transactionHash);

    return tx;
  } catch (error) {
    console.error('=== createOrder 错误 ===');
    console.error('错误消息:', error.message);
    throw new Error('挂单失败: ' + (error.message || '未知错误'));
  }
}

export async function buyOrder(orderId) {
  if (!currentAccount) throw new Error('请先连接账户');
  if (!web3) throw new Error('Web3未初始化');

  try {
    console.log('=== buyOrder 调试 ===');
    console.log('当前账户:', currentAccount);
    console.log('订单ID:', orderId);

    const order = await contracts.marketplace.methods.orders(orderId).call();
    console.log('订单信息:', order);
    
    const shareAmount = parseInt(order.shareAmount);
    const pricePerShare = parseInt(order.pricePerShare);
    
    if (isNaN(shareAmount) || isNaN(pricePerShare)) {
      throw new Error(`无效的订单数据: shareAmount=${order.shareAmount}, pricePerShare=${order.pricePerShare}`);
    }
    
    const totalPrice = BigInt(shareAmount) * BigInt(pricePerShare);
    console.log('总价(wei):', totalPrice.toString());

    const data = contracts.marketplace.methods.buyOrder(orderId).encodeABI();

    const nonce = await web3.eth.getTransactionCount(currentAccount);
    const estimatedGas = await web3.eth.estimateGas({
      from: currentAccount,
      to: CONTRACT_ADDRESSES.marketplace,
      data: data,
      value: totalPrice.toString(),
    });

    const account = TEST_ACCOUNTS.find(acc => acc.address === currentAccount);
    if (!account) {
      throw new Error('找不到账户私钥');
    }

    const wallet = new ethers.Wallet(account.privateKey);

    const ethersTx = {
      to: CONTRACT_ADDRESSES.marketplace,
      data: data,
      value: totalPrice,
      gasLimit: BigInt(Number(estimatedGas) + 100000),
      nonce: BigInt(nonce),
      chainId: BigInt(await web3.eth.net.getId()),
      maxFeePerGas: ethers.parseUnits('20', 'gwei'),
      maxPriorityFeePerGas: ethers.parseUnits('5', 'gwei'),
    };

    const signedTx = await wallet.signTransaction(ethersTx);
    const tx = await web3.eth.sendSignedTransaction(signedTx);
    console.log('购买成功:', tx.transactionHash);

    return tx;
  } catch (error) {
    console.error('=== buyOrder 错误 ===');
    console.error('错误消息:', error.message);
    throw new Error('购买失败: ' + (error.message || '未知错误'));
  }
}

export async function cancelOrder(orderId) {
  if (!currentAccount) throw new Error('请先连接账户');
  if (!web3) throw new Error('Web3未初始化');

  try {
    console.log('=== cancelOrder 调试 ===');
    console.log('当前账户:', currentAccount);
    console.log('订单ID:', orderId);

    const data = contracts.marketplace.methods.cancelOrder(orderId).encodeABI();

    const nonce = await web3.eth.getTransactionCount(currentAccount);
    const estimatedGas = await web3.eth.estimateGas({
      from: currentAccount,
      to: CONTRACT_ADDRESSES.marketplace,
      data: data,
    });

    const account = TEST_ACCOUNTS.find(acc => acc.address === currentAccount);
    if (!account) {
      throw new Error('找不到账户私钥');
    }

    const wallet = new ethers.Wallet(account.privateKey);

    const ethersTx = {
      to: CONTRACT_ADDRESSES.marketplace,
      data: data,
      value: 0,
      gasLimit: BigInt(Number(estimatedGas) + 100000),
      nonce: BigInt(nonce),
      chainId: BigInt(await web3.eth.net.getId()),
      maxFeePerGas: ethers.parseUnits('20', 'gwei'),
      maxPriorityFeePerGas: ethers.parseUnits('5', 'gwei'),
    };

    const signedTx = await wallet.signTransaction(ethersTx);
    const tx = await web3.eth.sendSignedTransaction(signedTx);
    console.log('撤单成功:', tx.transactionHash);

    return tx;
  } catch (error) {
    console.error('=== cancelOrder 错误 ===');
    console.error('错误消息:', error.message);
    throw new Error('撤单失败: ' + (error.message || '未知错误'));
  }
}

export async function getActiveOrders() {
  if (!contracts.marketplace) return [];
  
  try {
    console.log('=== getActiveOrders 调试 ===');
    const orders = await contracts.marketplace.methods.getActiveOrders().call();
    console.log('原始订单数据:', orders);
    console.log('原始订单isActive值:', orders[0]?.isActive, typeof orders[0]?.isActive);
    
    const parsedOrders = orders.map((order, index) => {
      const parsed = {
        orderId: parseInt(order.orderId),
        seller: order.seller,
        propertyAddress: order.propertyAddress,
        shareAmount: parseInt(order.shareAmount),
        pricePerShare: parseInt(order.pricePerShare),
        isActive: order.isActive,
        createdAt: parseInt(order.createdAt),
      };
      console.log(`订单${index}: orderId=${parsed.orderId}(NaN=${isNaN(parsed.orderId)}), isActive=${parsed.isActive}(type=${typeof parsed.isActive})`);
      return parsed;
    });
    
    console.log('解析后的订单:', parsedOrders);
    
    const filtered = parsedOrders.filter(order => !isNaN(order.orderId) && order.isActive);
    console.log('过滤后的订单:', filtered);
    
    return filtered;
  } catch (error) {
    console.error('获取挂单失败:', error);
    return [];
  }
}

export async function getOrdersByProperty(propertyAddress) {
  if (!contracts.marketplace) return [];
  
  try {
    const orders = await contracts.marketplace.methods.getOrdersByProperty(propertyAddress).call();
    return orders.map(order => ({
      orderId: parseInt(order.orderId),
      seller: order.seller,
      propertyAddress: order.propertyAddress,
      shareAmount: parseInt(order.shareAmount),
      pricePerShare: parseInt(order.pricePerShare),
      isActive: order.isActive,
      createdAt: parseInt(order.createdAt),
    }));
  } catch (error) {
    console.error('获取房产挂单失败:', error);
    return [];
  }
}

export async function getOrdersBySeller(seller) {
  if (!contracts.marketplace) return [];
  
  try {
    const orders = await contracts.marketplace.methods.getOrdersBySeller(seller).call();
    return orders.map(order => ({
      orderId: parseInt(order.orderId),
      seller: order.seller,
      propertyAddress: order.propertyAddress,
      shareAmount: parseInt(order.shareAmount),
      pricePerShare: parseInt(order.pricePerShare),
      isActive: order.isActive,
      createdAt: parseInt(order.createdAt),
    })).filter(order => !isNaN(order.orderId) && order.isActive);
  } catch (error) {
    console.error('获取用户挂单失败:', error);
    return [];
  }
}

export async function getAllowance(propertyAddress, owner) {
  if (!web3) return '0';
  
  try {
    const contract = new web3.eth.Contract(TOKEN_PROXY_ABI, propertyAddress);
    const allowance = await contract.methods.allowance(owner, CONTRACT_ADDRESSES.marketplace).call();
    return allowance;
  } catch (error) {
    console.error('获取授权失败:', error);
    return '0';
  }
}

export function getPropertyById(propertyId) {
  const userAddedProperties = getUserAddedProperties();
  const defaultProperties = {
    FR001: {
      id: 'FR001',
      propertyAddress: '北京·南锣鼓巷四合院',
      area: 280,
      value: '14',
      share: 20000,
      availableShare: 3000,
      name: '北京四合院',
      symbol: 'FR001',
      progress: 85,
      yearBuilt: 1890,
      location: '北京市东城区南锣鼓巷',
      type: '四合院',
      floors: 1,
      rooms: 8,
      description: '位于北京中轴线东侧，毗邻钟鼓楼，是一座保存完好的清代四合院建筑。占地面积约280平方米，拥有八间主要房间，是传统北京民居的典范。',
      features: ['历史建筑', '文化遗产', '市中心地段', '独门独院'],
      images: [
        'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800&h=450&fit=crop',
        'https://images.unsplash.com/photo-1521401830884-6c03c1c87ebb?w=800&h=450&fit=crop',
      ]
    },
    FR002: {
      id: 'FR002',
      propertyAddress: '苏州·留园景观房',
      area: 180,
      value: '7.5',
      share: 15000,
      availableShare: 5000,
      name: '留园景观房',
      symbol: 'FR002',
      progress: 60,
      yearBuilt: 1998,
      location: '苏州市姑苏区留园路',
      type: '景观公寓',
      floors: 3,
      rooms: 4,
      description: '位于苏州著名园林留园附近，可俯瞰园林美景。现代建筑与古典园林完美融合，是体验江南水乡生活的理想居所。',
      features: ['园林景观', '江南水乡', '精装修', '配套完善'],
      images: [
        'https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=800&h=450&fit=crop',
        'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=450&fit=crop',
      ]
    },
    FR003: {
      id: 'FR003',
      propertyAddress: '杭州·西湖畔别墅',
      area: 350,
      value: '16',
      share: 32000,
      availableShare: 17600,
      name: '西湖别墅',
      symbol: 'FR003',
      progress: 45,
      yearBuilt: 2000,
      location: '杭州市西湖区西湖路',
      type: '湖景别墅',
      floors: 2,
      rooms: 5,
      description: '位于杭州西湖畔，坐拥西湖美景。独栋别墅设计，私家庭院，是享受高品质生活的绝佳选择。',
      features: ['湖景别墅', '低密度', '私密性强', '自然景观'],
      images: [
        'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=450&fit=crop',
        'https://images.unsplash.com/photo-1546436527-71a4306e97e0?w=800&h=450&fit=crop',
      ]
    },
    FR004: {
      id: 'FR004',
      propertyAddress: '上海·老洋房',
      area: 220,
      value: '22.5',
      share: 45000,
      availableShare: 27000,
      name: '上海老洋房',
      symbol: 'FR004',
      progress: 40,
      yearBuilt: 1930,
      location: '上海市徐汇区武康路',
      type: '历史建筑',
      floors: 3,
      rooms: 5,
      description: '位于上海徐汇区历史街区，是一座保存完好的民国时期老洋房。融合中西建筑风格，具有极高的历史价值和收藏价值。',
      features: ['历史建筑', '文化遗产', '市中心地段', '独门独院'],
      images: [
        'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800&h=450&fit=crop',
        'https://images.unsplash.com/photo-1521401830884-6c03c1c87ebb?w=800&h=450&fit=crop',
      ]
    },
    FR005: {
      id: 'FR005',
      propertyAddress: '上海·外滩',
      area: 280,
      value: '14',
      share: 100,
      availableShare: 0,
      name: '上海外滩',
      symbol: 'FR005',
      progress: 100,
      yearBuilt: 1920,
      location: '上海市黄浦区中山东一路',
      type: '商业地产',
      floors: 6,
      rooms: 0,
      description: '位于上海外滩核心地段，是一栋具有历史意义的建筑。作为上海的标志性区域，拥有极高的商业价值和投资潜力。',
      features: ['商业核心', '地标建筑', '高回报率', '稳定收益'],
      images: [
        'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&h=450&fit=crop',
        'https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?w=800&h=450&fit=crop',
      ]
    },
    FR006: {
      id: 'FR006',
      propertyAddress: '上海·虹桥机场',
      area: 5000,
      value: '50',
      share: 100000,
      availableShare: 98000,
      name: '虹桥机场',
      symbol: 'FR006',
      progress: 2,
      yearBuilt: 1923,
      location: '上海市长宁区虹桥路',
      type: '商业地产',
      floors: 5,
      rooms: 0,
      description: '上海虹桥国际机场是中国主要的航空枢纽之一，位于上海市中心西部。作为长三角地区重要的交通枢纽，具有极高的投资价值和稳定的收益预期。',
      features: ['交通枢纽', '商业核心', '高回报率', '稳定收益'],
      images: [
        'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&h=450&fit=crop',
        'https://images.unsplash.com/photo-1544620347-c4fd215305ad?w=800&h=450&fit=crop',
      ]
    }
  };
  
  // 合并默认房产和用户添加的房产
  const allProperties = { ...defaultProperties, ...userAddedProperties };
  
  // 为用户添加的房产补充默认字段
  if (userAddedProperties[propertyId] && !userAddedProperties[propertyId].images) {
    userAddedProperties[propertyId].images = [
      'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800&h=450&fit=crop',
      'https://images.unsplash.com/photo-1544620347-c4fd215305ad?w=800&h=450&fit=crop',
    ];
    userAddedProperties[propertyId].availableShare = userAddedProperties[propertyId].share || 100;
    userAddedProperties[propertyId].yearBuilt = userAddedProperties[propertyId].yearBuilt || 2024;
    userAddedProperties[propertyId].location = userAddedProperties[propertyId].location || userAddedProperties[propertyId].propertyAddress;
    userAddedProperties[propertyId].type = userAddedProperties[propertyId].type || '住宅';
    userAddedProperties[propertyId].floors = userAddedProperties[propertyId].floors || 1;
    userAddedProperties[propertyId].rooms = userAddedProperties[propertyId].rooms || 3;
    userAddedProperties[propertyId].description = userAddedProperties[propertyId].description || `${userAddedProperties[propertyId].propertyAddress}是一处优质的房产资产。`;
    userAddedProperties[propertyId].features = userAddedProperties[propertyId].features || ['优质资产', '投资价值'];
  }
  
  return allProperties[propertyId];
}

export async function getMarketPrice(propertyAddress) {
  if (!contracts.marketplace) return null;
  
  try {
    const orders = await contracts.marketplace.methods.getOrdersByProperty(propertyAddress).call();
    if (!orders || orders.length === 0) return null;
    
    const activeOrders = orders.filter(order => order.isActive);
    if (activeOrders.length === 0) return null;
    
    const prices = activeOrders.map(order => parseInt(order.pricePerShare));
    return Math.min(...prices);
  } catch (error) {
    console.error('获取市场价格失败:', error);
    return null;
  }
}

export async function calculatePortfolioReturn() {
  if (!currentAccount || !web3) {
    return { 
      roi: 0, 
      capitalGain: 0, 
      holdingIncome: 0, 
      totalTransactionCost: 0,
      fundOpportunityCost: 0,
      netProfit: 0,
      totalValue: 0, 
      costBasis: 0,
      gasCost: 0,
      platformFee: 0,
      hasMarketData: false, 
      hasShares: false 
    };
  }
  
  try {
    const allProperties = await getAllProperties();
    const ownerProperties = await getOwnerProperties(currentAccount);
    
    const allPropertyAddresses = new Set();
    allProperties.forEach(p => allPropertyAddresses.add(p.address));
    ownerProperties.forEach(p => allPropertyAddresses.add(p.address));
    
    const activeOrders = await getActiveOrders();
    activeOrders.forEach(order => allPropertyAddresses.add(order.propertyAddress));
    
    let totalCapitalGain = 0;
    let totalHoldingIncome = 0;
    let totalTransactionCost = 0;
    let totalFundOpportunityCost = 0;
    let totalCostBasis = 0;
    let totalMarketValue = 0;
    let totalGasCost = 0;
    let totalPlatformFee = 0;
    let hasMarketData = false;
    let hasShares = false;
    
    for (const address of allPropertyAddresses) {
      const propertyInfo = await getPropertyInfo(address);
      if (!propertyInfo) continue;
      
      const userShare = parseInt(propertyInfo.userShare);
      if (userShare <= 0) continue;
      
      hasShares = true;
      
      const marketPrice = await getMarketPrice(address);
      const valuationPrice = parseFloat(propertyInfo.value) / propertyInfo.share;
      
      const secondaryPrice = marketPrice ? marketPrice / 1e18 : valuationPrice;
      const primaryPrice = valuationPrice;
      
      const capitalGain = (secondaryPrice - primaryPrice) * userShare;
      
      const holdingIncome = primaryPrice * userShare * ROI_CONFIG.dividendRate;
      
      const platformFee = secondaryPrice * userShare * ROI_CONFIG.platformFeeRate;
      const gasCost = ROI_CONFIG.estimatedGasCost;
      const transactionCost = platformFee + gasCost;
      
      const fundOpportunityCost = primaryPrice * userShare * ROI_CONFIG.fundOpportunityCostRate;
      
      const costBasis = primaryPrice * userShare;
      const marketValue = secondaryPrice * userShare;
      
      totalCapitalGain += capitalGain;
      totalHoldingIncome += holdingIncome;
      totalTransactionCost += transactionCost;
      totalFundOpportunityCost += fundOpportunityCost;
      totalCostBasis += costBasis;
      totalMarketValue += marketValue;
      totalGasCost += gasCost;
      totalPlatformFee += platformFee;
      
      if (marketPrice) {
        hasMarketData = true;
      }
    }
    
    const netProfit = totalCapitalGain + totalHoldingIncome - totalTransactionCost;
    const totalCost = totalCostBasis + totalFundOpportunityCost;
    const roi = totalCost > 0 ? (netProfit / totalCost * 100) : 0;
    
    return {
      roi,
      capitalGain: totalCapitalGain,
      holdingIncome: totalHoldingIncome,
      totalTransactionCost,
      fundOpportunityCost: totalFundOpportunityCost,
      netProfit,
      totalValue: totalMarketValue,
      costBasis: totalCostBasis,
      gasCost: totalGasCost,
      platformFee: totalPlatformFee,
      hasMarketData,
      hasShares
    };
  } catch (error) {
    console.error('计算综合收益率失败:', error);
    return { 
      roi: 0, 
      capitalGain: 0, 
      holdingIncome: 0, 
      totalTransactionCost: 0,
      fundOpportunityCost: 0,
      netProfit: 0,
      totalValue: 0, 
      costBasis: 0,
      gasCost: 0,
      platformFee: 0,
      hasMarketData: false, 
      hasShares: false 
    };
  }
}

export async function calculatePropertyReturn(propertyAddress) {
  if (!currentAccount || !web3) {
    return { roi: 0, capitalGain: 0, holdingIncome: 0, transactionCost: 0, fundOpportunityCost: 0, netProfit: 0, currentValue: 0, costBasis: 0, gasCost: 0, platformFee: 0, hasMarketData: false };
  }
  
  try {
    const propertyInfo = await getPropertyInfo(propertyAddress);
    if (!propertyInfo || !propertyInfo.userShare || propertyInfo.userShare === '0') {
      return { roi: 0, capitalGain: 0, holdingIncome: 0, transactionCost: 0, fundOpportunityCost: 0, netProfit: 0, currentValue: 0, costBasis: 0, gasCost: 0, platformFee: 0, hasMarketData: false };
    }
    
    const userShare = parseInt(propertyInfo.userShare);
    if (userShare <= 0) {
      return { roi: 0, capitalGain: 0, holdingIncome: 0, transactionCost: 0, fundOpportunityCost: 0, netProfit: 0, currentValue: 0, costBasis: 0, gasCost: 0, platformFee: 0, hasMarketData: false };
    }
    
    const marketPrice = await getMarketPrice(propertyAddress);
    const valuationPrice = parseFloat(propertyInfo.value) / propertyInfo.share;
    
    const secondaryPrice = marketPrice ? marketPrice / 1e18 : valuationPrice;
    const primaryPrice = valuationPrice;
    
    const capitalGain = (secondaryPrice - primaryPrice) * userShare;
    const holdingIncome = primaryPrice * userShare * ROI_CONFIG.dividendRate;
    const platformFee = secondaryPrice * userShare * ROI_CONFIG.platformFeeRate;
    const gasCost = ROI_CONFIG.estimatedGasCost;
    const transactionCost = platformFee + gasCost;
    const fundOpportunityCost = primaryPrice * userShare * ROI_CONFIG.fundOpportunityCostRate;
    
    const costBasis = primaryPrice * userShare;
    const currentValue = secondaryPrice * userShare;
    const netProfit = capitalGain + holdingIncome - transactionCost;
    const totalCost = costBasis + fundOpportunityCost;
    const hasMarketData = !!marketPrice;
    const roi = totalCost > 0 ? (netProfit / totalCost * 100) : 0;
    
    return {
      roi,
      capitalGain,
      holdingIncome,
      transactionCost,
      fundOpportunityCost,
      netProfit,
      currentValue,
      costBasis,
      gasCost,
      platformFee,
      hasMarketData
    };
  } catch (error) {
    console.error('计算房产ROI失败:', error);
    return { roi: 0, currentValue: 0, costBasis: 0, netProfit: 0, gasCost: 0, platformFee: 0, hasMarketData: false };
  }
}
