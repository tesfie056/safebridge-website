import assert from "node:assert/strict";
import test from "node:test";
import { denialLogLine, describeSesDenial } from "./ses-denial.ts";

const denied = new Error(
  "User: arn:aws:sts::123456789012:assumed-role/SafeBridgeWebsiteComputeRole/session is not authorized to perform: ses:SendEmail on resource: arn:aws:ses:us-east-2:123456789012:configuration-set/my-first-configuration-set because no identity-based policy allows the ses:SendEmail action",
);
denied.name = "AccessDeniedException";
Object.assign(denied, { $metadata: { requestId: "req-1234-abcd" } });

test("denial keeps the action, configuration set, principal, and request id", () => {
  const denial = describeSesDenial(denied);
  assert.equal(denial.errorName, "AccessDeniedException");
  assert.equal(denial.action, "ses:SendEmail");
  assert.equal(
    denial.resource,
    "arn:aws:ses:us-east-2:123456789012:configuration-set/my-first-configuration-set",
  );
  assert.equal(
    denial.principal,
    "arn:aws:sts::123456789012:assumed-role/SafeBridgeWebsiteComputeRole/session",
  );
  assert.equal(denial.requestId, "req-1234-abcd");
});

test("denial redacts a visitor address and keeps the business identity", () => {
  const error = new Error(
    "User: arn:aws:sts::123456789012:assumed-role/SafeBridgeWebsiteComputeRole/session is not authorized to perform: ses:SendEmail on resource: arn:aws:ses:us-east-2:123456789012:identity/visitor@example.com with reply visitor@example.com and sender info@safebridgetransit.com key AKIAIOSFODNN7EXAMPLE",
  );
  error.name = "AccessDeniedException";
  const denial = describeSesDenial(error);
  assert.equal(denial.resource, "arn:aws:ses:us-east-2:123456789012:identity/[email]");
  assert.match(denial.message, /info@safebridgetransit\.com/);
  assert.doesNotMatch(denial.message, /visitor@example\.com/);
  assert.doesNotMatch(denial.message, /AKIA/);
  assert.match(denial.message, /\[key\]/);
});

test("log line names every diagnostic field and omits the message body", () => {
  const line = denialLogLine(1, describeSesDenial(denied), {
    configurationSet: null,
    displayName: true,
  });
  assert.match(line, /attempt=1/);
  assert.match(line, /action=ses:SendEmail/);
  assert.match(line, /configurationSet=omitted/);
  assert.match(line, /fromDisplayName=true/);
  assert.match(line, /requestId=req-1234-abcd/);
  assert.doesNotMatch(line, /Please call me/);
});
