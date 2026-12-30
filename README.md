# Gbam!

Gbam! is a non-custodial, gasless Solana stablecoin wallet. Users hold USDC, USDG, and cNGN, see balances in naira, and send or receive with a wallet address or `@gbam.sol` handle. Transfers are gasless. Fees are sponsored through Privy, so users do not need SOL.

This repository is the monorepo for [the3rdweblabs/gbamapp](https://github.com/the3rdweblabs/gbamapp). The original hackathon app and the on-chain treasury program stay at [Da0xguy/gbam_dApp](https://github.com/Da0xguy/gbam_dApp).

## Credits

Gbam! was originally built by [AY](https://x.com/Da0xguy) and [CYBWITHFLOURISH](https://x.com/cybwithflourish). The original hackathon repository and on-chain program remain at [Da0xguy/gbam_dApp](https://github.com/Da0xguy/gbam_dApp).

## What is in this repo

- `apps/web`: Next.js 16 wallet app and API routes, moved from the old repo with the same UI and behaviour. Paystack naira deposits are behind `PAYSTACK_DEPOSIT_ENABLED` and stay off by default.
- `apps/mobile`: Expo SDK 58 Android wallet with Privy embedded wallets only. Application ID: `apps.the3rdweblabs.gbamapp`.
- `packages/core`: shared types, formatters, cluster defaults, Solana Pay helpers, handle helpers, transfer encoding, and zod schemas.
- `packages/client`: typed client for the web API. Mobile sends the Privy access token as `Authorization: Bearer`.
- `packages/theme`: shared colours, spacing, and type tokens.
- `packages/config`: shared TypeScript and ESLint config.

The Anchor program, its IDL, and treasury initialization scripts were not copied. The old program stays in the old repo.

## Login continuity

Users keep the same Privy account, the same embedded Solana wallet, and therefore the same on-chain balances **only if this deployment uses the same Privy app as the old Gbam deployment**.

Set these to the old Privy app's values:

- `NEXT_PUBLIC_PRIVY_APP_ID`
- `PRIVY_APP_ID`
- `PRIVY_APP_SECRET`

`NEXT_PUBLIC_PRIVY_APP_ID` and `PRIVY_APP_ID` must be the same app ID. Mobile must use that same app ID in `EXPO_PUBLIC_PRIVY_APP_ID`, plus a Privy mobile app client ID in `EXPO_PUBLIC_PRIVY_CLIENT_ID`.

If a different Privy app ID is used, users get a new embedded wallet and will not see their old balances.

## Gas sponsorship

Gbam uses Privy native gas sponsorship in App pays mode. A Privy-managed fee payer covers Solana network fees and recipient token-account rent. The app does not hold a fee-payer key.

In the Privy dashboard:

1. Open **Fee sponsorship**.
2. Turn on **Sponsor gas fees**.
3. Under supported chains, select **Solana Devnet**. Select **Solana** (mainnet) when you are ready for production.
4. Allow transactions from the client if web sends should sponsor directly from the browser.
5. Add Privy gas credits. Sponsored transfers are paid from the app's Privy gas credits.

Web sends call `useSignAndSendTransaction` with `sponsor: true` when `NEXT_PUBLIC_GAS_SPONSORSHIP_ENABLED` is on. The server still verifies the confirmed transfer on-chain.

`@privy-io/expo` does not expose `sponsor: true`. Mobile builds the same prepared transfer, then the API relays it to Privy with `sponsor: true` and the user's access token. The mobile app never contains a fee-payer key.

Sponsored Solana transfers can be abused if a transaction closes a token account and refunds rent to the user. Gbam transfer builders never include `CloseAccount`, and the sponsor relay rejects any transaction that does. The API also rate-limits sponsored sends per account.

If sponsorship is turned off, the sender pays the network fee in SOL.

## Setup

Prerequisites: Node.js 20+ and pnpm 10.

```sh
pnpm install
cp .env.example apps/web/.env
# fill in the Privy values from the old app, and SOLANA_NETWORK=devnet
pnpm --filter @gbam/web dev
```

Open `http://localhost:3000` for the landing page or `http://localhost:3000/app` for the wallet.

Root scripts:

| Command | Purpose |
| --- | --- |
| `pnpm install` | Install the workspace |
| `pnpm build` | Typecheck packages and build the web app; mobile `build` is a typecheck |
| `pnpm lint` | Lint every package |
| `pnpm typecheck` | Typecheck every package |
| `pnpm import:store -- /path/to/gbam-store-v2.json` | Merge an old JSON store into the local store |

## Environment

See `.env.example` for every variable name. Do not commit `.env` files or secrets.

Important groups:

- **Privy:** `NEXT_PUBLIC_PRIVY_APP_ID`, `PRIVY_APP_ID`, `PRIVY_APP_SECRET`. Use the same Privy app as the old deployment.
- **Solana:** `SOLANA_NETWORK` (`devnet`, `testnet`, or `mainnet`) and optional `SOLANA_RPC_URL_*` / `SOLANA_USDC_MINT_*` / `SOLANA_USDG_MINT_*` / `SOLANA_CNGN_MINT_*`.
- **Gas sponsorship:** `NEXT_PUBLIC_GAS_SPONSORSHIP_ENABLED` defaults to on. Set it to `false` only if users should pay Solana fees in SOL.
- **Pricing:** optional `TWELVE_DATA_API_KEY` and `COINGECKO_API_KEY`.
- **Paystack deposits:** `PAYSTACK_DEPOSIT_ENABLED` defaults to off. Leave it unset. Paystack keys are only needed if the team later turns the flag on. Delivery from the old treasury program is not part of this app.
- **Helius:** optional `HELIUS_WEBHOOK_AUTH_*`.
- **Store:** optional `GBAM_DATA_DIR`. Defaults to `apps/web/.data`. On Vercel, if `GBAM_DATA_DIR` is unset, the store uses the temp directory.
- **Mobile:** `EXPO_PUBLIC_PRIVY_APP_ID` (same Privy app ID), `EXPO_PUBLIC_PRIVY_CLIENT_ID`, `EXPO_PUBLIC_API_URL`.

## Data

Handles, orders, and account mappings still live in a local JSON file: `.data/gbam-store-v2.json`. Postgres comes later.

On Vercel, the app filesystem is read-only. When `VERCEL` is set and `GBAM_DATA_DIR` is unset, the JSON store is written under the temp directory, for example `/tmp/gbam/gbam-store-v2.json`. That data is temporary. It can disappear between deployments or server instances until Postgres is added.

If the team still has the old store file, import it after the web app has been installed:

```sh
pnpm import:store -- /path/to/old/.data/gbam-store-v2.json
```

The script merges wallets, handles, orders, and Privy account mappings. On-chain balances are always read from Solana after login.

The JSON store is not shared across multiple server instances and is lost on an ephemeral disk. Use a persistent volume if you deploy before Postgres.

## Mobile

The mobile app follows the web wallet: Privy sign-in, handle setup, home balances, add money and cash out coming soon states, send, receive QR, activity, and settings. It calls the web API through `packages/client`.

```sh
# from the repo root, with the web app running
export EXPO_PUBLIC_PRIVY_APP_ID=...   # same Privy app ID as web
export EXPO_PUBLIC_PRIVY_CLIENT_ID=... # Privy dashboard mobile app client
export EXPO_PUBLIC_API_URL=http://10.0.2.2:3000
pnpm --filter @gbam/mobile dev
```

If `EXPO_PUBLIC_API_URL` is unset, the app uses the placeholder `https://api.example.invalid` and shows that the API URL is not configured.

Privy on Expo needs a development build, not Expo Go. Create a Privy app client for Android package `apps.the3rdweblabs.gbamapp` and URL scheme `gbam`.

These mobile values are public IDs. Pass them at build time. Do not commit them as source defaults.

For the deployed web app:

```sh
export EXPO_PUBLIC_API_URL=https://gbamapp.vercel.app
export EXPO_PUBLIC_PRIVY_APP_ID=cmwzgtowc00dp0hkxg8jlmhgo
export EXPO_PUBLIC_PRIVY_CLIENT_ID=client-WY6foJ7b3gEESPCCriHRk2pQPPMyZ7WzHbTdVaxLjdxrz
```

Local APK:

```sh
cd apps/mobile
npx expo prebuild --platform android
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

`eas.json` includes a `preview` profile and a `dapp-store` profile, both with `"buildType": "apk"`.

## Deploy the web app

This repo does not deploy anything by itself. For Railway or a similar Node host:

1. Set the root directory to the repository root, or install from the root with pnpm.
2. Build with `pnpm install --frozen-lockfile && pnpm --filter @gbam/web build`.
3. Start with `pnpm --filter @gbam/web start`.
4. Set the same Privy app ID and secret as the old deployment.
5. Set `SOLANA_NETWORK` and any RPC or mint overrides.
6. Attach a persistent disk and set `GBAM_DATA_DIR` to that disk until Postgres lands.
7. Leave `PAYSTACK_DEPOSIT_ENABLED` unset.

`apps/web` also loads a root `.env` if one is present.

## License

MIT. Copyright THE3RDWEBLABS. See [LICENSE](LICENSE).
