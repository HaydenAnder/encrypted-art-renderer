import { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";
import { ethers, fhevm } from "hardhat";
import { EncryptedArtRenderer, EncryptedArtRenderer__factory } from "../types";
import { expect } from "chai";
import { FhevmType } from "@fhevm/hardhat-plugin";

type Signers = {
  deployer: HardhatEthersSigner;
  alice: HardhatEthersSigner;
  bob: HardhatEthersSigner;
};

async function deployFixture() {
  const factory = (await ethers.getContractFactory("EncryptedArtRenderer")) as EncryptedArtRenderer__factory;
  const contract = (await factory.deploy()) as EncryptedArtRenderer;
  const contractAddress = await contract.getAddress();

  return { contract, contractAddress };
}

describe("EncryptedArtRenderer", function () {
  let signers: Signers;
  let contract: EncryptedArtRenderer;
  let contractAddress: string;

  before(async function () {
    const ethSigners: HardhatEthersSigner[] = await ethers.getSigners();
    signers = { deployer: ethSigners[0], alice: ethSigners[1], bob: ethSigners[2] };
  });

  beforeEach(async function () {
    // Check whether the tests are running against an FHEVM mock environment
    if (!fhevm.isMock) {
      console.warn(`This hardhat test suite cannot run on Sepolia Testnet`);
      this.skip();
    }

    ({ contract, contractAddress } = await deployFixture());
  });

  it("should have zero total supply after deployment", async function () {
    const totalSupply = await contract.totalSupply();
    expect(totalSupply).to.eq(0n);
  });

  it("should mint a new art NFT with encrypted features", async function () {
    // Prepare encrypted input parameters
    const redWeight = 50;      // 0-100
    const greenWeight = 30;    // 0-100
    const blueWeight = 20;      // 0-100
    const shapeComplexity = 128; // 0-255
    const symmetryPreference = 75; // 0-100
    const textureDensity = 200;    // 0-255

    // Create encrypted input
    const encryptedInput = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(redWeight)
      .add32(greenWeight)
      .add32(blueWeight)
      .add8(shapeComplexity)
      .add32(symmetryPreference)
      .add8(textureDensity)
      .encrypt();

    // Mint the art NFT
    // inputProof from createEncryptedInput is already an array when multiple inputs are added
    // Each element corresponds to the proof for each handle in order
    const inputProofs = Array.isArray(encryptedInput.inputProof) 
      ? encryptedInput.inputProof 
      : [encryptedInput.inputProof, encryptedInput.inputProof, encryptedInput.inputProof, 
         encryptedInput.inputProof, encryptedInput.inputProof, encryptedInput.inputProof];
    const tx = await contract
      .connect(signers.alice)
      .mintArt(
        encryptedInput.handles[0],   // redWeight
        encryptedInput.handles[1],   // greenWeight
        encryptedInput.handles[2],   // blueWeight
        encryptedInput.handles[3],   // shapeComplexity
        encryptedInput.handles[4],   // symmetryPreference
        encryptedInput.handles[5],   // textureDensity
        inputProofs
      );
    const receipt = await tx.wait();

    // Check total supply increased
    const totalSupply = await contract.totalSupply();
    expect(totalSupply).to.eq(1n);

    // Check minter
    const minter = await contract.getMinter(0);
    expect(minter).to.eq(signers.alice.address);

    // Check mint timestamp
    const mintTimestamp = await contract.getMintTimestamp(0);
    expect(mintTimestamp).to.be.gt(0n);
  });

  it("should retrieve encrypted features for a minted token", async function () {
    // Mint a token first
    const redWeight = 40;
    const greenWeight = 40;
    const blueWeight = 20;
    const shapeComplexity = 100;
    const symmetryPreference = 50;
    const textureDensity = 150;

    const encryptedInput = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(redWeight)
      .add32(greenWeight)
      .add32(blueWeight)
      .add8(shapeComplexity)
      .add32(symmetryPreference)
      .add8(textureDensity)
      .encrypt();

    const inputProofs = Array.isArray(encryptedInput.inputProof) 
      ? encryptedInput.inputProof 
      : [encryptedInput.inputProof, encryptedInput.inputProof, encryptedInput.inputProof, 
         encryptedInput.inputProof, encryptedInput.inputProof, encryptedInput.inputProof];
    await contract
      .connect(signers.alice)
      .mintArt(
        encryptedInput.handles[0],
        encryptedInput.handles[1],
        encryptedInput.handles[2],
        encryptedInput.handles[3],
        encryptedInput.handles[4],
        encryptedInput.handles[5],
        inputProofs
      )
      .then((tx) => tx.wait());

    // Retrieve encrypted features
    const [features32, features8] = await contract.getEncryptedFeatures(0);

    // Features should not be zero hash (uninitialized)
    expect(features32[0]).to.not.eq(ethers.ZeroHash); // color encoding
    expect(features32[1]).to.not.eq(ethers.ZeroHash); // symmetry
    expect(features8[0]).to.not.eq(ethers.ZeroHash);  // shape index
    expect(features8[1]).to.not.eq(ethers.ZeroHash);  // texture density
  });

  it("should allow decryption of encrypted features by minter", async function () {
    // Mint a token
    const redWeight = 60;
    const greenWeight = 20;
    const blueWeight = 20;
    const shapeComplexity = 180;
    const symmetryPreference = 80;
    const textureDensity = 220;

    const encryptedInput = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(redWeight)
      .add32(greenWeight)
      .add32(blueWeight)
      .add8(shapeComplexity)
      .add32(symmetryPreference)
      .add8(textureDensity)
      .encrypt();

    const inputProofs = Array.isArray(encryptedInput.inputProof) 
      ? encryptedInput.inputProof 
      : [encryptedInput.inputProof, encryptedInput.inputProof, encryptedInput.inputProof, 
         encryptedInput.inputProof, encryptedInput.inputProof, encryptedInput.inputProof];
    await contract
      .connect(signers.alice)
      .mintArt(
        encryptedInput.handles[0],
        encryptedInput.handles[1],
        encryptedInput.handles[2],
        encryptedInput.handles[3],
        encryptedInput.handles[4],
        encryptedInput.handles[5],
        inputProofs
      )
      .then((tx) => tx.wait());

    // Get encrypted features
    const [features32, features8] = await contract.getEncryptedFeatures(0);

    // Decrypt features (minter should have permission)
    const colorEncoding = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      features32[0],
      contractAddress,
      signers.alice
    );

    const symmetry = await fhevm.userDecryptEuint(
      FhevmType.euint32,
      features32[1],
      contractAddress,
      signers.alice
    );

    const shapeIndex = await fhevm.userDecryptEuint(
      FhevmType.euint8,
      features8[0],
      contractAddress,
      signers.alice
    );

    const finalTextureDensity = await fhevm.userDecryptEuint(
      FhevmType.euint8,
      features8[1],
      contractAddress,
      signers.alice
    );

    // Decrypted values should be valid (non-negative)
    expect(colorEncoding).to.be.gte(0n);
    expect(symmetry).to.be.gte(0n);
    expect(shapeIndex).to.be.gte(0n);
    expect(finalTextureDensity).to.be.gte(0n);
  });

  it("should revert when querying non-existent token", async function () {
    await expect(contract.getEncryptedFeatures(999)).to.be.revertedWith("Token does not exist");
    await expect(contract.getMinter(999)).to.be.revertedWith("Token does not exist");
    await expect(contract.getMintTimestamp(999)).to.be.revertedWith("Token does not exist");
  });

  it("should mint multiple tokens with different features", async function () {
    // Mint first token
    const input1 = await fhevm
      .createEncryptedInput(contractAddress, signers.alice.address)
      .add32(50)
      .add32(30)
      .add32(20)
      .add8(100)
      .add32(50)
      .add8(150)
      .encrypt();

    const inputProofs1 = Array.isArray(input1.inputProof) 
      ? input1.inputProof 
      : [input1.inputProof, input1.inputProof, input1.inputProof, 
         input1.inputProof, input1.inputProof, input1.inputProof];
    await contract
      .connect(signers.alice)
      .mintArt(
        input1.handles[0],
        input1.handles[1],
        input1.handles[2],
        input1.handles[3],
        input1.handles[4],
        input1.handles[5],
        inputProofs1
      )
      .then((tx) => tx.wait());

    // Mint second token
    const input2 = await fhevm
      .createEncryptedInput(contractAddress, signers.bob.address)
      .add32(80)
      .add32(10)
      .add32(10)
      .add8(200)
      .add32(90)
      .add8(250)
      .encrypt();

    const inputProofs2 = Array.isArray(input2.inputProof) 
      ? input2.inputProof 
      : [input2.inputProof, input2.inputProof, input2.inputProof, 
         input2.inputProof, input2.inputProof, input2.inputProof];
    await contract
      .connect(signers.bob)
      .mintArt(
        input2.handles[0],
        input2.handles[1],
        input2.handles[2],
        input2.handles[3],
        input2.handles[4],
        input2.handles[5],
        inputProofs2
      )
      .then((tx) => tx.wait());

    // Check total supply
    const totalSupply = await contract.totalSupply();
    expect(totalSupply).to.eq(2n);

    // Check minters
    const minter0 = await contract.getMinter(0);
    const minter1 = await contract.getMinter(1);
    expect(minter0).to.eq(signers.alice.address);
    expect(minter1).to.eq(signers.bob.address);
  });
});

