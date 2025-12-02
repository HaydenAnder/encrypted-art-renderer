"use client";

import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { ArtPreview } from "@/components/ArtPreview";
import { useFhevm } from "@/fhevm/useFhevm";
import { useInMemoryStorage } from "@/hooks/useInMemoryStorage";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";
import { useEncryptedArtRenderer } from "@/hooks/useEncryptedArtRenderer";

export default function MintPage() {
  const { storage: fhevmDecryptionSignatureStorage } = useInMemoryStorage();
  const {
    provider,
    chainId,
    accounts,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  const {
    instance: fhevmInstance,
    status: fhevmStatus,
    error: fhevmError,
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

  const [redWeight, setRedWeight] = useState(85);
  const [greenWeight, setGreenWeight] = useState(85);
  const [blueWeight, setBlueWeight] = useState(85);
  const [shapeComplexity, setShapeComplexity] = useState(128);
  const [symmetryPreference, setSymmetryPreference] = useState(50);
  const [textureDensity, setTextureDensity] = useState(150);

  if (!isConnected) {
    return (
      <div className="min-h-screen">
        <Navigation />
        <main className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-xl mb-4">Please connect your wallet to mint art</p>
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

  if (artRenderer.isDeployed === false && chainId !== undefined) {
    return (
      <div className="min-h-screen">
        <Navigation />
        <main className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-xl text-error">
              EncryptedArtRenderer contract not deployed on chain {chainId}
            </p>
          </div>
        </main>
      </div>
    );
  }

  const handleMint = async () => {
    await artRenderer.mintArt({
      redWeight,
      greenWeight,
      blueWeight,
      shapeComplexity,
      symmetryPreference,
      textureDensity,
    });
  };

  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="container mx-auto px-4 py-12 max-w-7xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 text-gradient">Mint Encrypted Art</h1>
          <p className="text-lg text-foreground/90 max-w-2xl mx-auto">
            Configure your artistic preferences and create a unique encrypted NFT
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="glass-strong p-8 rounded-xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                  </svg>
                </div>
                <h2 className="text-2xl font-semibold">Color Preferences</h2>
              </div>
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-foreground">
                      Red Weight
                    </label>
                    <span className="text-sm font-mono text-primary bg-primary/10 px-2 py-1 rounded">
                      {redWeight}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={redWeight}
                    onChange={(e) => setRedWeight(Number(e.target.value))}
                    className="input-range"
                    style={{ background: `linear-gradient(to right, hsl(var(--color-error)) 0%, hsl(var(--color-error)) ${(redWeight / 255) * 100}%, hsl(var(--bg-secondary)) ${(redWeight / 255) * 100}%, hsl(var(--bg-secondary)) 100%)` }}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-foreground">
                      Green Weight
                    </label>
                    <span className="text-sm font-mono text-success bg-success/10 px-2 py-1 rounded">
                      {greenWeight}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={greenWeight}
                    onChange={(e) => setGreenWeight(Number(e.target.value))}
                    className="input-range"
                    style={{ background: `linear-gradient(to right, hsl(var(--color-success)) 0%, hsl(var(--color-success)) ${(greenWeight / 255) * 100}%, hsl(var(--bg-secondary)) ${(greenWeight / 255) * 100}%, hsl(var(--bg-secondary)) 100%)` }}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-foreground">
                      Blue Weight
                    </label>
                    <span className="text-sm font-mono text-info bg-info/10 px-2 py-1 rounded">
                      {blueWeight}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={blueWeight}
                    onChange={(e) => setBlueWeight(Number(e.target.value))}
                    className="input-range"
                    style={{ background: `linear-gradient(to right, hsl(var(--color-info)) 0%, hsl(var(--color-info)) ${(blueWeight / 255) * 100}%, hsl(var(--bg-secondary)) ${(blueWeight / 255) * 100}%, hsl(var(--bg-secondary)) 100%)` }}
                  />
                </div>
                <div className="pt-4 border-t border-border">
                  <p className="text-xs text-foreground/80 leading-relaxed">
                    RGB values are independent. Higher values create more intense colors.
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-strong p-8 rounded-xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-semibold">Shape & Texture</h2>
              </div>
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-foreground">
                      Shape Complexity
                    </label>
                    <span className="text-sm font-mono text-primary bg-primary/10 px-2 py-1 rounded">
                      {shapeComplexity}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={shapeComplexity}
                    onChange={(e) => setShapeComplexity(Number(e.target.value))}
                    className="input-range"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-foreground">
                      Symmetry Preference
                    </label>
                    <span className="text-sm font-mono text-accent bg-accent/10 px-2 py-1 rounded">
                      {symmetryPreference}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={symmetryPreference}
                    onChange={(e) => setSymmetryPreference(Number(e.target.value))}
                    className="input-range"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-foreground">
                      Texture Density
                    </label>
                    <span className="text-sm font-mono text-primary bg-primary/10 px-2 py-1 rounded">
                      {textureDensity}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="255"
                    value={textureDensity}
                    onChange={(e) => setTextureDensity(Number(e.target.value))}
                    className="input-range"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass-strong p-8 rounded-xl">
              <h2 className="text-xl font-semibold mb-6">Status</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                  <span className="text-sm font-medium">FHEVM</span>
                  <span
                    className={`text-sm font-semibold px-3 py-1 rounded-full ${
                      fhevmStatus === "ready"
                        ? "bg-success/20 text-success"
                        : fhevmStatus === "error"
                        ? "bg-error/20 text-error"
                        : "bg-warning/20 text-warning"
                    }`}
                  >
                    {fhevmStatus}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                  <span className="text-sm font-medium">Contract</span>
                  <span className="text-xs font-mono text-foreground/80">
                    {artRenderer.contractAddress
                      ? `${artRenderer.contractAddress.slice(0, 6)}...${artRenderer.contractAddress.slice(-4)}`
                      : "Not deployed"}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                  <span className="text-sm font-medium">Total Supply</span>
                  <span className="text-sm font-semibold text-primary">
                    {artRenderer.totalSupply?.toString() ?? "Loading..."}
                  </span>
                </div>
              </div>
            </div>

            <div className="glass-strong p-8 rounded-xl">
              <h2 className="text-xl font-semibold mb-6">Preview</h2>
              <div className="aspect-square bg-secondary rounded-xl overflow-hidden shadow-lg mb-4">
                <ArtPreview
                  redWeight={redWeight}
                  greenWeight={greenWeight}
                  blueWeight={blueWeight}
                  shapeComplexity={shapeComplexity}
                  symmetryPreference={symmetryPreference}
                  textureDensity={textureDensity}
                />
              </div>
              <p className="text-xs text-foreground/80 text-center leading-relaxed">
                Preview based on your preferences. Final artwork will be generated by combining your preferences with encrypted random numbers on-chain, so the actual result may differ.
              </p>
            </div>

            <button
              onClick={handleMint}
              disabled={!artRenderer.canMint}
              className="btn-primary w-full text-lg"
            >
              {artRenderer.isMinting
                ? "Minting..."
                : artRenderer.canMint
                ? "Encrypt & Mint"
                : "Preparing..."}
            </button>

            {artRenderer.message && (
              <div className={`glass p-4 rounded-lg ${
                artRenderer.message.includes("Error") || artRenderer.message.includes("error")
                  ? "bg-error/10 border border-error/20"
                  : artRenderer.message.includes("completed") || artRenderer.message.includes("success")
                  ? "bg-success/10 border border-success/20"
                  : ""
              }`}>
                <p className="text-sm">{artRenderer.message}</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

