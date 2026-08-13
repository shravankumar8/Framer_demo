/**
 * Contract check for Skillpath price formatting.
 * Fails if minor units (paise / cents) are treated as whole currency units.
 */

function formatPrice(course, country) {
    if (country === "IN") {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
        }).format(course.pricePaise / 100)
    }
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(course.priceUsdCents / 100)
}

const sample = { pricePaise: 199900, priceUsdCents: 3999 }

const inr = formatPrice(sample, "IN")
const usd = formatPrice(sample, "US")

// Wrong: format(199900) as rupees → ₹1,99,900 (or similar grouping)
const wrongInr = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
}).format(sample.pricePaise)

const digits = (s) => s.replace(/[^\d]/g, "")

if (digits(inr) !== "1999") {
    console.error("FAIL: expected ₹1,999 from 199900 paise, got:", inr)
    process.exit(1)
}

if (inr === wrongInr || digits(inr) === "199900") {
    console.error("FAIL: treated paise as rupees. Got:", inr)
    process.exit(1)
}

if (digits(usd) !== "3999") {
    console.error("FAIL: expected $39.99 from 3999 cents, got:", usd)
    process.exit(1)
}

console.log("ok", { inr, usd })
