"use client";

import { useState, useEffect } from "react";
import { useAccount, useConnect, useDisconnect } from "wagmi";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { ProposalsTab } from "./ProposalsTab";
import { ClubWallTab } from "./ClubWallTab";
import { useMiniAppSdk } from "~/hooks/use-miniapp-sdk";
import { useMembership } from "~/hooks/useMembership";
import { useTreasuryBalance } from "~/hooks/useTreasuryBalance";

export function ClubHouse() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const { context, isSDKLoaded } = useMiniAppSdk();
  const { isMember, isLoading, groupAddress } = useMembership();
  const { balance: treasuryBalance, isLoading: balanceLoading } = useTreasuryBalance();

  const handleConnect = () => {
    const farcasterConnector = connectors.find(
      (connector) => connector.name.toLowerCase().includes("farcaster")
    );
    if (farcasterConnector) {
      connect({ connector: farcasterConnector });
    }
  };

  if (!isConnected) {
    return (
      <div className="w-full max-w-md mx-auto p-6 space-y-4">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">$OPEN Club House</CardTitle>
            <p className="text-muted-foreground">
              Connect your Metri wallet to access the club
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button onClick={handleConnect} className="w-full">
              Connect Wallet
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="w-full max-w-4xl mx-auto p-6">
        <Card>
          <CardContent className="p-8 text-center">
            <p>Verifying membership...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isMember) {
    return (
      <div className="w-full max-w-md mx-auto p-6">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl text-destructive">Access Denied</CardTitle>
            <p className="text-muted-foreground">
              Your wallet does not have access to this club. You must trust the group address {groupAddress}.
            </p>
          </CardHeader>
          <CardContent>
            <Button onClick={() => disconnect()} variant="outline" className="w-full">
              Disconnect
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">$OPEN Club House</h1>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Treasury: {balanceLoading ? "Loading..." : `${parseFloat(treasuryBalance).toFixed(4)} ETH`}</Badge>
            <Button onClick={() => disconnect()} variant="outline" size="sm">
              Disconnect
            </Button>
          </div>
        </div>
        <Separator />
      </div>

      {/* Main Content */}
      <Tabs defaultValue="proposals" className="space-y-4">
        <TabsList className="grid grid-cols-2 w-full max-w-md">
          <TabsTrigger value="proposals">Proposals</TabsTrigger>
          <TabsTrigger value="clubwall">Club Wall</TabsTrigger>
        </TabsList>

        <TabsContent value="proposals" className="space-y-4">
          <ProposalsTab userAddress={address || ""} />
        </TabsContent>

        <TabsContent value="clubwall" className="space-y-4">
          <ClubWallTab userAddress={address || ""} />
        </TabsContent>
      </Tabs>
    </div>
  );
}