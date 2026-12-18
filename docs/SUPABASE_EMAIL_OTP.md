# Steam360 email verification codes (Supabase)

The dashboard sign-in calls `signInWithOtp({ email })` then `verifyOtp({ email, token, type: 'email' })`.
Supabase decides what the email looks like, so configure it in the Supabase dashboard.
Menu names below match the current dashboard layout as far as I know; if yours differs, look for the same
labels under Authentication.

## 1. Sender name "Steam360" (needs custom SMTP)

Supabase's built-in email service cannot change the sender name and is heavily rate limited, so use your own
SMTP provider (Resend, Brevo, Postmark, SendGrid, Amazon SES, ...).

1. Create an account with the provider and verify a sending domain or address.
2. In Supabase open your project, then **Authentication -> Emails -> SMTP Settings**.
3. Turn on **Enable custom SMTP**.
4. **Sender email**: an address on your verified domain, e.g. `no-reply@yourdomain.com`.
5. **Sender name**: `Steam360`
6. Fill in **Host**, **Port**, **Username** and **Password** from the provider.
7. Click **Save**, then trigger a test by signing in on /dashboard. The inbox should show "Steam360" as the sender.

## 2. Put the code in the email templates

Open **Authentication -> Emails -> Templates**. Edit both templates, because Supabase sends **Magic Link** to
existing users and **Confirm signup** to brand-new ones when you call `signInWithOtp`:

- Subject: `Your Steam360 verification code`
- Body (HTML):

```html
<h2>Your Steam360 verification code</h2>
<p>Enter this code on the Steam360 dashboard to sign in:</p>
<p style="font-size:28px;font-weight:bold;letter-spacing:6px;">{{ .Token }}</p>
<p>The code expires soon. If you did not request it, you can ignore this email.</p>
```

Do not use `{{ .ConfirmationURL }}` in these templates, or users receive a link instead of a code.

## 3. Code length and expiry

**Authentication -> Sign In / Providers -> Email** (older dashboards: Providers -> Email) has the OTP expiry and
OTP length. The dashboard input accepts 6 to 8 digits.

## 4. Other settings to check

- **Allow new users to sign up** must be on, or first-time codes fail with "Signups not allowed".
- Your profile trigger must create a `profiles` row for new `auth.users`. The optional username on the code
  form is passed as `raw_user_meta_data.username`. If your trigger requires a username, make it fall back to
  the email prefix, otherwise users who skip the field will fail to get a profile.
- Static site note: nothing here needs a redirect URL, because the code is typed in, not clicked.