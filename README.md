# Vault Nexus

An AI-powered financial copilot for SMEs, combining predictive cash-flow forecasting, intelligent fraud detection, and secure, human-approved financial decisions.

**[Open the live MoneyGuard prototype](https://vault-nexus-prototype.vercel.app/)**

This preliminary-round submission is a browser-only prototype. Demo sign-in, AI answers, and financial workflows use fictional data and saved examples. The site runs with HTML, CSS, and JavaScript.

![MoneyGuard landing page with the Try the prototype button](docs/images/landing.png)

## Try the prototype

1. Select **Try the prototype** on the landing page.
2. Choose **Nadia (Owner)**, **Imran (Accountant)**, or **Guest (Viewer)**. Demo sign-in requires no username or PIN.
3. Choose **Shapla Services** to see the most complete set of saved examples. Open **All tools** to explore the 16 signed-in screens.
4. Use **English / বাংলা** to switch languages. Select **Exit demo** or use the browser’s **Back** button to return to the demo account picker.

## Screenshots

### Cash dashboard

Nadia’s dashboard shows a sample payroll shortfall, cash balances, and a day-by-day forecast.

![Nadia’s Shapla Services dashboard showing a forecast payroll shortfall](docs/images/cash-dashboard.png)

### Ask MoneyGuard and Scam check

| Ask MoneyGuard | Scam check |
| --- | --- |
| [![Saved answer to a sample payroll question](docs/images/ask-moneyguard.png)](docs/images/ask-moneyguard.png) | [![Saved Scam Check verdict for a fictional mobile banking message](docs/images/scam-check.png)](docs/images/scam-check.png) |
| Explore a sample payroll answer and see which tools the answer refers to. | Review a sample warning, the reasons it was flagged, and suggested checks. |

## What you can explore

| Area | Screens and controls |
| --- | --- |
| Cash and planning | Home, Cash forecast, Fix a cash gap, What if…?, Decision lab |
| Records and team | Add from SMS, Records, Team |
| Help and fraud checks | Ask MoneyGuard, Scam check, Money lessons |
| Reports and safety | Bank reports, Lender radar, Safety settings, Audit trail |
| Workspace navigation | All tools, workspace options, quick start, page help, guided tour |

Approval dialogs, uploads, exports, and account setup illustrate the planned workflows. The browser presents mock controls and saved results for these actions.

## Run locally

Clone or download the repository and open `index.html` in a browser. No installation or server is required. On macOS, run the following commands to open the prototype in Chrome.

```bash
git clone https://github.com/atikdevx/vault-nexus.git
cd vault-nexus
open -a "Google Chrome" index.html
```

## AI tools disclosure

**OpenAI Codex** assisted with adapting the existing MoneyGuard interface into this frontend-only prototype, including mock navigation, browser verification, deployment, and documentation. The screenshots were captured from the deployed prototype in Chrome. **Ask MoneyGuard** displays saved sample replies in the browser.
