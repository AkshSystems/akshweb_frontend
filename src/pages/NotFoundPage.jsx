import { Link } from "react-router-dom";
import { PageShell } from "../components/PageShell.jsx";

export default function NotFoundPage() {
  return (
    <PageShell title="Page not found" subtitle="That URL does not exist.">
      <p>
        <Link to="/" className="link">
          Go home
        </Link>
      </p>
    </PageShell>
  );
}
