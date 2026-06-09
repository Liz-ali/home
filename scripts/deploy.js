async function main() {
  const TokenLogic = await ethers.getContractFactory("TokenLogic");
  const TokenFactory = await ethers.getContractFactory("TokenFactory");
  const Marketplace = await ethers.getContractFactory("Marketplace");

  console.log("Deploying TokenLogic...");
  const tokenLogic = await TokenLogic.deploy();
  console.log(`TokenLogic deployed to: ${tokenLogic.target}`);

  console.log("Deploying TokenFactory...");
  const tokenFactory = await TokenFactory.deploy(tokenLogic.target);
  console.log(`TokenFactory deployed to: ${tokenFactory.target}`);

  console.log("Deploying Marketplace...");
  const marketplace = await Marketplace.deploy();
  console.log(`Marketplace deployed to: ${marketplace.target}`);

  console.log("\n=== 合约部署完成 ===");
  console.log(`TokenLogic: ${tokenLogic.target}`);
  console.log(`TokenFactory: ${tokenFactory.target}`);
  console.log(`Marketplace: ${marketplace.target}`);
  console.log("\n请更新 frontend/src/utils/web3.js 中的合约地址");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });