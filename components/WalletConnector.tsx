'use client';

import { useState } from 'react';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { Button } from '@/components/ui/button';
import { formatAddress } from '@/lib/utils';

interface WalletConnectorProps {
  variant?: 'button';
}

export function WalletConnector({ variant = 'button' }: WalletConnectorProps) {
  const { address, isConnected } = useAccount();
  const { connect, connectors, isLoading, pendingConnector } = useConnect();
  const { disconnect } = useDisconnect();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  if (isConnected) {
    return (
      <div className="relative">
        <Button 
          variant="outline"
          onClick={toggleDropdown}
          className="flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          {formatAddress(address || '')}
          <span className="ml-1">▼</span>
        </Button>
        
        {isDropdownOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border">
            <div className="py-1">
              <button
                onClick={() => {
                  disconnect();
                  setIsDropdownOpen(false);
                }}
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Disconnect Wallet
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {connectors.map((connector) => (
        <Button
          key={connector.id}
          onClick={() => connect({ connector })}
          disabled={!connector.ready || isLoading}
          variant={connector.id === 'injected' ? 'default' : 'outline'}
        >
          {isLoading && connector.id === pendingConnector?.id
            ? 'Connecting...'
            : `Connect ${connector.name}`}
        </Button>
      ))}
    </div>
  );
}

