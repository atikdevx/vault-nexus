"use strict";

// Fixed display rates for the fictional examples. No rates are requested.
window.MoneyGuardPreviewCurrency = (() => {
  const rates = {
    USD: 1, EUR: 0.86, GBP: 0.75, CHF: 0.8, CNY: 7.1, HKD: 7.8, SGD: 1.29,
    MYR: 4.2, THB: 33, PHP: 57, IDR: 16300, INR: 88, BDT: 122, PKR: 282, LKR: 300,
    NPR: 140, AED: 3.67, SAR: 3.75, QAR: 3.64, TRY: 41, EGP: 48, KES: 129,
    NGN: 1500, ZAR: 18, BRL: 5.4, MXN: 18.5, CAD: 1.38, AUD: 1.52, NZD: 1.68,
  };
  const amount = /(?<![\w≈])([−-]?)([A-Z]{3})\s+([−-]?)(\d{1,3}(?:,\d{3})+|\d+)(\.\d{1,2})?(?!\w|,\d|\.\d)/g;
  const display = new Intl.NumberFormat("en", {maximumFractionDigits: 2});

  function apply(root, target) {
    if (!Object.hasOwn(rates, target)) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement.closest("pre, textarea, select, .msg.user, [data-currency-original]")) continue;
      node.nodeValue = node.nodeValue.replace(amount, (match, sign, currency, innerSign, whole, fraction) => {
        if (!Object.hasOwn(rates, currency) || currency === target) return match;
        const number = Number(whole.replaceAll(",", "") + (fraction || ""));
        const shown = display.format(number * rates[target] / rates[currency]);
        return "≈ " + (sign || innerSign ? "−" : "") + target + " " + shown;
      });
    }
    for (const field of root.querySelectorAll("input[data-money-base][data-money-minor]")) {
      const {moneyBase, moneyMinor} = field.dataset;
      if (!Object.hasOwn(rates, moneyBase) || !moneyMinor) continue;
      field.value = (Number(moneyMinor) * rates[target] / (100 * rates[moneyBase])).toFixed(2);
    }
  }

  return {apply};
})();
