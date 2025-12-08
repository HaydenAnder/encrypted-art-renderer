"use client";

import { ethers } from "ethers";
import {
  RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { FhevmInstance } from "@/fhevm/fhevmTypes";
import { FhevmDecryptionSignature } from "@/fhevm/FhevmDecryptionSignature";
import { GenericStringStorage } from "@/fhevm/GenericStringStorage";
import { EncryptedArtRendererAddresses } from "@/abi/EncryptedArtRendererAddresses";
import { EncryptedArtRendererABI } from "@/abi/EncryptedArtRendererABI";

export type ArtFeatures = {
  colorEncoding: bigint;
  symmetry: bigint;
  shapeIndex: bigint;
  textureDensity: bigint;
};

type EncryptedArtRendererInfoType = {
  abi: typeof EncryptedArtRendererABI.abi;
  address?: `0x${string}`;
  chainId?: number;
  chainName?: string;
};

function getEncryptedArtRendererByChainId(
  chainId: number | undefined
): EncryptedArtRendererInfoType {
  if (!chainId) {
    return { abi: EncryptedArtRendererABI.abi };
  }

  const entry =
    EncryptedArtRendererAddresses[
      chainId.toString() as keyof typeof EncryptedArtRendererAddresses
    ];

  if (!("address" in entry) || entry.address === ethers.ZeroAddress) {
    return { abi: EncryptedArtRendererABI.abi, chainId };
  }

  return {
    address: entry?.address as `0x${string}` | undefined,
    chainId: entry?.chainId ?? chainId,
    chainName: entry?.chainName,
    abi: EncryptedArtRendererABI.abi,
  };
}

export const useEncryptedArtRenderer = (parameters: {
  instance: FhevmInstance | undefined;
  fhevmDecryptionSignatureStorage: GenericStringStorage;
  eip1193Provider: ethers.Eip1193Provider | undefined;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  sameChain: RefObject<(chainId: number | undefined) => boolean>;
  sameSigner: RefObject<
    (ethersSigner: ethers.JsonRpcSigner | undefined) => boolean
  >;
}) => {
  const {
    instance,
    fhevmDecryptionSignatureStorage,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  } = parameters;

  const [message, setMessage] = useState<string>("");
  const [isMinting, setIsMinting] = useState<boolean>(false);
  const [isDecrypting, setIsDecrypting] = useState<boolean>(false);
  const [totalSupply, setTotalSupply] = useState<bigint | undefined>(undefined);

  const contractRef = useRef<EncryptedArtRendererInfoType | undefined>(
    undefined
  );
  const isMintingRef = useRef<boolean>(isMinting);
  const isDecryptingRef = useRef<boolean>(isDecrypting);

  const contract = useMemo(() => {
    const c = getEncryptedArtRendererByChainId(chainId);
    contractRef.current = c;

    if (chainId !== undefined && !c.address) {
      setMessage(
        `EncryptedArtRenderer deployment not found for chainId=${chainId}.`
      );
    } else if (chainId === undefined) {
      // Don't show error while chainId is still loading
      setMessage("");
    }

    return c;
  }, [chainId]);

  const isDeployed = useMemo(() => {
    if (!contract) {
      return undefined;
    }
    return (
      Boolean(contract.address) && contract.address !== ethers.ZeroAddress
    );
  }, [contract]);

  const canMint = useMemo(() => {
    return (
      contract.address &&
      instance &&
      ethersSigner &&
      !isMinting
    );
  }, [contract.address, instance, ethersSigner, isMinting]);

  const canDecrypt = useMemo(() => {
    return (
      contract.address &&
      instance &&
      ethersSigner &&
      !isDecrypting
    );
  }, [contract.address, instance, ethersSigner, isDecrypting]);

  const refreshTotalSupply = useCallback(() => {
    if (
      !contractRef.current ||
      !contractRef.current?.chainId ||
      !contractRef.current?.address ||
      !ethersReadonlyProvider
    ) {
      setTotalSupply(undefined);
      return;
    }

    const thisChainId = contractRef.current.chainId;
    const thisContractAddress = contractRef.current.address;

    const thisContract = new ethers.Contract(
      thisContractAddress,
      contractRef.current.abi,
      ethersReadonlyProvider
    );

    thisContract
      .totalSupply()
      .then((value: bigint) => {
        if (
          sameChain.current(thisChainId) &&
          thisContractAddress === contractRef.current?.address
        ) {
          setTotalSupply(value);
        }
      })
      .catch((e: unknown) => {
        setMessage("EncryptedArtRenderer.totalSupply() call failed! error=" + e);
      });
  }, [ethersReadonlyProvider, sameChain]);

  useEffect(() => {
    refreshTotalSupply();
  }, [refreshTotalSupply]);

  const mintArt = useCallback(
    async (params: {
      redWeight: number;
      greenWeight: number;
      blueWeight: number;
      shapeComplexity: number;
      symmetryPreference: number;
      textureDensity: number;
    }) => {
      if (isMintingRef.current) {
        return;
      }

      if (
        !contract.address ||
        !instance ||
        !ethersSigner ||
        !contract.chainId
      ) {
        return;
      }

      const thisChainId = chainId;
      const thisContractAddress = contract.address;
      const thisEthersSigner = ethersSigner;

      isMintingRef.current = true;
      setIsMinting(true);
      setMessage("Start encrypting parameters...");

      const run = async () => {
        const isStale = () =>
          thisContractAddress !== contractRef.current?.address ||
          !sameChain.current(thisChainId) ||
          !sameSigner.current(thisEthersSigner);

        try {
          await new Promise((resolve) => setTimeout(resolve, 100));

          const input = instance.createEncryptedInput(
            thisContractAddress,
            thisEthersSigner.address
          );
          input.add32(params.redWeight);
          input.add32(params.greenWeight);
          input.add32(params.blueWeight);
          input.add8(params.shapeComplexity);
          input.add32(params.symmetryPreference);
          input.add8(params.textureDensity);

          setMessage("Encrypting parameters...");
          const enc = await input.encrypt();

          if (isStale()) {
            setMessage("Ignore mint");
            return;
          }

          setMessage("Submitting transaction...");

          const thisContract = new ethers.Contract(
            thisContractAddress,
            contract.abi,
            thisEthersSigner
          );

          const inputProofs = Array.isArray(enc.inputProof)
            ? enc.inputProof
            : [enc.inputProof, enc.inputProof, enc.inputProof, enc.inputProof, enc.inputProof, enc.inputProof];

          const tx: ethers.TransactionResponse = await thisContract.mintArt(
            enc.handles[0],
            enc.handles[1],
            enc.handles[2],
            enc.handles[3],
            enc.handles[4],
            enc.handles[5],
            inputProofs
          );

          setMessage(`Waiting for tx:${tx.hash}...`);

          const receipt = await tx.wait();

          let tokenId: string | undefined = undefined;
          if (receipt?.logs) {
            const iface = new ethers.Interface([
              "event ArtMinted(uint256 indexed tokenId, address indexed minter)"
            ]);
            for (const log of receipt.logs) {
              try {
                const parsed = iface.parseLog(log);
                if (parsed && parsed.name === "ArtMinted") {
                  tokenId = parsed.args.tokenId.toString();
                  break;
                }
              } catch {
                // Not an ArtMinted event, continue
              }
            }
          }

          setMessage(
            `Mint completed! Token ID: ${tokenId ?? 'Unknown'}, status=${receipt?.status}`
          );

          if (isStale()) {
            setMessage("Ignore mint");
            return;
          }

          refreshTotalSupply();
        } catch (e) {
          setMessage(`Mint failed! ${e instanceof Error ? e.message : String(e)}`);
        } finally {
          isMintingRef.current = false;
          setIsMinting(false);
        }
      };

      run();
    },
    [
      ethersSigner,
      contract.address,
      contract.abi,
      instance,
      chainId,
      refreshTotalSupply,
      sameChain,
      sameSigner,
    ]
  );

  const decryptFeatures = useCallback(
    async (tokenId: number): Promise<ArtFeatures | null> => {
      if (isDecryptingRef.current) {
        return null;
      }

      if (!contract.address || !instance || !ethersSigner) {
        return null;
      }

      const thisChainId = chainId;
      const thisContractAddress = contract.address;
      const thisEthersSigner = ethersSigner;

      isDecryptingRef.current = true;
      setIsDecrypting(true);
      setMessage("Start decrypting features...");

      const run = async (): Promise<ArtFeatures | null> => {
        const isStale = () =>
          thisContractAddress !== contractRef.current?.address ||
          !sameChain.current(thisChainId) ||
          !sameSigner.current(thisEthersSigner);

        try {
          const thisContract = new ethers.Contract(
            thisContractAddress,
            contract.abi,
            ethersReadonlyProvider || thisEthersSigner
          );

          const [features32, features8] = await thisContract.getEncryptedFeatures(
            tokenId
          );

          if (isStale()) {
            return null;
          }

          const sig: FhevmDecryptionSignature | null =
            await FhevmDecryptionSignature.loadOrSign(
              instance,
              [thisContractAddress],
              thisEthersSigner,
              fhevmDecryptionSignatureStorage
            );

          if (!sig) {
            setMessage("Unable to build FHEVM decryption signature");
            return null;
          }

          if (isStale()) {
            return null;
          }

          setMessage("Decrypting features...");

          const results = await instance.userDecrypt(
            [
              { handle: features32[0], contractAddress: thisContractAddress },
              { handle: features32[1], contractAddress: thisContractAddress },
              { handle: features8[0], contractAddress: thisContractAddress },
              { handle: features8[1], contractAddress: thisContractAddress },
            ],
            sig.privateKey,
            sig.publicKey,
            sig.signature,
            sig.contractAddresses,
            sig.userAddress,
            sig.startTimestamp,
            sig.durationDays
          );

          if (isStale()) {
            return null;
          }

          setMessage("Decryption completed!");

          return {
            colorEncoding: results[features32[0]] as bigint,
            symmetry: results[features32[1]] as bigint,
            shapeIndex: results[features8[0]] as bigint,
            textureDensity: results[features8[1]] as bigint,
          };
        } catch (e) {
          setMessage(
            `Decryption failed! ${e instanceof Error ? e.message : String(e)}`
          );
          return null;
        } finally {
          isDecryptingRef.current = false;
          setIsDecrypting(false);
        }
      };

      return run();
    },
    [
      fhevmDecryptionSignatureStorage,
      ethersSigner,
      contract.address,
      contract.abi,
      instance,
      chainId,
      ethersReadonlyProvider,
      sameChain,
      sameSigner,
    ]
  );

  return {
    contractAddress: contract.address,
    canMint,
    canDecrypt,
    mintArt,
    decryptFeatures,
    message,
    isMinting,
    isDecrypting,
    isDeployed,
    totalSupply,
    refreshTotalSupply,
  };
};

