import { Folio } from "../components/Folio";
import { Booking } from "../components/Booking";
export const metadata = {
  title: "Book a demo visit",
  description:
    "Choose a service, dentist and available weekday time at our fictional Chicago clinic.",
};
export default async function Book({ searchParams }: PageProps<"/book">) {
  const { service, cancelled } = await searchParams;
  if (cancelled === "1")
    return (
      <Folio title="Visit cancelled">
        <a href="/book">Book another visit</a>
      </Folio>
    );
  return (
    <Folio title="Book a weekday visit">
      <Booking initial={typeof service === "string" ? service : ""} />
    </Folio>
  );
}
