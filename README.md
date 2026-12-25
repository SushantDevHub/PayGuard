# PayGuard Investor Demo — refreshed prototype

A responsive React/Vite investor prototype for the stale UPI QR payment scenario.

## Run locally (Windows / PowerShell)

1. Extract the ZIP.
2. Open PowerShell **in the folder that contains `package.json`**.
3. Run:

```powershell
npm install
npm run dev
```

4. Open the local URL printed by Vite (usually http://localhost:5173).

> If PowerShell says `package.json` cannot be found, you are one folder too high or too low. Run `dir` and make sure `package.json` is listed before running `npm install`.

## Investor walkthrough: Merchant A → Merchant B

1. Start at **Green Basket Market (Merchant A)**, keep the amount at ₹500, and click **Review payment**.
2. Click **Minimize app**.
3. Choose **Simulate visiting Shop B instead**.
4. The mock payment app returns showing Merchant A's old payment details — the user has not yet been given a chance to scan Merchant B's QR.
5. PayGuard detects the mismatch and displays both the restored Merchant A payment and the newly scanned Merchant B identity.
6. Click **Clear old payment & scan Merchant B QR**. The old session is cleared and the app returns to the QR scan screen with Merchant B selected.
7. Review the new merchant and amount, then simulate the payment if you want to show the success state.

Use the investor demo controls on the right to replay the scenario. **Reset demo** returns everything to the starting state.

## Important limitations

- Front-end simulation only. No UPI intent, bank, PSP, QR decoding, payment gateway, or real money transfer is connected.
- Merchant identities, QR visuals, session state and payment outcomes are mock data.
- In a production product, PayGuard would need an authorized integration with a payment app / PSP or an OS-supported flow, plus authoritative transaction-status checks before clearing or retrying a payment.
- A normal third-party website cannot intercept or modify Google Pay, PhonePe, Paytm, or other apps.
- The prototype demonstrates the user experience and product concept, not a production security guarantee.
