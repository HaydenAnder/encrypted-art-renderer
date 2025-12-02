"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMetaMaskEthersSigner } from "@/hooks/metamask/useMetaMaskEthersSigner";
import { useMemo } from "react";

export function Navigation() {
  const pathname = usePathname();
  const { isConnected, accounts, connect, chainId } = useMetaMaskEthersSigner();

  const shortAddress = useMemo(() => {
    if (!accounts || accounts.length === 0) return null;
    const addr = accounts[0];
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  }, [accounts]);

  const networkName = useMemo(() => {
    if (chainId === 31337) return "Hardhat";
    if (chainId === 11155111) return "Sepolia";
    return chainId ? `Chain ${chainId}` : "Unknown";
  }, [chainId]);

  return (
    <nav className="sticky top-0 z-50 glass-strong border-b border-border/50">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center gap-6 md:gap-10">
            <Link
              href="/"
              className={`text-xl font-bold transition-all ${
                pathname === "/"
                  ? "text-gradient"
                  : "text-foreground hover:text-primary"
              }`}
            >
              EAR
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <Link
                href="/mint"
                className={`text-sm font-medium transition-all relative ${
                  pathname === "/mint"
                    ? "text-primary"
                    : "text-foreground hover:text-primary"
                }`}
              >
                Mint Art
                {pathname === "/mint" && (
                  <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-accent rounded-full" />
                )}
              </Link>
              <Link
                href="/collection"
                className={`text-sm font-medium transition-all relative ${
                  pathname === "/collection"
                    ? "text-primary"
                    : "text-foreground hover:text-primary"
                }`}
              >
                My Collection
                {pathname === "/collection" && (
                  <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-accent rounded-full" />
                )}
              </Link>
              <Link
                href="/traits"
                className={`text-sm font-medium transition-all relative ${
                  pathname === "/traits"
                    ? "text-primary"
                    : "text-foreground hover:text-primary"
                }`}
              >
                Trait Set
                {pathname === "/traits" && (
                  <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-accent rounded-full" />
                )}
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isConnected && shortAddress && (
              <div className="hidden md:flex items-center gap-3 px-4 py-2 rounded-lg glass text-sm">
                <span className="px-2 py-1 rounded bg-primary/10 text-primary text-xs font-medium">
                  {networkName}
                </span>
                <span className="font-mono text-foreground">{shortAddress}</span>
              </div>
            )}
            <button
              onClick={connect}
              disabled={isConnected}
              className={`px-6 py-2.5 rounded-lg font-medium transition-all ${
                isConnected
                  ? "glass text-foreground cursor-default"
                  : "btn-primary"
              }`}
            >
              {isConnected ? "Connected" : "Connect Wallet"}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

