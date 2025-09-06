import { useState, useEffect } from "react";
import { usePublicClient } from "wagmi";
import { formatEther } from "viem";

const GROUP_ADDRESS = "0x4E2564e5df6C1Fb10C1A018538de36E4D5844DE5";

export function useTreasuryBalance() {
  const [balance, setBalance] = useState("0");
  const [isLoading, setIsLoading] = useState(true);
  const publicClient = usePublicClient();

  useEffect(() => {
    const fetchBalance = async () => {
      if (!publicClient) return;

      try {
        // Get ETH balance of the group address
        const ethBalance = await publicClient.getBalance({
          address: GROUP_ADDRESS as `0x${string}`,
        });

        setBalance(formatEther(ethBalance));
      } catch (error) {
        console.error("Error fetching treasury balance:", error);
        setBalance("Error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchBalance();
    
    // Refresh balance every 30 seconds
    const interval = setInterval(fetchBalance, 30000);
    
    return () => clearInterval(interval);
  }, [publicClient]);

  return { balance, isLoading };
}