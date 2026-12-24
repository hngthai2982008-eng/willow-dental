import Link from "next/link";
import { Folio } from "./components/Folio";
export default function Missing() {
  return (
    <Folio title="Page unavailable">
      <p>This link is invalid or has expired.</p>
      <Link href="/book">Book a demo visit</Link>
    </Folio>
  );
}
