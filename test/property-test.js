const { expect } = require("chai");

describe("TokenFactory", function () {
  let TokenLogic, tokenLogic;
  let TokenFactory, tokenFactory;
  let owner, addr1;

  beforeEach(async function () {
    TokenLogic = await ethers.getContractFactory("TokenLogic");
    TokenFactory = await ethers.getContractFactory("TokenFactory");
    
    [owner, addr1] = await ethers.getSigners();
    
    tokenLogic = await TokenLogic.deploy();
    await tokenLogic.waitForDeployment();
    
    tokenFactory = await TokenFactory.deploy(tokenLogic.target);
    await tokenFactory.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right logic address", async function () {
      expect(await tokenFactory.logicAddress()).to.equal(tokenLogic.target);
    });
  });

  describe("addProperty", function () {
    it("Should add a new property", async function () {
      const initialOwner = owner.address;
      const id = "FR001";
      const address = "北京故宫";
      const area = 1000;
      const value = ethers.parseEther("100");
      const share = 100;

      await expect(tokenFactory.addProperty(initialOwner, id, address, area, value, share))
        .to.emit(tokenFactory, "PropertyAdded");

      const length = await tokenFactory.getAllPropertiesLength();
      expect(length).to.equal(1);
    });

    it("Should add property with correct parameters", async function () {
      const initialOwner = owner.address;
      const id = "FR002";
      const address = "上海外滩";
      const area = 280;
      const value = ethers.parseEther("14");
      const share = 100;

      await tokenFactory.addProperty(initialOwner, id, address, area, value, share);

      const propertyAddr = await tokenFactory.allProperties(0);
      const tokenProxy = await ethers.getContractAt("TokenProxy", propertyAddr);
      
      expect(await tokenProxy.id()).to.equal(id);
      expect(await tokenProxy.i_address()).to.equal(address);
      expect(await tokenProxy.area()).to.equal(area);
      expect(await tokenProxy.value()).to.equal(value);
      expect(await tokenProxy.share()).to.equal(share);
    });
  });
});
