# Preparing a charging-network conversation

20 December 2026 · Internal research and unsent outreach draft · [Product requirements](PRD.md)

**First question for Tesla** — How should an independent planner guide a non-Tesla driver to verify whether a particular North American Supercharger site supports their vehicle and adapter? Ask for an approved public reference or handoff. Keep the current prototype independent of Tesla accounts.

## What the primary sources establish

| Official source reviewed | Evidence | Product decision |
|---|---|---|
| [Supercharging other EVs](https://www.tesla.com/support/charging/supercharging-other-evs) | Tesla describes access at many North American stalls through its app and vehicle-manufacturer adapters. It says NACS-equipped vehicles do not require an adapter. | Never infer permission, stall availability or successful charging from connector shape. Direct the driver to verify the specific site with the operator. |
| [Fleet API overview](https://developer.tesla.com/docs/fleet-api/getting-started/what-is-fleet-api) | Access covers owned devices or devices authorized by a customer. Owners control permissions. App onboarding requires business and use-case information. | Keep guest planning independent. Do not request driver credentials, vehicle commands or account scopes for the prototype. |
| [Vehicle endpoints](https://developer.tesla.com/docs/fleet-api/endpoints/vehicle-endpoints) | The nearby_charging_sites endpoint uses a VIN and returns sites near that vehicle's location. | This description establishes neither a general public directory nor rights to cache or redistribute results. Confirm terms separately. |
| [Billing and limits](https://developer.tesla.com/docs/fleet-api/billing-and-limits) | Tesla describes usage charges and application disablement for billing conditions. | No developer registration, payment method or API calls for this research. Require cost estimates, limits and explicit approval before any paid experiment. |
| [Developer contact](https://developer.tesla.com/docs/fleet-api/support/contact) | Tesla directs Fleet API support requests through Support Inquiry in the developer dashboard after consulting its FAQ. | This is a technical support channel. A general partnership contact has not been verified. Never send credentials or fabricate an application ID. |

These US-facing pages do not settle eligibility for every vehicle, station or country. Recheck current terms and regional guidance before a meeting. No relationship with Tesla, ChargePoint or PlugShare is implied.

## Demonstration to prepare

Use fictional data in a two-minute screen recording. Clearly identify mockups and simulated records. Do not use partner branding as endorsement.

1. Select a fictional EV with a known inlet. Show two stations with superficially similar plugs but different access restrictions. Display “Connector listed. Verify vehicle and site access with the operator.”
2. Switch to an unspecified connector variant. Show uncertainty and the operator verification path. Never offer routing to a fictional sample.
3. Calculate the 45 kWh example in the PRD. Show how a lower vehicle limit changes time. Remove the tariff and show an unknown total.
4. Simulate network loss. Show source age, sample labels and recovery. Use a separate, verified public listing for any real directions demonstration.

**Before outreach**, attach a versioned build, redacted device recordings on iOS and Android, [VOL-42](https://linear.app/voltpilot/issue/VOL-42/verify-afdc-field-mapping-against-a-public-listing) field checks, [VOL-56](https://linear.app/voltpilot/issue/VOL-56/distinguish-regional-plug-variants-in-vehicle-profiles) ambiguity tests and a one-page summary of observed driver errors with denominators. The [current log](evidence/20261220-VOL-2.log) supports synthetic loader checks and exports only. Hold outreach until evidence and a suitable public recipient have been reviewed by the owner.

## Proposed 15-minute agenda

- 2 minutes — Explain the risk of a driver equating a plug match with access.
- 4 minutes — Show the demonstration and verified outcomes, including failures.
- 7 minutes — Ask which source governs site eligibility, whether an approved link can open verification, how to handle corrections and stale data, and which licensing process applies to display, caching and attribution.
- 2 minutes — Agree on a public reference or technical next step. Record what remains unconfirmed. Without an approved source, keep eligibility unknown.

## Draft for owner review only

**Subject — Verifying Supercharger access in a driver planning prototype**

Hello Tesla Charging team,

I’m developing VoltPilot, an independent EV planning prototype. We want drivers to understand the difference between a listed connector and permission to charge at a particular site, especially when another manufacturer’s vehicle may require an adapter.

Could you point us to the recommended public guidance or approved handoff for verifying site eligibility? If useful, I’d welcome a 15-minute technical conversation to show how we present uncertain access and learn which wording or data-use rules we should follow.

We’re seeking guidance only. Our prototype does not connect to Tesla accounts or control charging.

Thank you,
Vaibhav

## Other conversations worth preparing

| Candidate | Different question to investigate | Evidence to bring |
|---|---|---|
| [ChargePoint](https://www.chargepoint.com/chargepoint-driver-app) | What public station details and links can a third-party planner display before the driver opens the operator app? | A field-by-field example with missing prices and access hours. |
| [PlugShare](https://www.plugshare.com/) | Is there a permitted referral or licensing path for directing drivers to recent community information? | A stale-listing example and a proposed attribution treatment. Do not copy check-ins. |
| Ohio property managers ([VOL-51](https://linear.app/voltpilot/issue/VOL-51/research-an-ohio-charging-pilot-with-property-managers)) | Which missed departures justify changing an overnight schedule? | Synthetic before-and-after results with peak power, cost and worst shortfall. Avoid savings claims without field data. |

For each proposed contact record the source, date, owner, approved question and next decision. Obtain separate authorization before contacting anyone, sharing private artifacts or entering an agreement.
