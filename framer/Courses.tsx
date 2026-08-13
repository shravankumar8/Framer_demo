import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type CSSProperties,
} from "react"
import { addPropertyControls, ControlType } from "framer"

const BASE = "https://syncsphere-hiv6.onrender.com"
const COURSES_URL = `${BASE}/assignment/course-data`
const COUNTRY_URL = `${BASE}/assignment/country-code`
const SKELETON_COUNT = 6

type CountryCode = "IN" | "US"
type SortMode = "default" | "price-asc" | "price-desc"

type Course = {
    courseName: string
    courseCode: string
    description: string
    mainCategory: string
    shortCourse: string
    courseType: string
    pricePaise: number
    priceUsdCents: number
    mangoId: string
    refundable: boolean
}

type Status = "loading" | "error" | "empty" | "ready"

type Props = {
    accent: string
    fallbackCurrency: CountryCode
    style?: CSSProperties
}

/** Convert minor units to a display string. Paise/cents ÷ 100. */
export function formatPrice(
    course: Pick<Course, "pricePaise" | "priceUsdCents">,
    country: CountryCode
): string {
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

function isCountryCode(value: unknown): value is CountryCode {
    return value === "IN" || value === "US"
}

function priceValue(course: Course, country: CountryCode): number {
    return country === "IN" ? course.pricePaise : course.priceUsdCents
}

function matchesQuery(course: Course, query: string): boolean {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
        course.courseName.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.mainCategory.toLowerCase().includes(q)
    )
}

async function getJson(url: string, signal: AbortSignal): Promise<unknown> {
    const res = await fetch(url, { method: "GET", signal, cache: "no-store" })
    if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
    }
    return res.json()
}

/**
 * Live course grid for Skillpath. Fetches courses + country, formats price
 * by region, and exposes accent / fallback currency to the Framer panel.
 * Last modified: 2026-08-13
 */
/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 1200
 */
export default function Courses(props: Props) {
    const { accent = "#2563eb", fallbackCurrency = "IN", style } = props

    const [status, setStatus] = useState<Status>("loading")
    const [courses, setCourses] = useState<Course[]>([])
    const [country, setCountry] = useState<CountryCode>(fallbackCurrency)
    const [usedFallback, setUsedFallback] = useState(false)
    const [errorMessage, setErrorMessage] = useState("")
    const [retryKey, setRetryKey] = useState(0)
    const [query, setQuery] = useState("")
    const [sort, setSort] = useState<SortMode>("default")
    const abortRef = useRef<AbortController | null>(null)

    const load = useCallback(async () => {
        abortRef.current?.abort()
        const controller = new AbortController()
        abortRef.current = controller

        setStatus("loading")
        setErrorMessage("")
        setUsedFallback(false)

        const [coursesResult, countryResult] = await Promise.allSettled([
            getJson(COURSES_URL, controller.signal),
            getJson(COUNTRY_URL, controller.signal),
        ])

        if (controller.signal.aborted) return

        if (coursesResult.status === "rejected") {
            setStatus("error")
            setErrorMessage(
                "Couldn’t load courses. The server may be busy — try again."
            )
            setCourses([])
            return
        }

        const raw = coursesResult.value
        if (!Array.isArray(raw)) {
            setStatus("error")
            setErrorMessage("Courses response looked wrong. Try again.")
            setCourses([])
            return
        }

        if (raw.length === 0) {
            setCourses([])
            setStatus("empty")
            return
        }

        setCourses(raw as Course[])

        let nextCountry: CountryCode = fallbackCurrency
        let fallback = true

        if (countryResult.status === "fulfilled") {
            const body = countryResult.value as { country_code?: unknown }
            if (isCountryCode(body?.country_code)) {
                nextCountry = body.country_code
                fallback = false
            }
        }

        setCountry(nextCountry)
        setUsedFallback(fallback)
        setStatus("ready")
    }, [fallbackCurrency])

    useEffect(() => {
        load()
        return () => {
            abortRef.current?.abort()
        }
    }, [load, retryKey])

    const visibleCourses = useMemo(() => {
        const filtered = courses.filter((c) => matchesQuery(c, query))
        if (sort === "default") return filtered
        const copy = [...filtered]
        copy.sort((a, b) => {
            const diff = priceValue(a, country) - priceValue(b, country)
            return sort === "price-asc" ? diff : -diff
        })
        return copy
    }, [courses, query, sort, country])

    const fallbackCurrencyLabel = country === "IN" ? "INR" : "USD"

    return (
        <div style={{ ...rootStyle, ...style }}>
            <style>{css}</style>

            {status === "loading" && (
                <div
                    className="sp-grid"
                    role="status"
                    aria-busy="true"
                    aria-label="Loading courses"
                >
                    {Array.from({ length: SKELETON_COUNT }, (_, i) => (
                        <div key={i} className="sp-card sp-skeleton" aria-hidden>
                            <div className="sp-skel sp-skel-cat" />
                            <div className="sp-skel sp-skel-title" />
                            <div className="sp-skel sp-skel-line" />
                            <div className="sp-skel sp-skel-line sp-skel-short" />
                            <div className="sp-skel sp-skel-price" />
                        </div>
                    ))}
                </div>
            )}

            {status === "error" && (
                <div className="sp-state">
                    <p>{errorMessage}</p>
                    <button
                        type="button"
                        className="sp-retry"
                        style={{ background: accent }}
                        onClick={() => setRetryKey((k) => k + 1)}
                    >
                        Retry
                    </button>
                </div>
            )}

            {status === "empty" && (
                <div className="sp-state" role="status">
                    No courses right now. Check back soon.
                </div>
            )}

            {status === "ready" && (
                <>
                    {usedFallback && (
                        <p className="sp-note">
                            Couldn’t detect your region. Showing prices in{" "}
                            {fallbackCurrencyLabel}.
                        </p>
                    )}

                    <div className="sp-toolbar">
                        <input
                            type="search"
                            className="sp-search"
                            placeholder="Search courses…"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            aria-label="Search courses"
                        />
                        <select
                            className="sp-sort"
                            value={sort}
                            onChange={(e) =>
                                setSort(e.target.value as SortMode)
                            }
                            aria-label="Sort courses"
                        >
                            <option value="default">Default</option>
                            <option value="price-asc">
                                Price: low to high
                            </option>
                            <option value="price-desc">
                                Price: high to low
                            </option>
                        </select>
                    </div>

                    {visibleCourses.length === 0 ? (
                        <div className="sp-state" role="status">
                            No courses match your search.
                        </div>
                    ) : (
                        <div className="sp-grid">
                            {visibleCourses.map((course) => (
                                <article
                                    key={course.courseCode || course.mangoId}
                                    className="sp-card"
                                >
                                    <div className="sp-card-top">
                                        <span className="sp-category">
                                            {course.mainCategory}
                                        </span>
                                        {course.refundable === true && (
                                            <span
                                                className="sp-badge"
                                                style={{
                                                    background: `${accent}22`,
                                                    color: accent,
                                                }}
                                            >
                                                Refundable
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="sp-title">
                                        {course.courseName}
                                    </h3>
                                    <p className="sp-desc">
                                        {course.description}
                                    </p>
                                    <p
                                        className="sp-price"
                                        style={{ color: accent }}
                                    >
                                        {formatPrice(course, country)}
                                    </p>
                                </article>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

Courses.defaultProps = {
    accent: "#2563eb",
    fallbackCurrency: "IN",
}

addPropertyControls(Courses, {
    accent: {
        type: ControlType.Color,
        title: "Accent",
        defaultValue: "#2563eb",
    },
    fallbackCurrency: {
        type: ControlType.Enum,
        title: "Fallback currency",
        options: ["IN", "US"],
        optionTitles: ["India (₹)", "US ($)"],
        defaultValue: "IN",
        displaySegmentedControl: true,
    },
})

const rootStyle: CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    fontFamily:
        'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    color: "#0f172a",
}

const css = `
.sp-toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  align-items: stretch;
}
.sp-search {
  flex: 1;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  background: #fff;
  color: #0f172a;
}
.sp-sort {
  padding: 10px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  font-size: 14px;
  background: #fff;
  color: #0f172a;
  max-width: 200px;
}
.sp-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  width: 100%;
}
@media (max-width: 1199px) {
  .sp-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 809px) {
  .sp-grid { grid-template-columns: 1fr; }
  .sp-toolbar { flex-direction: column; }
  .sp-sort { max-width: none; }
}
.sp-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #fff;
  min-width: 0;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}
.sp-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.sp-category {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: #64748b;
}
.sp-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 999px;
}
.sp-title {
  margin: 0;
  font-size: 18px;
  line-height: 1.3;
  font-weight: 650;
}
.sp-desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  color: #475569;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  flex: 1;
}
.sp-price {
  margin: 4px 0 0;
  font-size: 20px;
  font-weight: 700;
}
.sp-state {
  padding: 32px 16px;
  text-align: center;
  color: #475569;
  font-size: 15px;
}
.sp-state p { margin: 0 0 16px; }
.sp-retry {
  border: none;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  padding: 10px 18px;
  border-radius: 10px;
  cursor: pointer;
}
.sp-retry:hover { filter: brightness(0.95); }
.sp-note {
  margin: 0 0 14px;
  font-size: 13px;
  color: #64748b;
}
.sp-skeleton {
  pointer-events: none;
}
.sp-skel {
  border-radius: 8px;
  background: linear-gradient(90deg, #e2e8f0 0%, #f1f5f9 50%, #e2e8f0 100%);
  background-size: 200% 100%;
  animation: sp-pulse 1.2s ease-in-out infinite;
}
.sp-skel-cat { height: 12px; width: 40%; }
.sp-skel-title { height: 18px; width: 75%; }
.sp-skel-line { height: 12px; width: 100%; }
.sp-skel-short { width: 70%; }
.sp-skel-price { height: 22px; width: 35%; margin-top: 4px; }
@keyframes sp-pulse {
  0% { background-position: 100% 0; }
  100% { background-position: -100% 0; }
}
`
