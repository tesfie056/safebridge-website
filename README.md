# SafeBridge Transit LLC website

Public website for SafeBridge Transit LLC. It is not the transportation management application, and it is not connected to that codebase.

The site describes the company, student transportation software, non-emergency medical transportation software, and optional account and service text messages. It does not send text messages. It records an SMS preference only when Amazon DynamoDB accepts the record. It sends a contact message only when Amazon SES accepts the email.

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

## Contact email

The contact form uses the Amazon SES identity that already sends SafeBridge driver verification mail. The server calls SESv2 `SendEmail` (`ses:SendEmail`) in `us-east-2`. The sender is `SafeBridge Transit <info@safebridgetransit.com>`. The only To address is `info@safebridgetransit.com`. Reply-To is the visitor’s validated email. SES does not treat Reply-To as `ses:Recipients`. The page confirms the message only after SES returns a message id.

The request omits `ConfigurationSetName` unless `SES_CONFIGURATION_SET` is set. An identity’s default configuration set is applied by SES after authorization and does not need its own IAM resource when the name is omitted. If a denial names `configuration-set/my-first-configuration-set`, that set was included in the request and the statement below allows it. Do not add `ses:FromDisplayName`. Do not mark `ses:Recipients` as required with a `Null` condition. `ForAllValues:StringEquals` allows this form because its only To, Cc, and Bcc address is `info@safebridgetransit.com`.

Do not create another SES identity, SMTP user, or DNS record for this form. Do not put AWS access keys in Amplify.

1. In IAM, open `SafeBridgeWebsiteComputeRole`. Replace the contact statement with this one. Replace `ACCOUNT_ID` with the AWS account that owns the SES identity. `ses:SendEmail` is the only action.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "SendWebsiteContact",
      "Effect": "Allow",
      "Action": "ses:SendEmail",
      "Resource": [
        "arn:aws:ses:us-east-2:ACCOUNT_ID:identity/safebridgetransit.com",
        "arn:aws:ses:us-east-2:ACCOUNT_ID:identity/info@safebridgetransit.com",
        "arn:aws:ses:us-east-2:ACCOUNT_ID:configuration-set/my-first-configuration-set"
      ],
      "Condition": {
        "ForAllValues:StringEquals": {
          "ses:Recipients": ["info@safebridgetransit.com"]
        },
        "StringEquals": {
          "ses:FromAddress": "info@safebridgetransit.com"
        }
      }
    }
  ]
}
```

2. In Amplify, open Hosting, Environment variables for the deployed branch. Confirm `AWS_REGION` is `us-east-2`. Add it only if the compute environment does not already provide it. Do not set a second region. Do not set `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY`. Do not prefix any of these names with `NEXT_PUBLIC_`.

```
AWS_REGION=us-east-2
```

Leave `SES_CONFIGURATION_SET` unset. The website sends without that extra permission.

3. Redeploy the website so the compute role is used by the new build. Submit the contact form on `https://safebridgetransit.com/contact`. The success message appears only after SES accepts the email. If the role or region is missing, the form says the message was not sent and keeps what the visitor typed.

## Deployment

Do not deploy until you explicitly decide to. The forms use route handlers, so the app needs Amplify Hosting with server-side rendering (Web Compute). A static export will not run the forms. Do not deploy the SafeBridge Transit application repository as this site.

AWS Amplify Hosting’s documented Next.js server-side rendering support covers Next.js 12 through 15. This app is Next.js 16. Confirm that the Amplify console accepts this version before you deploy. If the build is rejected, stop and treat that as a deployment blocker.

After you authorize a deployment:

1. In Amplify, create a new app from this website repository. Choose the Web Compute platform, not static hosting. Do not import the SafeBridge Transit application repository.
2. Build command: `npm ci` and then `npm run build`. Do not set `output: "export"`.
3. Create the DynamoDB table and the compute role above before you expect preferences to be saved. Until the role is attached and `SMS_CONSENT_TABLE_NAME` is set, a submitted preference is not stored and the page does not confirm a subscription.
4. Configure Amazon SES with the steps in Contact email before expecting the contact form to confirm a message.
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
