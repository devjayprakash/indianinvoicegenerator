export function amountToIndianWords(amount: number): string {
  const ones = [
    "Zero",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];

  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  function belowThousand(n: number): string {
    const result: string[] = [];
    const hundred = Math.floor(n / 100);
    const rest = n % 100;
    if (hundred > 0) {
      result.push(`${ones[hundred]} Hundred`);
    }
    if (rest > 0) {
      if (rest < 20) {
        result.push(ones[rest]);
      } else {
        const t = Math.floor(rest / 10);
        const o = rest % 10;
        result.push(tens[t] + (o ? ` ${ones[o]}` : ""));
      }
    }
    return result.join(" ").trim();
  }

  function toWords(n: number): string {
    if (n === 0) return "Zero";
    const result: string[] = [];

    const crore = Math.floor(n / 10000000);
    n = n % 10000000;
    const lakh = Math.floor(n / 100000);
    n = n % 100000;
    const thousand = Math.floor(n / 1000);
    n = n % 1000;
    const hundredBelow = n; // 0..999

    if (crore) result.push(`${belowThousand(crore)} Crore`);
    if (lakh) result.push(`${belowThousand(lakh)} Lakh`);
    if (thousand) result.push(`${belowThousand(thousand)} Thousand`);
    if (hundredBelow) result.push(belowThousand(hundredBelow));

    return result.join(" ").trim();
  }

  const negative = amount < 0 ? "Minus " : "";
  const abs = Math.abs(amount);
  const rupees = Math.floor(abs + 1e-6);
  const paise = Math.round((abs - rupees) * 100);

  const rupeesWords = toWords(rupees);
  const paiseWords = paise > 0 ? ` and ${toWords(paise)} Paise` : "";
  return `${negative}Rupees ${rupeesWords}${paiseWords} only`;
}
