# SafeBridge Transit LLC website

Public website for SafeBridge Transit LLC. It is not the transportation management application, and it is not connected to that codebase.

The site describes the company, student transportation software, non-emergency medical transportation software, and optional account and service text messages. It does not send text messages. It records an SMS preference only when Amazon DynamoDB accepts the record. It delivers a contact message only when a contact endpoint is configured and accepts the message.

## Scripts

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
npm start
```

Regenerate the favicon after changing the mark:

```bash
node scripts/generate-favicon.mjs
```

## SMS preference storage

Accepted preferences are written with `dynamodb:PutItem` to one table. The item stores the normalized phone number, consent status (`opted_in`), consent timestamp, source page, and disclosure version. The page confirms a subscription only after that write succeeds. Without the table name, region, and permission to write, the page says the person is not subscribed.

Create the table once, in the same region as the Amplify app:

- Billing mode: on-demand
- Partition key: `pk` (String)
- Sort key: `sk` (String)
- Encryption at rest enabled
- No public access
- Point-in-time recovery is recommended

Each opt-in is a new item: `pk` is `PHONE#` plus the E.164 number, and `sk` is `CONSENT#` plus the timestamp.

The Amplify SSR compute role needs permission to add items, and nothing else, on that table:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "StoreSmsConsent",
      "Effect": "Allow",
      "Action": "dynamodb:PutItem",
      "Resource": "arn:aws:dynamodb:REGION:ACCOUNT_ID:table/TABLE_NAME"
    }
  ]
}
```

The role must be assumable by Amplify Hosting:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Service": "amplify.amazonaws.com" },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

Attach that role under App settings, IAM roles, Compute role. Do not put AWS access keys in the app. Set `SMS_CONSENT_TABLE_NAME` in the Amplify environment. Set `AWS_REGION` only if the table is not in the region Amplify already provides. Do not prefix either name with `NEXT_PUBLIC_`.

`CONTACT_WEBHOOK_URL` is separate. It receives `kind`, `name`, `email`, `organization`, `message`, and `submittedAt`, and it must return a 2xx response. Redirects are treated as failure. Leave it unset until that endpoint exists.

## Deployment

Do not deploy until you explicitly decide to. The forms use route handlers, so the app needs Amplify Hosting with server-side rendering (Web Compute). A static export will not run the forms. Do not deploy the SafeBridge Transit application repository as this site.

AWS Amplify Hosting’s documented Next.js server-side rendering support covers Next.js 12 through 15. This app is Next.js 16. Confirm that the Amplify console accepts this version before you deploy. If the build is rejected, stop and treat that as a deployment blocker.

After you authorize a deployment:

1. In Amplify, create a new app from this website repository. Choose the Web Compute platform, not static hosting. Do not import the SafeBridge Transit application repository.
2. Build command: `npm ci` and then `npm run build`. Do not set `output: "export"`.
3. Create the DynamoDB table and the compute role above before you expect preferences to be saved. Until the role is attached and `SMS_CONSENT_TABLE_NAME` is set, a submitted preference is not stored and the page does not confirm a subscription.
4. Leave `CONTACT_WEBHOOK_URL` empty until mail delivery exists.
5. Deploy the branch. Open the Amplify URL and confirm `/sms-consent` loads before you attach the domain.
6. In Amplify, open Hosting, then Custom domains, and add `safebridgetransit.com`. Include `www`. Amplify will show a certificate-validation record and the records that point the domain at this app. Copy those values. They belong to this app.
7. The domain stays registered at Namecheap. In Namecheap, open Domain List, Manage, then Advanced DNS. Keep Namecheap’s nameservers if email stays there.
8. Add the certificate-validation CNAME exactly as Amplify shows it.
9. Add the `www` CNAME to the Amplify hostname shown for this app.
10. For the apex (`@`), use the record Amplify prints. Namecheap cannot create a Route 53 alias. If Amplify asks for an alias or ANAME and Namecheap cannot store it, make `www` the public host and add a Namecheap URL Redirect from `@` to `https://www.safebridgetransit.com`. Do not invent an IP address.
11. Remove Namecheap parking records that conflict, including a CNAME for `www` aimed at `parkingpage.namecheap.com`. Do not delete MX or other mail records. This website does not create the mailbox `info@safebridgetransit.com`.
12. Wait until Amplify reports the domain as available and HTTPS is issued.
13. Open `https://safebridgetransit.com/sms-consent`, `https://safebridgetransit.com/privacy`, and `https://safebridgetransit.com/terms` before you give those URLs to a messaging reviewer.
14. This website still does not send text messages. Do not treat a stored preference as live SMS.
