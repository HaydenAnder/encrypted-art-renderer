"use client";

import { useEffect, useState, useCallback } from "react";
import { ethers } from "ethers";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";
import { useFhevm } from "@/fhevm/useFhevm";
import { useInMemoryStorage } from "@/hooks/useInMemoryStorage";
import { useEncryptedArtRenderer } from "@/hooks/useEncryptedArtRenderer";
import { EncryptedArtRendererAddresses } from "@/abi/EncryptedArtRendererAddresses";
import { EncryptedArtRendererABI } from "@/abi/EncryptedArtRendererABI";
import { ArtPreview } from "@/components/ArtPreview";

type NFTInfo = {
  tokenId: number;
  mintTimestamp: bigint;
  isDecrypted: boolean;
  decryptedFeatures?: {
    colorEncoding: bigint;
    symmetry: bigint;
    shapeIndex: bigint;
    textureDensity: bigint;
  };
};

export default function CollectionPage() {
  const { isConnected, connect, accounts, chainId, ethersReadonlyProvider, ethersSigner, sameChain, sameSigner, initialMockChains } = useMetaMaskEthersSigner();
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();
  const { provider } = useMetaMaskEthersSigner();
  
  const {
    instance: fhevmInstance,
    status: fhevmStatus,
  } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: isConnected,
  });

  const artRenderer = useEncryptedArtRenderer({
    instance: fhevmInstance,
    fhevmDecryptionSignatureStorage,
    eip1193Provider: provider,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  const [nfts, setNfts] = useState<NFTInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [decryptingTokenId, setDecryptingTokenId] = useState<number | null>(null);

  useEffect(() => {
    if (!isConnected || !accounts || accounts.length === 0 || !chainId || !ethersReadonlyProvider) {
      setNfts([]);
      return;
    }

    const loadNFTs = async () => {

      const contractInfo = EncryptedArtRendererAddresses[chainId.toString() as keyof typeof EncryptedArtRendererAddresses];
      if (!contractInfo || !contractInfo.address || contractInfo.address === ethers.ZeroAddress) {
        setNfts([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const contract = new ethers.Contract(
          contractInfo.address,
          EncryptedArtRendererABI.abi,
          ethersReadonlyProvider
        );

        const userAddress = accounts[0];
        const totalSupply = await contract.totalSupply();
        const nftList: NFTInfo[] = [];

        // Iterate through all token IDs from 0 to totalSupply - 1
        for (let i = 0; i < totalSupply; i++) {
          try {
            const tokenId = Number(i);
            // Use getMinter instead of ownerOf (contract doesn't inherit ERC721)
            const minter = await contract.getMinter(tokenId);
            if (minter.toLowerCase() === userAddress.toLowerCase()) {
              const mintTimestamp = await contract.getMintTimestamp(tokenId);
              
              // Check if decrypted features are stored locally
              const decryptedKey = `nft:${chainId}:${tokenId}:decrypted`;
              let isDecrypted = false;
              let decryptedFeatures: NFTInfo["decryptedFeatures"] | undefined = undefined;
              
              if (typeof window !== "undefined") {
                try {
                  const stored = localStorage.getItem(decryptedKey);
                  if (stored) {
                    const parsed = JSON.parse(stored);
                    isDecrypted = true;
                    decryptedFeatures = {
                      colorEncoding: BigInt(parsed.colorEncoding),
                      symmetry: BigInt(parsed.symmetry),
                      shapeIndex: BigInt(parsed.shapeIndex),
                      textureDensity: BigInt(parsed.textureDensity),
                    };
                  }
                } catch {
                  // Ignore parse errors
                }
              }
              
              nftList.push({
                tokenId,
                mintTimestamp,
                isDecrypted,
                decryptedFeatures,
              });
            }
          } catch (e) {
            // Token doesn't exist or error, skip
            console.warn(`Failed to check token ${i}:`, e);
          }
        }

        setNfts(nftList);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setIsLoading(false);
      }
    };

    loadNFTs();
  }, [isConnected, accounts, chainId, ethersReadonlyProvider]);

  const handleDecrypt = useCallback(async (tokenId: number) => {
    if (decryptingTokenId !== null) return;
    
    setDecryptingTokenId(tokenId);
    setError(null);

    try {
      const features = await artRenderer.decryptFeatures(tokenId);
      
      if (features) {
        // Save decrypted features to localStorage
        const decryptedKey = `nft:${chainId}:${tokenId}:decrypted`;
        if (typeof window !== "undefined") {
          localStorage.setItem(decryptedKey, JSON.stringify({
            colorEncoding: features.colorEncoding.toString(),
            symmetry: features.symmetry.toString(),
            shapeIndex: features.shapeIndex.toString(),
            textureDensity: features.textureDensity.toString(),
          }));
        }

        // Update NFT list
        setNfts(prev => prev.map(nft => 
          nft.tokenId === tokenId 
            ? { ...nft, isDecrypted: true, decryptedFeatures: features }
            : nft
        ));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setDecryptingTokenId(null);
    }
  }, [artRenderer, chainId, decryptingTokenId]);

  if (!isConnected) {
    return (
      <div className="min-h-screen">
        <Navigation />
        <main className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-xl mb-4">
              Please connect your wallet to view your collection
            </p>
            <button
              onClick={connect}
              className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium"
            >
              Connect Wallet
            </button>
          </div>
        </main>
      </div>
    );
  }

  const totalNFTs = nfts.length;
  const decryptedCount = nfts.filter(n => n.isDecrypted).length;
  const encryptedCount = totalNFTs - decryptedCount;

  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="container mx-auto px-4 py-12 max-w-7xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 text-gradient">My Collection</h1>
          <p className="text-lg text-foreground/90 max-w-2xl mx-auto">
            View and decrypt your encrypted art NFTs
          </p>
        </div>

        {isLoading && (
          <div className="text-center py-16">
            <div className="inline-block w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-foreground/80">Loading your NFTs...</p>
          </div>
        )}

        {error && (
          <div className="glass-strong p-6 rounded-xl mb-8 bg-error/10 border border-error/30">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-error" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-error font-medium">Error: {error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="glass-strong p-8 rounded-xl text-center card-hover">
            <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
              {totalNFTs}
            </div>
            <p className="text-lg font-semibold mb-1">Total NFTs</p>
            <p className="text-xs text-foreground/80">All your artworks</p>
          </div>
          <div className="glass-strong p-8 rounded-xl text-center card-hover">
            <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center text-success text-3xl font-bold mx-auto mb-4">
              {decryptedCount}
            </div>
            <p className="text-lg font-semibold mb-1">Decrypted</p>
            <p className="text-xs text-foreground/80">Revealed artworks</p>
          </div>
          <div className="glass-strong p-8 rounded-xl text-center card-hover">
            <div className="w-16 h-16 rounded-full bg-warning/20 flex items-center justify-center text-warning text-3xl font-bold mx-auto mb-4">
              {encryptedCount}
            </div>
            <p className="text-lg font-semibold mb-1">Encrypted</p>
            <p className="text-xs text-foreground/80">Waiting to decrypt</p>
          </div>
        </div>

        {totalNFTs === 0 && !isLoading && (
          <div className="mt-16 text-center">
            <div className="glass-strong p-12 rounded-xl max-w-md mx-auto">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-xl font-semibold mb-2">No NFTs found</p>
              <p className="text-foreground/80 mb-6">
                Mint your first encrypted art to get started!
              </p>
              <Link
                href="/mint"
                className="btn-primary inline-block"
              >
                Mint Art
              </Link>
            </div>
          </div>
        )}

        {totalNFTs > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {nfts.map((nft) => (
              <div key={nft.tokenId} className="glass-strong p-6 rounded-xl card-hover">
                <div className="aspect-square bg-secondary rounded-xl mb-6 overflow-hidden shadow-lg relative">
                  {nft.isDecrypted && nft.decryptedFeatures ? (
                    <ArtPreview
                      redWeight={Number((nft.decryptedFeatures.colorEncoding / BigInt(65536)) % BigInt(256))}
                      greenWeight={Number((nft.decryptedFeatures.colorEncoding / BigInt(256)) % BigInt(256))}
                      blueWeight={Number(nft.decryptedFeatures.colorEncoding % BigInt(256))}
                      shapeComplexity={Number(nft.decryptedFeatures.shapeIndex % BigInt(256))}
                      symmetryPreference={Number(nft.decryptedFeatures.symmetry % BigInt(101))}
                      textureDensity={Number(nft.decryptedFeatures.textureDensity % BigInt(256))}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10">
                      <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4">
                        <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <p className="text-sm font-medium text-foreground/80">Token #{nft.tokenId}</p>
                      <p className="text-xs text-muted-foreground mt-1">Encrypted</p>
                    </div>
                  )}
                  {nft.isDecrypted && (
                    <div className="absolute top-3 right-3">
                      <span className="px-2 py-1 rounded-full bg-success/20 text-success text-xs font-medium">
                        Decrypted
                      </span>
                    </div>
                  )}
                </div>
                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground/80">Token ID</span>
                    <span className="text-sm font-semibold font-mono">#{nft.tokenId}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground/80">Minted</span>
                    <span className="text-sm text-foreground">
                      {new Date(Number(nft.mintTimestamp) * 1000).toLocaleDateString()}
                    </span>
                  </div>
                  {nft.isDecrypted && nft.decryptedFeatures && (
                    <div className="pt-3 border-t border-border space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Color (RGB)</span>
                        <span className="font-mono text-foreground">
                          {Number((nft.decryptedFeatures.colorEncoding / BigInt(65536)) % BigInt(256))}, {Number((nft.decryptedFeatures.colorEncoding / BigInt(256)) % BigInt(256))}, {Number(nft.decryptedFeatures.colorEncoding % BigInt(256))}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Features</span>
                        <span className="font-mono text-foreground">
                          S:{Number(nft.decryptedFeatures.shapeIndex % BigInt(256))} | 
                          Sy:{Number(nft.decryptedFeatures.symmetry % BigInt(101))} | 
                          T:{Number(nft.decryptedFeatures.textureDensity % BigInt(256))}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                {!nft.isDecrypted && (
                  <button
                    onClick={() => handleDecrypt(nft.tokenId)}
                    disabled={decryptingTokenId === nft.tokenId || !artRenderer.canDecrypt || fhevmStatus !== "ready"}
                    className="btn-primary w-full"
                  >
                    {decryptingTokenId === nft.tokenId
                      ? "Decrypting..."
                      : "Decrypt Art"}
                  </button>
                )}
                {artRenderer.message && decryptingTokenId === nft.tokenId && (
                  <p className="text-xs text-foreground/80 mt-3 text-center">{artRenderer.message}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

