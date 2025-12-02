"use client";

import Link from "next/link";
import { Navigation } from "@/components/Navigation";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navigation />
      <main>
        <section className="min-h-[80vh] flex items-center justify-center px-4 py-20 relative overflow-hidden">
          <div className="absolute inset-0 gradient-radial opacity-50" />
          <div className="max-w-5xl mx-auto text-center relative z-10">
            <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold mb-8 text-gradient leading-tight">
              Encrypted Art Renderer
            </h1>
            <p className="text-xl md:text-2xl text-foreground/90 mb-12 max-w-3xl mx-auto leading-relaxed">
              A generative art NFT platform with FHEVM encrypted feature generation.
              Your artistic preferences remain private until revealed.
            </p>
            <Link
              href="/mint"
              className="btn-primary inline-block text-lg"
            >
              Start Creating
            </Link>
          </div>
        </section>

        <section className="py-20 px-4 relative">
          <div className="container mx-auto max-w-6xl">
            <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 text-gradient">
              How It Works
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="glass p-8 rounded-xl card-hover">
                <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center text-white text-2xl font-bold mb-4">
                  1
                </div>
                <h3 className="text-2xl font-semibold mb-3">Encrypt Preferences</h3>
                <p className="text-foreground/85 leading-relaxed">
                  Submit your artistic preferences (colors, shapes, symmetry) as encrypted parameters.
                </p>
              </div>
              <div className="glass p-8 rounded-xl card-hover">
                <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center text-white text-2xl font-bold mb-4">
                  2
                </div>
                <h3 className="text-2xl font-semibold mb-3">Homomorphic Computation</h3>
                <p className="text-foreground/85 leading-relaxed">
                  FHEVM performs encrypted calculations with random numbers to generate unique art features.
                </p>
              </div>
              <div className="glass p-8 rounded-xl card-hover">
                <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center text-white text-2xl font-bold mb-4">
                  3
                </div>
                <h3 className="text-2xl font-semibold mb-3">Decrypt & Reveal</h3>
                <p className="text-foreground/85 leading-relaxed">
                  Decrypt your NFT to reveal the unique artwork generated from your encrypted preferences.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 px-4 relative">
          <div className="absolute inset-0 gradient-primary-soft" />
          <div className="container mx-auto max-w-4xl text-center relative z-10">
            <h2 className="text-4xl md:text-5xl font-bold mb-8 text-gradient">Privacy & Fairness</h2>
            <p className="text-lg md:text-xl text-foreground/90 mb-12 leading-relaxed">
              FHEVM ensures that your artistic preferences remain encrypted throughout the generation process.
              No one can predict or manipulate the final artwork until you decrypt it.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="glass-strong p-8 rounded-xl card-hover">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 mx-auto">
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-3">Privacy Protection</h3>
                <p className="text-sm text-foreground/85 leading-relaxed">
                  Your preferences are encrypted and remain private during computation.
                </p>
              </div>
              <div className="glass-strong p-8 rounded-xl card-hover">
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4 mx-auto">
                  <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-3">Fair Distribution</h3>
                <p className="text-sm text-foreground/85 leading-relaxed">
                  Encrypted random numbers ensure fair and unpredictable feature generation.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
