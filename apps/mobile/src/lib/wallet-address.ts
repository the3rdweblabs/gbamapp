type LinkedAccount = {
  type?: string;
  chain_type?: string;
  chainType?: string;
  address?: string;
};

export function solanaAddressFromUser(user: { linked_accounts?: LinkedAccount[] } | null | undefined): string | null {
  const accounts = user?.linked_accounts ?? [];
  const wallet = accounts.find((account) => {
    const chain = account.chain_type ?? account.chainType;
    return (account.type === "wallet" || account.type === "smart_wallet") && chain === "solana" && Boolean(account.address);
  });
  return wallet?.address ?? null;
}
