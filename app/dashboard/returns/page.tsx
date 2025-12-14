import Link from "next/link";

export default function ReturnsPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Return checklist</h1>
      <p className="mt-2 text-sm text-white/70">
        Complete each step to prepare your return.
      </p>

      <div className="mt-6 grid gap-3">
        <Link className="btn btn-ghost justify-start" href="/dashboard/upload">
          Upload documents
        </Link>
        <Link className="btn btn-ghost justify-start" href="/dashboard/returns/w2-preview">
          Review W-2
        </Link>
        <Link className="btn btn-ghost justify-start" href="/dashboard/returns/interview">
          Interview basics
        </Link>
        <Link className="btn btn-ghost justify-start" href="/dashboard/returns/business-expenses">
          Business expenses
        </Link>
        <Link className="btn btn-ghost justify-start" href="/dashboard/returns/schedule-c">
          Schedule C
        </Link>
        <Link className="btn btn-ghost justify-start" href="/dashboard/returns/1099-nec">
          1099 NEC
        </Link>
        <Link className="btn btn-ghost justify-start" href="/dashboard/returns/deductions">
          Categorize deductions
        </Link>
        <Link className="btn btn-primary justify-start" href="/dashboard/returns/review">
          Review and lock
        </Link>
      </div>
    </div>
  );
}
