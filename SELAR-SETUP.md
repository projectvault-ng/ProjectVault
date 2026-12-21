# ProjectVault + Selar launch checklist

## Current implementation
- The existing ProjectVault storefront and its three sample catalogue cards are retained.
- Search, category filters and project details work without requiring Supabase.
- A project can open its Selar checkout when its `data-selar-url` is populated with its own verified Selar product URL.
- The live Supabase catalogue is optional and disabled until the original project access is restored and the correct public anon/publishable key is supplied.

## Add a Selar checkout link to a listing
For each real research project:
1. Create a **Digital Product** in Selar.
2. Upload the correct cover image in the product-image area.
3. Upload the actual complete research file in the buyer-access/file section and select download or read-online access as appropriate.
4. Set the correct title, description and price, then publish only when the file is final and ready for sale.
5. Copy that product's own URL from Selar. Do not use the general store URL.
6. Add `?quickcheckout=1` to the product URL if the product supports Selar Quick Checkout.
7. In `index.html`, add `data-selar-url="https://selar.com/your-product-link"` to the corresponding `.project-card` article. The project detail window will then show the Selar purchase button.

Selar's official Quick Checkout guide: https://help.selar.com/portal/en/kb/articles/how-to-set-up-quick-checkout-on-selar
Selar's digital-product file upload guide: https://help.selar.com/portal/en/kb/articles/how-to-create-a-digital-product-on-selar-using-the-file-manager

## Supabase recovery
When access is restored, set `supabaseUrl` and `supabaseAnonKey` in `config.js` using the Project URL and public anon/publishable key from Project Settings > API. Do not use a service_role/secret key. The public table policy must continue to restrict public reads to `status = 'published'`.

## Important limitation
The current Supabase table's `selar_url` field is suitable for storing checkout links, but the storefront alone does not create Selar products or upload files to Selar. Those product files and checkout URLs must first exist in the Selar dashboard. Selar handles the buyer's payment and delivery for the digital file uploaded to that product.
