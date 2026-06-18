const assert = require("assert");
const {
  addMonthsClamped,
  calculateLoanPlan,
  parseIsoDate,
  parseLoanAmount
} = require("./loanLogic");

const plan = calculateLoanPlan("2000", "2026-01-31");

assert.strictEqual(plan.formatted.loanAmount, "₹2,000.00");
assert.strictEqual(plan.formatted.creditedAmount, "₹1,912.00");
assert.strictEqual(plan.formatted.totalPayable, "₹2,172.00");
assert.strictEqual(plan.installments.length, 6);
assert.strictEqual(
  plan.installments.reduce((total, item) => total + item.amount, 0),
  2172
);
assert.strictEqual(plan.installments[0].formattedDueDate, "28 Feb 2026");

assert.throws(() => parseLoanAmount("10<script>"), /valid loan amount/);
assert.throws(() => parseLoanAmount("-1"), /valid loan amount|greater than zero/);
assert.throws(() => parseIsoDate("2026-02-31"), /real calendar date/);
assert.strictEqual(addMonthsClamped(new Date(2026, 0, 31), 1).getDate(), 28);

console.log("Loan logic tests passed.");
