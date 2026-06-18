const CREDIT_RATIO = 1912 / 2000;
const PAYABLE_RATIO = 2172 / 2000;
const TENURE_MONTHS = 6;
const BASE_INSTALLMENTS = Object.freeze([861, 276, 269, 262, 254, 247]);
const BASE_TOTAL = BASE_INSTALLMENTS.reduce((total, value) => total + value, 0);
const MAX_LOAN_AMOUNT = 100000000;

function roundToPaise(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function roundToRupee(value) {
  return Math.round(Number(value));
}

function parseLoanAmount(rawValue) {
  const normalized = String(rawValue || "").replace(/,/g, "").trim();

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    throw new Error("Enter a valid loan amount with up to 2 decimals.");
  }

  const amount = Number(normalized);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Loan amount must be greater than zero.");
  }

  if (amount > MAX_LOAN_AMOUNT) {
    throw new Error("Loan amount is too large for this calculator.");
  }

  return roundToPaise(amount);
}

function parseIsoDate(rawValue) {
  const value = String(rawValue || "").trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    throw new Error("Enter disbursed date in YYYY-MM-DD format.");
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, monthIndex, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== monthIndex ||
    date.getDate() !== day
  ) {
    throw new Error("Enter a real calendar date.");
  }

  return date;
}

function addMonthsClamped(date, monthsToAdd) {
  const year = date.getFullYear();
  const month = date.getMonth() + monthsToAdd;
  const day = date.getDate();
  const lastDayOfTargetMonth = new Date(year, month + 1, 0).getDate();

  return new Date(year, month, Math.min(day, lastDayOfTargetMonth));
}

function formatIndianDate(date) {
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function formatCurrency(value) {
  return `₹${roundToPaise(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

function splitInstallments(totalPayable) {
  const installments = BASE_INSTALLMENTS.map((baseAmount) =>
    roundToRupee(totalPayable * (baseAmount / BASE_TOTAL))
  );
  const currentTotal = installments.reduce((total, value) => total + value, 0);
  installments[installments.length - 1] += roundToRupee(totalPayable - currentTotal);

  return installments;
}

function calculateLoanPlan(rawAmount, rawDate) {
  const loanAmount = parseLoanAmount(rawAmount);
  const disbursedDate = parseIsoDate(rawDate);
  const creditedAmount = roundToPaise(loanAmount * CREDIT_RATIO);
  const totalPayable = roundToPaise(loanAmount * PAYABLE_RATIO);
  const charges = roundToPaise(totalPayable - creditedAmount);
  const installments = splitInstallments(totalPayable).map((amount, index) => {
    const dueDate = addMonthsClamped(disbursedDate, index + 1);

    return {
      id: String(index + 1),
      title: `Installment ${index + 1}`,
      amount,
      formattedAmount: formatCurrency(amount),
      dueDate,
      formattedDueDate: formatIndianDate(dueDate)
    };
  });

  return {
    loanAmount,
    creditedAmount,
    totalPayable,
    charges,
    tenureMonths: TENURE_MONTHS,
    installments,
    formatted: {
      loanAmount: formatCurrency(loanAmount),
      creditedAmount: formatCurrency(creditedAmount),
      totalPayable: formatCurrency(totalPayable),
      charges: formatCurrency(charges)
    }
  };
}

module.exports = {
  calculateLoanPlan,
  parseLoanAmount,
  parseIsoDate,
  addMonthsClamped,
  formatCurrency,
  constants: {
    CREDIT_RATIO,
    PAYABLE_RATIO,
    TENURE_MONTHS,
    BASE_INSTALLMENTS,
    BASE_TOTAL,
    MAX_LOAN_AMOUNT
  }
};
