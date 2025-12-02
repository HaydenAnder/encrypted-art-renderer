"use client";

import { Navigation } from "@/components/Navigation";

export default function TraitsPage() {
  return (
    <div className="min-h-screen">
      <Navigation />
      <main className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 text-gradient">Trait Set</h1>
          <p className="text-lg text-foreground/90 max-w-2xl mx-auto">
            Understand how each feature affects your encrypted artwork
          </p>
        </div>

        <div className="space-y-8">
          <div className="glass-strong p-8 rounded-xl card-hover">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-lg bg-error/10 flex items-center justify-center flex-shrink-0">
                <div className="w-6 h-6 rounded-full bg-error" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-1">Color Preferences</h2>
                <p className="text-sm text-foreground/80">RGB weight values (0-255)</p>
              </div>
            </div>
            <p className="text-foreground/85 mb-6 leading-relaxed">
              Control the color intensity of your artwork through RGB weight values. Each color channel is independent, allowing you to create unique color combinations.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg bg-secondary/50">
                <p className="text-sm font-semibold text-error mb-1">Red Weight</p>
                <p className="text-xs text-foreground/75">0-255 (euint32)</p>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50">
                <p className="text-sm font-semibold text-success mb-1">Green Weight</p>
                <p className="text-xs text-foreground/75">0-255 (euint32)</p>
              </div>
              <div className="p-4 rounded-lg bg-secondary/50">
                <p className="text-sm font-semibold text-info mb-1">Blue Weight</p>
                <p className="text-xs text-foreground/75">0-255 (euint32)</p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Values are independent - higher values create more intense colors
              </p>
            </div>
          </div>

          <div className="glass-strong p-8 rounded-xl card-hover">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-1">Shape Complexity</h2>
                <p className="text-sm text-foreground/80">Range: 0-255 (euint8)</p>
              </div>
            </div>
            <p className="text-foreground/85 mb-4 leading-relaxed">
              Determines the complexity of geometric shapes in the artwork. Higher values create more intricate and varied shapes.
            </p>
            <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
              <p className="text-sm">
                <span className="font-semibold">Effect:</span> Higher values create more complex shapes with greater variation
              </p>
            </div>
          </div>

          <div className="glass-strong p-8 rounded-xl card-hover">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-1">Symmetry Preference</h2>
                <p className="text-sm text-foreground/80">Range: 0-100 (euint32)</p>
              </div>
            </div>
            <p className="text-foreground/85 mb-4 leading-relaxed">
              Controls the symmetry level of the generated artwork. Higher values create more symmetric and balanced patterns.
            </p>
            <div className="p-4 rounded-lg bg-accent/5 border border-accent/20">
              <p className="text-sm">
                <span className="font-semibold">Effect:</span> Higher values create more symmetric patterns with rotational balance
              </p>
            </div>
          </div>

          <div className="glass-strong p-8 rounded-xl card-hover">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-lg bg-warning/10 flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-1">Texture Density</h2>
                <p className="text-sm text-foreground/80">Range: 0-255 (euint8)</p>
              </div>
            </div>
            <p className="text-foreground/85 mb-4 leading-relaxed">
              Adjusts the density of texture patterns in the artwork. Higher values create more detailed and textured surfaces.
            </p>
            <div className="p-4 rounded-lg bg-warning/5 border border-warning/20">
              <p className="text-sm">
                <span className="font-semibold">Effect:</span> Higher values create denser textures with more detail points
              </p>
            </div>
          </div>

          <div className="glass-strong p-8 rounded-xl gradient-primary-soft border-2 border-primary/20">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-semibold mb-1">How FHEVM Ensures Fairness</h2>
                <p className="text-sm text-foreground/80">Encrypted computation guarantees</p>
              </div>
            </div>
            <p className="text-foreground/85 leading-relaxed mb-6">
              All your preferences are encrypted before being sent to the contract.
              The contract performs homomorphic operations with encrypted random numbers,
              ensuring that the final artwork features are unpredictable and fair.
              No one can predict or manipulate the outcome until you decrypt your NFT.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-background/50">
                <p className="text-sm font-semibold mb-2">Privacy Protection</p>
                <p className="text-xs text-foreground/80">
                  Your preferences remain encrypted throughout the entire computation process
                </p>
              </div>
              <div className="p-4 rounded-lg bg-background/50">
                <p className="text-sm font-semibold mb-2">Fair Generation</p>
                <p className="text-xs text-foreground/80">
                  Encrypted random numbers ensure unpredictable and fair feature generation
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

