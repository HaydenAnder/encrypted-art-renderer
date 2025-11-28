import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy } = hre.deployments;

  const deployedEncryptedArtRenderer = await deploy("EncryptedArtRenderer", {
    from: deployer,
    log: true,
  });

  console.log(`EncryptedArtRenderer contract: `, deployedEncryptedArtRenderer.address);
};
export default func;
func.id = "deploy_encryptedArtRenderer"; // id required to prevent reexecution
func.tags = ["EncryptedArtRenderer"];


