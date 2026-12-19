"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/store-context";
import { isFirebaseConfigured } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export default function AuthPage() {
  const router = useRouter();
  const { signInEmail, signUpEmail, signInWithGoogle, signInDemo } = useStore();
  const [loading, setLoading] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInEmail(loginEmail, loginPassword);
      router.push("/");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (regPassword !== regConfirm) {
      toast.error("Passwords do not match.");
      return;
    }
    if (regPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      await signUpEmail(regName, regEmail, regPassword);
      router.push("/");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create account.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await signInWithGoogle();
      router.push("/");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Google Sign-In unavailable.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = () => {
    signInDemo();
    router.push("/");
  };

  return (
    <div className="container py-10 lg:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border bg-card shadow-2xl md:grid-cols-2">
        {/* Left Editorial Photo Panel (using existing public/auth.jpg) */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-zinc-950 p-10 text-white md:flex">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/auth.jpg"
            alt="Ecart Member Access"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />

          <div className="relative z-10 flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-sm font-black text-zinc-950">
              E
            </span>
            <span className="font-display text-xl font-extrabold">
              ecart<span className="text-indigo-400">.</span>
            </span>
          </div>

          <div className="relative z-10 space-y-3">
            <Badge className="bg-white/15 text-white backdrop-blur-md">
              <ShieldCheck className="h-3 w-3 text-emerald-400" /> Member Portal
            </Badge>
            <h2 className="font-display text-3xl font-extrabold leading-tight">
              Seamless shopping across every device.
            </h2>
            <p className="text-sm text-zinc-300">
              Sync your bag, manage warranty registrations, track express shipments, and unlock
              private seasonal drops.
            </p>
          </div>
        </div>

        {/* Right Auth Forms */}
        <div className="p-8 sm:p-10">
          <div className="mb-6">
            <h1 className="font-display text-2xl font-extrabold tracking-tight">
              Welcome to Ecart
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Sign in to your account or create a new membership.
            </p>
          </div>

          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Create Account</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@company.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="login-password">Password</Label>
                  <Input
                    id="login-password"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
                <Button type="submit" variant="brand" size="lg" className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign In"}
                  {!loading && <ArrowRight className="h-4 w-4" />}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor="reg-name">Full Name</Label>
                  <Input
                    id="reg-name"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Alex Rivera"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="reg-email">Email</Label>
                  <Input
                    id="reg-email"
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="alex@company.com"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-password">Password</Label>
                    <Input
                      id="reg-password"
                      type="password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="6+ chars"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-confirm">Confirm</Label>
                    <Input
                      id="reg-confirm"
                      type="password"
                      required
                      value={regConfirm}
                      onChange={(e) => setRegConfirm(e.target.value)}
                      placeholder="Repeat"
                    />
                  </div>
                </div>
                <Button type="submit" variant="brand" size="lg" className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Free Account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            <span>OR CONTINUE WITH</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="space-y-2.5">
            {isFirebaseConfigured && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleGoogle}
                disabled={loading}
              >
                Continue with Google
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              className="w-full gap-2"
              onClick={handleDemo}
            >
              <Sparkles className="h-4 w-4 text-brand" />
              One-Click Demo Member Sign In
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
