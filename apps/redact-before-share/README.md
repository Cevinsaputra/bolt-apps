# Redact before you share

Type `=redact`, paste a log, webhook payload or config, and copy it back with
secrets and personal data masked. Everything runs on this device: no network,
no commands, no files.

For developers and support staff who paste logs and payloads into tickets and
chat. It saves hand-checking every line for keys and personal data first.

Example input:

```
POST https://demo:hunter2pass@api.example.com/v1/hooks
Authorization: Bearer abc123tokenvalue
{"event":"order.created","customer":"asha@example.com","card":"4111 1111 1111 1111"}
```

Output:

```
POST https://[redacted]@api.example.com/v1/hooks
Authorization: Bearer [redacted]
{"event":"order.created","customer":"[redacted-email]","card":"[redacted-card]"}
```

It masks URL credentials, Bearer and Basic auth, JWTs, common API key and
token shapes (GitHub, Stripe, AWS, Slack, Google, `sk-` keys),
`password=` / `api_key=` / `token=` style assignments, email addresses, card
numbers and international phone numbers. Labels stay, values go, so the
pasted text still reads well in a ticket.

It is a safety net, not a guarantee: give the output one quick look before
you share it. Permissions: reads what you type or paste in the launcher,
copies the result to your clipboard.
