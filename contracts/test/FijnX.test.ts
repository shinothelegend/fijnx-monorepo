import { ethers } from "hardhat";
import { expect } from "chai";
import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";

describe("FijnX Suite", function () {
  // ─── Fixture ────────────────────────────────────────────────────────────────
  async function deployFijnXFixture() {
    const [owner, sme, investor1, investor2, seller] = await ethers.getSigners();

    // Deploy stablecoin
    const StableFactory = await ethers.getContractFactory("FijnXStable");
    const stable = await StableFactory.deploy();

    // Deploy core contracts
    const RecFactory = await ethers.getContractFactory("ReceivableNFT");
    const receivable = await RecFactory.deploy(await stable.getAddress());

    const LCFactory = await ethers.getContractFactory("LetterOfCredit");
    const lc = await LCFactory.deploy(await stable.getAddress());

    const ScoreFactory = await ethers.getContractFactory("CreditScore");
    const score = await ScoreFactory.deploy();

    // Mint test tokens
    const MILLION = ethers.parseUnits("1000000", 6);
    await stable.mint(sme.address, MILLION);
    await stable.mint(investor1.address, MILLION);
    await stable.mint(investor2.address, MILLION);

    return { stable, receivable, lc, score, owner, sme, investor1, investor2, seller };
  }

  // ─── FijnXStable ────────────────────────────────────────────────────────────
  describe("FijnXStable", function () {
    it("should have correct name and symbol", async function () {
      const { stable } = await loadFixture(deployFijnXFixture);
      expect(await stable.name()).to.equal("FijnX AED Stablecoin");
      expect(await stable.symbol()).to.equal("fAED");
      expect(await stable.decimals()).to.equal(6);
    });

    it("should mint to target address (owner only)", async function () {
      const { stable, owner, sme } = await loadFixture(deployFijnXFixture);
      const amount = ethers.parseUnits("500", 6);
      await stable.connect(owner).mint(sme.address, amount);
      expect(await stable.balanceOf(sme.address)).to.be.gte(amount);
    });

    it("should reject mint from non-owner", async function () {
      const { stable, sme } = await loadFixture(deployFijnXFixture);
      await expect(
        stable.connect(sme).mint(sme.address, 1000)
      ).to.be.reverted;
    });
  });

  // ─── ReceivableNFT ──────────────────────────────────────────────────────────
  describe("ReceivableNFT", function () {
    it("should mint an invoice NFT with correct data", async function () {
      const { receivable, sme } = await loadFixture(deployFijnXFixture);
      const amount = ethers.parseUnits("50000", 6); // 50,000 fAED

      const tx = await receivable.connect(sme).mintInvoice(
        amount,
        945,   // 9.45% APY
        42,    // 42 days
        "QmTestHash123",
        "TechLogistics GMBH"
      );
      const receipt = await tx.wait();

      expect(await receivable.ownerOf(1)).to.equal(sme.address);

      const inv = await receivable.invoices(1);
      expect(inv.issuer).to.equal(sme.address);
      expect(inv.totalAmount).to.equal(amount);
      expect(inv.yieldBps).to.equal(945);
      expect(inv.maturityDays).to.equal(42);
      expect(inv.settled).to.equal(false);
      expect(inv.companyName).to.equal("TechLogistics GMBH");
    });

    it("should allow investors to buy fractions and fully fund an invoice", async function () {
      const { stable, receivable, sme, investor1, investor2 } = await loadFixture(deployFijnXFixture);
      const total = ethers.parseUnits("100000", 6); // 100k fAED

      // SME mints invoice
      await receivable.connect(sme).mintInvoice(total, 945, 42, "QmHash", "TestCorp");

      // Approve spending
      await stable.connect(investor1).approve(await receivable.getAddress(), total / 2n);
      await stable.connect(investor2).approve(await receivable.getAddress(), total / 2n);

      const smeBalanceBefore = await stable.balanceOf(sme.address);

      // Invest in halves
      await receivable.connect(investor1).buyFraction(1, total / 2n);
      await receivable.connect(investor2).buyFraction(1, total / 2n);

      // Invoice should be fully funded; capital released to SME
      const smeBalanceAfter = await stable.balanceOf(sme.address);
      expect(smeBalanceAfter - smeBalanceBefore).to.equal(total);

      expect(await receivable.fundingProgress(1)).to.equal(100);
    });

    it("should settle invoice and repay investors with yield", async function () {
      const { stable, receivable, sme, investor1 } = await loadFixture(deployFijnXFixture);
      const total = ethers.parseUnits("10000", 6); // 10k fAED

      await receivable.connect(sme).mintInvoice(total, 1000, 365, "QmHash", "TestCorp"); // 10% APY, 365 days

      await stable.connect(investor1).approve(await receivable.getAddress(), total);
      await receivable.connect(investor1).buyFraction(1, total);

      // SME approves repayment (principal + 10% yield for 365 days)
      const yield_ = (total * 1000n * 365n) / (10000n * 365n); // = 10% of total
      const repayment = total + yield_;
      await stable.connect(sme).approve(await receivable.getAddress(), repayment);

      const investorBefore = await stable.balanceOf(investor1.address);
      await receivable.connect(sme).settleInvoice(1);
      const investorAfter = await stable.balanceOf(investor1.address);

      expect(investorAfter - investorBefore).to.equal(repayment);
    });

    it("should reject overfunding", async function () {
      const { stable, receivable, sme, investor1 } = await loadFixture(deployFijnXFixture);
      const total = ethers.parseUnits("1000", 6);

      await receivable.connect(sme).mintInvoice(total, 500, 30, "QmHash", "TestCorp");
      await stable.connect(investor1).approve(await receivable.getAddress(), total * 2n);

      await expect(
        receivable.connect(investor1).buyFraction(1, total + 1n)
      ).to.be.revertedWith("Would exceed invoice total");
    });
  });

  // ─── LetterOfCredit ─────────────────────────────────────────────────────────
  describe("LetterOfCredit", function () {
    it("should create an LC and escrow funds", async function () {
      const { stable, lc, investor1, seller } = await loadFixture(deployFijnXFixture);
      const amount = ethers.parseUnits("25000", 6);

      await stable.connect(investor1).approve(await lc.getAddress(), amount);
      const buyerBefore = await stable.balanceOf(investor1.address);

      await lc.connect(investor1).createLC(seller.address, amount, 30, "Electronics Import");

      const buyerAfter = await stable.balanceOf(investor1.address);
      expect(buyerBefore - buyerAfter).to.equal(amount);

      const lcIds = await lc.getBuyerLCs(investor1.address);
      expect(lcIds.length).to.equal(1);
    });

    it("should allow seller to submit docs and release payment", async function () {
      const { stable, lc, investor1, seller } = await loadFixture(deployFijnXFixture);
      const amount = ethers.parseUnits("10000", 6);

      await stable.connect(investor1).approve(await lc.getAddress(), amount);
      const tx = await lc.connect(investor1).createLC(seller.address, amount, 30, "Test Trade");
      const receipt = await tx.wait();

      const lcIds = await lc.getBuyerLCs(investor1.address);
      const lcId = lcIds[0];

      // Seller submits document hash (hash of their Bill of Lading)
      const docHash = ethers.keccak256(ethers.toUtf8Bytes("BillOfLading_ABC123"));
      await lc.connect(seller).submitDocuments(lcId, docHash);

      // Admin/oracle verifies
      await lc.verifyDocuments(lcId);

      const sellerBefore = await stable.balanceOf(seller.address);
      await lc.releasePayment(lcId);
      const sellerAfter = await stable.balanceOf(seller.address);

      expect(sellerAfter - sellerBefore).to.equal(amount);
    });

    it("should refund buyer if LC expires without docs", async function () {
      const { stable, lc, investor1, seller } = await loadFixture(deployFijnXFixture);
      const amount = ethers.parseUnits("5000", 6);

      await stable.connect(investor1).approve(await lc.getAddress(), amount);
      await lc.connect(investor1).createLC(seller.address, amount, 1, "Expiring LC");

      const lcIds = await lc.getBuyerLCs(investor1.address);
      const lcId = lcIds[0];

      // Fast-forward time past expiry
      await ethers.provider.send("evm_increaseTime", [2 * 24 * 60 * 60]); // 2 days
      await ethers.provider.send("evm_mine", []);

      const buyerBefore = await stable.balanceOf(investor1.address);
      await lc.refundBuyer(lcId);
      const buyerAfter = await stable.balanceOf(investor1.address);

      expect(buyerAfter - buyerBefore).to.equal(amount);
    });
  });

  // ─── CreditScore ────────────────────────────────────────────────────────────
  describe("CreditScore", function () {
    it("should increase score on on-time repayment", async function () {
      const { score, sme } = await loadFixture(deployFijnXFixture);
      await score.initializeWallet(sme.address);

      const dataBefore = await score.getScoreData(sme.address);
      const before = dataBefore.score;
      await score.recordRepayment(sme.address, true, ethers.parseUnits("50000", 6));
      const dataAfter = await score.getScoreData(sme.address);
      const after = dataAfter.score;

      expect(after).to.be.gt(before);
    });

    it("should decrease score on late repayment", async function () {
      const { score, sme } = await loadFixture(deployFijnXFixture);
      await score.adjustScore(sme.address, 600, "Setup");

      await score.recordRepayment(sme.address, false, 0);
      const data = await score.getScoreData(sme.address);
      expect(data.score).to.equal(550n);
    });

    it("should return correct score band labels", async function () {
      const { score, sme } = await loadFixture(deployFijnXFixture);
      await score.adjustScore(sme.address, 920, "Test AAA");
      expect(await score.getScoreBand(sme.address)).to.equal("AAA");

      await score.adjustScore(sme.address, 700, "Test A");
      expect(await score.getScoreBand(sme.address)).to.equal("A");
    });
  });
});
